import { useState, useRef } from "react";
import { TextInput } from "react-native";

export const useOTPInput = (length: number) => {
  const [otp, setOTP] = useState<string[]>(Array(length).fill(""));
  const inputRefs = useRef<TextInput[]>([]);

  const handleChange = (value: string, index: number) => {
    const newOTP = [...otp];
    newOTP[index] = value;
    setOTP(newOTP);

    if (value && index < length - 1) {
      inputRefs.current[index + 1].focus();
    }
  };

  const handleKeyPress = (event: any, index: number) => {
    if (event.nativeEvent.key === "Backspace" && !otp[index] && index > 0) {
      inputRefs.current[index - 1].focus();
    }
  };

  return {
    otp,
    setOTP,
    inputRefs,
    handleChange,
    handleKeyPress,
  };
};
