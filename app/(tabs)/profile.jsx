import React, { useState, useEffect } from "react";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter } from 'expo-router';
import {
  View,
  Image,
  FlatList,
  TouchableOpacity,
  Text,
  Alert,
  Dimensions,
  StyleSheet,
} from "react-native";
import * as ImagePicker from "expo-image-picker";

import { icons } from "../../constants";
import { useGlobalContext } from "../../context/GlobalProvider";
import { InfoBox } from "../../components";
import EmptyStatePersonal from "../../components/EmptyStatePersonal";
import {
  getProfileStats,
  getUserPosts,
  uploadProfilePhoto,
  removeProfilePhoto,
} from "../../lib/apiClient";
const router = useRouter();

const { width } = Dimensions.get("window");
const ITEM_SIZE = width / 3;

const Profile = () => {
  const { user, setUser, logout } = useGlobalContext();
  const [stats, setStats]       = useState({ posts: 0, followers: 0, following: 0 });
  const [posts, setPosts]       = useState([]);
  const [photoUri, setPhotoUri] = useState(user?.avatar || null);

  // Load stats & posts
  useEffect(() => {
    (async () => {
      try {
        const s = await getProfileStats();
        setStats(s);
      } catch (err) {
        console.error("Failed to load profile stats:", err);
      }
      try {
        const p = await getUserPosts();
        setPosts(p);
      } catch (err) {
        console.error("Failed to load user posts:", err);
      }
    })();
  }, []);

  // Sync photoUri when user.avatar changes
  useEffect(() => {
    setPhotoUri(user?.avatar || null);
  }, [user?.avatar]);

  // Pick & upload a new profile photo
  const pickProfilePhoto = async () => {
    try {
      const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (status !== "granted") {
        return Alert.alert(
          "Permission required",
          "Allow access to your photos to update profile picture."
        );
      }

      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ["images"],
        quality: 1,
      });

      if (result.canceled) return;
      const asset = result.assets[0];
      const uri   = asset.uri;

      // Optimistic UI
      setPhotoUri(uri);

      // Persist
      const savedUrl = await uploadProfilePhoto({ uri });
      setUser(prev => ({ ...prev, avatar: savedUrl }));
    } catch (err) {
      console.error("Profile photo pick/upload error:", err);
      Alert.alert("Error", err.message);
    }
  };

  // Prompt when avatar tapped
  const promptAvatarAction = () => {
    if (photoUri) {
      Alert.alert(
        "Profile Picture",
        "What would you like to do?",
        [
          {
            text: "Remove Photo",
            style: "destructive",
            onPress: async () => {
              setPhotoUri(null);
              try {
                await removeProfilePhoto();
                setUser(prev => ({ ...prev, avatar: null }));
              } catch (err) {
                console.error("Remove photo error:", err);
                Alert.alert("Error", "Could not remove photo");
              }
            },
          },
          { text: "Change Photo", onPress: pickProfilePhoto },
          { text: "Cancel", style: "cancel" },
        ],
        { cancelable: true }
      );
    } else {
      pickProfilePhoto();
    }
  };

  const initial = user?.username?.[0]?.toUpperCase() || "?";
  const handleLogout = async () => {
    try {
      await logout();
    } catch (err) {
      console.error("Logout failed:", err.message);
    }
  };

  const Header = () => (
    <View style={styles.headerContainer}>
      <TouchableOpacity onPress={handleLogout} style={styles.logoutBtn}>
        <Image source={icons.logout} style={styles.logoutIcon} />
      </TouchableOpacity>

      <TouchableOpacity
        onPress={promptAvatarAction}
        style={styles.avatarWrapper}
      >
        {photoUri ? (
          <Image source={{ uri: photoUri }} style={styles.avatar} />
        ) : (
          <View style={styles.initialWrapper}>
            <Text style={styles.initialText}>{initial}</Text>
          </View>
        )}
      </TouchableOpacity>

      <InfoBox title={user?.username} containerStyles="mb-4" titleStyles="text-lg" />

      <View style={styles.statsRow}>
        <InfoBox
          title={stats.posts}
          subtitle="Posts"
          titleStyles="text-xl"
          containerStyles="mr-6"
        />
        <InfoBox
          title={stats.followers}
          subtitle="Followers"
          titleStyles="text-xl"
          containerStyles="mr-6"
        />
        <InfoBox
          title={stats.following}
          subtitle="Following"
          titleStyles="text-xl"
        />
      </View>
    </View>
  );

  const renderPost = ({ item }) => (
    <TouchableOpacity
      onPress={() => router.push(`/recipes/${item.id}`)}
      style={{ width: ITEM_SIZE, height: ITEM_SIZE*1.4 }}
    >
      <Image
        source={{ uri: item.thumbnail }}
        style={styles.postImage}
        resizeMode="cover"
      />
    </TouchableOpacity>
  );

  return (
    <SafeAreaView style={styles.container}>
      {posts.length === 0 ? (
        <FlatList
          key="empty-list"
          ListHeaderComponent={<Header />}
          ListEmptyComponent={() => (
            <EmptyStatePersonal
              title="No Recipes Found"
              subtitle="No recipes posted yet"
            />
          )}
        />
      ) : (
        <FlatList
          key="grid-list"
          data={posts}
          numColumns={3}
          ListHeaderComponent={<Header />}
          renderItem={renderPost}
          keyExtractor={(item) => item.id.toString()}
          contentContainerStyle={styles.grid}
        />
      )}
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: "#232429",
    flex: 1,
  },
  headerContainer: {
    alignItems: "center",
    paddingVertical: 16,
  },
  logoutBtn: {
    position: "absolute",
    top: 16,
    right: 16,
  },
  logoutIcon: {
    width: 27,
    height: 24,
    tintColor: "#ccc0ea",
  },
  avatarWrapper: {
    width: 96,
    height: 96,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: "#555",
    overflow: "hidden",
    marginBottom: 12,
  },
  avatar: {
    width: "100%",
    height: "100%",
  },
  initialWrapper: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  initialText: {
    color: "#fff",
    fontSize: 36,
    fontWeight: "600",
  },
  statsRow: {
    flexDirection: "row",
    marginBottom: 16,
  },
  grid: {
    backgroundColor: "#232429",
  },
  postImage: {
    width: ITEM_SIZE,
    height: ITEM_SIZE*1.4,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: "#232429",
  },
});

export default Profile;