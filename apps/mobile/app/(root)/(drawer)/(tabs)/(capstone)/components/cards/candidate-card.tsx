import { Ionicons } from "@expo/vector-icons";
import { View, Text, Image, TouchableOpacity } from "react-native";

interface CandidateCardProps {
  index: number;
  student: {
    id: string;
    name: string;
    major: string | null;
    image: string;
    description: string;
  };
  onPressSeeMore: (index: number) => void;
}

const CandidateCard = ({
  index,
  student,
  onPressSeeMore,
}: CandidateCardProps) => {
  return (
    <View className="flex-row bg-white p-4 pb-5 pt-2 rounded-lg mb-6 shadow-md relative ml-2 mr-2">
      {/* Image */}
      <View className="w-32 h-32 border-2 border-green-500  rounded-full flex items-center justify-center mt-3">
        <Ionicons name="person" size={64} color="#4CAF50" />
      </View>
      {/* Text Content */}
      <View className="flex-1 pt-3 pl-5">
        {/* Title */}
        <Text className="text-xl font-bold mb-1 mt-0">{student.name}</Text>

        <View className=" justify-between items-start">
          <Text className="text-sm text-gray-600 flex-1 mr-2">
            {student.description.split(" ").slice(0, 10).join(" ")}
            {student.description.split(" ").length > 10 ? "..." : ""}
          </Text>
        </View>

        {/* Button */}
        <TouchableOpacity
          className="bg-[#34A853] py-1.5 px-3 rounded-lg mt-2"
          onPress={() => onPressSeeMore(index)}
        >
          <Text className="text-white text-center text-lg">See more</Text>
        </TouchableOpacity>

        {/* Description and Seats */}
      </View>
      <View className="flex-row absolute bottom-2 left-10 ">
        <View
          className="py-1 px-2 rounded-lg w-20 flex-row items-center justify-center"
          style={{ backgroundColor: "gray" }}
        >
          <Text className="text-white text-md">{student.major}</Text>
        </View>
      </View>
    </View>
  );
};

export default CandidateCard;
