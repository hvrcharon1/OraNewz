import {
  View,
  Text,
  Pressable,
  ScrollView,
  ActivityIndicator,
  Alert,
  Switch,
} from "react-native";
import { ScreenContainer } from "@/components/screen-container";
import { useColors } from "@/hooks/use-colors";
import { useAuth } from "@/hooks/use-auth";
import { useColorScheme } from "@/hooks/use-color-scheme";
import { useState } from "react";

export default function ProfileScreen() {
  const colors = useColors();
  const { user, isAuthenticated, loading, logout } = useAuth();
  const colorScheme = useColorScheme();
  const [notificationsEnabled, setNotificationsEnabled] = useState(true);

  const handleLogout = () => {
    Alert.alert("Logout", "Are you sure you want to logout?", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Logout",
        style: "destructive",
        onPress: async () => {
          try {
            await logout();
          } catch (error) {
            Alert.alert("Error", "Failed to logout");
          }
        },
      },
    ]);
  };

  if (loading) {
    return (
      <ScreenContainer className="justify-center items-center">
        <ActivityIndicator color={colors.primary} size="large" />
      </ScreenContainer>
    );
  }

  if (!isAuthenticated) {
    return (
      <ScreenContainer className="justify-center items-center gap-4">
        <Text className="text-lg font-semibold text-foreground">Not Signed In</Text>
        <Text className="text-sm text-muted text-center">
          Sign in to view your profile and manage your posts
        </Text>
        <Pressable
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

  return (
    <ScreenContainer containerClassName="bg-background" className="p-0">
      <ScrollView contentContainerStyle={{ flexGrow: 1 }} className="flex-1">
        <View className="gap-6 p-4">
          <View className="gap-2">
            <Text className="text-2xl font-bold text-foreground">Profile</Text>
            <Text className="text-sm text-muted">Manage your account settings</Text>
          </View>

          <View
            style={{
              backgroundColor: colors.surface,
              borderRadius: 12,
              padding: 16,
              gap: 12,
            }}
          >
            <View>
              <Text className="text-xs text-muted uppercase font-semibold">Name</Text>
              <Text className="text-lg font-semibold text-foreground">
                {user?.name || "Anonymous User"}
              </Text>
            </View>
            <View>
              <Text className="text-xs text-muted uppercase font-semibold">Email</Text>
              <Text className="text-sm text-foreground">{user?.email || "No email"}</Text>
            </View>

          </View>

          <View className="gap-3">
            <Text className="text-sm font-semibold text-foreground">Your Activity</Text>
            <View className="flex-row gap-3">
              <View
                style={{
                  backgroundColor: colors.surface,
                  borderRadius: 8,
                  padding: 12,
                  flex: 1,
                  alignItems: "center",
                }}
              >
                <Text className="text-2xl font-bold text-primary">0</Text>
                <Text className="text-xs text-muted mt-1">Posts</Text>
              </View>
              <View
                style={{
                  backgroundColor: colors.surface,
                  borderRadius: 8,
                  padding: 12,
                  flex: 1,
                  alignItems: "center",
                }}
              >
                <Text className="text-2xl font-bold text-success">0</Text>
                <Text className="text-xs text-muted mt-1">Approved</Text>
              </View>
              <View
                style={{
                  backgroundColor: colors.surface,
                  borderRadius: 8,
                  padding: 12,
                  flex: 1,
                  alignItems: "center",
                }}
              >
                <Text className="text-2xl font-bold text-warning">0</Text>
                <Text className="text-xs text-muted mt-1">Pending</Text>
              </View>
            </View>
          </View>

          <View className="gap-3">
            <Text className="text-sm font-semibold text-foreground">Settings</Text>

            <View
              style={{
                backgroundColor: colors.surface,
                borderRadius: 8,
                padding: 12,
                flexDirection: "row",
                justifyContent: "space-between",
                alignItems: "center",
              }}
            >
              <View>
                <Text className="font-semibold text-foreground">Notifications</Text>
                <Text className="text-xs text-muted mt-1">
                  Get alerts for post validation results
                </Text>
              </View>
              <Switch
                value={notificationsEnabled}
                onValueChange={setNotificationsEnabled}
                trackColor={{ false: colors.border, true: colors.primary }}
              />
            </View>

            <View
              style={{
                backgroundColor: colors.surface,
                borderRadius: 8,
                padding: 12,
              }}
            >
              <Text className="font-semibold text-foreground">Appearance</Text>
              <Text className="text-xs text-muted mt-2">
                Current theme: {colorScheme || "auto"}
              </Text>
              <Text className="text-xs text-muted mt-1">
                Your device theme preference is automatically applied
              </Text>
            </View>
          </View>

          <Pressable
            onPress={handleLogout}
            style={({ pressed }) => [
              {
                backgroundColor: colors.error,
                paddingVertical: 12,
                borderRadius: 8,
                alignItems: "center",
                opacity: pressed ? 0.8 : 1,
              },
            ]}
          >
            <Text className="text-white font-semibold">Logout</Text>
          </Pressable>

          <View className="items-center gap-2 py-4">
            <Text className="text-xs text-muted">OraNewz v1.0.0</Text>
            <Text className="text-xs text-muted">Authentic Oracle News & Community</Text>
          </View>
        </View>
      </ScrollView>
    </ScreenContainer>
  );
}
