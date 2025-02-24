import { View, TouchableOpacity, Text } from "react-native";

interface ProjectTabsProps {
    activeTab: string;
    setActiveTab: React.Dispatch<React.SetStateAction<string>>;
}

export default function ProjectTabs({ activeTab, setActiveTab }: ProjectTabsProps) {
    // const [activeTab, setActiveTab] = useState("Project Details");

    return (
        <View className="flex-row justify-center items-center mt-4 mb-4 border-b border-gray-300">
            {/* Projects Tab */}
            <TouchableOpacity
                onPress={() => setActiveTab("Project Details")}
                className={`flex-1 items-center pb-2 ${
                    activeTab === "Project Details"
                    ? "border-b-2 border-[#34A853]"
                    : "border-b border-transparent"
                }`}
                >
                <Text
                    className={`text-2xl font-bold ${
                    activeTab === "Project Details"
                        ? "text-[#34A853]"
                        : "text-gray-400"
                    }`}
                >
                    Project Details
                </Text>
            </TouchableOpacity>

            {/* Candidates Tab */}
            <TouchableOpacity
                onPress={() => setActiveTab("Members")}
                className={`flex-1 items-center pb-2 ${
                    activeTab === "Members"
                    ? "border-b-2 border-[#34A853]"
                    : "border-b border-transparent"
                }`}
                >
                <Text
                    className={`text-2xl font-bold ${
                    activeTab === "Members" ? "text-[#34A853]" : "text-gray-400"
                    }`}
                >
                    Members
                </Text>
            </TouchableOpacity>
        </View>
    )
}