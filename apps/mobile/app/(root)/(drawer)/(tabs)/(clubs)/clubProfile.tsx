"use client";

import { useState } from "react";
import {
  View,
  Text,
  Image,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  Dimensions,
  SafeAreaView,
  FlatList,
  ActivityIndicator,
} from "react-native";
import { Feather } from "@expo/vector-icons";
import { api } from "@/lib/trpc-client";
import { useLocalSearchParams } from "expo-router";

const { width } = Dimensions.get("window");

const ClubProfile = () => {
  const [activeTab, setActiveTab] = useState("team");
  const { clubID } = useLocalSearchParams(); // Extracting clubID from params
  const validClubID = Array.isArray(clubID) ? clubID[0] : clubID;

  const {
    data: clubInfo,
    isPending: clubsPending,
    isError: clubsError,
    error,
  } = api.clubs.getClubDetails.useQuery({
    clubID: validClubID,
  });

  // const clubInfo = {
  //   name: "Mental and E-Sports Club",
  //   logo: "/placeholder.svg?height=100&width=100",
  //   coverImage: "/placeholder.svg?height=300&width=600",
  //   description:
  //     "The official account of the Mental and Electronic Sports club at King Fahd University of Petroleum and Minerals. We aim to create a competitive environment for the gaming community and prepare various events and competitions.",
  //   stats: {
  //     members: 42,
  //     events: 12,
  //     tournaments: 8,
  //   },
  //   team: [
  //     {
  //       id: "1",
  //       name: "Ahmed",
  //       role: "A",
  //       avatar: "/placeholder.svg?height=60&width=60",
  //     },
  //     {
  //       id: "2",
  //       name: "Youssef",
  //       role: "Member",
  //       avatar: "/placeholder.svg?height=60&width=60",
  //     },
  //     {
  //       id: "3",
  //       name: "Ali",
  //       role: "Member",
  //       avatar: "/placeholder.svg?height=60&width=60",
  //     },
  //     {
  //       id: "4",
  //       name: "Haider",
  //       role: "Member",
  //       avatar: "/placeholder.svg?height=60&width=60",
  //     },
  //     {
  //       id: "5",
  //       name: "Hassan",
  //       role: "Member",
  //       avatar: "/placeholder.svg?height=60&width=60",
  //     },
  //     {
  //       id: "6",
  //       name: "Ibrahim",
  //       role: "Member",
  //       avatar: "/placeholder.svg?height=60&width=60",
  //     },
  //     {
  //       id: "7",
  //       name: "Fahd",
  //       role: "Member",
  //       avatar: "/placeholder.svg?height=60&width=60",
  //     },
  //     {
  //       id: "8",
  //       name: "Samer",
  //       role: "Member",
  //       avatar: "/placeholder.svg?height=60&width=60",
  //     },
  //   ],
  // };

  type ClubInfo = {
    id: string;
    name: string;
    image: string | null;
    createdAt: Date;
    updatedAt: Date;
    description: string | null;
    presidentId: string;
    gender: "Male" | "Female" | "Mixed";
    events: {
      id: string;
      description: string | null;
      title: string | null;
      eventDate: Date | null;
      location: string | null;
      capacity: number | null;
      cancellationDeadline: Date | null;
    }[];
    clubMembers: {
      userId: string | null;
      role: string | null;
      joinedAt: Date | null;
      users: {
        // id: text("id").primaryKey(),
        name: string | null;
        email: string | null;
        emailVerified: boolean | null;
        image: string | null;
        createdAt: Date;
        updatedAt: Date;
        role: string | null;
        banned: boolean | null;
        banReason: string | null;
        banExpires: Date | null;
        isSubscribed: boolean | null;
      };
    }[];
  };

  type TeamMember = {
    id: string;
    name: string;
    role: string;
    avatar: string;
  };
  const TeamMember = ({
    member,
  }: {
    member: ClubInfo["clubMembers"][number];
  }) => (
    <View style={styles.teamMember}>
      <View style={styles.avatarContainer}>
        <Image
          source={{ uri: member.users.image ?? "https://placehold/60x60" }}
          style={styles.avatar}
        />
        {member.role === "Admin" && (
          <View style={styles.adminBadge}>
            <Text style={styles.adminBadgeText}>Admin</Text>
          </View>
        )}
      </View>
      <Text style={styles.memberName}>{member.users.name}</Text>
      <Text style={styles.memberRole}>{member.role}</Text>
    </View>
  );

  if (clubsPending) {
    return <ActivityIndicator />;
  }
  if (clubsError || !!!clubInfo) {
    console.log(error);
    return <Text> Error</Text>;
  }
  return (
    <SafeAreaView style={styles.container}>
      <View>
        {/* Header */}
        <View style={styles.header}>
          <Image
            source={{
              uri: clubInfo?.image ?? "https://placehold/60x60",
            }}
            style={styles.coverImage}
          />
          <View style={styles.headerOverlay}></View>
        </View>

        {/* Club Info */}
        <View style={styles.clubInfoContainer}>
          <View style={styles.clubInfo}>
            <View style={styles.clubInfoHeader}>
              <Image
                source={{ uri: clubInfo.image ?? "https://placehold/60x60" }}
                style={styles.clubLogo}
              />
              <View style={styles.clubDetails}>
                <Text style={styles.clubName}>
                  {clubInfo.name}
                  <Text style={styles.clubEmoji}> 🎮</Text>
                </Text>
                <Text style={styles.clubDescription}>
                  {clubInfo.description}
                </Text>
              </View>
            </View>

            <View style={styles.statsContainer}>
              <View style={styles.statItem}>
                <Text style={styles.statValue}>
                  👥 {clubInfo.clubMembers.length}
                </Text>
                <Text style={styles.statLabel}>Members</Text>
              </View>
              <View style={styles.statItem}>
                <Text style={styles.statValue}>
                  📅 {clubInfo.events.length}
                </Text>
                <Text style={styles.statLabel}>Events</Text>
              </View>
              <View style={styles.statItem}>
                <Text style={styles.statValue}>
                  🏆 {clubInfo.clubMembers.length}
                </Text>
                <Text style={styles.statLabel}>Tournaments</Text>
              </View>
            </View>

            <TouchableOpacity style={styles.followButton}>
              <Text style={styles.followButtonText}>Follow</Text>
              <Text style={styles.followButtonPlus}>+</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Tabs */}
        <View style={styles.tabsContainer}>
          {[
            { id: "team", icon: "👥" },
            { id: "events", icon: "📅" },
            { id: "achievements", icon: "🏆" },
          ].map((tab) => (
            <TouchableOpacity
              key={tab.id}
              onPress={() => setActiveTab(tab.id)}
              style={[styles.tab, activeTab === tab.id && styles.activeTab]}
            >
              <Text
                style={[
                  styles.tabText,
                  activeTab === tab.id && styles.activeTabText,
                ]}
              >
                {tab.icon} {tab.id}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* Tab Content */}
        <View style={styles.tabContent}>
          {activeTab === "team" && (
            <FlatList
              data={clubInfo.clubMembers}
              renderItem={({ item }) => <TeamMember member={item} />}
              keyExtractor={(item) => item.userId!}
              numColumns={4}
              columnWrapperStyle={styles.teamGrid}
            />
          )}
          {activeTab === "events" && (
            <View style={styles.emptyState}>
              <Text style={styles.emptyStateText}>
                Upcoming events will appear here
              </Text>
            </View>
          )}
          {activeTab === "achievements" && (
            <View style={styles.emptyState}>
              <Text style={styles.emptyStateText}>
                Club achievements will appear here
              </Text>
            </View>
          )}
        </View>
      </View>

      {/* Bottom Navigation */}
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F3F4F6",
  },
  header: {
    height: 200,
  },
  coverImage: {
    width: "100%",
    height: "100%",
  },
  headerOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "rgba(0, 0, 0, 0.3)",
  },
  backButton: {
    position: "absolute",
    top: 16,
    left: 16,
    padding: 8,
    borderRadius: 20,
    backgroundColor: "rgba(255, 255, 255, 0.2)",
  },
  clubInfoContainer: {
    paddingHorizontal: 16,
    marginTop: -64,
  },
  clubInfo: {
    backgroundColor: "white",
    borderRadius: 16,
    padding: 16,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  clubInfoHeader: {
    flexDirection: "row",
    alignItems: "flex-start",
  },
  clubLogo: {
    width: 80,
    height: 80,
    borderRadius: 16,
    marginRight: 16,
    borderWidth: 4,
    borderColor: "white",
  },
  clubDetails: {
    flex: 1,
  },
  clubName: {
    fontSize: 20,
    fontWeight: "bold",
  },
  clubEmoji: {
    color: "#10B981",
  },
  clubDescription: {
    fontSize: 14,
    color: "#6B7280",
    marginTop: 4,
  },
  statsContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 16,
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: "#E5E7EB",
  },
  statItem: {
    alignItems: "center",
  },
  statValue: {
    fontSize: 16,
    fontWeight: "600",
    color: "#374151",
  },
  statLabel: {
    fontSize: 12,
    color: "#6B7280",
    marginTop: 2,
  },
  followButton: {
    backgroundColor: "#10B981",
    borderRadius: 8,
    paddingVertical: 12,
    marginTop: 16,
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
  },
  followButtonText: {
    color: "white",
    fontSize: 16,
    fontWeight: "600",
  },
  followButtonPlus: {
    color: "white",
    fontSize: 18,
    fontWeight: "bold",
    marginLeft: 4,
  },
  tabsContainer: {
    flexDirection: "row",
    paddingHorizontal: 16,
    marginTop: 16,
    borderBottomWidth: 1,
    borderBottomColor: "#E5E7EB",
  },
  tab: {
    paddingVertical: 12,
    paddingHorizontal: 16,
    marginRight: 16,
  },
  activeTab: {
    borderBottomWidth: 2,
    borderBottomColor: "#10B981",
  },
  tabText: {
    fontSize: 14,
    fontWeight: "500",
    color: "#6B7280",
    textTransform: "capitalize",
  },
  activeTabText: {
    color: "#10B981",
  },
  tabContent: {
    padding: 16,
  },
  teamGrid: {
    justifyContent: "space-between",
  },
  teamMember: {
    alignItems: "center",
    width: (width - 64) / 4,
    marginBottom: 16,
  },
  avatarContainer: {
    position: "relative",
    marginBottom: 8,
  },
  avatar: {
    width: 64,
    height: 64,
    borderRadius: 32,
    borderWidth: 2,
    borderColor: "#10B981",
  },
  adminBadge: {
    position: "absolute",
    bottom: -4,
    left: "50%",
    transform: [{ translateX: -20 }],
    backgroundColor: "#10B981",
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 10,
  },
  adminBadgeText: {
    color: "white",
    fontSize: 10,
    fontWeight: "500",
  },
  memberName: {
    fontSize: 12,
    fontWeight: "500",
  },
  memberRole: {
    fontSize: 10,
    color: "#6B7280",
  },
  emptyState: {
    backgroundColor: "white",
    borderRadius: 8,
    padding: 16,
    alignItems: "center",
  },
  emptyStateText: {
    color: "#6B7280",
    textAlign: "center",
  },
  bottomNav: {
    flexDirection: "row",
    justifyContent: "space-around",
    alignItems: "center",
    backgroundColor: "white",
    paddingVertical: 8,
    borderTopWidth: 1,
    borderTopColor: "#E5E7EB",
  },
  navItem: {
    alignItems: "center",
  },
  navIcon: {
    fontSize: 24,
    marginBottom: 2,
  },
  navText: {
    fontSize: 12,
    color: "#6B7280",
  },
  activeNavItem: {
    color: "#10B981",
  },
});

export default ClubProfile;
