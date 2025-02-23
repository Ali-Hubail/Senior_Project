import { View, Text, Button, ActivityIndicator, TouchableOpacity } from "react-native";
import { api } from "../../../../../../lib/trpc-client";
import { authClient } from "@/lib/auth-client";
import { useRouter } from "expo-router";
import TeamCard from "./team-card";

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
    // var userStatus = "idea_owner"; // For testing purposes

    const content = () => {
        if (userStatus === "incomplete_profile") {
            return (
                <View>
                    <Text className="text-base font-bold mb-1">Please complete your profile to have full access to Capstone features.</Text>
                    <TouchableOpacity
                        className="bg-[#34A853] py-1.5 px-3 rounded-lg mt-2"
                        onPress={() => router.push("../(profile)")}
                    >
                        <Text className="text-white text-center text-lg">Complete Profile</Text>
                    </TouchableOpacity>
                </View>
            );
        } 
        else if (userStatus === "team_member") {
            return (
                <TeamCard />
            );
        } 
        else if (userStatus === "idea_owner") {
            return (
                <TeamCard />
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
                    <Text className="text-base font-bold mb-1">You can browse posted ideas and find a team that suits you or post your own idea from the button bellow.</Text>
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

    const heading = () => {
        if (userStatus === "incomplete_profile") {
            return "Welcome!";
        } 
        else if (userStatus === "team_member") {
            return "My Team";
        } 
        else if (userStatus === "idea_owner") {
            return "My Idea";
        } 
        else if (userStatus === "not_in_capstone_program") {
            return "Oops!";
        } 
        else if (userStatus === "new_user") {
            return "Welcome!";
        } 
        else {
            return "Error";
        }
    }

    return (
        <View>
            <Text className="mb-3 ml-5 mr-5 text-lg font-bold">{heading()}</Text>
            <View className="bg-white p-4 rounded-lg mb-6 shadow-md relative ml-2 mr-2">
                {content()}
            </View>
        </View>
        
    );
}
