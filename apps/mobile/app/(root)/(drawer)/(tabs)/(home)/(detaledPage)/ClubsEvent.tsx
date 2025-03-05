import { View, Text, Image, ScrollView, ActivityIndicator } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useLocalSearchParams } from "expo-router";
import { api } from "@/lib/trpc-client";
import { useEffect } from "react";


const ClubsEvent = () => {
  const { eventId } = useLocalSearchParams();
  
  const { data: event, isLoading, error, refetch } = api.events.getEventById.useQuery(
    { id: eventId },
    {
      enabled: !!eventId, // Ensure query runs only if eventId is available
      retry: 1, // Retry once before failing
    }
  );

  useEffect(() => {
    if (eventId) {
      refetch();
    }
  }, [eventId]);

  if (isLoading) 
    return (
      <View className="flex-1 justify-center items-center">
        <ActivityIndicator size="large" color="#6B7280" />
      </View>
    );
  

  return (
    <ScrollView className="flex-1 bg-white">
      {/* Event Image */}
      <Image
        source={event?.clubImage ? { uri: event.clubImage } : require("@/assets/images/favicon.png")}
        className="w-full h-64"
        resizeMode="cover"
      />
      
      {/* Event Details */}
      <View className="p-4">
        {/* Title */}
        <Text className="text-2xl font-bold text-gray-900">{event?.title}</Text>

        {/* Description */}
        <Text className="text-md text-gray-600 mt-2">{event?.description}</Text>
        
        {/* Location & Date */}
        <View className="mt-4">
          <View className="flex-row items-center mb-2">
            <Ionicons name="location-outline" size={20} color="#6B7280" />
            <Text className="text-md text-gray-500 ml-2 flex-1" numberOfLines={1} ellipsizeMode="tail">{event?.location}</Text>
          </View>
          <View className="flex-row items-center">
            <Ionicons name="calendar-outline" size={20} color="#6B7280" />
            <Text className="text-md text-gray-500 ml-2">
              {event?.eventDate ? new Date(event.eventDate).toDateString() : "Date not available"}
            </Text>
          </View>
        </View>
      </View>
    </ScrollView>
  );
};

export default ClubsEvent;
