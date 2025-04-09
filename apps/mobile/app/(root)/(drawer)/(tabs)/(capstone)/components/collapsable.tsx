import { useState } from "react";
import { View, Text, TouchableOpacity, StyleSheet } from "react-native";
import { Feather } from "@expo/vector-icons";
import RequestCard from "./cards/request-card";
import { router, useLocalSearchParams } from "expo-router";
import CustomModal from "./custom-modal";
import CustomToast from "./custom-toast";
import InvitationStatus from "./cards/invitation-status";

interface CollapsableProps {
  cardName: string;
  cardIcon: string;
  array: any;
}

interface Request {
  id: string;
  name: string;
  major: string | null;
  email: string;
  requested_at: Date;
}

interface invitationStatus {
  id: string;
  name: string;
  major: string | null;
  status: string;
  requested_at: Date;
}

export default function Collapsable({
  cardName,
  cardIcon,
  array,
}: CollapsableProps) {
  const { id } = useLocalSearchParams();
  const [showFilters, setShowFilters] = useState(false);
  const color = showFilters ? "#000" : "#555"; // Define the color variable

  const [toastVisible, setToastVisible] = useState(false); // Controls the modal visibility
  const [toastMessage, setToastMessage] = useState(""); // Stores success/error message
  const [modalVisible, setModalVisible] = useState(false);
  const [modalLoading, setModalLoading] = useState(false);
  const [rejectedID, setRejectedID] = useState("");
  const [loading, setLoading] = useState(true);
  const modalMessage = "Are you sure you want to reject this request?";

  const [rejectConfirmed, setRejectConfirmed] = useState(false);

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
  };

  const content = () => {
    return (
      <View style={styles.container}>
        <TouchableOpacity
          onPress={() => setShowFilters(!showFilters)}
          style={[
            styles.filterToggle,
            {
              shadowColor: "#000",
              shadowOffset: { width: 0, height: 5 },
              shadowOpacity: 0.1,
              shadowRadius: 10,
              elevation: 5,
            },
            showFilters
              ? { backgroundColor: "#d1fae5" }
              : { backgroundColor: "white" },
          ]}
        >
          <View className="flex flex-row items-center">
            <Feather name="inbox" size={20} color={color} />
            <Text className="text-lg text-center font-bold ml-3">
              {cardName}
            </Text>
            <Feather
              name="chevron-down"
              size={20}
              color={color}
              style={[
                styles.filterToggleIcon,
                showFilters && styles.filterToggleIconRotated,
              ]}
            />
          </View>
          <View
            className="h-8  rounded-full flex items-center justify-center bg-green-500 mb-2"
            style={{
              paddingHorizontal: 10,
            }}
          >
            <Text className="text-white font-bold text-lg ">
              {array.length}
            </Text>
          </View>
        </TouchableOpacity>

        {showFilters && cardName === "Membership Requests" && (
          <View style={styles.filters}>
            {array?.map((request: Request) => (
              <RequestCard
                setModalLoading={setModalLoading}
                setModalVisible={setModalVisible}
                setToastMessage={setToastMessage}
                setToastVisible={setToastVisible}
                setRejectConfirmed={setRejectConfirmed}
                setRejectedID={setRejectedID}
                rejectedID={rejectedID}
                rejectConfirmed={rejectConfirmed}
                key={request.id}
                request={request}
                ideaID={id.toString()}
              />
            ))}
          </View>
        )}

        {showFilters && cardName === "Invitations" && (
          <View style={styles.filters}>
            {array?.filter(
              (invitation: invitationStatus) => invitation.status === "pending",
            ).length > 0 && (
              <>
                <View className="flex-row justify-between items-center mb-3 ml-5 mr-5">
                  <Text className="text-lg font-bold">Pending</Text>
                  <View
                    className="h-8  rounded-full flex items-center justify-center bg-green-500 mb-2"
                    style={{
                      paddingHorizontal: 10,
                    }}
                  >
                    <Text className="text-white font-bold text-lg ">
                      {
                        array?.filter(
                          (invitation: invitationStatus) =>
                            invitation.status === "pending",
                        ).length
                      }
                    </Text>
                  </View>
                </View>
                {array
                  .filter(
                    (invitation: invitationStatus) =>
                      invitation.status === "pending",
                  )
                  .map((invitation: invitationStatus) => (
                    <InvitationStatus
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
                      ideaID={id.toString()}
                    />
                  ))}
              </>
            )}

            {array?.filter(
              (invitation: invitationStatus) =>
                invitation.status === "approved",
            ).length > 0 && (
              <>
                <View className="flex-row justify-between items-center mb-3 ml-5 mr-5">
                  <Text className="text-lg font-bold">Approved</Text>
                  <View
                    className="h-8  rounded-full flex items-center justify-center bg-green-500 mb-2"
                    style={{
                      paddingHorizontal: 10,
                    }}
                  >
                    <Text className="text-white font-bold text-lg ">
                      {
                        array?.filter(
                          (invitation: invitationStatus) =>
                            invitation.status === "approved",
                        ).length
                      }
                    </Text>
                  </View>
                </View>
                {array
                  .filter(
                    (invitation: invitationStatus) =>
                      invitation.status === "approved",
                  )
                  .map((invitation: invitationStatus) => (
                    <InvitationStatus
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
                      ideaID={id.toString()}
                    />
                  ))}
              </>
            )}

            {array?.filter(
              (invitation: invitationStatus) =>
                invitation.status === "rejected",
            ).length > 0 && (
              <>
                <View className="flex-row justify-between items-center mb-3 ml-5 mr-5">
                  <Text className="text-lg font-bold">Rejected</Text>
                  <View
                    className="h-8  rounded-full flex items-center justify-center bg-green-500 mb-2"
                    style={{
                      paddingHorizontal: 10,
                    }}
                  >
                    <Text className="text-white font-bold text-lg ">
                      {
                        array?.filter(
                          (invitation: invitationStatus) =>
                            invitation.status === "rejected",
                        ).length
                      }
                    </Text>
                  </View>
                </View>
                {array
                  .filter(
                    (invitation: invitationStatus) =>
                      invitation.status === "rejected",
                  )
                  .map((invitation: invitationStatus) => (
                    <InvitationStatus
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
                      ideaID={id.toString()}
                    />
                  ))}
              </>
            )}

            {array?.filter(
              (invitation: invitationStatus) =>
                invitation.status === "canceled",
            ).length > 0 && (
              <>
                <View className="flex-row justify-between items-center mb-3 ml-5 mr-5">
                  <Text className="text-lg font-bold">Canceled</Text>
                  <View
                    className="h-8  rounded-full flex items-center justify-center bg-green-500 mb-2"
                    style={{
                      paddingHorizontal: 10,
                    }}
                  >
                    <Text className="text-white font-bold text-lg ">
                      {
                        array?.filter(
                          (invitation: invitationStatus) =>
                            invitation.status === "canceled",
                        ).length
                      }
                    </Text>
                  </View>
                </View>
                {array
                  .filter(
                    (invitation: invitationStatus) =>
                      invitation.status === "canceled",
                  )
                  .map((invitation: invitationStatus) => (
                    <InvitationStatus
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
                      ideaID={id.toString()}
                    />
                  ))}
              </>
            )}

            {array?.filter(
              (invitation: invitationStatus) => invitation.status === "removed",
            ).length > 0 && (
              <>
                <View className="flex-row justify-between items-center mb-3 ml-5 mr-5">
                  <Text className="text-lg font-bold">Removed</Text>
                  <View
                    className="h-8  rounded-full flex items-center justify-center bg-green-500 mb-2"
                    style={{
                      paddingHorizontal: 10,
                    }}
                  >
                    <Text className="text-white font-bold text-lg ">
                      {
                        array?.filter(
                          (invitation: invitationStatus) =>
                            invitation.status === "removed",
                        ).length
                      }
                    </Text>
                  </View>
                </View>
                {array
                  .filter(
                    (invitation: invitationStatus) =>
                      invitation.status === "removed",
                  )
                  .map((invitation: invitationStatus) => (
                    <InvitationStatus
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
                      ideaID={id.toString()}
                    />
                  ))}
              </>
            )}
          </View>
        )}
      </View>
    );
  };

  return (
    <View>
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
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: "transparent",
    paddingBottom: 10,
  },
  filterToggle: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    padding: 12,
    marginRight: 16,
    marginLeft: 16,
    borderRadius: 10,
  },
  filterToggleIcon: {
    marginLeft: 5,
  },
  filterToggleIconRotated: {
    transform: [{ rotate: "180deg" }],
  },
  filters: {
    marginTop: 12,
    borderRadius: 10,
  },
  filterItem: {
    marginBottom: 10,
  },
});
