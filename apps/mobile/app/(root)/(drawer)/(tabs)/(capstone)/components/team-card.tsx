import {
  View,
  Text,
  Button,
  ActivityIndicator,
  TouchableOpacity,
  Image,
} from "react-native";
import { api } from "../../../../../../lib/trpc-client";
import { authClient } from "@/lib/auth-client";
import { useRouter } from "expo-router";
import { TeamCardProps } from "../types";

export default function TeamCard({ userType }: { userType: string }) {
  const router = useRouter();
  const { data: session } = authClient.useSession();
  const userId = session!.user!.id;

  const {
    data: apiData,
    isLoading: isLoading,
    isError: isError,
  } = api.capstone.getIdeaByUserId.useQuery(userId);

  let teamCardProps: TeamCardProps | null = null;
  if (apiData && "id" in apiData) {
    teamCardProps = {
      ideaId: apiData.id,
      title: apiData.title,
      description: apiData.description,
    };
  }

  if (isLoading) {
    return <ActivityIndicator />;
  }
  if (isError) {
    return <Text>Error</Text>;
  }

  if (userType === "team_member") {
    return (
      <View className="flex-row">
        {/* Image */}
        <Image
          source={{
            uri: "https://i2iohbztj6.ufs.sh/f/8kMNzcYyPUWb4r7DBzl0onPULE8HSGTKJc6yXRvgZ9w7Qhxt",
          }}
          className="w-32 h-32 rounded-lg mr-4 mt-5"
        />

        {/* Text Content */}
        <View className="flex-1 pt-7 pl-5">
          {/* Title */}
          <Text className="text-base font-bold mb-1">
            {teamCardProps!.title}
          </Text>

          {/* Description and Seats */}
          <View className="flex-row justify-between items-start">
            <Text className="text-sm text-gray-600 flex-1 mr-2">
              {teamCardProps!.description.split(" ").slice(0, 10).join(" ")}
              {teamCardProps!.description.split(" ").length > 10 ? "..." : ""}
            </Text>
          </View>
          {/* Button */}
          <TouchableOpacity
            className="bg-[#34A853] py-1.5 px-3 rounded-lg mt-2"
            onPress={() =>
              router.push(`./(projectPage)/${teamCardProps!.ideaId}`)
            }
          >
            <Text className="text-white text-center text-lg">See more</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  } else if (userType === "idea_owner") {
    return (
      <View className="flex-row">
        {/* Image */}
        <Image
          source={{
            uri: "https://i2iohbztj6.ufs.sh/f/8kMNzcYyPUWb4r7DBzl0onPULE8HSGTKJc6yXRvgZ9w7Qhxt",
          }}
          className="w-32 h-32 rounded-lg mr-4 mt-5"
        />

        {/* Text Content */}
        <View className="flex-1 pt-7 pl-5">
          {/* Title */}
          <Text className="text-base font-bold mb-1">
            {teamCardProps!.title}
          </Text>

          {/* Description and Seats */}
          <View className="flex-row justify-between items-start">
            <Text className="text-sm text-gray-600 flex-1 mr-2">
              {teamCardProps!.description.split(" ").slice(0, 10).join(" ")}
              {teamCardProps!.description.split(" ").length > 10 ? "..." : ""}
            </Text>
          </View>
          {/* Button */}
          <TouchableOpacity
            className="bg-[#34A853] py-1.5 px-3 rounded-lg mt-2"
            onPress={() =>
              router.push(`./(projectPage)/${teamCardProps!.ideaId}`)
            }
          >
            <Text className="text-white text-center text-lg">
              See Your Idea
            </Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  } else {
  }
}
