import {
  View,
  Text,
  ScrollView,
  ActivityIndicator,
  Image,
  TouchableOpacity,
  Modal,
} from "react-native";
import {
  Link,
  Redirect,
  Stack,
  router,
  useLocalSearchParams,
} from "expo-router";
import { api } from "../../../../../../lib/trpc-client";
import { Member } from "../types";
import MemberCard from "../components/member-card";
import MemberGrid from "../components/members-grid";
import { authClient } from "@/lib/auth-client";
import { useState } from "react";

export default function IdeaPage() {
  const utils = api.useUtils();
  utils.capstone.getAllIdeas.refetch(); // Refresh the ideas list
  utils.capstone.getUserStatus.refetch(); // Refresh the user status
  const [activeTab, setActiveTab] = useState("Project Details");

  interface Project {
    id: string;
    title: string;
    description: string;
  }

  const { id } = useLocalSearchParams();
  const { data: session } = authClient.useSession();
  const userId = session!.user!.id;

  const [modalVisible, setModalVisible] = useState(false); // Controls the modal visibility
  const [modalMessage, setModalMessage] = useState(""); // Stores success/error message

  const {
    data: apiData_project,
    isPending: isLoading_project,
    isError: isError_project,
  } = api.capstone.getIdeaById.useQuery(id.toString());
  const {
    data: apiData_members,
    isPending: isLoading_members,
    isError: isError_members,
  } = api.capstone.getIdeaMembers.useQuery(id.toString());
  const {
    data: apiData_owner,
    isPending: isLoading_owner,
    isError: isError_owner,
  } = api.capstone.getOwnerIdea.useQuery(userId.toString());

  const project: Project = apiData_project?.[0]!;
  const members: Member[] = apiData_members?.map((memmber: Member) => ({
    id: memmber.id,
    name: memmber.name,
    role: memmber.role,
    major: memmber.major,
  }))!;

  const totalSlots = 6; // Total available member slots
  const filledSlots = members?.length;
  const full = filledSlots >= totalSlots;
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

    setModalMessage(message);
    setModalVisible(true);
    setTimeout(() => setModalVisible(false), 3500);
  };

  if (isLoading_project || isLoading_members) {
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
    for (let i = 0; i < members.length; i++) {
      if (members[i].id === id) {
        return true;
      }
    }
    return false;
  }

  if (apiData_owner!.id === project.id) {
    return (
      <View>
        <ScrollView className="bg-white shadow-md">
          {/* Header */}
          {/* Tabs Container */}
          <View className="flex-row justify-center items-center mt-4 mb-4 border-b border-gray-300">
            {/* Projects Tab */}
            <TouchableOpacity
              onPress={() => setActiveTab("Project Details")}
              className={`flex-1 items-center pb-2 ${
                activeTab === "Project Details"
                  ? "border-b-2 border-[#34A853]"
                  : "border-b border-transparent"
              }`}
            >
              <Text
                className={`text-2xl font-bold ${
                  activeTab === "Project Details"
                    ? "text-[#34A853]"
                    : "text-gray-400"
                }`}
              >
                Project Details
              </Text>
            </TouchableOpacity>

            {/* Candidates Tab */}
            <TouchableOpacity
              onPress={() => setActiveTab("Members")}
              className={`flex-1 items-center pb-2 ${
                activeTab === "Members"
                  ? "border-b-2 border-[#34A853]"
                  : "border-b border-transparent"
              }`}
            >
              <Text
                className={`text-2xl font-bold ${
                  activeTab === "Members" ? "text-[#34A853]" : "text-gray-400"
                }`}
              >
                Members
              </Text>
            </TouchableOpacity>
          </View>
          <View className="p-4 rounded-lg mb-5 ml-2 mr-2">
            <Image
              source={require("@/assets/images/valorant_promo.png")}
              className="w-full h-fill rounded-lg mb-3"
            />
            <Text className="text-lg font-bold mb-2">{project.title}</Text>
            <Text className="text-sm text-gray-600 mb-2 leading-tight">
              {project.description}
            </Text>
          </View>
          <View>
            <Text className="text-lg text-center font-bold mb-2">Our Team</Text>
            <View className="flex">
              <MemberGrid members={members} />
              <View className="flex-row">
                <View className="bg-red"></View>
              </View>
            </View>
            <View className="flex-row items-center justify-between px-6 mt-5 mb-10">
              {/* Member Count Indicator */}
              <View
                className="bg-red-400 w-full h-12 rounded-full flex items-center justify-center ml-2"
                style={{
                  backgroundColor: getStudentColor(filledSlots.toString()),
                }}
              >
                <Text className="text-white font-bold text-lg">
                  {filledSlots}/{totalSlots}
                </Text>
              </View>
            </View>
          </View>
        </ScrollView>

        <Modal visible={modalVisible} transparent animationType="fade">
          <View className="flex-1 justify-center items-center bg-black/50">
            <View className="bg-white p-5 rounded-lg items-center shadow-lg">
              <Text className="text-lg font-bold mb-2">{modalMessage}</Text>
            </View>
          </View>
        </Modal>
      </View>
    );
  } else if (isMember(userId, members)) {
    return (
      <View>
        <ScrollView className="bg-white shadow-md">
          <View className="p-4 rounded-lg mb-5 ml-2 mr-2">
            <Image
              source={require("@/assets/images/valorant_promo.png")}
              className="w-full h-fill rounded-lg mb-3"
            />
            <Text className="text-lg font-bold mb-2">{project.title}</Text>
            <Text className="text-sm text-gray-600 mb-2 leading-tight">
              {project.description}
            </Text>
          </View>
          <View>
            <Text className="text-lg text-center font-bold mb-2">Our Team</Text>
            <View className="flex">
              <MemberGrid members={members} />
              <View className="flex-row">
                <View className="bg-red"></View>
              </View>
            </View>
            <View className="flex-row items-center justify-between px-6 mt-5 mb-10">
              {/* Leave Button */}

              <TouchableOpacity
                className="bg-green-500 w-5/6 py-3 rounded-full flex items-center"
                onPress={() => {
                  // Leave team
                }}
              >
                <Text className="text-white font-bold text-lg">Leave Team</Text>
              </TouchableOpacity>

              {/* Member Count Indicator */}
              <View
                className="bg-red-400 w-12 h-12 rounded-full flex items-center justify-center ml-2"
                style={{
                  backgroundColor: getStudentColor(filledSlots.toString()),
                }}
              >
                <Text className="text-white font-bold text-lg">
                  {filledSlots}/{totalSlots}
                </Text>
              </View>
            </View>
          </View>
        </ScrollView>

        <Modal visible={modalVisible} transparent animationType="fade">
          <View className="flex-1 justify-center items-center bg-black/50">
            <View className="bg-white p-5 rounded-lg items-center shadow-lg">
              <Text className="text-lg font-bold mb-2">{modalMessage}</Text>
            </View>
          </View>
        </Modal>
      </View>
    );
  } else {
    return (
      <View>
        <ScrollView className="bg-white shadow-md">
          <View className="p-4 rounded-lg mb-5 ml-2 mr-2">
            <Image
              source={require("@/assets/images/valorant_promo.png")}
              className="w-full h-fill rounded-lg mb-3"
            />
            <Text className="text-lg font-bold mb-2">{project.title}</Text>
            <Text className="text-sm text-gray-600 mb-2 leading-tight">
              {project.description}
            </Text>
          </View>
          <View>
            <Text className="text-lg text-center font-bold mb-2">Our Team</Text>
            <View className="flex">
              <MemberGrid members={members} />
              <View className="flex-row">
                <View className="bg-red"></View>
              </View>
            </View>
            <View className="flex-row items-center justify-between px-6 mt-5 mb-10">
              {/* Join Button */}
              {full && (
                <View className="bg-red-500 w-5/6 py-3 rounded-full flex items-center">
                  <Text className="text-white font-bold text-lg">Full</Text>
                </View>
              )}
              {!full && (
                <TouchableOpacity
                  className="bg-green-500 w-5/6 py-3 rounded-full flex items-center"
                  onPress={() => {
                    requestToJoin();
                  }}
                >
                  <Text className="text-white font-bold text-lg">
                    Request To Join
                  </Text>
                </TouchableOpacity>
              )}
              {/* Member Count Indicator */}
              <View
                className="bg-red-400 w-12 h-12 rounded-full flex items-center justify-center ml-2"
                style={{
                  backgroundColor: getStudentColor(filledSlots.toString()),
                }}
              >
                <Text className="text-white font-bold text-lg">
                  {filledSlots}/{totalSlots}
                </Text>
              </View>
            </View>
          </View>
        </ScrollView>

        <Modal visible={modalVisible} transparent animationType="fade">
          <View className="flex-1 justify-center items-center bg-black/50">
            <View className="bg-white p-5 rounded-lg items-center shadow-lg">
              <Text className="text-lg font-bold mb-2">{modalMessage}</Text>
            </View>
          </View>
        </Modal>
      </View>
    );
  }
}
