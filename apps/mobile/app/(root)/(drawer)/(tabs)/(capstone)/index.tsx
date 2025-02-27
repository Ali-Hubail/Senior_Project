import { useState } from "react";
import { View } from "react-native";
import ProjectsScreen from "./capstone-tabs/projects";
import TabSwitcher from "./components/Tab-Switcher";
import CandidatesScreen from "./capstone-tabs/candidates";

export default function CapstoneScreen() {
  const [activeTab, setActiveTab] = useState("Projects");

  if (activeTab === "Projects") {
    return (
      <View className="flex-1 bg-gray-100 ">
        {/* Tabs Container */}
        <TabSwitcher
          tabs={["Projects", "Candidates"]}
          activeTab={activeTab}
          setActiveTab={setActiveTab}
        />

        {/* Content */}
        <ProjectsScreen />
      </View>
    );
  } else {
    return (
      <View className="flex-1 bg-gray-100">
        {/* Tabs Container */}
        <TabSwitcher
          tabs={["Projects", "Candidates"]}
          activeTab={activeTab}
          setActiveTab={setActiveTab}
        />

        {/* Content */}
        <CandidatesScreen />
      </View>
    );
  }
}
