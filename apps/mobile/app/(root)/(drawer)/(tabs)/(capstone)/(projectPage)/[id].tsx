import {
  View,
  Text,
  ScrollView,
  ActivityIndicator,
  RefreshControl,
} from "react-native";
import { router, useLocalSearchParams } from "expo-router";
import { api } from "../../../../../../lib/trpc-client";
import { Member } from "../types";
import { authClient } from "@/lib/auth-client";
import { useEffect, useState } from "react";
import TabSwitcher from "../components/Tab-Switcher";
import ProjectDetails from "../components/project-details";
import MembersDetails from "../components/members-details";
import ActionButton from "../components/action-button";
import CustomToast from "../components/custom-toast";
import RequestCard from "../components/cards/request-card";
import CustomModal from "../components/custom-modal";
import { mainCapstonPage_APIs, projectPage_APIs } from "../apis";
import Collapsable from "../components/collapsable";

export default function IdeaPage() {
  const { id } = useLocalSearchParams();
  const { data: session } = authClient.useSession();
  const userId = session!.user!.id;

  let ownerId: string = "";
  const utils = api.useUtils();

  const [refreshing, setRefreshing] = useState(false);
  const onRefresh = async () => {
    setRefreshing(true);
    await projectPage_APIs(utils);
    setRefreshing(false);
  };

  const [activeTab, setActiveTab] = useState("Project Details");

  interface Project {
    id: string;
    title: string;
    description: string;
    image: string | null;
  }

  const [toastVisible, setToastVisible] = useState(false); // Controls the modal visibility
  const [toastMessage, setToastMessage] = useState(""); // Stores success/error message
  const [modalVisible, setModalVisible] = useState(false);
  const [modalLoading, setModalLoading] = useState(false);
  const [rejectedID, setRejectedID] = useState("");
  const [loading, setLoading] = useState(true);
  const modalMessage = "Are you sure you want to reject this request?";

  const [rejectConfirmed, setRejectConfirmed] = useState(false);

  const [userType, setUserType] = useState("");

  const {
    data: apiData_project,
    isPending: isLoading_project,
    isError: isError_project,
  } = api.capstone.getIdeaById.useQuery(id.toString());

  // useEffect(() => {
  //   if (apiData_project || isLoading_project || isError_project) {
  //     mainCapstonPage_APIs(utils);
  //   }
  // }, [apiData_project]);

  const {
    data: apiData_members,
    isPending: isLoading_members,
    isError: isError_members,
  } = api.capstone.getIdeaMembers.useQuery(id.toString());

  useEffect(() => {
    ownerId = members?.find((member) => member.role === "Admin")?.id!;
    if (ownerId === userId) {
      setUserType("owner");
    } else if (isMember(userId, members)) {
      setUserType("member");
    } else {
      setUserType("guest");
    }
    setTimeout(() => {
      setLoading(false);
    }, 500);
  }, [apiData_members]);

  const {
    data: apiData_requests,
    isPending: isLoading_requests,
    isError: isError_requests,
  } = api.capstone.getMembershipRequests.useQuery(id.toString());

  const project: Project = apiData_project?.[0]!; // Assuming there is only one project per idea
  const members: Member[] = apiData_members?.map((memmber: Member) => ({
    id: memmber.id,
    name: memmber.name,
    role: memmber.role,
    major: memmber.major,
  }))!;

  const {
    data: apiData_invitations,
    isPending: isLoading_invitations,
    isError: isError_invitations,
  } = api.capstone.getOwnerInvitations.useQuery(id.toString());

  const totalSlots = 6; // Total available member slots
  const filledSlots = members?.length;
  const full = filledSlots >= totalSlots;

  const {
    mutate: requestToJoinTeam,
    data: apiData_requestToJoin,
    isPending: isLoading_requestToJoin,
    isError: isError_requestToJoin,
  } = api.capstone.requestToJoinTeam.useMutation({
    onSuccess: (response) => {
      handleStatus(response.status);
    },
    onError: (error) => {
      handleStatus("error");
    },
  });

  const requestToJoin = () => {
    requestToJoinTeam({ ideaId: project.id, userId: userId });
  };

  const {
    mutate: leaveTeam,
    data: apiData_leaveTeam,
    isPending: isLoading_leaveTeam,
    isError: isError_leaveTeam,
  } = api.capstone.exitTeam.useMutation({
    onSuccess: (response) => {
      if (response.status === "success") {
        setToastMessage("✅ You have left the team successfully!");
        setToastVisible(true);
        setTimeout(() => {
          setToastVisible(false);
          router.push("../../(capstone)");
          projectPage_APIs(utils);
        }, 3000);
      } else if (response.status === "error") {
        setToastMessage("❌ Failed to leave team!");
        setToastVisible(true);
        setTimeout(() => {
          setToastVisible(false);
        }, 3000);
      }
    },
    onError: (error) => {
      setToastMessage("❌ Failed to leave team!");
      setToastVisible(true);
      setTimeout(() => {
        setToastVisible(false);
      }, 3000);
    },
  });

  const {
    mutate: deleteIdea,
    data: apiData_deleteIdea,
    isPending: isLoading_deleteIdea,
    isError: isError_deleteIdea,
  } = api.capstone.deleteIdea.useMutation({
    onSuccess: (response) => {
      if (response.status === "success") {
        setToastMessage("✅ You have delete the team successfully!");
        setToastVisible(true);
        setTimeout(() => {
          setToastVisible(false);
          router.push("../../(capstone)");
          mainCapstonPage_APIs(utils);
        }, 3000);
      } else if (response.status === "error") {
        setToastMessage("❌ Failed to delete team!");
        setToastVisible(true);
        setTimeout(() => {
          setToastVisible(false);
        }, 3000);
      }
    },
    onError: (error) => {
      setToastMessage("❌ Failed to delete team!");
      setToastVisible(true);
      setTimeout(() => {
        setToastVisible(false);
      }, 3000);
    },
  });

  const leaveTeamAdmin = async () => {
    const filteredMembers = members.filter((member) => member.id !== userId);
    const randomindex = Math.floor(Math.random() * filteredMembers.length);

    await leaveTeam({
      userId: userId,
      newAdminId: filteredMembers[randomindex].id?.toString(),
      isAdmin: true,
      ideaId: project.id,
    });
  };

  const leaveTeamMember = async () => {
    await leaveTeam({
      userId: userId,
      isAdmin: false,
      ideaId: project.id,
    });
  };
  const deleteTeam = async () => {
    await deleteIdea({
      userId: userId,
      capstoneId: project.id,
    });
  };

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

  if (isLoading_project || isLoading_members || loading) {
    return (
      <View className="flex-1 justify-center items-center bg-gray-100">
        <ActivityIndicator size="large" color="#00ff00" />
        <Text>Loading project...</Text>
      </View>
    );
  }

  if (isError_project || isError_members) {
    return (
      <View className="flex-1 justify-center items-center bg-gray-100">
        <Text className="text-red-500">
          Failed to load project. Please try again later.
        </Text>
      </View>
    );
  }

  function isMember(id: string, members: Member[]): boolean {
    for (let i = 0; i < members?.length; i++) {
      if (members[i].id === id) {
        return true;
      }
    }
    return false;
  }

  const handleModify = () => {
    router.push("../(postIdea)");
  };

  const handleLeaveAdmin = () => {
    leaveTeamAdmin();
  };

  const handleLeaveMember = () => {
    leaveTeamMember();
  };

  const handleDeleteIdea = () => {
    deleteTeam();
  };

  const rejectConfirmation = () => {
    setRejectConfirmed(true);
    setModalLoading(true);
  };

  const content = () => {
    if (userType === "owner") {
      if (activeTab === "Project Details") {
        return (
          <View>
            <ScrollView className="bg-white shadow-md">
              {/* Tabs Container */}
              <TabSwitcher
                tabs={["Project Details", "Members"]}
                activeTab={activeTab}
                setActiveTab={setActiveTab}
              />

              {/* Project Details */}
              <ProjectDetails project={project} />
              <View className="flex-row justify-between px-4">
                <ActionButton onPress={handleModify} userStatus="owner" full />
                {members.length === 1 ? (
                  <ActionButton
                    onPress={handleDeleteIdea}
                    userStatus="owner-delete"
                    loading={isLoading_deleteIdea}
                  />
                ) : (
                  <ActionButton
                    onPress={handleLeaveAdmin}
                    userStatus="owner-leave"
                    loading={isLoading_leaveTeam}
                  />
                )}
              </View>
            </ScrollView>
          </View>
        );
      } else {
        return (
          <View className="h-full">
            <ScrollView className="bg-white shadow-md ">
              {/* Tabs Container */}
              <TabSwitcher
                tabs={["Project Details", "Members"]}
                activeTab={activeTab}
                setActiveTab={setActiveTab}
              />

              {/* Members Details */}
              <MembersDetails ideaID={id.toString()} members={members} />
              {/* <View className="flex-row items-center justify-between px-6">
                <Text className="text-lg text-center font-bold mb-2">
                  Membership Requests
                </Text>
                <View
                  className="h-8  rounded-full flex items-center justify-center bg-green-500 mb-2"
                  style={{
                    paddingHorizontal: 10, // optional, for better spacing
                  }}
                >
                  <Text className="text-white font-bold text-lg">
                    {apiData_requests?.length}
                  </Text>
                </View>
              </View> */}
              <Collapsable
                cardName="Membership Requests"
                cardIcon="inbox"
                array={apiData_requests}
              />
              <Collapsable
                cardName="Invitations"
                cardIcon="mail"
                array={apiData_invitations}
              />

              {/* {apiData_requests?.map((request) => (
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
              ))} */}
            </ScrollView>
          </View>
        );
      }
    } else if (userType === "member") {
      return (
        <View>
          <ScrollView className="bg-white shadow-md mt-3">
            {/* Project Details */}
            <ProjectDetails project={project} />
            {/* Members Details */}
            <MembersDetails members={members} />
            <ActionButton
              loading={isLoading_leaveTeam}
              onPress={handleLeaveMember}
              userStatus="member"
            />
          </ScrollView>
        </View>
      );
    } else {
      return (
        <View>
          <ScrollView className="bg-white shadow-md mt-3">
            {/* Project Details */}
            <ProjectDetails project={project} />
            {/* Members Details */}
            <MembersDetails members={members} />
            <ActionButton
              loading={isLoading_requestToJoin}
              onPress={requestToJoin}
              userStatus="quest"
              full={full}
            />
          </ScrollView>
        </View>
      );
    }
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
