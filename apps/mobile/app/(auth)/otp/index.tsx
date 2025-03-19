import { z } from "zod";
import {
  View,
  Text,
  TouchableOpacity,
  SafeAreaView,
  Alert,
  TextInput,
  Pressable,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  Animated,
} from "react-native";
import { router, useLocalSearchParams } from "expo-router";
import { Controller, useForm } from "react-hook-form";
import { authClient } from "@/lib/auth-client";
import { zodResolver } from "@hookform/resolvers/zod";
import { OTPInput } from "@/components/otp-input";
import { useState, useRef, useEffect } from "react";
import * as Haptics from "expo-haptics";
import { Ionicons } from "@expo/vector-icons";

const otpSchema = z.object({
  otp: z.string().max(4).min(4),
  email: z.string().email(),
});

export default function VerifyCode() {
  const { email } = useLocalSearchParams<{ email?: string }>();

  // Animation values
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(30)).current;
  const buttonScale = useRef(new Animated.Value(1)).current;

  const form = useForm<z.infer<typeof otpSchema>>({
    resolver: zodResolver(otpSchema),
    defaultValues: {
      email: email ?? "",
      otp: "",
    },
  });

  const {
    control,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = form;

  useEffect(() => {
    // Animate elements when the screen loads
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 800,
        useNativeDriver: true,
      }),
      Animated.timing(slideAnim, {
        toValue: 0,
        duration: 800,
        useNativeDriver: true,
      }),
    ]).start();
  }, []);

  const onSubmit = async (values: z.infer<typeof otpSchema>) => {
    // Add haptic feedback on submit
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);

    await authClient.emailOtp.verifyEmail(
      {
        email: values.email,
        otp: values.otp,
      },
      {
        onError: (ctx) => {
          console.log(ctx.error);
          Alert.alert(
            "Verification Failed",
            "The code you entered is incorrect or has expired. Please try again.",
          );
        },
        onSuccess: () => {
          router.push({
            pathname: "/(auth)/creat-profile",
          });
        },
      },
    );
  };

  const handlePressIn = () => {
    Animated.timing(buttonScale, {
      toValue: 0.97,
      duration: 100,
      useNativeDriver: true,
    }).start();
  };

  const handlePressOut = () => {
    Animated.timing(buttonScale, {
      toValue: 1,
      duration: 100,
      useNativeDriver: true,
    }).start();
  };

  const handleResendCode = async () => {
    // Add haptic feedback on resend
    Haptics.selectionAsync();

    try {
      await authClient.emailOtp.sendVerificationOtp({
        email: email!,
        type: "email-verification",
      });
      Alert.alert(
        "Code Sent",
        "A new verification code has been sent to your email.",
      );
    } catch (error) {
      Alert.alert(
        "Error",
        "Failed to send a new code. Please try again later.",
      );
    }
  };

  return (
    <SafeAreaView className="flex-1 bg-white">
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        className="flex-1"
      >
        <ScrollView
          contentContainerStyle={{ flexGrow: 1 }}
          showsVerticalScrollIndicator={false}
        >
          <Animated.View
            className="px-8 pt-10 pb-12 flex-1"
            style={{
              opacity: fadeAnim,
              transform: [{ translateY: slideAnim }],
            }}
          >
            {/* Header */}
            <View className="mb-8">
              <Text className="text-3xl font-bold text-gray-800 mb-3">
                Verify your email
              </Text>
              <Text className="text-gray-500 text-base">
                Enter the 4-digit code we sent to:
              </Text>
              <Text className="text-gray-700 font-medium mt-1">
                {email ?? "s20xxxxxxxxx@kfupm.edu.sa"}
              </Text>
            </View>

            {/* OTP Input Section */}
            <Animated.View
              style={{
                opacity: fadeAnim,
                transform: [{ translateY: Animated.multiply(slideAnim, 1.2) }],
              }}
              className="my-6"
            >
              <Text className="text-gray-700 font-medium mb-4">
                Verification Code
              </Text>
              <Controller
                control={control}
                render={({ field: { onChange } }) => (
                  <OTPInput
                    length={4}
                    onComplete={(otp) => {
                      onChange(otp);
                      Haptics.selectionAsync();
                    }}
                  />
                )}
                name="otp"
                rules={{
                  required: "You must enter your OTP",
                }}
              />
              {errors.otp && (
                <Text className="text-red-500 mt-4 ml-1 text-sm">
                  {errors.otp.message}
                </Text>
              )}
            </Animated.View>

            {/* Verify Button */}
            <Animated.View
              style={{
                opacity: fadeAnim,
                transform: [
                  { translateY: Animated.multiply(slideAnim, 1.6) },
                  { scale: buttonScale },
                ],
              }}
              className="mt-6"
            >
              <Pressable
                onPress={handleSubmit(onSubmit)}
                onPressIn={handlePressIn}
                onPressOut={handlePressOut}
                disabled={isSubmitting}
                className="w-full bg-green-500 rounded-xl py-4 items-center justify-center shadow-sm"
                style={{
                  elevation: 2,
                }}
              >
                {isSubmitting ? (
                  <ActivityIndicator size="small" color="white" />
                ) : (
                  <Text className="text-white text-lg font-bold text-center">
                    Verify Code
                  </Text>
                )}
              </Pressable>
            </Animated.View>

            {/* Resend Code */}
            <Animated.View
              style={{
                opacity: fadeAnim,
                transform: [{ translateY: Animated.multiply(slideAnim, 1.8) }],
              }}
              className="mt-8"
            >
              <View className="flex-row justify-center items-center">
                <Text className="text-gray-600">Didn't receive the code? </Text>
                <TouchableOpacity
                  onPress={handleResendCode}
                  className="flex-row items-center"
                >
                  <Ionicons
                    name="refresh-outline"
                    size={16}
                    color="#059669"
                    className="mr-1"
                  />
                  <Text className="text-green-600 font-medium ml-1">
                    Resend
                  </Text>
                </TouchableOpacity>
              </View>
            </Animated.View>

            {/* Back to Sign In */}
            <Animated.View
              style={{
                opacity: fadeAnim,
                transform: [{ translateY: Animated.multiply(slideAnim, 2) }],
              }}
              className="mt-4"
            >
              <TouchableOpacity
                className="flex-row justify-center items-center mt-4"
                onPress={() => {
                  Haptics.selectionAsync();
                  router.back();
                }}
              >
                <Ionicons name="arrow-back-outline" size={16} color="#059669" />
                <Text className="text-green-600 font-medium ml-1">
                  Back to sign in
                </Text>
              </TouchableOpacity>
            </Animated.View>
          </Animated.View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
