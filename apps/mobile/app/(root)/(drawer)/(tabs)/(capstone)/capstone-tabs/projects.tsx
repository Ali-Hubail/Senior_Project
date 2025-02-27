import {
  View,
  Text,
  ScrollView,
  RefreshControl,
  TouchableOpacity,
  ActivityIndicator,
} from "react-native";
import TopSection from "../components/top-section";
import { useEffect, useState } from "react";
import { mainCapstonPage_APIs } from "../components/apis";
import { api } from "../../../../../../lib/trpc-client";
import IdeaCard from "../components/idea-card";
import { router } from "expo-router";

interface Project {
  id: string;
  title: string;
  description: string;
  number_of_students: number | unknown;
}

// Define the type for the mapped project to be passed to IdeaCard
interface IdeaCardProps {
  id: string;
  title: string;
  description: string;
  image: string;

  seats: string;
  seatsColor: string;
}

export default function ProjectsScreen() {
  const utils = api.useUtils();
  const [refreshing, setRefreshing] = useState(false);
  const onRefresh = async () => {
    setRefreshing(true);
    await mainCapstonPage_APIs(utils);
    setRefreshing(false);
  };

  const {
    data: apiData,
    isPending: isLoading,
    isError,
  } = api.capstone.getAllIdeas.useQuery(true);

  useEffect(() => {
    if (apiData) {
      utils.capstone.getIdeaByUserId.invalidate();
      utils.capstone.getIdeaMembers.invalidate();
      utils.capstone.getMembershipRequests.invalidate();
    }
  }, [apiData]);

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

  const projects: IdeaCardProps[] =
    apiData?.map((project: Project) => ({
      id: project.id,
      title: project.title,
      description: project.description,
      image: "https://via.placeholder.com/100", // Static placeholder for the image
      seats: `${project.number_of_students ?? 0}/6`, // Map `number_of_students`
      seatsColor: getStudentColor(`${project.number_of_students ?? 0}`), // Conditional color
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
      <View className="flex-1 justify-center items-center bg-gray-100">
        <Text className="text-red-500">
          Failed to load projects. Please try again later.
        </Text>
      </View>
    );
  }

  return (
    <View>
      <ScrollView
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
      >
        {/* Top Section */}
        <TopSection />

        {/* Remaining Members Section */}
        <View className="flex-row justify-between items-center mb-3 ml-5 mr-5">
          <Text className="text-lg font-bold">Remain members</Text>
          <TouchableOpacity
            onPress={() => router.push("./(capstone)/(seeAllIdeas)")}
          >
            <Text className="text-green-600 text-sm">See All</Text>
          </TouchableOpacity>
        </View>

        {/* Remaining Project Cards */}
        {projects?.map((project, index) => {
          return (
            <IdeaCard
              key={index}
              index={index}
              card={project}
              onPressSeeMore={() =>
                router.push(`./(projectPage)/${project.id}`)
              }
            />
          );

          return null;
        })}
      </ScrollView>
    </View>
  );
}
