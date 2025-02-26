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
import IdeaCard from "../components/idea-card";
import { router } from "expo-router";
import { authClient } from "@/lib/auth-client";
import { allIdeasPage_APIs } from "../components/apis";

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
  majors: string[];
  majorColor: string;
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

  utils.capstone.getAllIdeas.refetch(true); // Refresh the ideas list
  utils.capstone.getUserStatus.refetch(userId); // Refresh the user status

  const [searchQuery, setSearchQuery] = useState("");
  const [debouncedQuery, setDebouncedQuery] = useState("");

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

  const {
    data: apiData,
    isPending: isLoading,
    isError,
  } = debouncedQuery.length >= 2
    ? api.capstone.searchIdeas.useQuery({ title: debouncedQuery })
    : api.capstone.getAllIdeas.useQuery(false);

  const projects: IdeaCardProps[] =
    (apiData as Project[])?.map((project: Project) => ({
      id: project.id,
      title: project.title,
      description: project.description,
      image: "https://via.placeholder.com/100",
      majors: ["ME", "COE"],
      majorColor: "#FEA400",
      seats: `${project.number_of_students ?? 0}/6`,
      seatsColor: getStudentColor(`${project.number_of_students ?? 0}`),
    })) || [];

  if (isLoading) {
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
        {projects?.map((project, index) => (
          <IdeaCard
            key={index}
            index={index}
            card={project}
            onPressSeeMore={() => router.push(`./(projectPage)/${project.id}`)}
          />
        ))}
      </ScrollView>
    </View>
  );
};

export default SeeAllIdeas;
