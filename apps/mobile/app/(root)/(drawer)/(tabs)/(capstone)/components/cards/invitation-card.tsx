import { View, Text, TouchableOpacity, ActivityIndicator } from "react-native";
import { api } from "@/lib/trpc-client";
import { useEffect } from "react";
import { router } from "expo-router";

interface invitation {
  id: string;
  title: string;
  // invitorName: string | null;
  // email: string;
  requested_at: Date;
}
const InvitationCard = ({
  setModalLoading,
  setModalVisible,
  setToastMessage,
  setToastVisible,
  setRejectConfirmed,
  setRejectedID,
  rejectedID,
  rejectConfirmed,
  invitation,
  userID,
}: {
  setModalLoading: React.Dispatch<React.SetStateAction<boolean>>;
  setModalVisible: React.Dispatch<React.SetStateAction<boolean>>;
  setToastMessage: React.Dispatch<React.SetStateAction<string>>;
  setToastVisible: React.Dispatch<React.SetStateAction<boolean>>;
  setRejectConfirmed: React.Dispatch<React.SetStateAction<boolean>>;
  setRejectedID: React.Dispatch<React.SetStateAction<string>>;
  rejectedID: string;
  rejectConfirmed: boolean;
  invitation: invitation;
  userID: string;
}) => {
  const utils = api.useUtils();
  const {
    mutate: acceptInvitation,
    data: apiData_acceptInvitationr,
    isPending: isLoading_acceptInvitation,
    isError: isError_acceptInvitation,
  } = api.capstone.approveInvitation.useMutation({
    onSuccess: (response) => {
      handleStatus(response.status);
    },
    onError: () => {
      setToastMessage("❌ Failed to accept invitation");
      setToastVisible(true);
      setTimeout(() => setToastVisible(false), 3000);
    },
  });
  const {
    mutate: rejectInvitation,
    data: apiData_rejectInvitation,
    isPending: isLoading_rejectInvitation,
    isError: isError_rejectInvitation,
  } = api.capstone.rejectInvitation.useMutation({
    onSuccess: (response) => {
      if (response.status === "error") {
        setToastMessage("❌ Failed to reject invitation");
        setModalVisible(false);
        setModalLoading(false);
        setToastVisible(true);
        setTimeout(() => setToastVisible(false), 3000);
      } else if (response.status === "success") {
        setToastMessage("✅ Invitation rejected successfully");
        setModalVisible(false);
        setModalLoading(false);
        setToastVisible(true);
        setTimeout(() => setToastVisible(false), 3000);
        utils.capstone.getInvitations.invalidate();
      }
    },
    onError: () => {
      setToastMessage("❌ Failed to reject invitation");
      setModalVisible(false);
      setModalLoading(false);
      setToastVisible(true);
      setTimeout(() => setToastVisible(false), 3000);
    },
  });
  function onAccept(userId: string, ideaId: string) {
    acceptInvitation({ ideaId: ideaId, userId: userId });
  }
  function onReject(userId: string, ideaId: string) {
    rejectInvitation({ ideaId: ideaId, userId: userId });
  }

  useEffect(() => {
    if (rejectConfirmed && rejectedID === invitation.id) {
      onReject(userID, invitation.id);
    }
    setRejectConfirmed(false);
  }, [rejectConfirmed]);

  const handleStatus = (status: string) => {
    let message = "";

    switch (status) {
      case "incomplete_profile":
        message =
          "❌ Your profile is incomplete. Please select a major in your profile before requesting to join.";
        break;
      case "not_in_capstone_program":
        message =
          "❌ You are not eligible for the capstone program. Your major is not part of the approved capstone program.";
        break;
      case "team_member":
        message =
          "❌ You are already a member of another capstone team. You cannot join multiple teams.";
        break;
      case "idea_owner":
        message =
          "❌ You already own an idea. You cannot join another team as a participant.";
        break;
      case "team_full":
        message =
          "❌ This team is full. The maximum allowed members (6) have already joined.";
        break;
      case "department_limit_reached":
        message =
          "❌ This team already has the maximum allowed number of members from your department.";
        break;
      case "success":
        message =
          "✅ Invitation accepted successfully.";
        utils.capstone.getInvitations.invalidate(); 
        router.push("../");
        break;
      default:
        message = "❌ Unknown error occurred.";
        break;
    }
    setToastMessage(message);
    setToastVisible(true);
    setTimeout(() => setToastVisible(false), 3000);
  }
  return (
    <View className="bg-white flex-row items-center p-4 pr-0 rounded-lg shadow-md mt-5 mr-5 mb-1 ml-5">
      {/* Student Info */}
      <View className="flex-1 mb-1">
        <Text className="text-lg font-semibold">{invitation.title}</Text>
        <Text className="text-gray-500">
          {invitation.requested_at.toISOString()}
        </Text>
      </View>

      <View className="flex-column items-center">
        {/* Action Buttons */}
        <TouchableOpacity
          className="bg-green-500 px-4 py-2 rounded-lg mr-2 mb-2"
          onPress={() => onAccept(userID, invitation.id)}
        >
          <Text className="text-white font-semibold">
            {isLoading_acceptInvitation ? <ActivityIndicator /> : "Accept"}
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          className="bg-red-500 px-4 py-2 rounded-lg mr-2"
          onPress={() => {
            setModalVisible(true);
            setRejectedID(invitation.id);
          }}
        >
          <Text className="text-white font-semibold">Reject</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
};

export default InvitationCard;
