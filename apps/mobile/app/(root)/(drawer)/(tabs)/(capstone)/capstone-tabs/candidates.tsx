import { Feather, Ionicons } from "@expo/vector-icons";
import {
  View,
  Text,
  ScrollView,
  RefreshControl,
  TextInput,
  TouchableOpacity,
  ActivityIndicator,
  StyleSheet,
} from "react-native";
import CandidateCard from "../components/cards/candidate-card";
import { useEffect, useState } from "react";
import { api } from "../../../../../../lib/trpc-client";
import { candidatePage_APIs } from "../apis";
import { router } from "expo-router";
import { authClient } from "@/lib/auth-client";
import CustomModal from "../components/custom-modal";
import { getInvitationsCount, getMyIdeaId } from "../service";
import CustomToast from "../components/custom-toast";
import { set } from "react-hook-form";
import { CSelect } from "../components/select";

const CAPSTONE_DEPARTMENTS = {
  "": "All",
  "COE": "Computer Engineering",
  "CS": "Information & Computer Science",
  "ISE": "Industrial and Systems Engineering",
  "CHE": "Chemical Engineering",
  "AE": "Aerospace Engineering",
  "EE": "Electrical Engineering",
  "CE": "Civil & Environment Engineering",
  "ME": "Mechanical Engineering",
  "CIE": "Control & Instrumentation Engineering",
  "MSE": "Material Sciences and Engineering",
  "ARE": "Arch. Engg & Construction Mgt",
  "BIOE": "Bioengineering", 

  // Add more majors-departments as needed
};

interface CandidateCardProps {
  student: {
    id: string;
    name: string;
    major: string | null;
    image: string;
    description: string;
  };
  onPressSeeMore?: (studentId: string) => void;
}

interface Candidate {
  id: string;
  name: string;
  major: string | null;
}

