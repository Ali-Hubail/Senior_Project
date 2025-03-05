import { signInSchema } from "@repo/validators";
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
import { router } from "expo-router";
import { useState, useRef, useEffect } from "react";
import { Ionicons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";

export default function SignInScreen() {
  const [passwordVisible, setPasswordVisible] = useState(false);

  // Animation values
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(30)).current;
  const buttonScale = useRef(new Animated.Value(1)).current;

  const form = useForm<z.infer<typeof signInSchema>>({
    resolver: zodResolver(signInSchema),
    defaultValues: {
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

  const onSubmit = async (values: z.infer<typeof signInSchema>) => {
    // Add haptic feedback on submit
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);

    await authClient.signIn.email(
      {
        email: values.email,
        password: values.password,
      },
      {
        onError: (ctx) => {
          console.log(ctx.error);
          Alert.alert(
            "Sign In Failed",
            "Please check your credentials and try again.",
          );
        },
        onSuccess: () => {
          router.push("/(root)/(drawer)/(tabs)/(home)");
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
                Welcome back
              </Text>
              <Text className="text-gray-500 text-base">
                Sign in to access university events, clubs, and manage your
                senior projects
              </Text>
            </View>

            {/* Form */}
            <View className="space-y-6">
              {/* Email Input */}
              <Animated.View
                style={{
                  opacity: fadeAnim,
                  transform: [
                    { translateY: Animated.multiply(slideAnim, 1.2) },
                  ],
                }}
              >
                <Text className="text-gray-700 font-medium mb-2.5">Email</Text>
                <View className="mb-1">
                  <View className="flex-row items-center bg-gray-50 rounded-xl px-4 border border-gray-200">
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
                    { translateY: Animated.multiply(slideAnim, 1.4) },
                  ],
                }}
              >
                <Text className="text-gray-700 font-medium mb-2.5">
                  Password
                </Text>
                <View className="mb-1">
                  <View className="flex-row items-center bg-gray-50 rounded-xl px-4 border border-gray-200">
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
                          placeholder="Your password"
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

              {/* Forgot Password */}
              <Animated.View
                style={{
                  opacity: fadeAnim,
                  transform: [
                    { translateY: Animated.multiply(slideAnim, 1.6) },
                  ],
                }}
              >
                <TouchableOpacity
                  className="self-end mb-2"
                  onPress={() => Haptics.selectionAsync()}
                >
                  <Text className="text-green-600 font-medium">
                    Forgot Password?
                  </Text>
                </TouchableOpacity>
              </Animated.View>

              {/* Sign In Button - Matching welcome page style */}
              <Animated.View
                style={{
                  opacity: fadeAnim,
                  transform: [
                    { translateY: Animated.multiply(slideAnim, 1.8) },
                    { scale: buttonScale },
                  ],
                }}
                className="mt-4"
              >
                <Pressable
                  onPress={handleSubmit(onSubmit)}
                  onPressIn={handlePressIn}
                  onPressOut={handlePressOut}
                  disabled={isSubmitting}
                  className="w-full bg-green-500 rounded-xl py-4 items-center justify-center mt-4 shadow-sm"
                  style={{
                    elevation: 2,
                  }}
                >
                  {isSubmitting ? (
                    <ActivityIndicator size="small" color="white" />
                  ) : (
                    <Text className="text-white text-lg font-bold text-center">
                      Sign in
                    </Text>
                  )}
                </Pressable>
              </Animated.View>

              {/* Create Account Link */}
              <Animated.View
                style={{
                  opacity: fadeAnim,
                  transform: [{ translateY: Animated.multiply(slideAnim, 2) }],
                }}
                className="mt-8"
              >
                <View className="flex-row justify-center mt-4">
                  <Text className="text-gray-600">Don't have an account? </Text>
                  <TouchableOpacity
                    onPress={() => {
                      Haptics.selectionAsync();
                      router.push("/sign-up");
                    }}
                  >
                    <Text className="text-green-600 font-medium">
                      Create new
                    </Text>
                  </TouchableOpacity>
                </View>
              </Animated.View>
            </View>
          </Animated.View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
