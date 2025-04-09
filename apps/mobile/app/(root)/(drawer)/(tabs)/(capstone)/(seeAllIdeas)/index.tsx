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
import { StyleSheet } from "react-native";
import { api } from "../../../../../../lib/trpc-client";
import IdeaCard from "../components/cards/idea-card";
import { router } from "expo-router";
import { authClient } from "@/lib/auth-client";
import { allIdeasPage_APIs } from "../apis";
import CRangeSlider from "../components/range-slider";
import { Picker } from "@react-native-picker/picker";
import CheckBox from "@react-native-community/checkbox";
import { CSelect } from "../components/select";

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

  const [showFilters, setShowFilters] = useState(false);
  const [range, setRange] = useState({ min: 1, max: 6 });
  const [selectedSort, setSelectedSort] = useState<"created_at" | "title" | "seats">("title");
  const  sortOptionsItems = [
    { label: "Title", value: "title" },
    { label: "Created At", value: "created_at" },
    { label: "Seats", value: "seats" },
  ];
  const [sortCriteria, setSortCriteria] = useState<"asc" | "desc">("asc");
  const sortCriteriaItems = [
    { label: "Ascending", value: "asc" },
    { label: "Descending", value: "desc" },
  ];

  const [dirty, setDirty] = useState(false);  

  const rangeChanged = (min: number, max: number): void => {
    if (min === range.min && max === range.max) {
      return;
    }
    setRange({ min, max });
    setDirty(true);
  }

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
        setDirty(true);
        setDebouncedQuery(searchQuery);
      } else if (searchQuery.length < 2) {
        setDirty(true);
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

  // const { data: searchResults, isPending: isLoading } =
  //   api.capstone.searchIdeas.useQuery({ title: debouncedQuery });

  useEffect(() => {
    if (!isFetching) {
      setIsFetching(true);
      fetchIdeas({ });
      utils.capstone.getIdeaByUserId.invalidate();
      utils.capstone.getIdeaMembers.invalidate();
      utils.capstone.getMembershipRequests.invalidate();
    }
  }, [fetchIdeas, isFetching]);

  // useEffect(() => {
  //   if (debouncedQuery.length >= 2) {
  //     if (searchResults && Array.isArray(searchResults)) {
  //       setProjects(formattedProjects(searchResults));
  //     }
  //   } else {
  //     setDirty(false);
  //     fetchIdeas({

  //     }); // Fetch all ideas when query is empty
  //   }
  // }, [debouncedQuery, searchResults]);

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
    setSelectedSort(itemValue as "created_at" | "title" | "seats");
    setDirty(true);
  };

  useEffect(() => {
    if (dirty && !showFilters) {
      setDirty(false);
      if (debouncedQuery.length < 2) {
        fetchIdeas({
          sort: {
            field: selectedSort,
            order: sortCriteria,
          },
          filter: {
            seats: {
              min: range.min,
              max: range.max, 
            },
          },
        });
      }
      else {
        fetchIdeas({
          search: {
            title: debouncedQuery.trim(),
          },
          sort: {
            field: selectedSort,
            order: sortCriteria,
          },
          filter: {
            seats: {
              min: range.min,
              max: range.max, 
            },
          },
        })
      ;}
    }
  }, [dirty, showFilters, debouncedQuery]);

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
                    placeholder={{ label: "Title", value: "title" }}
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
              <CRangeSlider label="Seats" min={1} max={6} currentRange={range} onValuesChange={rangeChanged} />
            </View>
          )}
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

export default SeeAllIdeas;
