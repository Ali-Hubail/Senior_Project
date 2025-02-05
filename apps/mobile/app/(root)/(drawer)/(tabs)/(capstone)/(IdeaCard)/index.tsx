import React from "react";
import { View, Text, Image, TouchableOpacity } from "react-native";

interface IdeaCardProps {
  index: number;
  card: {
    title: string;
    description: string;
    image: string;
    major: string;
    majorColor: string;
    seats: string;
    seatsColor: string;
  };
  onPressSeeMore: (index: number) => void;
}

const IdeaCard: React.FC<IdeaCardProps> = ({ index, card, onPressSeeMore }) => {
  return (
    <View className="flex-row bg-white p-4 rounded-lg mb-6 shadow-md relative ml-2 mr-2">
      {/* Image */}
      <Image
        source={{ uri: card.image }}
        className="w-20 h-20 rounded-lg mr-4"
      />

      {/* Text Content */}
      <View className="flex-1">
        {/* Title */}
        <Text className="text-base font-bold mb-1">{card.title}</Text>

        {/* Description and Seats */}
        <View className="flex-row justify-between items-start">
          <Text className="text-sm text-gray-600 flex-1 mr-2">
            {card.description.split(" ").slice(0, 15).join(" ")}
            {card.description.split(" ").length > 15 ? "..." : ""}
          </Text>
          <View
            className="py-1 px-2 rounded"
            style={{ backgroundColor: card.seatsColor }}
          >
            <Text className="text-red-800 text-xs">{card.seats}</Text>
          </View>
        </View>

        {/* Button */}
        <TouchableOpacity
          className="bg-[#34A853] py-1 px-3 rounded-lg mt-2"
          onPress={() => onPressSeeMore(index)}
        >
          <Text className="text-white text-center text-sm">See more</Text>
        </TouchableOpacity>
      </View>

      {/* Major Label */}
      <View
        className={`absolute top-2 right-2 py-1 px-2 rounded`}
        style={{ backgroundColor: card.majorColor }}
      >
        <Text className="text-white text-xs">{card.major}</Text>
      </View>
    </View>
  );
};

export default IdeaCard;
