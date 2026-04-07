import {
  View,
  Text,
  TextInput,
  Pressable,
  ScrollView,
  ActivityIndicator,
  Alert,
  KeyboardAvoidingView,
  Platform,
} from "react-native";
import { ScreenContainer } from "@/components/screen-container";
import { useColors } from "@/hooks/use-colors";
import { useAuth } from "@/hooks/use-auth";
import { trpc } from "@/lib/trpc";
import { useState } from "react";
import { useRouter } from "expo-router";

export default function CreatePostScreen() {
  const colors = useColors();
  const router = useRouter();
  const { user, isAuthenticated, loading: authLoading } = useAuth();

  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [topic, setTopic] = useState("General");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const createPostMutation = trpc.posts.create.useMutation({
    onSuccess: (post) => {
      setIsSubmitting(false);
      Alert.alert("Success", "Your post has been submitted for validation!", [
        {
          text: "View My Posts",
          onPress: () => {
            // Navigate to my posts
            console.log("Navigate to my posts");
          },
        },
        {
          text: "OK",
          onPress: () => {
            setTitle("");
            setContent("");
            setTopic("General");
          },
        },
      ]);
    },
    onError: (error) => {
      setIsSubmitting(false);
      Alert.alert("Error", error.message || "Failed to create post");
    },
  });

  const handleSubmit = async () => {
    if (!title.trim()) {
      Alert.alert("Error", "Please enter a title");
      return;
    }

    if (!content.trim()) {
      Alert.alert("Error", "Please enter content");
      return;
    }

    if (content.length < 20) {
      Alert.alert("Error", "Content must be at least 20 characters");
      return;
    }

    setIsSubmitting(true);
    try {
      await createPostMutation.mutateAsync({
        title: title.trim(),
        content: content.trim(),
        topic: topic || "General",
      });
    } catch (error) {
      console.error("Error creating post:", error);
    }
  };

  if (authLoading) {
    return (
      <ScreenContainer className="justify-center items-center">
        <ActivityIndicator color={colors.primary} size="large" />
      </ScreenContainer>
    );
  }

  if (!isAuthenticated) {
    return (
      <ScreenContainer className="justify-center items-center gap-4">
        <Text className="text-lg font-semibold text-foreground">Sign In Required</Text>
        <Text className="text-sm text-muted text-center">
          Please sign in to create and share Oracle-related posts
        </Text>
        <Pressable
          onPress={() => {
        // Navigate to login
        console.log("Navigate to login");
      }}
          style={{
            backgroundColor: colors.primary,
            paddingHorizontal: 24,
            paddingVertical: 12,
            borderRadius: 8,
          }}
        >
          <Text className="text-white font-semibold">Sign In</Text>
        </Pressable>
      </ScreenContainer>
    );
  }

  const topics = ["General", "Product Launch", "Earnings", "Partnerships", "AI", "Cloud"];

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === "ios" ? "padding" : "height"}
      className="flex-1"
    >
      <ScreenContainer containerClassName="bg-background" className="p-0">
        <ScrollView
          contentContainerStyle={{ flexGrow: 1 }}
          keyboardShouldPersistTaps="handled"
          className="flex-1"
        >
          <View className="gap-6 p-4 flex-1">
            {/* Header */}
            <View className="gap-2">
              <Text className="text-2xl font-bold text-foreground">Share Your Post</Text>
              <Text className="text-sm text-muted">
                Submit Oracle-related news and insights. AI validation ensures authenticity.
              </Text>
            </View>

            {/* Topic Selection */}
            <View className="gap-2">
              <Text className="text-sm font-semibold text-foreground">Topic</Text>
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                className="gap-2"
                contentContainerStyle={{ gap: 8 }}
              >
                {topics.map((t) => (
                  <Pressable
                    key={t}
                    onPress={() => setTopic(t)}
                    style={{
                      backgroundColor: topic === t ? colors.primary : colors.surface,
                      paddingHorizontal: 12,
                      paddingVertical: 8,
                      borderRadius: 20,
                      borderWidth: 1,
                      borderColor: topic === t ? colors.primary : colors.border,
                    }}
                  >
                    <Text
                      className={`text-xs font-semibold ${
                        topic === t ? "text-white" : "text-foreground"
                      }`}
                    >
                      {t}
                    </Text>
                  </Pressable>
                ))}
              </ScrollView>
            </View>

            {/* Title Input */}
            <View className="gap-2">
              <Text className="text-sm font-semibold text-foreground">Title</Text>
              <TextInput
                placeholder="Enter post title"
                placeholderTextColor={colors.muted}
                value={title}
                onChangeText={setTitle}
                maxLength={500}
                style={{
                  backgroundColor: colors.surface,
                  color: colors.foreground,
                  borderRadius: 8,
                  paddingHorizontal: 12,
                  paddingVertical: 10,
                  fontSize: 14,
                  borderWidth: 1,
                  borderColor: colors.border,
                }}
              />
              <Text className="text-xs text-muted text-right">
                {title.length}/500
              </Text>
            </View>

            {/* Content Input */}
            <View className="gap-2 flex-1">
              <Text className="text-sm font-semibold text-foreground">Content</Text>
              <TextInput
                placeholder="Share your Oracle news or insights (minimum 20 characters)"
                placeholderTextColor={colors.muted}
                value={content}
                onChangeText={setContent}
                maxLength={5000}
                multiline
                numberOfLines={8}
                textAlignVertical="top"
                style={{
                  backgroundColor: colors.surface,
                  color: colors.foreground,
                  borderRadius: 8,
                  paddingHorizontal: 12,
                  paddingVertical: 10,
                  fontSize: 14,
                  borderWidth: 1,
                  borderColor: colors.border,
                  flex: 1,
                }}
              />
              <Text className="text-xs text-muted text-right">
                {content.length}/5000
              </Text>
            </View>

            {/* Info Box */}
            <View
              style={{
                backgroundColor: colors.surface,
                borderLeftWidth: 4,
                borderLeftColor: colors.warning,
                padding: 12,
                borderRadius: 8,
              }}
            >
              <Text className="text-xs font-semibold text-foreground mb-1">
                AI Validation
              </Text>
              <Text className="text-xs text-muted">
                Your post will be validated by AI to ensure it's about Oracle and authentic.
                Posts are typically approved within minutes.
              </Text>
            </View>

            {/* Submit Button */}
            <Pressable
              onPress={handleSubmit}
              disabled={isSubmitting}
              style={({ pressed }) => [
                {
                  backgroundColor: colors.primary,
                  paddingVertical: 14,
                  borderRadius: 8,
                  alignItems: "center",
                  opacity: pressed || isSubmitting ? 0.8 : 1,
                },
              ]}
            >
              {isSubmitting ? (
                <ActivityIndicator color="white" />
              ) : (
                <Text className="text-white font-semibold">Submit Post</Text>
              )}
            </Pressable>
          </View>
        </ScrollView>
      </ScreenContainer>
    </KeyboardAvoidingView>
  );
}