export default function CandidatesScreen() {
  const utils = api.useUtils();
  const { data: session } = authClient.useSession();
  const userId = session!.user!.id;

  const [searchQuery, setSearchQuery] = useState("");
  const [debouncedQuery, setDebouncedQuery] = useState("");

  const [showFilters, setShowFilters] = useState(false);
  const  sortOptionsItems = [
    { label: "Name", value: "name" },
    { label: "Major", value: "major" },
  ];
  const [selectedSort, setSelectedSort] = useState<"name" | "major">("name");

  const sortCriteriaItems = [
    { label: "Ascending", value: "asc" },
    { label: "Descending", value: "desc" },
  ];
  const [sortCriteria, setSortCriteria] = useState<"asc" | "desc">("asc");

  const majorItems = Object.entries(CAPSTONE_DEPARTMENTS).map(([key, value]) => ({
    label: value,
    value: key,
  }));

  const [selectedMajor, setSelectedMajor] = useState<string>("");



  const [dirty, setDirty] = useState(false);  

  const { invitationsCount, isLoading_iCount, isError_iCount } =
    getInvitationsCount(userId);
  const { ideaID, isLoading_ideaID, isError_ideaID } = getMyIdeaId(userId);

  // const [candidates, setCandidates] = useState<CandidateCardProps[]>([]);
  const [isFetching, setIsFetching] = useState(false);
  // const { apiData_Candidates, isLoading_Candidates, isError_Candidates } =
  //   getCandidates(debouncedQuery);

  const [refreshing, setRefreshing] = useState(false);
  const onRefresh = async () => {
    setRefreshing(true);
    await candidatePage_APIs(utils);
    setRefreshing(false);
  };

  const [modalVisible, setModalVisible] = useState(false);
  const [candidate, setCandidate] = useState<
    CandidateCardProps["student"] | null
  >(null);
  const [candidates, setCandidates] = useState<CandidateCardProps[]>([]);

  const [toastVisible, setToastVisible] = useState(false);
  const [toastMessage, setToastMessage] = useState("");

  useEffect(() => {
    const handler = setTimeout(() => {
      if (searchQuery.length >= 2) {
        setDirty(true);
        setDebouncedQuery(searchQuery);
      } else if (searchQuery.length < 2) {
        setDirty(true);
        setDebouncedQuery("");
      }
    }, 1000);
    return () => clearTimeout(handler);
  }, [searchQuery]);

  const {
    mutate: fetchStudents,
    isPending: isLoading_fetchStudents,
    isError: isError,
  } = api.capstone.getAllStudents.useMutation({
    onSuccess: (data) => {
      if (Array.isArray(data)) {
        const candidatesList = formattedCandidate(data);
        setCandidates(candidatesList);
      } else {
        console.error(`❌ Error: Expected an array of projects but received`);
      }
    },
    onError: (error) => {
      console.error(`❌ Error fetching ideas: ${error.message}`);
    },
  });

  const formattedCandidate = (data: Candidate[]): CandidateCardProps[] =>
    data.map((candidate: Candidate) => ({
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
    }));

  useEffect(() => {
    if (!isFetching) {
      setIsFetching(true);
      fetchStudents({});
    }
  }, [fetchStudents, isFetching]);

  useEffect(() => {
    if (dirty && !showFilters) {
      if (debouncedQuery.length >= 2) {
        if (selectedMajor !== "") {
          fetchStudents({
            search: debouncedQuery,
            sort: {
              field: selectedSort,
              order: sortCriteria,
            },
            filter: {
              major: [selectedMajor],
            }
          });
        }
        else {
          fetchStudents({
            search: debouncedQuery,
            sort: {
              field: selectedSort,
              order: sortCriteria,
            },
          });
        }
      }
      else {
        if (selectedMajor !== "") {
          fetchStudents({
            sort: {
              field: selectedSort,
              order: sortCriteria,
            },
            filter: {
              major: [selectedMajor],
            }
          });
        }
        else {
          fetchStudents({
            sort: {
              field: selectedSort,
              order: sortCriteria,
            },
          });
        }
      }
      setDirty(false);
    }
  }, [dirty, showFilters, debouncedQuery]);

  const showCandidateModal = (candidateID: string) => {
    const foundCandidate = candidates.find((c) => c.student.id === candidateID);
    if (foundCandidate) {
      setCandidate(foundCandidate.student);
    }
  };

  useEffect(() => {
    if (candidate) {
      setModalVisible(true);
    }
  }, [candidate]);

  const {
    mutate: inviteToJoinTeam,
    data: apiData_inviteToJoin,
    isPending: isLoading_inviteToJoin,
    isError: isError_inviteToJoin,
  } = api.capstone.inviteStudent.useMutation({
    onSuccess: (response) => {
      handleStatus(response.status);
    },
    onError: (error) => {
      setToastMessage("❌ Failed to send invitation: ");
      setModalVisible(false);
      setToastVisible(true);
      setTimeout(() => setToastVisible(false), 3000);
    },
  });

  const handleStatus = (status: string) => {
    let message = "";

    switch (status) {
      case "incomplete_profile":
        message =
          "❌ User profile is incomplete. User must select a major in profile settings.";
        break;
      case "not_in_capstone_program":
        message =
          "❌ User is not eligible for the capstone program. User major is not part of the approved capstone program.";
        break;
      case "team_member":
        message =
          "❌ User is  already a member of another capstone team. User cannot join multiple teams.";
        break;
      case "idea_owner":
        message =
          "❌ User already own an idea. User cannot join another team as a participant.";
        break;
      case "department_limit_reached":
        message =
          "❌ User department has reached the maximum number of teams allowed. User cannot join this team.";
        break;
      case "team_full":
        message = "❌ The team is full. User cannot join this team.";
        break;
      case "already_invited":
        message = "❌ You have already invited this user to join this team.";
        break;
      case "request_successful":
        message = "✅ Invitation sent successfully!";
        break;
      default:
        message = "❌ Unknown error occurred.";
        break;
    }

    setToastMessage(message);
    setModalVisible(false);
    setToastVisible(true);
    setTimeout(() => setToastVisible(false), 3500);
  };

  const inviteCandidate = () => {
    if (ideaID === "X") {
      setModalVisible(false);
      setToastMessage("❌ You must create an idea before inviting candidates.");
      setToastVisible(true);
      setTimeout(() => setToastVisible(false), 3500);
      return;
    }
    inviteToJoinTeam({ userId: candidate!.id, ideaId: ideaID });
  };

  const sortCriteriaChanged = (itemValue: string): void => {
    if (itemValue === sortCriteria) {
      return;
    }
    setSortCriteria(itemValue as "asc" | "desc");
    setDirty(true);
  };

  const selectedSortChanged = (itemValue: string): void => {
    if (itemValue === selectedSort) {
      return;
    }
    setSelectedSort(itemValue as "name" | "major");
    setDirty(true);
  };

  const selectedMajorChanged = (itemValue: string): void => {
    if (itemValue === selectedMajor) {
      return;
    }
    setSelectedMajor(itemValue);
    setDirty(true);
  };

  if (isLoading_fetchStudents) {
    return (
      <View className="flex-1 justify-center items-center bg-gray-100">
        <ActivityIndicator size="large" color="#00ff00" />
        <Text>Loading candidates...</Text>
      </View>
    );
  }

  if (isError) {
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
        <View className="flex items-center bg-white rounded-xl pr-3 pl-3 pt-2 pb-2 mx-4">
          <TouchableOpacity
            onPress={() => setShowFilters(!showFilters)}
          >
            <View className="flex-row items-center ">
              <Feather name="filter" size={20} color="#666" />
              <Text >Filters</Text>
              {showFilters && (
                <Feather
                name="chevron-up"
                size={20}
                color="#666"
              />
              )}
              {!showFilters && (
                <Feather
                name="chevron-down"
                size={20}
                color="#666"
              />
              )}
            </View>
          </TouchableOpacity>

          {showFilters && (
            <View>
              <View style={styles.filters}>
                <View style={styles.filterItem}>
                  <Text style={styles.filterLabel}>Sort By</Text>
                  <CSelect
                    items={sortOptionsItems}
                    onValueChange={(itemValue) => selectedSortChanged(itemValue)}
                    placeholder={{ label: "Name", value: "name" }}
                  />
                </View>
              </View>
              <View style={styles.filters}>
                <View style={styles.filterItem}>
                  <Text style={styles.filterLabel}>Sort Criteria</Text>
                  <CSelect
                    items={sortCriteriaItems}
                    onValueChange={(itemValue) => sortCriteriaChanged(itemValue)}
                    placeholder={{ label: "Ascending", value: "asc" }}
                  />
                </View>
              </View>
              <View style={styles.filters}>
                <View style={styles.filterItem}>
                  <Text style={styles.filterLabel}>Major</Text>
                  <CSelect
                    items={majorItems}
                    onValueChange={(itemValue) => selectedMajorChanged(itemValue)}
                    placeholder={{ label: "All", value: "" }}
                  />
                </View>
              </View>
            </View>
          )}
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
            <Text className="text-green-600 text-md font-bold">
              Invitations &#40; {invitationsCount} &#41;
            </Text>
          </TouchableOpacity>
        </View>
        {/* Candidates */}
        {candidates.map((candidate, index) => {
          return (
            <CandidateCard
              key={candidate.student.id}
              student={candidate.student}
              onPressSeeMore={() => showCandidateModal(candidate.student.id)}
            />
          );
        })}
      </ScrollView>
      <CustomModal
        loading={isLoading_inviteToJoin}
        modalVisible={modalVisible}
        setModalVisible={setModalVisible}
        onConfirm={() => inviteCandidate()}
        confirmMessage="Invite"
      >
        {candidate && (
          <View className="flex-col items-center">
            {/* Image */}
            <View className="w-20 h-20 rounded-full bg-emerald-100 justify-center items-center shadow-sm">
              <Text className="text-2xl font-bold text-[#1ed87e]">
                {candidate.name?.[0] || "A"}
              </Text>
            </View>
            {/* Text Content */}
            <View className="flex-row">
              <Text className="text-lg font-bold mt-3 mr-2">
                {candidate.name}
              </Text>
              <View className="px-1 py-1 bg-emerald-50 rounded-full mt-3">
                <Text className="text-[#1ed87e] font-medium">
                  {candidate.major}
                </Text>
              </View>
            </View>
            <Text className="text-md">{candidate.description}</Text>
          </View>
        )}
      </CustomModal>
      <CustomToast
        visible={toastVisible}
        message={toastMessage}
        duration={3500}
        onHide={() => setToastVisible(false)}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f5f5f5",
  },
  header: {
    backgroundColor: "#fff",
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: "#e0e0e0",
  },
  title: {
    fontSize: 24,
    fontWeight: "bold",
    marginBottom: 16,
  },
  searchBar: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#f0f0f0",
    borderRadius: 8,
    padding: 8,
    marginBottom: 16,
  },
  searchIcon: {
    marginRight: 8,
  },
  searchInput: {
    flex: 1,
  },
  filterToggle: {
    flexDirection: "row",
    alignItems: "center",
  },
  filterToggleText: {
    marginLeft: 8,
    color: "#666",
  },
  filterToggleIcon: {
    marginLeft: 4,
  },
  filterToggleIconRotated: {
    transform: [{ rotate: "180deg" }],
  },
  filters: {
    padding: 14,
    borderBottomWidth: 1,
    borderBottomColor: "#e0e0e0",
  },
  filterItem: {
    marginBottom: 16,
  },
  filterLabel: {
    fontSize: 14,
    fontWeight: "600",
    marginBottom: 4,
    color: "#333",
  },
  picker: {
    backgroundColor: "#fff",
    borderRadius: 8,
  },
  clubList: {
    padding: 16,
  },
  joinButton: {
    backgroundColor: "#4CAF50",
    padding: 12,
    borderRadius: 8,
    alignItems: "center",
  },
  joinButtonText: {
    color: "#fff",
    fontWeight: "bold",
  },
  noResults: {
    textAlign: "center",
    marginTop: 32,
    color: "#666",
  },
});