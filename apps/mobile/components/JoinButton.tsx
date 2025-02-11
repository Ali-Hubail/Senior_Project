import { TouchableOpacity, Text, Pressable, View } from "react-native";

const JoinButton = ({ onPress }: { onPress: () => void }) => {
  return (
    <Pressable className="rounded-xl w-44 bg-green-600 p-4 m-4 justify-center items-center">
      <Text> Join</Text>
    </Pressable>
  );
};

export default JoinButton;
