import { Pressable, Text, Alert } from "react-native";

const clubsButton = ({
  onPress,
  onWithdraw,
  isLoading,
  text,
  alertMessage,
  disabled,
  applied,
}: {
  onPress: () => void;
  onWithdraw?: () => void;
  isLoading: boolean;
  text: string;
  alertMessage?: string;
  disabled?: boolean;
  applied?: boolean;
}) => {
  const handlePress = () => {
    if (isLoading || disabled) return;

    // If the user is already joined, call withdraw callback if it exists.
    if (applied && onWithdraw) {
      onWithdraw();
      return;
    }
    // Otherwise, perform join action.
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
      disabled={isLoading || disabled}
      className={`
        w-40 py-3 rounded-lg items-center justify-center
        ${disabled ? "bg-gray-400 opacity-50" : applied ? "bg-red-500" : "bg-green-500"}
        ${isLoading ? "opacity-70" : ""}
      `}
    >
      <Text className="text-white font-bold">
        {isLoading
          ? "Loading..."
          : applied
            ? "Withdraw"
            : disabled
              ? "Full"
              : text}
      </Text>
    </Pressable>
  );
};

export default clubsButton;
