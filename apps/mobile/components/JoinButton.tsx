import { Pressable, Text, Alert } from "react-native";

const JoinButton = ({
  onPress,
  isLoading,
  text,
  alertMessage,
  disabled, // New prop for disabling
}: {
  onPress: () => void;
  isLoading: boolean;
  text: string;
  alertMessage?: string;
  disabled?: boolean; // Accepts a boolean value
}) => {
  const handlePress = () => {
    if (disabled || isLoading) return; // Prevent pressing if disabled

    if (alertMessage) {
      Alert.alert("Confirmation", alertMessage, [
        { text: "Cancel", style: "cancel" },
        { text: "OK", onPress: onPress },
      ]);
    } else {
      onPress();
    }
  };

  return (
    <Pressable
      onPress={handlePress}
      disabled={disabled || isLoading}
      className={`
        w-40 py-3 rounded-lg items-center justify-center
        ${disabled ? "bg-gray-400 opacity-50" : "bg-green-500"}
        ${isLoading ? "opacity-70" : ""}
      `}
    >
      <Text className="text-white font-bold">
        {isLoading ? "Loading..." : disabled ? "Full" : text}
      </Text>
    </Pressable>
  );
};

export default JoinButton;
