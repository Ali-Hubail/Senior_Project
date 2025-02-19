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
import ClubCard from "@/components/club-card";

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
  const categories = ["All", "Game", "VC", "ME"];
  const genderOptions = ["All", "Male", "Female", "Mixed"];

  type Club = {
    id: string;
    name: string;
    image: string | null;
    members: number;
    gender: string;
  };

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

export default ClubsPage;
