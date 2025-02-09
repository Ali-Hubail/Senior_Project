import { useState } from "react";
import {
  View,
  Text,
  ScrollView,
  ActivityIndicator,
  Image,
  TouchableOpacity,
} from "react-native";
import { useRouter } from "expo-router";
import { api } from "../../../../../lib/trpc-client"; // Adjust the path as needed
import IdeaCard from "./(IdeaCard)";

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

const CapstoneScreen: React.FC = () => {
  const router = useRouter();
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
      <View className="flex-row justify-center items-center mt-4 mb-4 border-b border-gray-300">
        {/* Projects Tab */}
        <TouchableOpacity
          onPress={() => setActiveTab("Projects")}
          className={`flex-1 items-center pb-2 ${
            activeTab === "Projects"
              ? "border-b-2 border-[#34A853]"
              : "border-b border-transparent"
          }`}
        >
          <Text
            className={`text-2xl font-bold ${
              activeTab === "Projects" ? "text-[#34A853]" : "text-gray-400"
            }`}
          >
            Projects
          </Text>
        </TouchableOpacity>

        {/* Candidates Tab */}
        <TouchableOpacity
          onPress={() => setActiveTab("Candidates")}
          className={`flex-1 items-center pb-2 ${
            activeTab === "Candidates"
              ? "border-b-2 border-[#34A853]"
              : "border-b border-transparent"
          }`}
        >
          <Text
            className={`text-2xl font-bold ${
              activeTab === "Candidates" ? "text-[#34A853]" : "text-gray-400"
            }`}
          >
            Candidates
          </Text>
        </TouchableOpacity>
      </View>

      {/* Content */}
      <ScrollView>
        {/* Featured Project */}
        <View className="bg-white p-4 rounded-lg mb-5 shadow-md ml-2 mr-2">
          <Image
            source={require("@/assets/images/valorant_promo.png")}
            className="w-full h-fill rounded-lg mb-3"
          />
          <Text className="text-lg font-bold mb-2">
            Smart Air Purification System
          </Text>
          <Text className="text-sm text-gray-600 mb-3">
            This project creates a smart air purification system for homes and
            offices. Using advanced sensors, it monitors air pollution levels
            like PM2.5 and CO2, activating HEPA filters for cleaner air.
          </Text>
          <TouchableOpacity
            onPress={() => console.log(apiData)}
            className={`bg-[#34A853] py-2 px-4 rounded-lg`}
          >
            <Text className="text-white text-center">See the details</Text>
          </TouchableOpacity>
        </View>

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
          if (project.seats !== "6/6") {
            return (
              <IdeaCard
                key={index}
                index={index}
                card={project}
                onPressSeeMore={(index) =>
                  console.log(`Project ${index} clicked`)
                }
              />
            );
          }
          return null;
        })}
      </ScrollView>
    </View>
  );
};

export default CapstoneScreen;
