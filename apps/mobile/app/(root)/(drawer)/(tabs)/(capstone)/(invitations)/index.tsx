import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  RefreshControl,
} from "react-native";
import { useState } from "react";
import InvitationCard from "../components/cards/invitation-card";
import { api } from "../../../../../../lib/trpc-client";
import { authClient } from "@/lib/auth-client";
import { router } from "expo-router";
import CustomModal from "../components/custom-modal";
import CustomToast from "../components/custom-toast";
import { invitationPage_APIs } from "../apis";

interface invitation {
  id: string;
  title: string;
  //   invitorName: string | null;
  //   email: string;
  requested_at: Date;
}

export default function InvitationsScreen() {
  const utils = api.useUtils();
  const [refreshing, setRefreshing] = useState(false);
  const onRefresh = async () => {
    setRefreshing(true);
    await invitationPage_APIs(utils);
    setRefreshing(false);
  };

  const { data: session } = authClient.useSession();
  const userId = session!.user!.id;
  const [toastVisible, setToastVisible] = useState(false); // Controls the modal visibility
  const [toastMessage, setToastMessage] = useState(""); // Stores success/error message
  const [modalVisible, setModalVisible] = useState(false);
  const [modalLoading, setModalLoading] = useState(false);
  const [rejectedID, setRejectedID] = useState("");
  const modalMessage = "Are you sure you want to reject this request?";

  const [rejectConfirmed, setRejectConfirmed] = useState(false);

  const {
    data: apiData_Invitations,
    isPending: isLoading_Invitations,
    isError: isError_Invitations,
  } = api.capstone.getInvitations.useQuery(userId);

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
      case "already_requested":
        message =
          "⚠️ You have already requested to join this team. Please wait for approval.";
        break;
      case "request_successful":
        message =
          "✅ Your join request has been submitted successfully! It is now pending approval.";
        setTimeout(() => {
          router.push("../");
        }, 3500);
        break;
      case "error":
        message = "❌ An unexpected error occurred. Please try again later.";
        break;
      default:
        message = "❌ Unknown error occurred.";
        break;
    }

    setToastMessage(message);
    setToastVisible(true);
    setTimeout(() => setToastVisible(false), 3500);
  };

  const rejectConfirmation = () => {
    setRejectConfirmed(true);
    setModalLoading(true);
    // setModalVisible(false);
  };

  const content = () => {
    return (
      <View className="h-full">
        <ScrollView className="shadow-md">
          {/* Tabs Container */}

          {apiData_Invitations?.map((invitation, index) => (
            <TouchableOpacity
              activeOpacity={0.7}
              key={index}
              onPress={() => router.push(`./(projectPage)/${invitation.id}`)}
              className="mt-5"
            >
              <InvitationCard
                setModalLoading={setModalLoading}
                setModalVisible={setModalVisible}
                setToastMessage={setToastMessage}
                setToastVisible={setToastVisible}
                setRejectConfirmed={setRejectConfirmed}
                setRejectedID={setRejectedID}
                rejectedID={rejectedID}
                rejectConfirmed={rejectConfirmed}
                key={invitation.id}
                invitation={invitation}
                userID={userId.toString()}
              />
            </TouchableOpacity>
          ))}
        </ScrollView>
      </View>
    );
  };
  return (
    <View style={{ flex: 1 }}>
      <ScrollView
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
      >
        {content()}
        <CustomModal
          loading={modalLoading}
          message={modalMessage}
          modalVisible={modalVisible}
          setModalVisible={setModalVisible}
          onConfirm={rejectConfirmation}
        />
        <CustomToast
          visible={toastVisible}
          message={toastMessage}
          duration={3500}
          onHide={() => setToastVisible(false)}
        />
      </ScrollView>
    </View>
  );
}
