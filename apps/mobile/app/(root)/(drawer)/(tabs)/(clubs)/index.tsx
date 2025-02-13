import { useState } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  TextInput,
  Image,
  ScrollView,
  StyleSheet,
  FlatList,
  Pressable,
  ActivityIndicator,
} from "react-native";
import { Picker } from "@react-native-picker/picker";
import { Feather } from "@expo/vector-icons";
import { router } from "expo-router";
import { api } from "@/lib/trpc-client";

const ClubsPage = () => {
  const [selectedGender, setSelectedGender] = useState("All");
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [searchQuery, setSearchQuery] = useState("");
  const [showFilters, setShowFilters] = useState(false);
  const {
    data: clubs,
    isPending: clubsPending,
    isError: clubsError,
    error,
  } = api.clubs.getAllClubsInfo.useQuery();
  // Sample club data - in real app this would come from an API
  // const clubs = [
  //   {
  //     id: "1",
  //     name: "Gaming Club",
  //     category: "Game",
  //     gender: "Male",
  //     members: 156,
  //     image:
  //       "https://i2iohbztj6.ufs.sh/f/8kMNzcYyPUWb4r7DBzl0onPULE8HSGTKJc6yXRvgZ9w7Qhxt",
  //   },
  //   {
  //     id: "2",
  //     name: "Robotics Society",
  //     category: "ME",
  //     gender: "Mixed",
  //     members: 89,
  //     image: "https://via.placeholder.com/300x200",
  //   },
  //   {
  //     id: "3",
  //     name: "Programming Club",
  //     category: "VC",
  //     gender: "Female",
  //     members: 120,
  //     image: "https://via.placeholder.com/300x200",
  //   },
  //   {
  //     id: "4",
  //     name: "Chess Club",
  //     category: "Game",
  //     gender: "Male",
  //     members: 45,
  //     image: "https://via.placeholder.com/300x200",
  //   },
  //   {
  //     id: "5",
  //     name: "AI Research Group",
  //     category: "VC",
  //     gender: "Mixed",
  //     members: 78,
  //     image: "https://via.placeholder.com/300x200",
  //   },
  // ];

  const categories = ["All", "Game", "VC", "ME"];
  const genderOptions = ["All", "Male", "Female", "Mixed"];

  // const filteredClubs = clubs?.filter((club) => {
  //   const matchesGender =
  //     selectedGender === "All" || club.gender === selectedGender;
  //   // const matchesCategory =
  //   // selectedCategory === "All" || club.category === selectedCategory;
  //   const matchesSearch = club.name
  //     .toLowerCase()
  //     .includes(searchQuery.toLowerCase());
  //   return matchesGender && matchesSearch;
  // });

  type Club = {
    id: string;
    name: string;
    image: string | null;
    members: number;
    gender: string;
  };
  const ClubCard = ({ club }: { club: Club }) => (
    <Pressable
      style={styles.clubCard}
      onPress={() =>
        router.push({
          pathname: "/(root)/(drawer)/(tabs)/(clubs)/clubProfile",
          params: { clubID: club.id }, // Assuming club.id contains the club's unique ID
        })
      }
    >
      <Image
        source={{
          uri:
            club.image ??
            "https://i2iohbztj6.ufs.sh/f/8kMNzcYyPUWb4r7DBzl0onPULE8HSGTKJc6yXRvgZ9w7Qhxt",
        }}
        style={styles.clubImage}
      />
      <View style={styles.clubInfo}>
        <View style={styles.clubHeader}>
          <Text style={styles.clubName}>{club.name}</Text>
          <Text style={styles.clubGender}>{club.gender}</Text>
        </View>
        <View style={styles.clubDetails}>
          <Text style={styles.clubMembersCategory}>
            {club.members} members • {club.name}
          </Text>
        </View>
        <TouchableOpacity style={styles.joinButton}>
          <Text style={styles.joinButtonText}>Request to join</Text>
        </TouchableOpacity>
      </View>
    </Pressable>
  );
  if (clubsPending) {
    return <ActivityIndicator />;
  }
  if (clubsError) {
    console.log(error);
    return <Text> Error</Text>;
  }

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        {/* Search Bar */}
        <View style={styles.searchBar}>
          <Feather
            name="search"
            size={20}
            color="#999"
            style={styles.searchIcon}
          />
          <TextInput
            placeholder="Search clubs..."
            value={searchQuery}
            onChangeText={setSearchQuery}
            style={styles.searchInput}
          />
        </View>

        {/* Filter Toggle */}
        <TouchableOpacity
          onPress={() => setShowFilters(!showFilters)}
          style={styles.filterToggle}
        >
          <Feather name="filter" size={20} color="#666" />
          <Text style={styles.filterToggleText}>Filters</Text>
          <Feather
            name="chevron-down"
            size={20}
            color="#666"
            style={[
              styles.filterToggleIcon,
              showFilters && styles.filterToggleIconRotated,
            ]}
          />
        </TouchableOpacity>
      </View>

      {/* Expandable Filters */}
      {showFilters && (
        <View style={styles.filters}>
          <View style={styles.filterItem}>
            <Text style={styles.filterLabel}>Gender</Text>
            <Picker
              selectedValue={selectedGender}
              onValueChange={(itemValue) => setSelectedGender(itemValue)}
              style={styles.picker}
            >
              {genderOptions.map((gender) => (
                <Picker.Item key={gender} label={gender} value={gender} />
              ))}
            </Picker>
          </View>
          <View style={styles.filterItem}>
            <Text style={styles.filterLabel}>College</Text>
            <Picker
              selectedValue={selectedCategory}
              onValueChange={(itemValue) => setSelectedCategory(itemValue)}
              style={styles.picker}
            >
              {categories.map((category) => (
                <Picker.Item key={category} label={category} value={category} />
              ))}
            </Picker>
          </View>
        </View>
      )}

      {/* Main Content */}
      <FlatList
        data={clubs}
        renderItem={({ item }) => <ClubCard club={item} />}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.clubList}
        ListEmptyComponent={
          <Text style={styles.noResults}>
            No clubs found matching your criteria
          </Text>
        }
      />

      {/* Bottom Navigation */}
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
    backgroundColor: "#f9f9f9",
    padding: 16,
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
  clubCard: {
    backgroundColor: "#fff",
    borderRadius: 8,
    marginBottom: 16,
    overflow: "hidden",
  },
  clubImage: {
    width: 200,
    height: 100,
  },
  clubInfo: {
    padding: 16,
  },
  clubHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 8,
  },
  clubName: {
    fontSize: 18,
    fontWeight: "bold",
  },
  clubGender: {
    fontSize: 12,
    backgroundColor: "#f0f0f0",
    paddingVertical: 4,
    paddingHorizontal: 8,
    borderRadius: 12,
  },
  clubDetails: {
    marginBottom: 12,
  },
  clubMembersCategory: {
    fontSize: 14,
    color: "#666",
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
  bottomNav: {
    flexDirection: "row",
    justifyContent: "space-around",
    backgroundColor: "#fff",
    paddingVertical: 12,
    borderTopWidth: 1,
    borderTopColor: "#e0e0e0",
  },
  navItem: {
    alignItems: "center",
  },
  navItemText: {
    fontSize: 12,
    color: "#666",
  },
  activeNavItem: {
    color: "#4CAF50",
  },
});

export default ClubsPage;
