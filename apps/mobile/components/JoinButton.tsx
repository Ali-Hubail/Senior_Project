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
      className="rounded-xl w-44 bg-green-600 p-4 m-4 justify-center items-center"
    >
      <Text>{isLoading ? "Loading..." : text}</Text>
    </Pressable>
  );
};

export default JoinButton;
