import { View, Text, Image, TouchableOpacity } from "react-native";

interface IdeaCardProps {
  index: number;
  card: {
    id: string;
    title: string;
    description: string;
    image: string;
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
  return (
    <View className="flex-row bg-white p-4 rounded-lg mb-6 shadow-md relative ml-2 mr-2">
      {/* Image */}
      <Image
        source={{
          uri: "https://i2iohbztj6.ufs.sh/f/8kMNzcYyPUWb4r7DBzl0onPULE8HSGTKJc6yXRvgZ9w7Qhxt",
        }}
        className="w-32 h-32 rounded-lg mr-4 mt-5"
      />
      {/* Text Content */}
      <View className="flex-1 pt-7 pl-5">
        {/* Title */}
        <Text className="text-base font-bold mb-1 mt-4">{card.title}</Text>

        <View className=" justify-between items-start">
          <Text className="text-sm text-gray-600 flex-1 mr-2">
            {card.description.split(" ").slice(0, 10).join(" ")}
            {card.description.split(" ").length > 10 ? "..." : ""}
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
        <View className="flex-row absolute top-0 right-0 space-x-2 ">
          <View
            className="py-1 px-2 rounded-lg"
            style={{ backgroundColor: card.seatsColor }}
          >
            <Text className="text-white text-lg">{card.seats}</Text>
          </View>
        </View>
      </View>
    </View>
  );
}
