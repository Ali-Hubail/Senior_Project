import { Ionicons } from "@expo/vector-icons";
import { View, TouchableOpacity, Text, Image } from "react-native";
import JoinButton from "./JoinButton";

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
};

const EventCard = ({ event }: EventCardProps) => {
  // Destructure the inner "Event" object which holds the actual event data.
  const evt = event.Event;

  // Format the event date (assumes evt.eventDate is a valid date string)
  const formattedDate = new Date(evt.eventDate).toLocaleDateString();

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
        <JoinButton onPress={() => console.log("Joining event", evt.id)} />
      </View>
    </View>
  );
};

export default EventCard;
