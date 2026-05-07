import React, { useState, useEffect } from "react";
import { SafeAreaView } from "react-native-safe-area-context";
import {
  FlatList,
  Image,
  RefreshControl,
  Text,
  View,
  TouchableOpacity,
} from "react-native";
import { useRouter } from "expo-router";
import { useGlobalContext } from "../../context/GlobalProvider";

import { images } from "../../constants";
import { EmptyState, SearchInput, Loader } from "../../components";
import { getFeed } from "../../lib/apiClient";

export default function Home() {
  const router = useRouter();
  const { user, loading: checkingSession } = useGlobalContext();

  const [feed, setFeed] = useState([]);
  const [offset, setOffset] = useState(0);
  const [loading, setLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [endReached, setEndReached] = useState(false);

  // Load a page of results
  const loadPage = async (reset = false) => {
    if (loading) return;
    setLoading(true);
    try {
      const nextOffset = reset ? 0 : offset;
      const page = await getFeed(nextOffset, 10);
      setFeed(reset ? page : [...feed, ...page]);
      setOffset(nextOffset + page.length);
      if (page.length < 10) setEndReached(true);
    } catch (err) {
      console.error("Failed to load feed:", err);
    } finally {
      setLoading(false);
    }
  };

  // initial load
  useEffect(() => {
    loadPage(true);
  }, []);

  const onRefresh = async () => {
    setRefreshing(true);
    setEndReached(false);
    await loadPage(true);
    setRefreshing(false);
  };

  const renderItem = ({ item }) => (
    <View className="bg-secondary rounded-lg mx-4 mb-6 overflow-hidden">
      <TouchableOpacity
        onPress={() => router.push(`/users/${item.author.id}`)}
        className="flex-row items-center px-4 py-2 bg-black-200"
      >
        {item.author.avatar ? (
          <Image
            source={{ uri: item.author.avatar }}
            className="w-8 h-8 rounded-full"
          />
        ) : (
          <View className="w-8 h-8 rounded-full bg-black-300 items-center justify-center">
            <Text className="text-white font-psemibold">
              {item.author.username[0]?.toUpperCase()}
            </Text>
          </View>
        )}
        <Text className="ml-3 text-white font-psemibold">
          {item.author.username}
        </Text>
      </TouchableOpacity>

      <Text className="px-4 py-2 text-lg text-white font-psemibold">
        {item.title}
      </Text>

      <View className="flex-row">
        {item.photos.slice(0, 3).map((uri, i) => (
          <Image
            key={i}
            source={{ uri }}
            className="flex-1 h-32"
            resizeMode="cover"
          />
        ))}
      </View>

      <TouchableOpacity
        className="bg-primary px-4 py-3"
        onPress={() => router.push(`/recipes/${item.id}`)}
      >
        <Text className="text-center text-white font-psemibold">
          View Recipe
        </Text>
      </TouchableOpacity>
    </View>
  );

  return (
    <>
      {checkingSession ? (
        <Loader />
      ) : (
        <SafeAreaView className="bg-primary flex-1">
          <FlatList
            data={feed}
            keyExtractor={(item) => item.id.toString()}
            renderItem={renderItem}
            ListHeaderComponent={() => (
              <View className="my-6 px-4 space-y-6">
                <View className="flex-row justify-between items-start mb-6">
                  <View>
                    <Text className="font-pmedium text-sm text-gray-100">
                      Welcome To
                    </Text>
                    <Text className="text-2xl font-psemibold text-white">
                      Shawke w Sekine
                    </Text>
                  </View>
                  <Image
                    source={images.logo}
                    className="w-20 h-12"
                    resizeMode="contain"
                  />
                </View>
                <SearchInput />
                <Text className="text-lg font-pregular text-gray-100 mb-3 px-4">
                  Latest Recipes
                </Text>
              </View>
            )}
            ListEmptyComponent={() =>
              !loading && (
                <EmptyState
                  title="No Recipes Found"
                  subtitle="No recipes for you yet"
                />
              )
            }
            onEndReached={() => !endReached && loadPage()}
            onEndReachedThreshold={0.5}
            refreshControl={
              <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
            }
          />
        </SafeAreaView>
      )}
    </>
  );
}