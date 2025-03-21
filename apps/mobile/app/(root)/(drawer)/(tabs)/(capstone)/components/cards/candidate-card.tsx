import { Ionicons } from "@expo/vector-icons";
import { View, Text, Image, TouchableOpacity } from "react-native";

interface CandidateCardProps {
  student: {
    id: string;
    name: string;
    major: string | null;
    image: string;
    description: string;
  };
  onPressSeeMore: (studentId: string) => void;
}

// CandidateCard component
const CandidateCard = ({ student, onPressSeeMore }: CandidateCardProps) => {
  return (
    <TouchableOpacity
      activeOpacity={0.7}
      onPress={() => {
        return onPressSeeMore(student.id);
      }}
    >
      <View className="bg-white rounded-3xl shadow-md mx-4 p-4 mb-6">
        <View className="flex-row items-center">
          <View className="w-16 h-16 rounded-full bg-emerald-100 justify-center items-center shadow-sm">
            <Text className="text-2xl font-bold text-[#1ed87e]">
              {student.name?.[0] || "A"}
            </Text>
          </View>

          <View className="flex-1 ml-4">
            <Text className="text-lg font-semibold text-gray-800">
              {student.name || "User"}
            </Text>
            <Text className="text-gray-500 text-sm mr-3">
              {student.description.split(" ").slice(0, 10).join(" ")}
              {student.description.split(" ").length > 10 ? "..." : ""}
            </Text>
          </View>

          <View className="px-4 py-2 bg-emerald-50 rounded-lg">
            <Text className="text-[#1ed87e] font-medium">{student.major}</Text>
          </View>
        </View>
      </View>
    </TouchableOpacity>
  );
};
export default CandidateCard;
