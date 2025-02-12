import { useState } from "react";
import {
  View,
  Text,
  ScrollView,
  ActivityIndicator,
  Image,
  TextInput,
  TouchableOpacity,
} from "react-native";
import { api } from "../../../../../../lib/trpc-client";
import IdeaCard from "../(IdeaCard)";
import { Feather } from "@expo/vector-icons";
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
  majors: string[];
  majorColor: string;
  seats: string;
  seatsColor: string;
}

const SeeAllIdeas: React.FC = () => {
  const {
    data: apiData,
    isPending: isLoading,
    isError,
  } = api.capstone.getAllIdeas.useQuery(false);

  // Handle the case where `apiData` might be undefined
  /**
   * Returns the appropriate color based on the number of students.
   * @param numberOfStudents - The number of students in the project.
   * @returns A string representing the color.
   */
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
      majors: ["ME", "COE"], // Static placeholder for the major
      majorColor: "#FEA400", // Static placeholder for the major color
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
    <View className="flex-1 bg-gray-100">
      {/* Header */}
      {/* Tabs Container */}

      {/* Content */}
      <ScrollView>
        {/* Featured Project */}

        {/* Remaining Members Section */}
        <View className="flex-row items-center bg-white rounded-2xl pr-3 pl-3 pt-2 pb-2 mx-4 mt-4 mb-4">
          {/* Search Input */}
          <TextInput
            placeholder="Search"
            className="flex-1 text-base text-gray-600"
            placeholderTextColor="#9ca3af" // Tailwind gray-400
          />

          {/* Search Icon */}
          <TouchableOpacity>
            <Feather name="search" size={20} color="#9ca3af" />
          </TouchableOpacity>
        </View>

        {/* Remaining Project Cards */}
        {projects?.map((project, index) => (
          <IdeaCard
            key={index}
            index={index}
            card={project}
            onPressSeeMore={(index) => router.push(`/projectPage/${project.id}`)}
          />
        ))}
      </ScrollView>
    </View>
  );
};

export default SeeAllIdeas;
