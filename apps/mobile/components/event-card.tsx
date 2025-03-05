import { Ionicons } from "@expo/vector-icons";
import { View, Text, Image, Alert, TouchableOpacity } from "react-native";
import JoinButton from "./JoinButton";
import { api } from "@/lib/trpc-client";
import { useState } from "react";
import { router } from "expo-router"; // Import router from expo-router

export type Event = {
  isFull: boolean;
  id: string;
  title: string;
  description: string;
  eventDate: string;
  location: string;
  capacity: number;
  cancellationDeadline: string;
  clubImage: string;
};

type EventCardProps = {
  event: { Event: Event };
};

const EventCard = ({ event }: EventCardProps) => {
  const [isPending, setIsPending] = useState(false);
  const evt = event.Event;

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

  return (
    <TouchableOpacity
      className="bg-white rounded-lg overflow-hidden shadow-md mx-4 my-2"
      onPress={() =>
        router.push({
          pathname: "/(root)/(drawer)/(tabs)/(home)/(detaledPage)/ClubsEvent",
          params: { eventId: evt.id }, // Pass eventId as a parameter
        })
      }
      activeOpacity={0.9}
    >
      {/* Event Image */}
      <Image
        source={require("@/assets/images/favicon.png")}
        className="w-full h-48"
        resizeMode="cover"
      />

      {/* Event Details */}
      <View className="p-4">
        {/* Title */}
        <Text className="text-lg font-bold text-gray-900">{evt.title}</Text>

        {/* Description */}
        <Text className="text-sm text-gray-600 mt-1" numberOfLines={2}>
          {evt.description}
        </Text>

        {/* Container for Location, Date, and Join Button */}
        <View className="mt-3 flex-row justify-between items-center">
          <View className="mr-2">
            <Image
              source={
                evt.clubImage
                  ? { uri: evt.clubImage } // Use club image if available
                  : require("@/assets/images/favicon.png") // Use placeholder if null
              }
              className="w-10 h-10 rounded-full bg-gray-300"
            />
          </View>
          {/* Left Side: Location & Date (Wrapped properly) */}
          <View className="flex-1 min-w-0">
            {/* Location */}
            <View className="flex-row items-center">
              <Ionicons name="location-outline" size={16} color="#6B7280" />
              <Text className="text-sm text-gray-500 ml-1 mr-4 truncate">
                {evt.location}
              </Text>
            </View>

            {/* Date */}
            <View className="flex-row items-center mt-1">
              <Ionicons name="calendar-outline" size={16} color="#6B7280" />
              <Text className="text-sm text-gray-500 ml-1 mr-4">
                {new Date(evt.eventDate).toDateString()}
              </Text>
            </View>
          </View>

          {/* Right Side: Join Button (Always on the Top Right) */}
          <View className="ml-4">
            <JoinButton
              onPress={() => mutate({ eventID: evt.id })}
              isLoading={isPending}
              text="Join Event"
              disabled={evt.isFull || isPending}
            />
          </View>
        </View>
      </View>
    </TouchableOpacity>
  );
};

export default EventCard;