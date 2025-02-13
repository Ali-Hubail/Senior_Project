import { chirpSchema } from "@repo/validators";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Ionicons } from "@expo/vector-icons";
import { cn } from "@repo/ui/lib/utils";

import { authClient } from "@/lib/auth-client";
import {
  Alert,
  View,
  Text,
  Pressable,
  ActivityIndicator,
  ScrollView,
  TextInput,
  TouchableOpacity,
  Image,
  FlatList,
} from "react-native";
import { Redirect, Tabs } from "expo-router";
import { api } from "@/lib/trpc-client";
import EventCard from "@/components/event-card";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { events } from "@repo/db/schema";

// Get the device's screen width

const HomeScreen = () => {
  const { top } = useSafeAreaInsets();
  const { data: session } = authClient.useSession();

  const utils = api.useUtils();
  const {
    data: events,
    isPending: eventsPending,
    isError: eventsError,
  } = api.clubs.getAllEvents.useQuery();

  // if (!session) return <Redirect href="/(auth)/sign-in" />;
  // if (isPending) return <ActivityIndicator size="large" color="blue" />;
  // if (isError) return <Text>Error</Text>;
  return (
    <>
      <Tabs.Screen
        name="(home)"
        options={{
          headerShown: true,
          header: () => {
            return (
              <View
                style={{ backgroundColor: "white", paddingTop: top + 20 }}
                className="flex-row items-center justify-center gap-4"
              >
                <Ionicons
                  name="person-circle-outline"
                  size={48}
                  color="green"
                />
                <Ionicons
                  name="notifications-outline"
                  size={48}
                  color="black"
                />
                <View className="flex-col justify-center">
                  <Text className="text-black text-2xl">
                    <Text className="text-green-700">Welcome&nbsp;</Text>
                    {session?.user.name}
                  </Text>
                  <Text className="text-gray-400 text-xl">
                    What do you want to see today?
                  </Text>
                </View>
              </View>
            );
          },
        }}
      />
      <View className={"p-4"}>
        <View className="flex flex-row justify-between items-center">
          <Text className="text-2xl font-bold">Univeristy Events</Text>

          <TouchableOpacity>
            <Text className="text-green-700">See All</Text>
          </TouchableOpacity>
        </View>
        <View className="justify-center items-center">
          <Image
            source={require("@/assets/images/adaptive-icon.png")}
            className="w-80 h-80 rounded-lg "
            resizeMode="cover"
          />
        </View>
        <View className="flex flex-row justify-between items-center">
          <Text className="text-2xl font-bold">Clubs Events</Text>
          <TouchableOpacity>
            <Text className="text-green-700">See All</Text>
          </TouchableOpacity>
        </View>
        <FlatList
          data={events}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => <EventCard event={{ Event: item }} />}
          contentContainerStyle={{ paddingBottom: 20 }} // Optional padding for spacing
        />
      </View>
    </>
  );
};

export default HomeScreen;
