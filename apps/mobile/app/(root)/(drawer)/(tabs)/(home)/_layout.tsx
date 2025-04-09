// apps/mobile/app/(clubs)/_layout.tsx (or wherever your clubs Layout is defined)
import { Stack } from "expo-router";

const Layout = () => {
  return (
    <Stack
      screenOptions={{
        headerShown: false, // Hide the default header for all screens
      }}
    >
      <Stack.Screen
        name="index"
        // If you want a custom header for the index screen, add it in the screen itself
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
