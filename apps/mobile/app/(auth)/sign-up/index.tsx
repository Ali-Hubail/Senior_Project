import { signUpSchema } from "@repo/validators";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { authClient } from "@/lib/auth-client";
import {
  Alert,
  SafeAreaView,
  TextInput,
  View,
  Text,
  Pressable,
  ActivityIndicator,
  TouchableOpacity,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  Animated,
} from "react-native";
import { useRouter } from "expo-router";
import { useState, useRef, useEffect } from "react";
import { Ionicons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";

const SignUpScreen = () => {
  const router = useRouter();
  const [passwordVisible, setPasswordVisible] = useState(false);
  const [termsAccepted, setTermsAccepted] = useState(false);

  // Animation values
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(30)).current;
  const buttonScale = useRef(new Animated.Value(1)).current;
  const checkboxScale = useRef(new Animated.Value(1)).current;

  const form = useForm<z.infer<typeof signUpSchema>>({
    resolver: zodResolver(signUpSchema),
    defaultValues: {
      name: "",
      email: "",
      password: "",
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

  const onSubmit = async (values: z.infer<typeof signUpSchema>) => {
    // Add haptic feedback on submit
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);

    if (!termsAccepted) {
      Alert.alert("Error", "You must agree to the Terms and Conditions.");
      return;
    }

    await authClient.signUp.email(
      {
        email: values.email,
        password: values.password,
        name: values.name,
      },
      {
        onError: (ctx) => {
          Alert.alert(
            "Sign Up Failed",
            "Please check your information and try again.",
          );
        },
        onSuccess: async () => {
          router.push({
            pathname: "/(auth)/otp",
            params: { email: values.email },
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

  const handleTermsPress = () => {
    Haptics.selectionAsync();

    // Animate checkbox when toggled
    Animated.sequence([
      Animated.timing(checkboxScale, {
        toValue: 0.8,
        duration: 100,
        useNativeDriver: true,
      }),
      Animated.timing(checkboxScale, {
        toValue: 1.1,
        duration: 100,
        useNativeDriver: true,
      }),
      Animated.timing(checkboxScale, {
        toValue: 1,
        duration: 100,
        useNativeDriver: true,
      }),
    ]).start();

    setTermsAccepted(!termsAccepted);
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
            <View className="mb-10">
              <Text className="text-3xl font-bold text-gray-800 mb-3">
                Sign Up
              </Text>
              <Text className="text-gray-500 text-base">
                Join our university platform for events, clubs, and senior
                project management
              </Text>
            </View>

            {/* Form */}
            <View className="space-y-6">
              {/* Full Name Input */}
              <Animated.View
                style={{
                  opacity: fadeAnim,
                  transform: [
                    { translateY: Animated.multiply(slideAnim, 1.2) },
                  ],
                }}
              >
                <Text className="text-gray-700 mb-2.5 font-medium">
                  Full Name
                </Text>
                <View className="mb-1">
                  <View className="flex-row items-center border border-gray-200 rounded-xl bg-gray-50 px-4">
                    <Ionicons name="person-outline" size={20} color="#777" />
                    <Controller
                      control={control}
                      render={({ field }) => (
                        <TextInput
                          {...field}
                          onChangeText={field.onChange}
                          className="h-14 flex-1 ml-3 text-base"
                          placeholder="Your full name"
                          placeholderTextColor="#999"
                        />
                      )}
                      name="name"
                      rules={{ required: "Full name is required" }}
                    />
                  </View>
                  {errors.name && (
                    <Text className="text-red-500 mt-2 ml-1 text-sm">
                      {errors.name.message}
                    </Text>
                  )}
                </View>
              </Animated.View>

              {/* Email Input */}
              <Animated.View
                style={{
                  opacity: fadeAnim,
                  transform: [
                    { translateY: Animated.multiply(slideAnim, 1.4) },
                  ],
                }}
              >
                <Text className="text-gray-700 mb-2.5 font-medium">Email</Text>
                <View className="mb-1">
                  <View className="flex-row items-center border border-gray-200 rounded-xl bg-gray-50 px-4">
                    <Ionicons name="mail-outline" size={20} color="#777" />
                    <Controller
                      control={control}
                      render={({ field }) => (
                        <TextInput
                          {...field}
                          onChangeText={field.onChange}
                          className="h-14 flex-1 ml-3 text-base"
                          placeholder="Your university email"
                          keyboardType="email-address"
                          autoCapitalize="none"
                          placeholderTextColor="#999"
                        />
                      )}
                      name="email"
                      rules={{
                        required: "Email is required",
                        pattern: {
                          value: /^\S+@\S+$/i,
                          message: "Enter a valid email address",
                        },
                      }}
                    />
                  </View>
                  {errors.email && (
                    <Text className="text-red-500 mt-2 ml-1 text-sm">
                      {errors.email.message}
                    </Text>
                  )}
                </View>
              </Animated.View>

              {/* Password Input */}
              <Animated.View
                style={{
                  opacity: fadeAnim,
                  transform: [
                    { translateY: Animated.multiply(slideAnim, 1.6) },
                  ],
                }}
              >
                <Text className="text-gray-700 mb-2.5 font-medium">
                  Password
                </Text>
                <View className="mb-1">
                  <View className="flex-row items-center border border-gray-200 rounded-xl bg-gray-50 px-4">
                    <Ionicons
                      name="lock-closed-outline"
                      size={20}
                      color="#777"
                    />
                    <Controller
                      control={control}
                      render={({ field }) => (
                        <TextInput
                          {...field}
                          onChangeText={field.onChange}
                          className="h-14 flex-1 ml-3 text-base"
                          placeholder="Create a secure password"
                          secureTextEntry={!passwordVisible}
                          autoCapitalize="none"
                          placeholderTextColor="#999"
                        />
                      )}
                      name="password"
                      rules={{
                        required: "Password is required",
                      }}
                    />
                    <TouchableOpacity
                      onPress={() => {
                        Haptics.selectionAsync();
                        setPasswordVisible(!passwordVisible);
                      }}
                      className="p-2"
                    >
                      <Ionicons
                        name={
                          passwordVisible ? "eye-outline" : "eye-off-outline"
                        }
                        size={20}
                        color="#777"
                      />
                    </TouchableOpacity>
                  </View>
                  {errors.password && (
                    <Text className="text-red-500 mt-2 ml-1 text-sm">
                      {errors.password.message}
                    </Text>
                  )}
                </View>
              </Animated.View>

              {/* Terms and Conditions Checkbox */}
              <Animated.View
                style={{
                  opacity: fadeAnim,
                  transform: [
                    { translateY: Animated.multiply(slideAnim, 1.8) },
                  ],
                }}
                className="mt-2"
              >
                <View className="flex-row items-center mt-2">
                  <Animated.View
                    style={{ transform: [{ scale: checkboxScale }] }}
                  >
                    <TouchableOpacity
                      onPress={handleTermsPress}
                      className="h-6 w-6 border border-gray-300 rounded-md items-center justify-center mr-3"
                      style={{
                        backgroundColor: termsAccepted ? "#34A85D" : "white",
                      }}
                    >
                      {termsAccepted && (
                        <Ionicons name="checkmark" size={16} color="white" />
                      )}
                    </TouchableOpacity>
                  </Animated.View>
                  <Text className="text-gray-600 flex-1">
                    By creating an account, you agree to our{" "}
                    <Text className="text-green-600">Terms and Conditions</Text>
                    .
                  </Text>
                </View>
              </Animated.View>

              {/* Sign Up Button */}
              <Animated.View
                style={{
                  opacity: fadeAnim,
                  transform: [
                    { translateY: Animated.multiply(slideAnim, 2) },
                    { scale: buttonScale },
                  ],
                }}
                className="mt-8"
              >
                <Pressable
                  onPress={handleSubmit(onSubmit)}
                  onPressIn={handlePressIn}
                  onPressOut={handlePressOut}
                  disabled={isSubmitting}
                  className="w-full rounded-xl bg-green-500 py-4 items-center justify-center shadow-sm"
                  style={{
                    height: 56,
                    elevation: 2,
                  }}
                >
                  {isSubmitting ? (
                    <ActivityIndicator size="small" color="white" />
                  ) : (
                    <Text className="text-white text-lg font-bold text-center">
                      Create a new account
                    </Text>
                  )}
                </Pressable>
              </Animated.View>
            </View>

            {/* Already have an account */}
            <Animated.View
              style={{
                opacity: fadeAnim,
                transform: [{ translateY: Animated.multiply(slideAnim, 2.2) }],
              }}
              className="mt-4"
            >
              <View className="flex-row justify-center mt-8">
                <Text className="text-gray-600">Already have an account? </Text>
                <TouchableOpacity
                  onPress={() => {
                    Haptics.selectionAsync();
                    router.push("/sign-in");
                  }}
                >
                  <Text className="text-green-600 font-medium">Log in</Text>
                </TouchableOpacity>
              </View>
            </Animated.View>
          </Animated.View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

export default SignUpScreen;
