import { Ionicons } from "@expo/vector-icons";
import {
  View,
  Text,
  Image,
  Alert,
  TouchableOpacity,
  ActivityIndicator,
} from "react-native";
import { router } from "expo-router";
import { useState } from "react";
import { api } from "@/lib/trpc-client";

// Define the Event type similar to the original EventCard
export type EventData = {
  id: string;
  title: string | null;
  description: string | null;
  eventDate: Date | null;
  location: string | null;
  capacity: number | null;
  cancellationDeadline: Date | null;
  eventImage: string | null;
  ownerImage: string | null;
  isFull?: boolean;
};

type ViewEventProps = {
  event: {
    Event: EventData;
  };
  showCancel: boolean;
};

const ViewEvent = ({ event, showCancel }: ViewEventProps) => {
  const [isPending, setIsPending] = useState(false);
  const evt = event.Event;

  // Get utils first
  const utils = api.useUtils();

  // Cancel event mutation
  const { mutate: cancelMutation } = api.events.canceldAttendances.useMutation({
    onSuccess: () => {
      setIsPending(false);
      Alert.alert("Success", "You have successfully left the event");
      // Invalidate and refetch
      utils.events.upcomingUserEvents.invalidate();
    },
    onMutate: () => {
      setIsPending(true);
    },
    onError: (error: { message: string | undefined }) => {
      console.error(error);
      setIsPending(false);
      Alert.alert("Error", error.message);
    },
  });

  // Navigate to the event details page
  const handleCardPress = () => {
    router.push(`/(root)/(drawer)/(tabs)/(home)/event-details?id=${evt.id}`);
  };

  // Handle cancel event
  const handleCancelEvent = () => {
    Alert.alert("Leave Event", "Are you sure you want to leave this event?", [
      {
        text: "No",
        style: "cancel",
      },
      {
        text: "Yes",
        onPress: () => cancelMutation({ eventId: evt.id }),
      },
    ]);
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

        {/* Container for Location, Date, and Cancel Button */}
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

          {/* Right Side: Cancel Button (only shown for upcoming events) */}
          {showCancel && (
            <View className="ml-4">
              <TouchableOpacity
                onPress={handleCancelEvent}
                disabled={isPending}
                className={`px-4 py-2 rounded-full ${
                  isPending ? "bg-gray-400" : "bg-red-500"
                }`}
              >
                {isPending ? (
                  <ActivityIndicator size="small" color="#FFFFFF" />
                ) : (
                  <Text className="text-white font-medium text-sm">Cancel</Text>
                )}
              </TouchableOpacity>
            </View>
          )}
        </View>
      </View>
    </TouchableOpacity>
  );
};

export default ViewEvent;
