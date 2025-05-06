import { Pressable, Text, Alert } from "react-native";

const JoinButton = ({
  onPress,
  isLoading,
  text,
  alertMessage,
  disabled,
  applied,
}: {
  onPress: () => void;
  isLoading: boolean;
  text: string;
  alertMessage?: string;
  disabled?: boolean;
  applied?: boolean;
}) => {
  const handlePress = () => {
    if (disabled || isLoading || applied) return;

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
      disabled={disabled || isLoading || applied}
      className={`
        w-40 py-3 rounded-lg items-center justify-center self-end
        ${disabled || applied ? "bg-gray-400 opacity-50" : "bg-green-500"}
        ${isLoading ? "opacity-70" : ""}
      `}
    >
      <Text className="text-white font-bold">
        {isLoading
          ? "Loading..."
          : applied
            ? "Applied"
            : disabled
              ? "Full"
              : text}
      </Text>
    </Pressable>
  );
};

export default JoinButton;
