import {
  View,
  Text,
  Image,
  ScrollView,
  Pressable,
  StyleSheet,
} from "react-native";

const MentalEsportsClubPage = () => {
  const teamMembers = [
    { name: "Ahmed", role: "Admin" },
    { name: "Youssef", role: "Member" },
    { name: "Ali", role: "Member" },
    { name: "Haider", role: "Member" },
    { name: "Hassan", role: "Member" },
    { name: "Ibrahim", role: "Member" },
  ];

  return (
    <ScrollView contentContainerStyle={styles.container}>
      {/* Header Section */}
      <View style={styles.headerContainer}>
        <Image
          source={require("@/assets/images/the_commen_image.png")}
          style={styles.backgroundImage}
        />
        <Image
          source={require("@/assets/images/the_icon_of_the_club.png")}
          style={styles.clubLogo}
        />
        <Text style={styles.clubName}>Mental and E-Sports Club 🎮</Text>
        <Text style={styles.clubDescription}>
          The official account of the Mental and Electronic Sports Club at King
          Fahd University of Petroleum and Minerals. We aim to create a
          competitive environment for the gaming community and prepare various
          events and competitions ✨
        </Text>
        <Pressable style={styles.followButton}>
          <Text style={styles.followButtonText}>Request to join</Text>
        </Pressable>
      </View>

      {/* Team Section */}
      <Text style={styles.teamTitle}>Our Team</Text>
      <View style={styles.teamContainer}>
        {teamMembers.map((member, index) => (
          <View key={index} style={styles.teamMemberCard}>
            <View style={styles.avatarPlaceholder}>
              <Text style={styles.avatarText}>{member.name[0]}</Text>
            </View>
            <Text style={styles.memberName}>{member.name}</Text>
            <Text style={styles.memberRole}>{member.role}</Text>
          </View>
        ))}
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    padding: 16,
    backgroundColor: "#FFFFFF",
  },
  headerContainer: {
    alignItems: "center",
    marginBottom: 24,
    position: "relative",
  },
  backgroundImage: {
    width: "100%",
    height: 200,
    position: "absolute",
    top: 0,
    left: 0,
    borderRadius: 10,
  },
  clubLogo: {
    width: 80,
    height: 80,
    borderRadius: 40,
    marginBottom: 16,
    marginTop: 120,
  },
  clubName: {
    fontSize: 20,
    fontWeight: "bold",
    textAlign: "center",
    marginBottom: 8,
  },
  clubDescription: {
    fontSize: 14,
    textAlign: "center",
    color: "#555",
    marginBottom: 16,
  },
  followButton: {
    backgroundColor: "#34A85D",
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 8,
  },
  followButtonText: {
    color: "#FFFFFF",
    fontWeight: "bold",
    fontSize: 16,
  },
  teamTitle: {
    fontSize: 18,
    fontWeight: "bold",
    marginBottom: 16,
    textAlign: "center",
  },
  teamContainer: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
  },
  teamMemberCard: {
    alignItems: "center",
    width: "48%",
    marginBottom: 16,
  },
  avatarPlaceholder: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: "#34A85D",
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 8,
  },
  avatarText: {
    fontSize: 20,
    fontWeight: "bold",
    color: "#FFFFFF",
  },
  memberName: {
    fontSize: 16,
    fontWeight: "bold",
  },
  memberRole: {
    fontSize: 14,
    color: "#777",
  },
});

export default MentalEsportsClubPage;
