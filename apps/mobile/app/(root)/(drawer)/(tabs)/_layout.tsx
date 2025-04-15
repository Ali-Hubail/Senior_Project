import { router, Tabs } from "expo-router";
import Ionicons from "@expo/vector-icons/Ionicons";
import { TouchableOpacity, View, Text } from "react-native";

import { useSafeAreaInsets } from "react-native-safe-area-context";

const RootLayout = () => {
  const { top } = useSafeAreaInsets();
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: "#4CAF50", // Green color for active tab
        tabBarInactiveTintColor: "#9E9E9E", // Gray for inactive tabs
      }}
      backBehavior="history"
    >
      <Tabs.Screen
        name="(home)"
        options={{
          title: "Home",
          tabBarIcon: ({ color }) => (
            <Ionicons name="home-outline" size={24} color={color} />
          ),
        }}
      />
      <Tabs.Screen
        name="(clubs)"
        options={{
          title: "Clubs",
          tabBarIcon: ({ color }) => (
            <Ionicons name="grid-outline" size={24} color={color} />
          ),
        }}
      />
      <Tabs.Screen
        name="(profile)"
        options={{
          title: "Profile",
          headerShown: true,
          tabBarIcon: ({ color }) => (
            <Ionicons name="person-outline" size={24} color={color} />
          ),
        }}
      />
      <Tabs.Screen
        name="(capstone)"
        options={{
          title: "Capstone",
          headerShown: true,
          tabBarIcon: ({ color }) => (
            <Ionicons name="school-outline" size={24} color={color} />
          ),
          tabBarActiveTintColor: "#4CAF50", // Blue color for Capstone tab when active
        }}
      />
    </Tabs>
  );
};

export default RootLayout;
