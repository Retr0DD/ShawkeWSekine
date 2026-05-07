import React, { useState, useEffect } from "react";
import { useLocalSearchParams, useNavigation } from "expo-router";
import { SafeAreaView } from "react-native-safe-area-context";
import {
  View,
  Image,
  FlatList,
  TouchableOpacity,
  Text,
  Dimensions,
  StyleSheet,
} from "react-native";
import { useGlobalContext } from "../../context/GlobalProvider";
import { InfoBox } from "../../components";
import EmptyStatePersonal from "../../components/EmptyStatePersonal";
import { getProfileStats, getUserPosts } from "../../lib/apiClient";

const { width } = Dimensions.get("window");
const ITEM_SIZE = width / 3;

export default function OtherUserProfile() {
  const { id } = useLocalSearchParams();           // the :id from /users/:id
  const navigation = useNavigation();
  const { user } = useGlobalContext();             // current logged-in user

  const [stats, setStats] = useState({
    username: "",
    avatar: null,
    posts: 0,
    followers: 0,
    following: 0,
  });
  const [posts, setPosts] = useState([]);

  // 1) Hide the native header
  useEffect(() => {
    navigation.setOptions({ headerShown: false });
  }, [navigation]);

  // 2) If the route's id **matches** my own ID, drop me into my tab
  useEffect(() => {
    if (user?.id?.toString() === id) {
      navigation.replace("/profile");
    }
  }, [id, user?.id, navigation]);

  // 3) Otherwise, load that other user's data
  useEffect(() => {
    (async () => {
      try {
        const s = await getProfileStats(id);
        setStats(s);
      } catch (err) {
        console.error("Failed to load stats:", err);
      }
      try {
        const p = await getUserPosts(id);
        setPosts(p);
      } catch (err) {
        console.error("Failed to load posts:", err);
      }
    })();
  }, [id]);

  const {
    username = "",
    avatar = null,
    posts: pc = 0,
    followers = 0,
    following = 0,
  } = stats;

  const initial = username[0]?.toUpperCase() || "?";

  const HeaderElement = (
    <View style={styles.headerContainer}>
      <View style={styles.avatarWrapper}>
        {avatar ? (
          <Image source={{ uri: avatar }} style={styles.avatar} />
        ) : (
          <View style={styles.initialWrapper}>
            <Text style={styles.initialText}>{initial}</Text>
          </View>
        )}
      </View>

      <InfoBox title={username} containerStyles="mb-4" titleStyles="text-lg" />

      <View style={styles.statsRow}>
        <InfoBox
          title={pc}
          subtitle="Posts"
          titleStyles="text-xl"
          containerStyles="mr-6"
        />
        <InfoBox
          title={followers}
          subtitle="Followers"
          titleStyles="text-xl"
          containerStyles="mr-6"
        />
        <InfoBox
          title={following}
          subtitle="Following"
          titleStyles="text-xl"
        />
      </View>
    </View>
  );

  const renderPost = ({ item }) => (
    <TouchableOpacity
      onPress={() => navigation.push(`/recipes/${item.id}`)}
      style={styles.postWrapper}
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
          ListHeaderComponent={HeaderElement}
          ListEmptyComponent={() => (
            <EmptyStatePersonal
              title="No Recipes Found"
              subtitle="This user hasn’t posted yet"
            />
          )}
        />
      ) : (
        <FlatList
          key="grid-list"
          data={posts}
          numColumns={3}
          ListHeaderComponent={HeaderElement}
          renderItem={renderPost}
          keyExtractor={(item) => item.id.toString()}
          contentContainerStyle={styles.grid}
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: "#232429",
    flex: 1,
  },
  headerContainer: {
    alignItems: "center",
    paddingVertical: 16,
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
  postWrapper: {
    width: ITEM_SIZE,
    height: ITEM_SIZE * 1.4,
  },
  postImage: {
    flex: 1,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: "#232429",
  },
});