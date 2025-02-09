import React, { useState } from "react";
import {
  View,
  Text,
  ScrollView,
  ActivityIndicator,
  Image,
  TextInput,
  TouchableOpacity,
} from "react-native";
import { api } from "../../../../../../lib/trpc-client"; // Adjust the path as needed
import IdeaCard from "../(IdeaCard)";
import { Feather } from "@expo/vector-icons";

interface Project {
  id: string;
  title: string;
  description: string;
  number_of_students: number;
}

// Define the type for the mapped project to be passed to IdeaCard
interface IdeaCardProps {
  title: string;
  description: string;
  image: string;
  major: string[];
  majorColor: string;
  seats: string;
  seatsColor: string;
}

const SeeAllIdeas: React.FC = () => {
  const [activeTab, setActiveTab] = useState("Projects");
  const {
    data: apiData,
    isPending: isLoading,
    isError,
  } = api.capstone.getAllIdeas.useQuery();

  // Handle the case where `apiData` might be undefined
  /**
   * Returns the appropriate color based on the number of students.
   * @param numberOfStudents - The number of students in the project.
   * @returns A string representing the color.
   */
  const getStudentColor = (numberOfStudents: string): string => {
    const parsedNumber = parseInt(numberOfStudents, 10); // Convert string to number

    if (parsedNumber === 1 || parsedNumber === 2) {
      return "#C7EA46";
    } else if (parsedNumber === 3 || parsedNumber === 4) {
      return "#F2F273";
    } else if (parsedNumber === 5 || parsedNumber === 6) {
      return "#EF9A9A";
    }
    return "transparent"; // Default color if no condition is met
  };

  const projects: IdeaCardProps[] =
    apiData?.map((project: Project) => ({
      title: project.title,
      description: project.description,
      image: "https://via.placeholder.com/100", // Static placeholder for the image
      major: ["ME", "COE"], // Static placeholder for the major
      majorColor: "#FEA400", // Static placeholder for the major color
      seats: `${project.number_of_students ?? 0}/6`, // Map `number_of_students`
      seatsColor: getStudentColor(project.number_of_students), // Conditional color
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
            onPressSeeMore={(index) => console.log(`Project ${index} clicked`)}
          />
        ))}
      </ScrollView>
    </View>
  );
};

export default SeeAllIdeas;
