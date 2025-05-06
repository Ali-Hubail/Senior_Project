// HomeScreen.tsx
import {
  View,
  Text,
  TouchableOpacity,
  Animated,
  ScrollView,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { Tabs, useRouter } from "expo-router";
import { useRef } from "react";

import { authClient } from "@/lib/auth-client";
import { api } from "@/lib/trpc-client";
import EventCard from "@/components/event-card";

// Adjusted for working with existing navbar
const HEADER_MAX_HEIGHT = 80; // Reduced maximum height of the welcome header
const HEADER_MIN_HEIGHT = 0; // Minimum height of the header when scrolled
const HEADER_SCROLL_DISTANCE = HEADER_MAX_HEIGHT - HEADER_MIN_HEIGHT;

const HomeScreen = () => {
  const { top } = useSafeAreaInsets();
  const { data: session } = authClient.useSession();
  const router = useRouter();

  const scrollY = useRef(new Animated.Value(0)).current;
  const scrollViewRef = useRef(null);

  const { data: events } = api.events.getAllEvents.useQuery();

  // If events have an eventType property, consider adding it to your Event type definition.
  const universityEvents = events?.filter(
    (event) => event.eventType !== "club",
  );
  const clubEvents = events?.filter((event) => event.eventType === "club");

  // Calculate header height based on scroll position
  const headerHeight = scrollY.interpolate({
    inputRange: [0, HEADER_SCROLL_DISTANCE],
    outputRange: [HEADER_MAX_HEIGHT, HEADER_MIN_HEIGHT],
    extrapolate: "clamp",
  });

  // Calculate header opacity based on scroll position
  const headerOpacity = scrollY.interpolate({
    inputRange: [0, HEADER_SCROLL_DISTANCE / 2, HEADER_SCROLL_DISTANCE],
    outputRange: [1, 0.5, 0],
    extrapolate: "clamp",
  });

  return (
    <View className="flex-1 bg-white">
      <Tabs.Screen
        name="(home)"
        options={{
          headerShown: true,
          header: () => <View style={{ height: 0 }} />,
        }}
      />

      {/* Animated Welcome Header - This will collapse on scroll */}
      <Animated.View
        style={{
          height: headerHeight,
          opacity: headerOpacity,
          top: top - 36,
        }}
        className="bg-white px-4 flex-row items-center justify-between"
      >
        <View className="flex-row items-center space-x-2">
          <Ionicons name="person-circle-outline" size={32} color="green" />
        </View>
        <View className="flex-1 mx-2 py-4">
          <Text className="text-2xl">
            <Text className="text-green-700">Welcome </Text>
            {session?.user.name}
          </Text>
        </View>
        <TouchableOpacity
          onPress={() =>
            router.push("/(root)/(drawer)/(tabs)/(home)/(user-event)/upcoming")
          }
        >
          <Ionicons name="calendar-outline" size={32} color="green" />
        </TouchableOpacity>
      </Animated.View>

      {/* Main Content with Animated ScrollView */}
      <Animated.ScrollView
        ref={scrollViewRef}
        onScroll={Animated.event(
          [{ nativeEvent: { contentOffset: { y: scrollY } } }],
          { useNativeDriver: false },
        )}
        scrollEventThrottle={16} // for smooth animation
        className="flex-1"
      >
        {/* University Events Section */}
        <View className="p-4">
          <View className="flex-row justify-between items-center mb-2">
            <Text className="text-2xl font-bold">University Events</Text>
            <TouchableOpacity
              onPress={() =>
                router.push(
                  "/(root)/(drawer)/(tabs)/(home)/all-events?type=university",
                )
              }
            >
              <Text className="text-green-700">See All</Text>
            </TouchableOpacity>
          </View>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={true}
            className="mb-4"
          >
            {universityEvents?.map((item) => (
              <View key={item.id} className="mr-2 w-96 h-96">
                <EventCard event={item} />
              </View>
            ))}
          </ScrollView>
        </View>

        {/* Club Events Section */}
        <View className="flex-1 px-4 pb-8">
          <View className="flex-row justify-between items-center mb-2">
            <Text className="text-2xl font-bold">Club Events</Text>
            <TouchableOpacity
              onPress={() =>
                router.push(
                  "/(root)/(drawer)/(tabs)/(home)/all-events?type=club",
                )
              }
            >
              <Text className="text-green-700">See All</Text>
            </TouchableOpacity>
          </View>

          {clubEvents?.map((item) => (
            <View key={item.id} className="mb-4">
              <EventCard event={item} />
            </View>
          ))}
        </View>
      </Animated.ScrollView>
    </View>
  );
};

export default HomeScreen;
