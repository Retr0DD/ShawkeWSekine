








import React, { useEffect, useState } from 'react';
import { useLocalSearchParams } from 'expo-router';
import { View, Text, FlatList } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { searchRecipes } from '../../lib/apiClient';
import { EmptyState, SearchInput } from '../../components';

const Search = () => {
  const { query } = useLocalSearchParams();
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(false);

  // Fetch matching recipes
  const fetchRecipes = async () => {
    setLoading(true);
    try {
      const data = await searchRecipes(query);
      setPosts(data);
    } catch (error) {
      console.error('Search error:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (query) {
      fetchRecipes();
    }
  }, [query]);

  return (
    <SafeAreaView className="bg-primary h-full">
      <FlatList
        data={posts}
        keyExtractor={(item) => item.id.toString()}
        ListHeaderComponent={() => (
          <View className="flex my-6 px-4">
            <Text className="font-pmedium text-gray-100 text-sm">
              Search Results
            </Text>
            <Text className="text-2xl font-psemibold text-white mt-1">
              {query}
            </Text>
            <View className="mt-6 mb-8">
              <SearchInput initialQuery={query} onSearch={fetchRecipes} />
            </View>
          </View>
        )}
        ListEmptyComponent={() => (
          <EmptyState
            title={loading ? 'Searching…' : 'No Recipes Found'}
            subtitle={loading ? '' : `No recipes found for "${query}"`}
          />
        )}
      />
    </SafeAreaView>
  );
};

export default Search;
