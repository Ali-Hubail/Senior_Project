import { router } from "expo-router";
import { Pressable, View, Image, Text, StyleSheet, Alert } from "react-native";
import JoinButton from "./JoinButton";
import { api } from "@/lib/trpc-client";
import { useState } from "react";
type Club = {
  id: string;
  name: string;
  image: string | null;
  members: number;
  gender: string;
};

const ClubCard = ({ club }: { club: Club }) => {
  const [isPending, setIsPending] = useState(false);
  const { mutate } = api.clubs.joinClub.useMutation({
    onSuccess: () => {
      setIsPending(false);
      Alert.alert("Success", "You have successfully joined the club");
    },
    onMutate: () => {
      setIsPending(true);
    },
    onError: (error) => {
      console.error(error);
      setIsPending(false);
      Alert.alert("Error", error.message);
    },
  });
  return (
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
        <View style={{ flexDirection: "row", justifyContent: "flex-end", marginTop: -28 ,marginRight:-5 }}>
        <JoinButton
          onPress={() => {
            mutate({ clubID: club.id });
          }}
          isLoading={isPending}
          text={"Request to Join"} 
        />
        </View>
      </View>
    </Pressable>
  );
};

const styles = StyleSheet.create({
  clubCard: {
    backgroundColor: "#fff",
    borderRadius: 8,
    marginBottom: 16,
    overflow: "hidden",
    alignItems: "center"
  },
  clubImage: {
    width: 500,
    height: 150,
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
    marginRight:170,
  },
  clubGender: {
    fontSize: 12,
    backgroundColor: "#f0f0f0",
    paddingVertical: 4,
    paddingHorizontal: 8,
    borderRadius: 12,
    marginTop:-100
    
    
  },
  clubDetails: {
    marginBottom: -20,
    paddingRight:130,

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
});
export default ClubCard;
function setIsPending(arg0: boolean) {
  throw new Error("Function not implemented.");
}
