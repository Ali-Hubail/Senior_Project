import { Ionicons } from "@expo/vector-icons";
import {
  View,
  TouchableOpacity,
  Text,
  Image,
  Alert,
  Pressable,
} from "react-native";
import JoinButton from "./JoinButton";
import { api } from "@/lib/trpc-client";
import { useState } from "react";
import { set } from "react-hook-form";

// Define the event type for reference (optional)
export type Event = {
  id: string;
  title: string;
  description: string;
  eventDate: string; // ISO date string
  location: string;
  capacity: number;
  cancellationDeadline: string; // ISO date string
};

// Define the prop type such that the event prop has an "Event" property of any type
type EventCardProps = {
  event: { Event: any };
  showCancel: boolean;
};

const ViewEvent = ({ event, showCancel }: EventCardProps) => {
  // Destructure the inner "Event" object which holds the actual event data.
  const [isPending, setIsPending] = useState(false);
  const evt = event.Event;
  const utils = api.useUtils();

  // Format the event date (assumes evt.eventDate is a valid date string)
  const formattedDate = new Date(evt.eventDate).toLocaleDateString();
  const { mutate } = api.events.canceldAttendances.useMutation({
    onSuccess: () => {
      setIsPending(false);
      utils.events.upcomingUserEvents.invalidate();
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
  return (
    <View className="flex-row items-center border border-blue-300 rounded-2xl mx-4 my-2 bg-white p-4">
      {/* Event Image */}
      <Image
        source={require("@/assets/images/favicon.png")}
        className="w-2 h-2"
        resizeMode="contain"
      />
      {/* Event Details */}
      <View className="flex-1 ml-4">
        <Text className="text-lg font-semibold">{evt.title}</Text>
        <Text className="text-sm text-gray-500">{evt.description}</Text>
        <View className="flex-row items-center mt-2 gap-4">
          {/* Location */}
          <View className="flex-row items-center">
            <Ionicons name="location-outline" size={16} color="#6B7280" />
            <Text className="text-sm text-gray-500 ml-1">{evt.location}</Text>
          </View>
          {/* Date */}
          <View className="flex-row items-center">
            <Ionicons name="calendar-outline" size={16} color="#6B7280" />
            <Text className="text-sm text-gray-500 ml-1">{formattedDate}</Text>
          </View>
        </View>
        {/* Register Button */}

        {showCancel && (
          <Pressable
            onPress={() => {
              mutate({ eventId: evt.id });
            }}
            className="rounded-xl w-44 bg-red-600 p-2 m-4 justify-end items-center self-end"
          >
            <Text className="text-white">
              {isPending ? "Loading..." : "Cancel"}
            </Text>
          </Pressable>
        )}
      </View>
    </View>
  );
};

export default ViewEvent;
