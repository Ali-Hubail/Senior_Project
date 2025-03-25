import { Ionicons } from "@expo/vector-icons";
import { View, Text, Image, Alert, TouchableOpacity } from "react-native";
import JoinButton from "./JoinButton";
import { api } from "@/lib/trpc-client";
import { useState } from "react";
import { router } from "expo-router";

export type Event = {
  isFull: boolean;
  id: string;
  title: string | null;
  description: string | null;
  eventDate: Date | null;
  location: string | null;
  capacity: number | null;
  cancellationDeadline: Date | null;
  eventImage: string | null;
  ownerImage: string | null;
};

type EventCardProps = {
  event: Event;
};

const EventCard = ({ event }: EventCardProps) => {
  const [isPending, setIsPending] = useState(false);
  const evt = event;

  const { data: userEvents } = api.events.getUserEvents.useQuery();

  const appliedEventIds = new Set(userEvents?.map((e) => e.userEventsId) || []);

  const { mutate } = api.events.joinEvent.useMutation({
    onSuccess: () => {
      setIsPending(false);
      Alert.alert("Success", "You have successfully joined the event");
    },
    onMutate: () => {
      setIsPending(true);
    },
    onError: (error) => {
      console.error(error);
      setIsPending(false);
      Alert.alert("Error", error.message);
    },
  });

  // Navigate to the new event-details page with the event id as a query parameter
  const handleCardPress = () => {
    router.push(`/(root)/(drawer)/(tabs)/(home)/event-details?id=${evt.id}`);
  };

  return (
    <TouchableOpacity
      onPress={handleCardPress}
      className="bg-white rounded-lg overflow-hidden shadow-md mx-4 my-2"
      activeOpacity={0.8}
    >
      {/* Event Image */}
      {evt.eventImage ? (
        <Image
          source={{ uri: evt.eventImage }}
          className="w-full h-48"
          resizeMode="cover"
        />
      ) : (
        <Image
          source={require("@/assets/images/favicon.png")}
          className="w-full h-48"
          resizeMode="cover"
        />
      )}

      {/* Event Details */}
      <View className="p-4">
        {/* Title */}
        <Text className="text-lg font-bold text-gray-900">
          {evt.title || "No Title"}
        </Text>

        {/* Description */}
        <Text className="text-sm text-gray-600 mt-1" numberOfLines={2}>
          {evt.description || "No Description"}
        </Text>

        {/* Container for Location, Date, and Join Button */}
        <View className="mt-3 flex-row justify-between items-center">
          <View className="mr-2">
            {/* Owner Image */}
            {evt.ownerImage ? (
              <Image
                source={{ uri: evt.ownerImage }}
                className="w-10 h-10 rounded-full bg-gray-300"
              />
            ) : (
              <Image
                source={require("@/assets/images/favicon.png")}
                className="w-10 h-10 rounded-full bg-gray-300"
              />
            )}
          </View>

          {/* Left Side: Location & Date */}
          <View className="flex-1 min-w-0">
            {/* Location */}
            <View className="flex-row items-center">
              <Ionicons name="location-outline" size={16} color="#6B7280" />
              <Text className="text-sm text-gray-500 ml-1 mr-4 truncate">
                {evt.location || "Location Unavailable"}
              </Text>
            </View>

            {/* Date */}
            <View className="flex-row items-center mt-1">
              <Ionicons name="calendar-outline" size={16} color="#6B7280" />
              <Text className="text-sm text-gray-500 ml-1 mr-4">
                {evt.eventDate
                  ? new Date(evt.eventDate).toDateString()
                  : "Date Unavailable"}
              </Text>
            </View>
          </View>

          {/* Right Side: Join Button */}
          <View className="ml-4">
            <JoinButton
              onPress={() => mutate({ eventID: evt.id })}
              isLoading={isPending}
              text="Join Event"
              disabled={evt.isFull || isPending}
              applied={appliedEventIds.has(evt.id)} // ✅ Disable if user has applied
            />
          </View>
        </View>
      </View>
    </TouchableOpacity>
  );
};

export default EventCard;
