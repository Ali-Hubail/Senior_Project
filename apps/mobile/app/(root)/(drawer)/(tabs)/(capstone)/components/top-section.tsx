import { View, Text, Button, ActivityIndicator, TouchableOpacity } from "react-native";
import { api } from "../../../../../../lib/trpc-client";
import { authClient } from "@/lib/auth-client";
import { useRouter } from "expo-router";

export default function TopSection() {
    const router = useRouter();
    const { data: session } = authClient.useSession();
    const userId = session!.user!.id;

    const { 
        data: apiData, 
        isLoading: isLoading, 
        isError: isError
    } = api.capstone.getUserStatus.useQuery(userId);

    if (isLoading) {
        return <ActivityIndicator />;
    }
    if (isError) {
        return <Text>Error</Text>;
    }   

    const userStatus = apiData!.status;
    // var userStatus = "new_user"; // For testing purposes

    const content = () => {
        if (userStatus === "incomplete_profile") {
            return (
                <View>
                    <Text className="text-base font-bold mb-1">Please complete your profile and choose a major before posting an idea or joining a team.</Text>
                    <TouchableOpacity
                        className="bg-[#34A853] py-1.5 px-3 rounded-lg mt-2"
                        onPress={() => {/* Navigate to profile form */}}
                    >
                        <Text className="text-white text-center text-lg">Complete Profile</Text>
                    </TouchableOpacity>
                </View>
            );
        } 
        else if (userStatus === "team_member") {
            return (
                <View>
                    <Text className="text-base font-bold mb-1">
                        You are currently in a team. You can view your team’s idea but cannot edit it.
                    </Text>

                    <View className="flex-row gap-x-2 mt-2">
                        <TouchableOpacity
                            className="bg-[#34A853] py-2 px-3 rounded-lg flex-1"
                            onPress={() => {/* View team action */}}
                        >
                            <Text className="text-white text-center text-lg">View Team</Text>
                        </TouchableOpacity>

                        <TouchableOpacity
                            className="bg-red-500 py-2 px-3 rounded-lg flex-1"
                            onPress={() => {/* Leave team action */}}
                        >
                            <Text className="text-white text-center text-lg">Leave Team</Text>
                        </TouchableOpacity>
                    </View>
                </View>
            );
        } 
        else if (userStatus === "idea_owner") {
            return (
                <View>
                    <Text className="text-base font-bold mb-2">
                        You own this idea. You can apply changes, cancel changes, or delete the idea.
                    </Text>

                    <View className="flex-row gap-x-2">
                        <TouchableOpacity className="bg-[#34A853] py-2 px-3 rounded-lg flex-1" onPress={() => {}}>
                            <Text className="text-white text-center text-lg">Edit Idea</Text>
                        </TouchableOpacity>

                        <TouchableOpacity className="bg-[#34A853] py-2 px-3 rounded-lg flex-1" onPress={() => {}}>
                            <Text className="text-white text-center text-lg">View Idea</Text>
                        </TouchableOpacity>

                        <TouchableOpacity className="bg-red-500 py-2 px-3 rounded-lg flex-1" onPress={() => {}}>
                            <Text className="text-white text-center text-lg">Delete Idea</Text>
                        </TouchableOpacity>
                    </View>
                </View>
            );
        } 
        else if (userStatus === "not_in_capstone_program") {
            return (
                <View>
                    <Text className="text-base font-bold mb-1">You are not part of the capstone program and cannot use certain features.</Text>
                </View>
            );
        } 
        else if (userStatus === "new_user") {
            return (
                <View>
                    <Text className="text-base font-bold mb-1">Create a new idea and submit it.</Text>
                    <TouchableOpacity
                        className="bg-[#34A853] py-1.5 px-3 rounded-lg mt-2"
                        onPress={() => router.push("./(postIdea)")}
                    >
                        <Text className="text-white text-center text-lg">Post Idea</Text>
                    </TouchableOpacity>
                </View>
            );
        } 
        else {
            return (
                <View>
                    <Text className="text-base mb-1">An unexpected error occurred. Please try again later.</Text>
                </View>
            );
        }
    };

    return (
        <View className="bg-white p-4 rounded-lg mb-6 shadow-md relative ml-2 mr-2">
            {content()}
        </View>
    );
}
