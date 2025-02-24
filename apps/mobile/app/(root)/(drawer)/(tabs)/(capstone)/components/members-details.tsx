import { View, Text, TouchableOpacity } from "react-native";
import MemberGrid from "./members-grid";
import { Member } from "../types";


export default function MembersDetails({members, ideaID}: {members: Member[], ideaID?: string}) {

    const totalSlots = 6;
    const filledSlots = members?.length;

    const handleRemove = (userID: string) => {
        console.log("Remove user with ID: ", userID);
    };

    const getStudentColor = (memberIndex: string): string => {
        const parsedIndex = parseInt(memberIndex, 10); // Convert string to number
    
        // Gradient from green to dark red
        const colors = [
          "#C7EA46", // Light Green (1/6)
          "#A3D65C", // Greenish Yellow (2/6)
          "#F2F273", // Yellow (3/6)
          "#F2C573", // Orange (4/6)
          "#EF9A9A", // Light Red (5/6)
          "#B71C1C", // Dark Red (6/6)
        ];
    
        if (parsedIndex >= 1 && parsedIndex <= 6) {
            return colors[parsedIndex - 1];
        }
        return "transparent"; // Default color if out of range
    };

    return (
        <View className="">
            <View className="flex-row items-center justify-between px-6">
                <Text className="text-lg text-center font-bold mb-2">Our Team</Text>
                <View
                    className="h-8 rounded-full flex items-center justify-center"
                    style={{
                        backgroundColor: getStudentColor(filledSlots.toString()),
                        paddingHorizontal: 10, // optional, for better spacing
                    }}
                >
                    <Text className="text-white font-bold text-lg">
                        {filledSlots}/{totalSlots}
                    </Text>
                </View>
            </View>
            {ideaID && (
                <MemberGrid onPress={handleRemove} members={members} />
            )}
            {!ideaID && (
                <MemberGrid members={members} />
            )}
        </View>
    )
}