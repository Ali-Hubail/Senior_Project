import { Feather } from "@expo/vector-icons";
import {
  View,
  Text,
  ScrollView,
  RefreshControl,
  TextInput,
  TouchableOpacity,
  ActivityIndicator,
} from "react-native";
import CandidateCard from "../components/cards/candidate-card";
import { useEffect, useState } from "react";
import { api } from "../../../../../../lib/trpc-client";
import { candidatePage_APIs } from "../apis";
import { router } from "expo-router";
import { authClient } from "@/lib/auth-client";

interface CandidateCardProps {
  index: number;
  student: {
    id: string;
    name: string;
    major: string | null;
    image: string;
    description: string;
  };
  onPressSeeMore: (index: number) => void;
}

export default function CandidatesScreen() {
  const utils = api.useUtils();
  const { data: session } = authClient.useSession();
  const userId = session!.user!.id;
  
  const [refreshing, setRefreshing] = useState(false);
  const onRefresh = async () => {
    setRefreshing(true);
    await candidatePage_APIs(utils);
    setRefreshing(false);
  };

  const [invitationsCount, setInvitationsCount] = useState(0);

  const { 
    data: apiData_Invitations,
    isPending: isLoading_Invitations,
    isError: isError_Invitations,
} = api.capstone.getInvitations.useQuery(userId);
  
  useEffect(() => {
    setInvitationsCount(apiData_Invitations? apiData_Invitations.length : 0);
  }, [apiData_Invitations]);

  const [searchQuery, setSearchQuery] = useState("");
  const [debouncedQuery, setDebouncedQuery] = useState("");

  useEffect(() => {
    const handler = setTimeout(() => {
      if (searchQuery.length >= 2) {
        setDebouncedQuery(searchQuery);
      } else if (searchQuery.length <= 1) {
        setDebouncedQuery("");
      }
    }, 1000);
    return () => clearTimeout(handler);
  }, [searchQuery]);

  const {
    data: apiData_Candidates,
    isPending: isLoading_Candidates,
    isError: isError_Candidates,
  } = debouncedQuery.length >= 2 
  ? api.capstone.searchStudents.useQuery({ searchTerm: debouncedQuery })
  : api.capstone.getAllStudents.useQuery();

  const candidates: CandidateCardProps[] = apiData_Candidates?.map((candidate) => {
    return {
      index: Number(candidate.id),
      student: {
        id: candidate.id,
        name: candidate.name,
        major: candidate.major,
        // image: candidate.image,
        // description: candidate.description,
        image:
          "https://i2iohbztj6.ufs.sh/f/8kMNzcYyPUWb4r7DBzl0onPULE8HSGTKJc6yXRvgZ9w7Qhxt",
        description:
          "John is a software engineer with 5 years of experience in the tech industry.",
      },
      onPressSeeMore: (index: number) => console.log(candidate.id),
    };
  }) || [];

    if (isLoading_Candidates) {
      return (
        <View className="flex-1 justify-center items-center bg-gray-100">
          <ActivityIndicator size="large" color="#00ff00" />
          <Text>Loading candidates...</Text>
        </View>
      );
    }
  
    if (isError_Candidates) {
      return (
        <View className="flex-1 justify-center items-center bg-gray-100">
          <Text className="text-red-500">
            Failed to load candidates. Please try again later.
          </Text>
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
        <View className="flex-row items-center bg-white rounded-2xl pr-3 pl-3 pt-2 pb-2 mx-4 mt-2 mb-2">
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
        <View className="flex-row justify-between items-center mb-3 ml-5 mr-5">
          <Text className="text-lg font-bold text-gray-800">
          {/* {" "} */}
          Results: {candidates.length}
          </Text>
          <TouchableOpacity
            disabled={invitationsCount === 0}
            onPress={() => router.push("./(capstone)/(invitations)")}
          >
            <Text className="text-green-600 text-md font-bold">Invitations &#40; {invitationsCount} &#41;</Text>
          </TouchableOpacity>
        </View>
        {/* Candidates */}
        {candidates.map((candidate, index) => {
          return ( 
            <CandidateCard
              key={candidate.student.id}
              index={candidate.index}
              student={candidate.student}
              onPressSeeMore={candidate.onPressSeeMore}
            />
          );
        })}
      </ScrollView>
    </View>
  );
}
