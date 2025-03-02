import { View, TouchableOpacity, Text } from "react-native";

interface ProjectTabsProps {
  tabs: string[]; // Accept an array of tab names
  activeTab: string;
  setActiveTab: React.Dispatch<React.SetStateAction<string>>;
}

export default function TabSwitcher({
  tabs,
  activeTab,
  setActiveTab,
}: ProjectTabsProps) {
  return (
    <View className="flex-row justify-center  items-center mt-4 mb-4  border-b border-gray-300">
      {tabs.map((tab) => (
        <TouchableOpacity
          key={tab}
          onPress={() => setActiveTab(tab)}
          className={`flex-1 items-center pb-2 ${
            activeTab === tab
              ? "border-b-2 border-[#34A853]"
              : "border-b border-transparent"
          }`}
        >
          <Text
            className={`text-2xl font-bold ${activeTab === tab ? "text-[#34A853]" : "text-gray-400"}`}
          >
            {tab}
          </Text>
        </TouchableOpacity>
      ))}
    </View>
  );
}
