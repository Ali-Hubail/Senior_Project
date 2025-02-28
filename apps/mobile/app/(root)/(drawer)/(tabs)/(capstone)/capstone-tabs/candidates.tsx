import { Feather } from "@expo/vector-icons";
import {
  View,
  Text,
  ScrollView,
  RefreshControl,
  TextInput,
  TouchableOpacity,
} from "react-native";
import CandidateCard from "../components/cards/candidate-card";
import { useState } from "react";

interface CandidateCardProps {
  index: number;
  student: {
    id: string;
    name: string;
    major: string;
    image: string;
    description: string;
  };
  onPressSeeMore: (index: number) => void;
}

export default function CandidatesScreen() {
  const [refreshing, setRefreshing] = useState(false);
  const onRefresh = async () => {
    setRefreshing(true);
    // await allIdeasPage_APIs(utils);
    setRefreshing(false);
  };

  const candidate: CandidateCardProps = {
    index: 1,
    student: {
      id: "1",
      name: "Ahmed Talal",
      major: "SWE",
      image:
        "https://i2iohbztj6.ufs.sh/f/8kMNzcYyPUWb4r7DBzl0onPULE8HSGTKJc6yXRvgZ9w7Qhxt",
      description:
        "John is a software engineer with 5 years of experience in the tech industry.",
    },
    onPressSeeMore: (index: number) => console.log("See more"),
  };

  return (
    <View className="flex-1 bg-gray-100">
      <ScrollView
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
      >
        {/* Search Bar */}
        <View className="flex-row items-center bg-white rounded-2xl pr-3 pl-3 pt-2 pb-2 mx-4 mt-4 mb-5">
          <TextInput
            placeholder="Search"
            className="flex-1 text-base text-gray-600"
            placeholderTextColor="#9ca3af"
            // value={searchQuery}
            // onChangeText={(text) => setSearchQuery(text)}
          />
          <TouchableOpacity>
            <Feather name="search" size={20} color="#9ca3af" />
          </TouchableOpacity>
        </View>

        {/* <Text className="text-lg font-bold text-gray-800 ml-4 mb-4"> */}
        {/* {" "} */}
        {/* Results: {projects.length} */}
        {/* </Text> */}

        <CandidateCard
          index={candidate.index}
          student={candidate.student}
          onPressSeeMore={candidate.onPressSeeMore}
        />
      </ScrollView>
    </View>
  );
}
