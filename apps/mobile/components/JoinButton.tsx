import { TouchableOpacity, Text, Pressable, View } from "react-native";

const JoinButton = ({
  onPress,
  isLoading,
  text,
}: {
  onPress: () => void;
  isLoading: boolean;
  text: string;
}) => {
  return (
    <Pressable
      onPress={onPress}
      className="rounded-xl w-40 bg-green-500 p-4 justify-center items-center"
    >
      <Text className="text-white">{isLoading ? "Loading..." : text}</Text>
    </Pressable>
  );
};

export default JoinButton;
