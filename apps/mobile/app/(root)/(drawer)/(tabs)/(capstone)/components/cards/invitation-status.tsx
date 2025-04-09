import {
  View,
  Text,
  Image,
  TouchableOpacity,
  ActivityIndicator,
} from "react-native";
import { api } from "@/lib/trpc-client";
import { useEffect } from "react";
import { set } from "react-hook-form";
import Ionicons from "@expo/vector-icons/Ionicons";
import { invitationPage_APIs } from "../../apis";

interface invitationStatus {
  id: string;
  name: string;
  major: string | null;
  status: string;
  requested_at: Date;
}
const InvitationStatus = ({
  setModalLoading,
  setModalVisible,
  setToastMessage,
  setToastVisible,
  setRejectConfirmed,
  setRejectedID,
  rejectedID,
  rejectConfirmed,
  invitation,
  ideaID,
}: {
  setModalLoading: React.Dispatch<React.SetStateAction<boolean>>;
  setModalVisible: React.Dispatch<React.SetStateAction<boolean>>;
  setToastMessage: React.Dispatch<React.SetStateAction<string>>;
  setToastVisible: React.Dispatch<React.SetStateAction<boolean>>;
  setRejectConfirmed: React.Dispatch<React.SetStateAction<boolean>>;
  setRejectedID: React.Dispatch<React.SetStateAction<string>>;
  rejectedID: string;
  rejectConfirmed: boolean;
  invitation: invitationStatus;
  ideaID: string;
}) => {
  const utils = api.useUtils();

  const {
    mutate: cancelInvitation,
    data: apiData_cancelInvitation,
    isPending: isLoading_cancelInvitation,
    isError: isError_cancelInvitation,
  } = api.capstone.cancelInvitation.useMutation({
    onSuccess: (response) => {
      if (response.status === "error") {
        setToastMessage("❌ Failed to cancel invitation");
        setModalVisible(false);
        setModalLoading(false);
        setToastVisible(true);
        setTimeout(() => setToastVisible(false), 3000);
      } else if (response.status === "success") {
        setToastMessage("✅ Invitation cancelled successfully");
        setModalVisible(false);
        setModalLoading(false);
        setToastVisible(true);
        setTimeout(() => setToastVisible(false), 3000);
        utils.capstone.getOwnerInvitations.invalidate();
        utils.capstone.getInvitations.invalidate();
      }
    },
    onError: () => {},
  });

  function onCancelInvitation() {
    cancelInvitation({ userId: invitation.id, ideaId: ideaID });
  }

  useEffect(() => {
    if (rejectConfirmed && rejectedID === invitation.id) {
      onCancelInvitation();
    }
    setRejectConfirmed(false);
  }, [rejectConfirmed]);

  return (
    <TouchableOpacity
      activeOpacity={0.7}
      onPress={() => console.log("Request Card Pressed")}
    >
      <View className="bg-white rounded-3xl shadow-md mx-4 p-4 mb-6">
        <View className="flex-row items-center">
          <View className="w-16 h-16 rounded-full bg-emerald-100 justify-center items-center shadow-sm">
            <Text className="text-2xl font-bold text-[#1ed87e]">
              {invitation.name?.[0] || "A"}
            </Text>
          </View>

          <View className="flex-1 ml-4">
            <Text className="text-lg font-semibold text-gray-800">
              {invitation.name || "User"}
            </Text>

            <View className="px-2 py-2 rounded-lg ">
              <Text className="text-[#1ed87e] font-medium">
                {invitation.major}
              </Text>
            </View>
          </View>
          <View>
            {invitation.status === "pending" && (
              <View className="bg-[#FEB600] px-4 py-2 rounded-lg mr-2">
                <Text className="text-white font-semibold">Pending</Text>
              </View>
            )}

            {invitation.status === "approved" && (
              <View className="bg-green-500 px-4 py-2 rounded-lg mr-2">
                <Text className="text-white font-semibold">Approved</Text>
              </View>
            )}

            {invitation.status === "rejected" && (
              <View className="bg-red-500 px-4 py-2 rounded-lg mr-2">
                <Text className="text-white font-semibold">Rejected</Text>
              </View>
            )}
            {invitation.status === "canceled" && (
              <View className="bg-red-500 px-4 py-2 rounded-lg mr-2">
                <Text className="text-white font-semibold">Canceled</Text>
              </View>
            )}

            {invitation.status === "removed" && (
              <View className="bg-red-500 px-4 py-2 rounded-lg mr-2">
                <Text className="text-white font-semibold">Removed</Text>
              </View>
            )}

            {invitation.status === "pending" && (
              <TouchableOpacity
                className="bg-red-500 px-4 py-2 rounded-lg mr-2 mt-1"
                onPress={() => {
                  setModalVisible(true);
                  setRejectedID(invitation.id);
                }}
              >
                <Text className="text-white font-semibold">Cancel</Text>
              </TouchableOpacity>
            )}
          </View>
        </View>
      </View>
    </TouchableOpacity>
  );
};

export default InvitationStatus;
