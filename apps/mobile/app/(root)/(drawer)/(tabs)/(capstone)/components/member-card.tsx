import { View, Text, Image, TouchableOpacity } from "react-native";
import { Member } from "../types";  

export default function MemberCard({ member, onPress }: {member:Member, onPress?: (userID: string) => void}) {   

    const admin = member.role.toLowerCase() === "admin";

    const displayRole = member.role.toLowerCase() === "participant" ? "Member" : member.role;
    return (
        <View className="bg-white shadow-lg rounded-xl items-center h-64 p-4">
            <Text className="text-lg font-bold text-black text-center">{member.name}</Text>
            <Text className="text-sm text-gray-500">{member.major}</Text>
            <View className="w-20 h-20 bg-green-500 rounded-full flex items-center justify-center mt-3">
                <Image
                    source={{ uri: "https://via.placeholder.com/50" }}
                    className="w-12 h-12"
                />
            </View>
            {!onPress && (
                <View className="bg-green-500 px-4 py-1 mt-3 rounded-full">
                    <Text className="text-white  text-center text-sm font-semibold">{displayRole}</Text>
                </View>
            )}
            {onPress && !admin && (
                <TouchableOpacity
                    onPress={() => onPress(member.id!)}
                >
                    <View className="bg-[#B71C1C] px-4 py-1 mt-3 rounded-full">
                        <Text className="text-white  text-center text-sm font-semibold">Remove</Text>
                    </View>
                </TouchableOpacity>
                
            )}
        </View>
    );
}