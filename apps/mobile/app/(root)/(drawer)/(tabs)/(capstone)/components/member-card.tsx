import { View, Text, Image } from "react-native";
import { Member } from "../types";  

interface MemberCardProps {
    member: Member;
}

export default function MemberCard({ member }: MemberCardProps) {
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
            <View className="bg-green-500 px-4 py-1 mt-3 rounded-full">
                <Text className="text-white  text-center text-sm font-semibold">{displayRole}</Text>
            </View>
        </View>
    );
}


