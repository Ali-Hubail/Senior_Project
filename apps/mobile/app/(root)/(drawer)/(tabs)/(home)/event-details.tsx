"use client";
import {
  View,
  Text,
  Image,
  Pressable,
  ActivityIndicator,
  Alert,
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { ArrowLeft, Calendar, Clock, MapPin, Users } from "lucide-react-native";
import { useLocalSearchParams, router } from "expo-router";
import { api } from "@/lib/trpc-client";
import JoinButton from "@/components/JoinButton"; // Adjust the import path as necessary

export default function EventDetails() {
  const { id } = useLocalSearchParams() as { id: string };
  const {
    data: event,
    isLoading,
    error,
  } = api.events.getEventById.useQuery({ id });

  // Example join handler. Replace with your actual joining logic.
  const handleJoinEvent = () => {
    // Your join event API call or navigation logic goes here.
    Alert.alert("Joined", "You have successfully joined the event!");
  };

  if (isLoading)
    return (
      <View className="flex-1 items-center justify-center">
        <ActivityIndicator size="large" color="#10b981" />
      </View>
    );

  if (error || !event)
    return (
      <View className="flex-1 items-center justify-center p-4">
        <Text className="text-red-500 text-lg">
          Error loading event details.
        </Text>
        <Pressable
          onPress={() => router.back()}
          className="mt-6 bg-emerald-500 py-3 px-6 rounded-md"
        >
          <Text className="text-white text-lg">Go Back</Text>
        </Pressable>
      </View>
    );

  return (
    <LinearGradient colors={["#ecfdf5", "#ffffff"]} className="flex-1">
      <View className="flex flex-col min-h-screen">
        {/* Header Image */}
        <View className="relative w-full">
          <Image
            source={{
              uri:
                event.eventImage ||
                "https://hebbkx1anhila5yf.public.blob.vercel-storage.com/image-sKQq9YXNdD4ieROVACkjjIQfATHuVo.png",
            }}
            style={{ height: 250 }}
            className="w-full"
            resizeMode="cover"
          />
          {/* Back Button */}
          <Pressable
            onPress={() => router.back()}
            className="absolute top-20 left-4 bg-white/80 p-3 rounded-full shadow-md"
          >
            <ArrowLeft size={20} color="#065f46" />
          </Pressable>
        </View>

        {/* Content Card */}
        <View className="relative -mt-6 rounded-t-3xl bg-white shadow-lg flex-1 z-10">
          <View className="px-6 pt-8 pb-24">
            {/* Title Section */}
            <View className="items-center mb-8">
              <Text className="text-3xl font-bold text-emerald-800 mb-2">
                {event.title || "No Title"}
              </Text>
              <Text className="text-xl text-emerald-600 font-medium mb-4">
                {event.ownerName || ""}
              </Text>
              <View className="w-20 h-1 bg-emerald-500 rounded-full" />
            </View>

            {/* Project Description */}
            <View className="mb-8">
              <Text className="mb-4 text-gray-700">
                {event.description ||
                  "This project aims to develop a comprehensive air purification system for indoor environments."}
              </Text>
              <Text className="text-xl font-semibold text-emerald-700 mb-3">
                Key Features:
              </Text>
            </View>

            {/* Event Details */}
            <View className="bg-emerald-50 rounded-xl p-5 mb-8">
              <View className="flex-row items-center space-x-3 mb-3">
                <View className="bg-emerald-100 p-2 rounded-full">
                  <MapPin size={20} color="#047857" />
                </View>
                <View>
                  <Text className="text-sm text-emerald-600 font-medium">
                    Location
                  </Text>
                  <Text className="text-gray-800 font-medium">
                    {event.location || "Location Unavailable"}
                  </Text>
                </View>
              </View>

              <View className="flex-row items-center space-x-3 mb-3">
                <View className="bg-emerald-100 p-2 rounded-full">
                  <Clock size={20} color="#047857" />
                </View>
                <View>
                  <Text className="text-sm text-emerald-600 font-medium">
                    Time
                  </Text>
                  <Text className="text-gray-800 font-medium">7-8 pm</Text>
                </View>
              </View>

              <View className="flex-row items-center space-x-3 mb-3">
                <View className="bg-emerald-100 p-2 rounded-full">
                  <Calendar size={20} color="#047857" />
                </View>
                <View>
                  <Text className="text-sm text-emerald-600 font-medium">
                    Date
                  </Text>
                  <Text className="text-gray-800 font-medium">
                    {event.eventDate
                      ? new Date(event.eventDate).toDateString()
                      : "Date Unavailable"}
                  </Text>
                </View>
              </View>

              <View className="flex-row items-center space-x-3">
                <View className="bg-emerald-100 p-2 rounded-full">
                  <Users size={20} color="#047857" />
                </View>
                <View>
                  <Text className="text-sm text-emerald-600 font-medium">
                    Eligibility
                  </Text>
                  <Text className="text-gray-800 font-medium">
                    For all students
                  </Text>
                </View>
              </View>
            </View>

            {/* Join Button using JoinButton */}
            <View className="items-center">
              <JoinButton
                onPress={handleJoinEvent}
                isLoading={false} // Replace with your real loading state if applicable
                text="Join Now"
                alertMessage="Are you sure you want to join this event?"
                // Optionally, add disabled or applied props if needed
              />
            </View>
          </View>
        </View>

        {/* Bottom Navigation Indicator */}
        <View className="absolute bottom-6 left-0 right-0 items-center">
          <View className="w-10 h-1 bg-gray-800 rounded-full" />
        </View>
      </View>
    </LinearGradient>
  );
}
