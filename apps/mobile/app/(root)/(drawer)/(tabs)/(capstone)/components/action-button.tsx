import { TouchableOpacity, Text, View, ActivityIndicator } from "react-native";

interface ActionButtonProps {
  loading?: boolean;
  onPress: () => void;
  userStatus: string;
  full?: boolean;
}

export default function ActionButton({
  loading,
  onPress,
  userStatus,
  full,
}: ActionButtonProps) {
  if (userStatus === "owner") {
    return (
      <View className="items-center justify-center ml-6 mr-6 mt-2 mb-2">
        <TouchableOpacity
          className="bg-slate-500 py-3 w-full rounded-full flex items-center"
          onPress={onPress}
        >
          <Text className="text-white font-bold text-lg">Modify Idea</Text>
        </TouchableOpacity>
      </View>
    );
  } else if (userStatus === "owner-leave") {
    return (
      <View className="flex items-center justify-center ml-6 mr-6 mt-2 mb-4">
        <TouchableOpacity
          className="bg-[#B71C1C] w-full py-3 rounded-full flex items-center"
          onPress={onPress}
        >
          <Text className="text-white font-bold text-lg">
            {loading ? <ActivityIndicator /> : "Leave Team"}
          </Text>
        </TouchableOpacity>
      </View>
    );
  } else if (userStatus === "owner-delete") {
    return (
      <View className="flex items-center justify-center ml-6 mr-6 mt-2 mb-4">
        <TouchableOpacity
          className="bg-[#B71C1C] w-full py-3 rounded-full flex items-center"
          onPress={onPress}
        >
          <Text className="text-white font-bold text-lg">
            {loading ? <ActivityIndicator /> : "Delete Idea"}
          </Text>
        </TouchableOpacity>
      </View>
    );
  } else if (userStatus === "member") {
    return (
      <View className="flex items-center justify-center ml-6 mr-6 mt-2 mb-4">
        <TouchableOpacity
          className="bg-[#B71C1C] w-full py-3 rounded-full flex items-center"
          onPress={onPress}
        >
          <Text className="text-white font-bold text-lg">
            {loading ? <ActivityIndicator /> : "Leave Team"}
          </Text>
        </TouchableOpacity>
      </View>
    );
  } else {
    return (
      <View className="flex items-center justify-center ml-6 mr-6 mt-2 mb-4">
        {!full! && (
          <TouchableOpacity
            className="bg-green-500 w-full py-3 rounded-full flex items-center"
            onPress={onPress}
          >
            <Text className="text-white font-bold text-lg">
              {loading ? <ActivityIndicator /> : "Request to Join Team"}
            </Text>
          </TouchableOpacity>
        )}
        {full! && (
          <TouchableOpacity
            className="bg-[#B71C1C] w-full py-3 rounded-full flex items-center"
            disabled
            onPress={onPress}
          >
            <Text className="text-white font-bold text-lg">Full</Text>
          </TouchableOpacity>
        )}
      </View>
    );
  }
}
