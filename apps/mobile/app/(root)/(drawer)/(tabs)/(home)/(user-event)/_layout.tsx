"use client";

import { cn } from "@/lib/utils";
import { Stack, usePathname, Link } from "expo-router";
import {
  View,
  Pressable,
  Text,
  Animated,
  useWindowDimensions,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { useEffect, useRef } from "react";

const Layout = () => {
  const pathname = usePathname();
  const { width } = useWindowDimensions();

  // Extract just the last segment of the pathname
  const currentTab = pathname.split("/").pop();

  // Define our paths
  const previousPath = "/(root)/(drawer)/(tabs)/(home)/(user-event)/previous";
  const upcomingPath = "/(root)/(drawer)/(tabs)/(home)/(user-event)/upcoming";

  // Animation values
  const tabPosition = useRef(
    new Animated.Value(currentTab === "previous" ? 0 : 1),
  ).current;

  // Update animation when tab changes
  useEffect(() => {
    Animated.spring(tabPosition, {
      toValue: currentTab === "previous" ? 0 : 1,
      useNativeDriver: true,
      friction: 8,
      tension: 50,
    }).start();
  }, [currentTab]);

  // Custom header component
  const CustomHeader = () => {
    // Calculate tab width (accounting for padding)
    const tabWidth = (width - 32) / 2; // 32 = horizontal padding (16 * 2)

    // Calculate translateX based on tab position
    const translateX = tabPosition.interpolate({
      inputRange: [0, 1],
      outputRange: [0, tabWidth],
    });

    return (
      <SafeAreaView className="bg-gray-50 dark:bg-gray-900">
        <View className="px-4 pt-4 pb-2">
          {/* Title */}
          <View className="mb-4">
            <Text className="text-2xl font-bold text-gray-900 dark:text-white">
              My Events
            </Text>
            <Text className="text-sm text-gray-500 dark:text-gray-400">
              View and manage your event schedule
            </Text>
          </View>

          {/* Tab Navigation - Always visible */}
          <View className="flex-row bg-gray-200 dark:bg-gray-800 rounded-full p-1 mb-2 relative">
            {/* Animated background for selected tab */}
            <Animated.View
              style={{
                position: "absolute",
                top: 4,
                left: 4,
                width: tabWidth - 8, // Account for padding
                height: "85%",
                backgroundColor: "white",
                borderRadius: 9999,
                transform: [{ translateX }],
                shadowColor: "#000",
                shadowOffset: { width: 0, height: 1 },
                shadowOpacity: 0.1,
                shadowRadius: 1,
                elevation: 2,
              }}
            />

            <Link href={previousPath} asChild>
              <Pressable className="flex-1 flex-row items-center justify-center py-2 px-4 rounded-full">
                <Ionicons
                  name="time-outline"
                  size={18}
                  color={currentTab === "previous" ? "#10b981" : "#9ca3af"}
                  style={{ marginRight: 6 }}
                />
                <Text
                  className={cn(
                    "font-medium",
                    currentTab === "previous"
                      ? "text-gray-900 dark:text-white"
                      : "text-gray-600 dark:text-gray-400",
                  )}
                >
                  Previous
                </Text>
              </Pressable>
            </Link>

            <Link href={upcomingPath} asChild>
              <Pressable className="flex-1 flex-row items-center justify-center py-2 px-4 rounded-full">
                <Ionicons
                  name="calendar-outline"
                  size={18}
                  color={currentTab === "upcoming" ? "#10b981" : "#9ca3af"}
                  style={{ marginRight: 6 }}
                />
                <Text
                  className={cn(
                    "font-medium",
                    currentTab === "upcoming"
                      ? "text-gray-900 dark:text-white"
                      : "text-gray-600 dark:text-gray-400",
                  )}
                >
                  Upcoming
                </Text>
              </Pressable>
            </Link>
          </View>

          {/* Optional: Filter Button */}
        </View>
      </SafeAreaView>
    );
  };

  return (
    <Stack
      screenOptions={{
        headerShown: true,
        animation: "none",
        header: () => <CustomHeader />, // Always show our custom header
      }}
    >
      <Stack.Screen name="upcoming" />
      <Stack.Screen name="previous" />
      {/* Add this line to handle event detail screens */}
      <Stack.Screen name="[id]" options={{ headerShown: true }} />
      {/* Add any other screens that might be part of this navigation group */}
    </Stack>
  );
};

export default Layout;
