import { Pressable, Text, View, Alert } from "react-native";

const JoinButton = ({
  onPress,
  isLoading,
  text,
  alertMessage,
}: {
  onPress: () => void;
  isLoading: boolean;
  text: string;
  alertMessage?: string;
}) => {
  const handlePress = () => {
    if (alertMessage) {
      Alert.alert(
        "Confirmation", // Alert title
        alertMessage, // Alert message
        [
          { text: "Cancel", style: "cancel" },
          { text: "OK", onPress: onPress }, // Calls `onPress` only if confirmed
        ],
      );
    } else {
      onPress(); // Directly call onPress if no alert message
    }
  };

  return (
    <Pressable
      onPress={handlePress}
      className="rounded-xl w-40 bg-green-500 p-4 justify-center items-center"
    >
      <Text className="text-white">{isLoading ? "Loading..." : text}</Text>
    </Pressable>
  );
};

export default JoinButton;
