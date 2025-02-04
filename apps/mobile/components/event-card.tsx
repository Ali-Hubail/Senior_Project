import { Ionicons } from "@expo/vector-icons";
import { View, TouchableOpacity, Text, Image } from "react-native";

const EventCard = () => {
  return (
    <View className="flex-row items-center border border-blue-300 rounded-2xl mx-4 my-2 bg-white p-4 ">
      {/* Event Image */}
      <Image
        source={require("/Users/alimohammed/Desktop/Senior Project/apps/mobile/assets/images/adaptive-icon.png")}
        className="w-24 h-24 rounded-lg"
        resizeMode="cover"
      />
      {/* Event Details */}
      <View className="flex-1 ml-4">
        <Text className="text-lg font-semibold">Competitive programming</Text>
        <Text className="text-sm text-gray-500">
          by <Text className="text-green-600 font-medium">CS Club</Text>
        </Text>
        <View className="flex-row items-center mt-2 gap-4">
          {/* Location */}
          <View className="flex-row items-center mt-2">
            <Ionicons name="location-outline" size={16} color="#6B7280" />
            <Text className="text-sm text-gray-500 ml-1">Room 101</Text>
          </View>
          {/* Date */}
          <View className="flex-row items-center mt-1">
            <Ionicons name="calendar-outline" size={16} color="#6B7280" />
            <Text className="text-sm text-gray-500 ml-1">March 15, 2024</Text>
          </View>
        </View>
        {/* Register Button */}
        <TouchableOpacity className="mt-4 bg-green-700 py-2 rounded-xl ">
          <Text className="text-center text-white font-semibold">
            Register Now
          </Text>
        </TouchableOpacity>
      </View>
    </View>
  );
};

export default EventCard;
