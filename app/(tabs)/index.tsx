import { FlatList, View, Text, Pressable, RefreshControl, ActivityIndicator } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { ScreenContainer } from "@/components/screen-container";
import { useColors } from "@/hooks/use-colors";
import { trpc } from "@/lib/trpc";
import { useState, useEffect } from "react";
import { useRouter } from "expo-router";



interface NewsArticle {
  id: number;
  title: string;
  description: string | null;
  source: string;
  publishedAt: Date | null;
  imageUrl: string | null;
  category: string | null;
}

export default function HomeScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const [offset, setOffset] = useState(0);
  const [articles, setArticles] = useState<NewsArticle[]>([]);
  const [refreshing, setRefreshing] = useState(false);

  // Fetch news feed
  const { data: feedData, isLoading, refetch } = trpc.news.getFeed.useQuery(
    { limit: 20, offset }
  );

  // Update articles when feedData changes
  useEffect(() => {
    if (feedData) {
      if (offset === 0) {
        setArticles(feedData.articles);
      } else {
        setArticles((prev) => [...prev, ...feedData.articles]);
      }
    }
  }, [feedData, offset]);

  const handleRefresh = async () => {
    setRefreshing(true);
    setOffset(0);
    await refetch();
    setRefreshing(false);
  };

  const handleLoadMore = () => {
    if (!isLoading && feedData && feedData.count > 0) {
      setOffset((prev) => prev + 20);
    }
  };

  const renderArticleCard = ({ item }: { item: any }) => (
    <Pressable
      onPress={() => {
        // Navigate to news detail screen
        // For now, just log the action
        console.log("Article tapped:", item.id);
      }}
      style={({ pressed }) => [
        {
          backgroundColor: colors.surface,
          marginHorizontal: 16,
          marginVertical: 8,
          borderRadius: 12,
          padding: 12,
          opacity: pressed ? 0.7 : 1,
        },
      ]}
    >
      <View className="gap-2">
        {item.category && (
          <Text className="text-xs font-semibold text-primary uppercase">
            {item.category}
          </Text>
        )}
        <Text className="text-base font-bold text-foreground" numberOfLines={2}>
          {item.title}
        </Text>
        {item.description && (
          <Text className="text-sm text-muted" numberOfLines={2}>
            {item.description}
          </Text>
        )}
        <View className="flex-row justify-between items-center mt-2">
          <Text className="text-xs text-muted">{item.source}</Text>
          {item.publishedAt && (
            <Text className="text-xs text-muted">
              {new Date(item.publishedAt).toLocaleDateString()}
            </Text>
          )}
        </View>
      </View>
    </Pressable>
  );

  const renderHeader = () => (
    <View className="px-4 py-6 gap-4">
      <View>
        <Text className="text-3xl font-bold text-foreground">OraNewz</Text>
        <Text className="text-sm text-muted">Authentic Oracle Corporation News</Text>
      </View>

      {/* Category filter chips - placeholder for future implementation */}
      <View className="flex-row gap-2">
        <Pressable
          style={{
            backgroundColor: colors.primary,
            paddingHorizontal: 12,
            paddingVertical: 6,
            borderRadius: 20,
          }}
        >
          <Text className="text-xs font-semibold text-white">All</Text>
        </Pressable>
      </View>
    </View>
  );

  const renderEmpty = () => (
    <View className="flex-1 justify-center items-center py-12">
      <Text className="text-lg text-muted">No articles available</Text>
    </View>
  );

  const renderFooter = () => {
    if (!isLoading) return null;
    return (
      <View className="py-4 items-center">
        <ActivityIndicator color={colors.primary} />
      </View>
    );
  };

  return (
    <ScreenContainer containerClassName="bg-background" className="p-0">
      <FlatList
        data={articles}
        keyExtractor={(item) => item.id.toString()}
        renderItem={renderArticleCard}
        ListHeaderComponent={renderHeader}
        ListEmptyComponent={renderEmpty}
        ListFooterComponent={renderFooter}
        onEndReached={handleLoadMore}
        onEndReachedThreshold={0.5}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={handleRefresh}
            tintColor={colors.primary}
          />
        }
        scrollIndicatorInsets={{ right: 1 }}
        contentContainerStyle={{ flexGrow: 1 }}
      />
    </ScreenContainer>
  );
}
