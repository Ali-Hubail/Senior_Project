import { View, Text } from "react-native";
import MemberCard from "./member-card"; 
import { Member } from "../types";

const TOTAL_CARDS = 6; // Always show 6 cards

export default function MemberGrid({ members, onPress }: { members: Member[], onPress?: (userID: string) => void }) {
    const filledMembers = [...members];

    while (filledMembers.length < TOTAL_CARDS) {
        filledMembers.push({ id: `empty-${filledMembers.length}`, name: "Remain...", role: "", major: "" });
    }

    return (
        <View className="flex-row flex-wrap justify-center px-4">
            {filledMembers.map((member, index) => (
                <View key={member.id} className="w-1/3 p-2">
                    {member.name !== "Remain..." ? (
                        <MemberCard onPress={onPress} member={member} />
                    ) : (
                        <View className="bg-white shadow-lg rounded-xl items-center justify-center p-4 h-60 w-full">
                            <Text className="text-lg font-bold text-black">Remain...</Text>
                        </View>
                    )}
                </View>
            ))}
        </View>
    );
}