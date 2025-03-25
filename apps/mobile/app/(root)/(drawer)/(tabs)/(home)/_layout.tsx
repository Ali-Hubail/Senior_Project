import { cn } from "@/lib/utils";
import { router, Stack } from "expo-router";
import { SafeAreaView, View, Pressable, Text } from "react-native";

const Layout = () => {
  return (
    <Stack screenOptions={{ headerShown: true, title: "clubs" }}>
      <Stack.Screen
        name="index"
        options={{
          headerShown: false,
        }}
      />
      <Stack.Screen
        name="(user-event)"
        options={{
          presentation: "modal",
        }}
      />
      <Stack.Screen
        name="event-details"
        options={{
          presentation: "modal",
        }}
      />
    </Stack>
  );
};

export default Layout;
