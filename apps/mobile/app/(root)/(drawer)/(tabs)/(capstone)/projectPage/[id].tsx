import {
    View,
    Text,
    ScrollView,
    ActivityIndicator,
    Image,
    TouchableOpacity,
} from "react-native";
import {
    Link,
    Redirect,
    Stack,
    router,
    useLocalSearchParams,
} from "expo-router";
import { api } from "../../../../../../lib/trpc-client"; 
import { Member } from "../types";
import MemberCard from "../memberCard";
import MemberGrid from "../membersGrid";

export default function IdeaPage() {

    interface Project {
        id: string;
        title: string;
        description: string;
    }

    const {id} = useLocalSearchParams();

    const {
        data: apiData_project,
        isPending: isLoading_project,
        isError: isError_project,
    } = api.capstone.getIdeaById.useQuery(id.toString());
    const {
        data: apiData_members,
        isPending: isLoading_members,
        isError: isError_members,
    } = api.capstone.getIdeaMembers.useQuery(id.toString());

    const project : Project = apiData_project?.[0]!;
    const members : Member[] = apiData_members?.map(
        (memmber: Member) => 
            ({
                id: memmber.id,
                name: memmber.name,
                role: memmber.role,
                major: memmber.major,
            })
    )!;

    const totalSlots = 6; // Total available member slots
    const filledSlots = members?.length;
    const full = filledSlots >= totalSlots;
    const getStudentColor = (memberIndex: string): string => {
        const parsedIndex = parseInt(memberIndex, 10); // Convert string to number
    
        // Gradient from green to dark red
        const colors = [
          "#C7EA46", // Light Green (1/6)
          "#A3D65C", // Greenish Yellow (2/6)
          "#F2F273", // Yellow (3/6)
          "#F2C573", // Orange (4/6)
          "#EF9A9A", // Light Red (5/6)
          "#B71C1C", // Dark Red (6/6)
        ];
    
        if (parsedIndex >= 1 && parsedIndex <= 6) {
            return colors[parsedIndex - 1];
        }
        return "transparent"; // Default color if out of range
    };


    if (isLoading_project || isLoading_members) {
        return (
            <View className="flex-1 justify-center items-center bg-gray-100">
                <ActivityIndicator size="large" color="#00ff00" />
                <Text>Loading project...</Text>
            </View>
        );
    }
    
    if (isError_project || isError_members) {
        return (
            <View className="flex-1 justify-center items-center bg-gray-100">
                <Text className="text-red-500">
                Failed to load project. Please try again later.
                </Text>
            </View>
        );
    }

    return (
        <View>
            <ScrollView className="bg-white shadow-md">
                <View className="p-4 rounded-lg mb-5 ml-2 mr-2">
                    <Image
                        source={require("@/assets/images/valorant_promo.png")}
                        className="w-full h-fill rounded-lg mb-3"
                    />
                    <Text className="text-lg font-bold mb-2">{project.title}</Text>
                    <Text className="text-sm text-gray-600 mb-2 leading-tight">{project.description}</Text>
                </View>
                <View>
                    <Text className="text-lg text-center font-bold mb-2">Our Team</Text>
                    <View className="flex">
                        <MemberGrid members={members}/>
                        <View className="flex-row">
                            <View className="bg-red"></View>
                        </View>
                    </View>
                    <View className="flex-row items-center justify-between px-6 mt-5 mb-10">
                        {/* Join Button */}
                        {
                            full && (
                                <View className="bg-red-500 w-5/6 py-3 rounded-full flex items-center">
                                    <Text className="text-white font-bold text-lg">Full</Text>
                                </View>
                            )
                        }
                        {
                            !full && (
                                <TouchableOpacity className="bg-green-500 w-5/6 py-3 rounded-full flex items-center">
                                    <Text className="text-white font-bold text-lg">Request To Join</Text>
                                </TouchableOpacity>
                            )
                        }
                        {/* Member Count Indicator */}
                        <View 
                        className="bg-red-400 w-12 h-12 rounded-full flex items-center justify-center ml-2"
                        style={{ backgroundColor:  getStudentColor(filledSlots.toString())}}>
                            <Text className="text-white font-bold text-lg">{filledSlots}/{totalSlots}</Text>
                        </View>
                    </View>
                </View>
            </ScrollView>
        </View>
    );
}