import { View, Text, TouchableOpacity } from "react-native";
import MemberGrid from "./members-grid";
import { Member } from "../types";
import CustomModal from "./custom-modal";
import { useState } from "react";
import CustomToast from "./custom-toast";
import { api } from "@/lib/trpc-client";
import { router } from "expo-router";


export default function MembersDetails({members, ideaID}: {members: Member[], ideaID?: string}) {

    const utils = api.useUtils();

    const totalSlots = 6;
    const filledSlots = members?.length;

    const [modalVisible, setModalVisible] = useState(false);

    const [toastVisible, setToastVisible] = useState(false); 
    const [toastMessage, setToastMessage] = useState("");

    const [memberID, setMemberID] = useState("");   

    const handleRemove = (userID: string) => {
        setMemberID(userID);
        setModalVisible(true);
    };

    const modalMessage = "Are you sure you want to remove this member?";

    const removeConfirmation = () => {
        setModalVisible(false);
        console.log("ideaID: ", ideaID);    
        console.log("memberID: ", memberID);
        removeMember({capstoneId: ideaID!, userId: memberID});
    };

    const {
        mutate: removeMember,
        data: apiData_removeMember,
        isPending: isLoading_removeMember,
        isError: isError_removeMember,
    } = api.capstone.removeMember.useMutation({
        onSuccess: (response) => {
            if(response.status === "error") {
                setToastMessage("❌ Failed to remove member");
                setToastVisible(true);
                setTimeout(() => setToastVisible(false), 3000);
            }
            else if (response.status === "success") {
                utils.capstone.getAllIdeas.refetch();
                utils.capstone.getIdeaMembers.refetch(ideaID);
                setToastMessage("✅ Member removed successfully!");
                setToastVisible(true);
                setTimeout(() => setToastVisible(false), 3000);
            }
        },
        onError: () => {
            setToastMessage("❌ Failed to remove member");
            setToastVisible(true);
            setTimeout(() => setToastVisible(false), 3000);
        },
    });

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
        <View style={{ flex: 1 }}>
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
                <View>
                    <MemberGrid onPress={handleRemove} members={members} />
                    <CustomModal message={modalMessage} modalVisible={modalVisible} setModalVisible={setModalVisible} onConfirm={removeConfirmation}/>
                </View>
                
            )}
            {!ideaID && (
                <MemberGrid members={members} />
            )}
            <CustomToast
                visible={toastVisible}
                message={toastMessage}
                duration={3500}
                onHide={() => setToastVisible(false)}
            />
        </View>
    )
}