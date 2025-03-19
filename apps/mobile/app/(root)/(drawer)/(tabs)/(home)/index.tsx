// HomeScreen.tsx
import { View, Text, FlatList, TouchableOpacity } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { Tabs, useRouter } from "expo-router";

import { authClient } from "@/lib/auth-client";
import { api } from "@/lib/trpc-client";
import EventCard from "@/components/event-card";

const HomeScreen = () => {
  const { top } = useSafeAreaInsets();
  const { data: session } = authClient.useSession();
  const router = useRouter();

  const { data: events } = api.events.getAllEvents.useQuery();

  // If events have an eventType property, consider adding it to your Event type definition.
  const universityEvents = events?.filter(
    (event) => event.eventType !== "club",
  );
  const clubEvents = events?.filter((event) => event.eventType === "club");

  return (
    <View className="flex-1 bg-white">
      <Tabs.Screen
        name="(home)"
        options={{
          headerShown: true,
          header: () => (
            <View
              style={{ paddingTop: top }}
              className="bg-white px-4 flex-row items-center justify-between"
            >
              <View className="flex-row items-center space-x-2">
                <Ionicons
                  name="person-circle-outline"
                  size={32}
                  color="green"
                />
                <Ionicons
                  name="notifications-outline"
                  size={32}
                  color="black"
                />
              </View>
              <View className="flex-1 mx-2">
                <Text className="text-2xl">
                  <Text className="text-green-700">Welcome </Text>
                  {session?.user.name}
                </Text>
                <Text className="text-gray-400 text-lg">
                  What do you want to see today?
                </Text>
              </View>
              <TouchableOpacity
                onPress={() =>
                  router.push(
                    "/(root)/(drawer)/(tabs)/(home)/(user-event)/upcoming",
                  )
                }
              >
                <Ionicons name="calendar-outline" size={32} color="green" />
              </TouchableOpacity>
            </View>
          ),
        }}
      />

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
        <FlatList
          data={universityEvents}
          horizontal
          showsHorizontalScrollIndicator={true}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => (
            <View className="mr-2">
              <EventCard event={item} />
            </View>
          )}
        />
      </View>

      {/* Club Events Section */}
      <View className="flex-1">
        <View className="p-4">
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
        </View>
        <FlatList
          data={clubEvents}
          keyExtractor={(item) => item.id}
          showsVerticalScrollIndicator={true}
          renderItem={({ item }) => (
            <View className="mx-4 mb-4">
              <EventCard event={item} />
            </View>
          )}
          contentContainerStyle={{ paddingBottom: 20 }}
        />
      </View>
    </View>
  );
};

export default HomeScreen;
