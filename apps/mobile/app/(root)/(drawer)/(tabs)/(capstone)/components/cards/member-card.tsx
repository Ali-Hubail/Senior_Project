import { View, Text, Image, TouchableOpacity } from "react-native";
import { Member } from "../../types";
import Ionicons from "@expo/vector-icons/Ionicons";

export default function MemberCard({
  member,
  onPress,
}: {
  member: Member;
  onPress?: (userID: string) => void;
}) {
  const admin = member.role.toLowerCase() === "admin";

  const displayRole =
    member.role.toLowerCase() === "participant" ? "Member" : member.role;
  return (
    <View className="bg-white shadow-lg rounded-xl items-center h-60 p-4">
      <View className="w-16 h-16 rounded-full bg-emerald-100 justify-center items-center shadow-sm ">
        <Text className="text-2xl font-bold text-[#1ed87e]">
          {member.name?.[0] || "A"}
        </Text>
      </View>
      <Text className="text-md font-bold text-black text-center mt-3">
        {member.name}
      </Text>
      <View className="px-4 py-1 bg-emerald-50 rounded-lg mt-2">
        <Text className="text-[#1ed87e] font-medium">{member.major}</Text>
      </View>

      {/* <View className="w-20 h-20 border-2 border-green-500  rounded-full flex items-center justify-center mt-3">
        <Ionicons name="person" size={40} color="#4CAF50" />
      </View> */}
      {!onPress && (
        <View className="bg-green-500 px-4 py-1 mt-3 rounded-full">
          <Text className="text-white  text-center text-sm font-semibold">
            {displayRole}
          </Text>
        </View>
      )}
      {onPress && !admin && (
        <TouchableOpacity onPress={() => onPress(member.id!)}>
          <View className="bg-[#B71C1C] px-4 py-1 mt-3 rounded-full">
            <Text className="text-white  text-center text-sm font-semibold">
              Remove
            </Text>
          </View>
        </TouchableOpacity>
      )}
    </View>
  );
}
