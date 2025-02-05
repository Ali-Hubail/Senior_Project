import { View, TextInput } from "react-native";
import { useOTPInput } from "@/hooks/use-otp-input";
import { useEffect } from "react";

interface OTPInputProps {
  length?: number;
  onComplete?: (otp: string) => void;
}

export const OTPInput: React.FC<OTPInputProps> = ({
  length = 4,
  onComplete,
}) => {
  const { otp, inputRefs, handleChange, handleKeyPress } = useOTPInput(length);

  useEffect(() => {
    if (otp.every((digit) => digit !== "") && onComplete) {
      onComplete(otp.join(""));
    }
  }, [otp, onComplete]);

  return (
    <View className="flex-row justify-center gap-8 w-full">
      {Array(length)
        .fill(0)
        .map((_, index) => (
          <TextInput
            key={index}
            ref={(ref) => {
              if (ref) {
                inputRefs.current[index] = ref;
              }
            }}
            className="border-2 border-gray-300/60 rounded-lg text-center text-2xl bg-white h-20 w-20"
            keyboardType="number-pad"
            maxLength={1}
            value={otp[index] ?? " "}
            onChangeText={(value) => handleChange(value, index)}
            onKeyPress={(event) => handleKeyPress(event, index)}
          />
        ))}
    </View>
  );
};
