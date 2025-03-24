import { useState, useEffect } from "react";
import {
  View,
  Text,
  ScrollView,
  TextInput,
  TouchableOpacity,
  ActivityIndicator,
  RefreshControl,
} from "react-native";
import { Feather } from "@expo/vector-icons";
import { api } from "../../../../../../lib/trpc-client";
import IdeaCard from "../components/cards/idea-card";
import { router } from "expo-router";
import { authClient } from "@/lib/auth-client";
import { allIdeasPage_APIs } from "../apis";
import { set } from "react-hook-form";

interface Project {
  id: string;
  title: string;
  description: string;
  number_of_students: number | unknown;
}

interface IdeaCardProps {
  id: string;
  title: string;
  description: string;
  image: string;
  seats: string;
  seatsColor: string;
}

const getStudentColor = (memberIndex: string): string => {
  const parsedIndex = parseInt(memberIndex, 10);
  const colors = [
    "#C7EA46",
    "#A3D65C",
    "#F2F273",
    "#F2C573",
    "#EF9A9A",
    "#B71C1C",
  ];
  return parsedIndex >= 1 && parsedIndex <= 6
    ? colors[parsedIndex - 1]
    : "transparent";
};

const SeeAllIdeas: React.FC = () => {
  const { data: session } = authClient.useSession();
  const userId = session!.user!.id;
  const utils = api.useUtils();

  const [refreshing, setRefreshing] = useState(false);
  const onRefresh = async () => {
    setRefreshing(true);
    await allIdeasPage_APIs(utils);
    setRefreshing(false);
  };

  // utils.capstone.getAllIdeas.invalidate(); // Refresh the ideas list
  utils.capstone.getUserStatus.refetch(userId); // Refresh the user status

  const [searchQuery, setSearchQuery] = useState("");
  const [debouncedQuery, setDebouncedQuery] = useState("");
  const [isFetching, setIsFetching] = useState(false);

  useEffect(() => {
    const handler = setTimeout(() => {
      if (searchQuery.length >= 2) {
        setDebouncedQuery(searchQuery);
      } else if (searchQuery.length === 0) {
        setDebouncedQuery("");
      }
    }, 1000);
    return () => clearTimeout(handler);
  }, [searchQuery]);

  const [projects, setProjects] = useState<IdeaCardProps[]>([]);
  const [message, setMessage] = useState("");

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
    return message;
  };

  const {
    mutate: fetchIdeas,
    isPending: isLoading_fetchIdeas,
    isError: isError,
  } = api.capstone.getAllIdeas.useMutation({
    onSuccess: (data) => {
      if (Array.isArray(data)) {
        const projects = formattedProjects(data);
        setProjects(projects);
      } else {
        setMessage(handleStatus(data.status));
      }
    },
    onError: (error) => {
      console.error(`❌ Error fetching ideas: ${error.message}`);
    },
  });

  const { data: searchResults, isPending: isLoading } =
    api.capstone.searchIdeas.useQuery({ title: debouncedQuery });

  useEffect(() => {
    if (!isFetching) {
      setIsFetching(true);
      fetchIdeas({});
      utils.capstone.getIdeaByUserId.invalidate();
      utils.capstone.getIdeaMembers.invalidate();
      utils.capstone.getMembershipRequests.invalidate();
    }
  }, [fetchIdeas, isFetching]);

  useEffect(() => {
    if (debouncedQuery.length >= 2) {
      if (searchResults && Array.isArray(searchResults)) {
        setProjects(formattedProjects(searchResults));
      }
    } else {
      fetchIdeas({}); // Fetch all ideas when query is empty
    }
  }, [debouncedQuery, searchResults]);

  const formattedProjects = (data: Project[]): IdeaCardProps[] =>
    data.map((project: Project) => ({
      id: project.id,
      title: project.title,
      description: project.description,
      image: "https://via.placeholder.com/100",
      seats: `${project.number_of_students ?? 0}/6`,
      seatsColor: getStudentColor(`${project.number_of_students ?? 0}`),
    }));

  if (isLoading_fetchIdeas) {
    return (
      <View className="flex-1 justify-center items-center bg-gray-100">
        <ActivityIndicator size="large" color="#00ff00" />
        <Text>Loading projects...</Text>
      </View>
    );
  }

  if (isError) {
    return (
      <View className="flex-1 bg-gray-100">
        <ScrollView>
          {/* Search Bar */}
          <View className="flex-row items-center bg-white rounded-2xl pr-3 pl-3 pt-2 pb-2 mx-4 mt-4 mb-4">
            <TextInput
              placeholder="Search"
              className="flex-1 text-base text-gray-600"
              placeholderTextColor="#9ca3af"
              value={searchQuery}
              onChangeText={(text) => setSearchQuery(text)}
            />
            <TouchableOpacity>
              <Feather name="search" size={20} color="#9ca3af" />
            </TouchableOpacity>
          </View>

          <View className="flex-1 justify-center items-center bg-gray-100">
            <Text className="text-red-500">No Results</Text>
          </View>
        </ScrollView>
      </View>
    );
  }

  return (
    <View className="flex-1 bg-gray-100">
      <ScrollView
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
      >
        {/* Search Bar */}
        <View className="flex-row items-center bg-white rounded-2xl pr-3 pl-3 pt-2 pb-2 mx-4 mt-4 mb-4">
          <TextInput
            placeholder="Search"
            className="flex-1 text-base text-gray-600"
            placeholderTextColor="#9ca3af"
            value={searchQuery}
            onChangeText={(text) => setSearchQuery(text)}
          />
          <TouchableOpacity>
            <Feather name="search" size={20} color="#9ca3af" />
          </TouchableOpacity>
        </View>
        <Text className="text-lg font-bold text-gray-800 ml-4 mb-4">
          {" "}
          Results: {projects.length}
        </Text>
        {/* Project Cards */}
        {projects.length === 0 ? (
          <View className="flex-1 items-center justify-center bg-gray-100 px-4">
            <View className="bg-white p-6 rounded-xl border border-gray-200 shadow-md w-full max-w-md">
              <Text className="text-2xl font-bold text-center mb-3">
                😕 Nothing Found
              </Text>
              <Text className="text-base text-gray-700 text-center mb-2">
                {message}
              </Text>
              <Text className="text-sm text-gray-500 text-center">
                Try searching with different keywords or check your spelling.
              </Text>
            </View>
          </View>
        ) : (
          <View>
            {projects?.map((project, index) => (
              <IdeaCard
                key={index}
                index={index}
                card={project}
                onPressSeeMore={() =>
                  router.push(`./(projectPage)/${project.id}`)
                }
              />
            ))}
          </View>
        )}
      </ScrollView>
    </View>
  );
};

export default SeeAllIdeas;
