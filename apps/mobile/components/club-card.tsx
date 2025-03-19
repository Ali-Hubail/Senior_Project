import { router } from "expo-router";
import { Pressable, View, Image, Text, StyleSheet, Alert } from "react-native";
import JoinButton from "./clubsButton";
import { api } from "@/lib/trpc-client";
import { useEffect, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";

type Club = {
  id: string;
  name: string;
  image: string | null;
  members: number;
  gender: string;
};

const ClubCard = ({ club }: { club: Club }) => {
  const { data: userClubs } = api.events.getUserClubs.useQuery();
  const queryClient = useQueryClient();

  // Local state: set of club IDs the user has joined.
  const [appliedClubIds, setAppliedClubIds] = useState<Set<string>>(new Set());
  const [isPending, setIsPending] = useState(false);
  const [isWithdrawing, setIsWithdrawing] = useState(false);

  // Sync local state with query data whenever it changes.
  useEffect(() => {
    const validIds =
      userClubs
        ?.map((e) => e.userClubsId)
        .filter((id): id is string => id !== null) || [];
    setAppliedClubIds(new Set(validIds));
  }, [userClubs]);

  // Mutation for joining the club.
  const { mutate: joinMutate } = api.clubs.joinClub.useMutation({
    onMutate: () => {
      setIsPending(true);
      // Optimistically add the club id.
      setAppliedClubIds((prev) => new Set([...prev, club.id]));
    },
    onSuccess: () => {
      setIsPending(false);
      Alert.alert(
        "Success",
        "You have successfully request to joined the club",
      );
      queryClient.invalidateQueries({ queryKey: ["events.getUserClubs"] });
    },
    onError: (error) => {
      console.error(error);
      setIsPending(false);
      Alert.alert("Error", error.message);
    },
  });

  // Mutation for withdrawing from the club.
  const { mutate: withdrawMutate } = api.clubs.withdrawClub.useMutation({
    onMutate: () => {
      setIsWithdrawing(true);
      // Optimistically remove the club id.
      setAppliedClubIds((prev) => {
        const newSet = new Set(prev);
        newSet.delete(club.id);
        return newSet;
      });
    },
    onSuccess: () => {
      setIsWithdrawing(false);
      Alert.alert(
        "Success",
        "You have successfully withdrawn your application from the club",
      );
      queryClient.invalidateQueries({ queryKey: ["events.getUserClubs"] });
    },
    onError: (error) => {
      console.error(error);
      setIsWithdrawing(false);
      Alert.alert("Error", error.message);
    },
  });

  return (
    <Pressable
      style={styles.clubCard}
      onPress={() =>
        router.push({
          pathname: "/(root)/(drawer)/(tabs)/(clubs)/clubProfile",
          params: { clubID: club.id },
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
        <JoinButton
          onPress={() => {
            joinMutate({ clubID: club.id });
          }}
          onWithdraw={() => {
            withdrawMutate({ clubID: club.id });
          }}
          isLoading={isPending || isWithdrawing}
          text={"Request to Join"}
          applied={appliedClubIds.has(club.id)}
        />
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
});

export default ClubCard;
