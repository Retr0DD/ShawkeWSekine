import axios from 'axios';
import * as SecureStore from 'expo-secure-store';

const BASE_URL = 'http://192.168.0.114:3000';
const TOKEN_KEY = 'token';

export async function loginUser(email, password) {
  const response = await axios.post(`${BASE_URL}/login`, { email, password });
  const token = response.data.token;
  if (!token) {
    return null;
  }
  await SecureStore.setItemAsync(TOKEN_KEY, token);
  return token;
}

export async function getSession() {
  const token = await SecureStore.getItemAsync(TOKEN_KEY);
  if (!token) return null;
  try {
    const headers = { Authorization: `Bearer ${token}` };
    const { data } = await axios.get(`${BASE_URL}/api/user/session`, { headers });
    return data.user;
  } catch (err) {
    await SecureStore.deleteItemAsync(TOKEN_KEY);
    return null;
  }
}

/**
 * Read the JWT from secure storage and build auth headers.
 */
async function getAuthHeaders() {
  const token = await SecureStore.getItemAsync('token');
  return token ? { Authorization: `Bearer ${token}` } : {};
}

/**
 * Register a new user.
 * Expects an object: { username, email, password }
 */
export async function registerUser({ username, email, password }) {
  await axios.post(`${BASE_URL}/register`, { username, email, password });
}



/**
 * Clears any stored JWT.
 */
export async function logout() {
  await SecureStore.deleteItemAsync('token');
}



/**
 * Create a new recipe.  
 * Payload must be an object containing:
 *   title: string,
 *   description: string,
 *   ingredients: Array<{ name:string, quantity:string }>,
 *   steps: Array<string>,
 *   images: Array<{ uri:string }>
 *
 * The server will read the user ID from the JWT, so you do NOT supply user_id here.
 */
export async function createRecipe(payload) {
  const headers = await getAuthHeaders();
  const { data } = await axios.post(
    `${BASE_URL}/recipes`,
    payload,
    { headers }
  );
  return data; // { id: <newRecipeId> }
}


/**
 * Fetch current user’s post & follower counts.
 * Returns { posts: number, followers: number }
 */
export async function getProfileStats() {
  const headers = await getAuthHeaders();
  const { data } = await axios.get(
    `${BASE_URL}/users/stats`,
    { headers }
  );
  return data;
}


export async function uploadProfilePhoto({ uri }) {
  // Prepare a multipart/form-data payload
  const form = new FormData();
  form.append("photo", {
    uri,
    name: "profile.jpg",
    type: "image/jpeg",
  });

  const headers = {
    ...await getAuthHeaders(),
    "Content-Type": "multipart/form-data",
  };

  const { data } = await axios.post(
    `${BASE_URL}/user/photo`,
    form,
    { headers }
  );
  // server should return { url: "<stored-file-url>" }
  return data.url;
}


/**
 * Remove the current profile photo.
 * Tells the server to clear `user.avatar`.
 */
export async function removeProfilePhoto() {
  const headers = await getAuthHeaders();
  // DELETE returns 200 on success
  await axios.delete(
    `${BASE_URL}/user/photo`,
    { headers }
  );
}




/**
 * Fetch current user's posts and their first photo URLs.
 * Returns an array: [{ id: number, thumbnail: string|null }, ...]
 */
export async function getUserPosts() {
  const headers = await getAuthHeaders();
  const { data } = await axios.get(
    `${BASE_URL}/user/posts`,
    { headers }
  );
  return data;
}



/**
 * Fetch a single recipe’s full details.
 * Returns { id, title, description, author:{…}, ingredients:[…], steps:[…], photos:[…] }
 */
export async function getRecipe(id) {
  const headers = await getAuthHeaders();
  const { data } = await axios.get(
    `${BASE_URL}/recipes/${id}`,
    { headers }
  );
  return data;
}



export async function getRecipeLikes(id) {
  const headers = await getAuthHeaders();
  const { data } = await axios.get(
    `${BASE_URL}/recipes/${id}/likes`,
    { headers }
  );
  return data;  // { likes: number, isLiked: boolean }
}

export async function toggleRecipeLike(id) {
  const headers = await getAuthHeaders();
  const { data } = await axios.post(
    `${BASE_URL}/recipes/${id}/like`,
    null,
    { headers }
  );
  return data;  // { likes: number, isLiked: boolean }
}

export async function getRecipeCommentCount(id) {
  const headers = await getAuthHeaders();
  const { data } = await axios.get(
    `${BASE_URL}/recipes/${id}/comments/count`,
    { headers }
  );
  return data.comments;  // number
}



/** Fetch all comments under a recipe */
export async function getComments(recipeId) {
  const headers = await getAuthHeaders();
  const { data } = await axios.get(
    `${BASE_URL}/recipes/${recipeId}/comments`,
    { headers }
  );
  return data; // [{ id, content, created_at, userId, username, avatar }, ...]
}

/** Create a new comment under a recipe */
export async function createComment(recipeId, content) {
  const headers = await getAuthHeaders();
  const { data } = await axios.post(
    `${BASE_URL}/recipes/${recipeId}/comments`,
    { content },
    { headers }
  );
  return data; // the newly created comment object
}



/**
 * Fetch a page of recipes for the feed.
 * Returns an array of { id, title, author:{username,avatar}, photos:[url,…] }
 */
export async function getFeed(offset = 0, limit = 10) {
  const headers = await getAuthHeaders();
  const { data } = await axios.get(
    `${BASE_URL}/recipes?offset=${offset}&limit=${limit}`,
    { headers }
  );
  return data;
}


/**
 * Delete a recipe by ID. Must be owner.
 */
export async function deleteRecipe(id) {
  const headers = await getAuthHeaders();
  // returns 204 on success
  await axios.delete(`${BASE_URL}/recipes/${id}`, { headers });
}