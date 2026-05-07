import React, { createContext, useContext, useEffect, useState } from 'react';
import { Alert } from 'react-native';
import { useRouter } from 'expo-router';
import {
  getSession,
  loginUser,
  registerUser,
  logout as apiLogout,
} from '../lib/apiClient';

const GlobalContext = createContext();
export const useGlobalContext = () => useContext(GlobalContext);

const GlobalProvider = ({ children }) => {
  const router = useRouter();
  const [isLogged, setIsLogged] = useState(false);
  const [user, setUser]         = useState(null);
  const [loading, setLoading]   = useState(true);

  // Only calls the session endpoint if a token exists
  const checkSession = async () => {
    setLoading(true);
    try {
      const currentUser = await getSession();
      if (currentUser) {
        setUser(currentUser);
        setIsLogged(true);
      } else {
        setUser(null);
        setIsLogged(false);
      }
    } catch (err) {
      // If the token was invalid/eXpired, you could clear it here:
      console.warn('Error validating token:', err.message);
      setUser(null);
      setIsLogged(false);
    } finally {
      setLoading(false);
    }
  };

  const login = async (email, password) => {
    console.log('[GlobalProvider] login() called');
    try {
      const token = await loginUser(email, password);
      console.log('[GlobalProvider] login() got token:', token);
      if (!token) {
        Alert.alert('Login failed', 'No token returned');
        return;
      }
      await checkSession();
      console.log('[GlobalProvider] login() checkSession complete: isLogged=', isLogged);
    } catch (err) {
      console.error('[GlobalProvider] login() error:', err);
      Alert.alert('Login failed', err.response?.data || err.message);
    }
  };


  // Register new user
  const register = async (username, email, password) => {
    try {
      await registerUser({ username, email, password });
      Alert.alert('Success', 'Account created. Please log in.');
      router.push('/sign-in');
    } catch (err) {
      console.error('Register failed:', err);
      Alert.alert('Registration error', err.response?.data || err.message);
    }
  };


  // Log out (clear token)
  const logout = async () => {
    try {
      await apiLogout();
      setUser(null);
      setIsLogged(false);
      router.replace('/sign-in');
    } catch (err) {
      Alert.alert('Logout failed', err.message);
    }
  };

  useEffect(() => {
    checkSession();
  }, []);

  return (
    <GlobalContext.Provider
      value={{
        isLogged, setIsLogged,
        user,     setUser,
        loading,  setLoading,
        login,
        register,
        logout,
      }}
    >
      {children}
    </GlobalContext.Provider>
  );
};

export default GlobalProvider;