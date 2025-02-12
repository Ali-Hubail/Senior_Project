import { View, Text, Image, TouchableOpacity } from "react-native";

interface IdeaCardProps {
  index: number;
  card: {
    id: string;
    title: string;
    description: string;
    image: string;
    majors: string[];
    majorColor: string;
    seats: string;
    seatsColor: string;
  };
  onPressSeeMore: (index: number) => void;
}

export default function IdeaCard({
  index,
  card,
  onPressSeeMore,
}: IdeaCardProps) {
  const majors = card.majors;

  function majorColor(major: string): string {
    if (major === "ME") {
      return card.majorColor;
    } else {
      return "#979797"; // gray-100 color
    }
  }

  return (
    <View className="flex-row bg-white p-4 rounded-lg mb-6 shadow-md relative ml-2 mr-2">
      {/* Image */}
      <Image
        source={require("@/assets/images/ME_2.png")}
        className="w-32 h-32 rounded-lg mr-4 mt-5"
      />

      {/* Text Content */}
      <View className="flex-1 pt-7 pl-5">
        {/* Title */}
        <Text className="text-base font-bold mb-1">{card.title}</Text>

        {/* Description and Seats */}
        <View className="flex-row justify-between items-start">
          <Text className="text-sm text-gray-600 flex-1 mr-2">
            {card.description.split(" ").slice(0, 10).join(" ")}
            {card.description.split(" ").length > 10 ? "..." : ""}
          </Text>
          <View
            className="py-2 px-3 rounded"
            style={{ backgroundColor: card.seatsColor }}
          >
            <Text className="text-black text-s">{card.seats}</Text>
          </View>
        </View>

        {/* Button */}
        <TouchableOpacity
          className="bg-[#34A853] py-1.5 px-3 rounded-lg mt-2"
          onPress={() => onPressSeeMore(index)}
        >
          <Text className="text-white text-center text-lg">See more</Text>
        </TouchableOpacity>
      </View>

      {/* Major Label */}

      <View className="flex-row absolute top-2 right-2 space-x-2">
        {majors.map((major, index) => (
          <View
            key={index}
            className="py-1 px-2 rounded ml-1"
            style={{ backgroundColor: majorColor(major) }}
          >
            <Text className="text-white text-s">{major}</Text>
          </View>
        ))}
      </View>
    </View>
  );
}
