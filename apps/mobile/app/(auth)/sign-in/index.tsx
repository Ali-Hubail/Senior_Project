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
  Easing,
  Dimensions,
} from "react-native";
import { router } from "expo-router";
import { useEffect, useRef, useState } from "react";
import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";

const { width } = Dimensions.get("window");

export default function EnhancedSignInScreen() {
  // Animation values
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const translateY = useRef(new Animated.Value(30)).current;
  const shakeAnimation = useRef(new Animated.Value(0)).current;
  const buttonScale = useRef(new Animated.Value(1)).current;
  const spinValue = useRef(new Animated.Value(0)).current;

  // Form state
  const [passwordVisible, setPasswordVisible] = useState(false);
  const [isButtonPressed, setIsButtonPressed] = useState(false);

  const form = useForm({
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

  // Animations on mount
  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 800,
        useNativeDriver: true,
        easing: Easing.out(Easing.cubic),
      }),
      Animated.timing(translateY, {
        toValue: 0,
        duration: 800,
        useNativeDriver: true,
        easing: Easing.out(Easing.back(1.5)),
      }),
    ]).start();

    // Create spinning animation for the decorative elements
    Animated.loop(
      Animated.timing(spinValue, {
        toValue: 1,
        duration: 20000,
        easing: Easing.linear,
        useNativeDriver: true,
      }),
    ).start();
  }, []);

  // Handle form errors with shake animation
  useEffect(() => {
    if (Object.keys(errors).length > 0) {
      Animated.sequence([
        Animated.timing(shakeAnimation, {
          toValue: 10,
          duration: 50,
          useNativeDriver: true,
        }),
        Animated.timing(shakeAnimation, {
          toValue: -10,
          duration: 50,
          useNativeDriver: true,
        }),
        Animated.timing(shakeAnimation, {
          toValue: 10,
          duration: 50,
          useNativeDriver: true,
        }),
        Animated.timing(shakeAnimation, {
          toValue: 0,
          duration: 50,
          useNativeDriver: true,
        }),
      ]).start();
    }
  }, [errors]);

  // Button press animation
  const handlePressIn = () => {
    setIsButtonPressed(true);
    Animated.timing(buttonScale, {
      toValue: 0.97,
      duration: 100,
      useNativeDriver: true,
      easing: Easing.out(Easing.ease),
    }).start();
  };

  const handlePressOut = () => {
    setIsButtonPressed(false);
    Animated.timing(buttonScale, {
      toValue: 1,
      duration: 200,
      useNativeDriver: true,
      easing: Easing.out(Easing.bounce),
    }).start();
  };

  // Form submission
  const onSubmit = async (values: { email: any; password: any }) => {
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

  // Rotate interpolation for decorative elements
  const spin = spinValue.interpolate({
    inputRange: [0, 1],
    outputRange: ["0deg", "360deg"],
  });

  return (
    <SafeAreaView className="flex-1 bg-white">
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        className="flex-1"
      >
        {/* Decorative Elements */}
        <Animated.View
          style={{
            position: "absolute",
            top: -50,
            right: -50,
            width: 200,
            height: 200,
            borderRadius: 100,
            backgroundColor: "rgba(52, 211, 153, 0.1)",
            transform: [{ rotate: spin }],
          }}
        />
        <Animated.View
          style={{
            position: "absolute",
            bottom: -80,
            left: -80,
            width: 250,
            height: 250,
            borderRadius: 125,
            backgroundColor: "rgba(52, 211, 153, 0.07)",
            transform: [{ rotate: spin }],
          }}
        />

        <ScrollView contentContainerStyle={{ flexGrow: 1 }}>
          <Animated.View
            className="px-6 pt-6 pb-12 flex-1"
            style={{
              opacity: fadeAnim,
              transform: [{ translateY }],
            }}
          >
            {/* Header */}
            <View className="mb-8">
              <Animated.Text
                className="text-3xl font-bold text-gray-800 mb-2"
                style={{ transform: [{ translateX: shakeAnimation }] }}
              >
                Welcome back
              </Animated.Text>
              <Text className="text-gray-500">Please sign in to continue</Text>
            </View>

            {/* Form */}
            <View className="space-y-4">
              {/* Email Input */}
              <View>
                <Text className="text-gray-700 font-medium mb-2">Email</Text>
                <View className="mb-4">
                  <View
                    className={`flex-row items-center bg-gray-50 rounded-xl px-4 border ${errors.email ? "border-red-400" : "border-gray-200"}`}
                  >
                    <View className="p-2 bg-green-50 rounded-full mr-2">
                      <Ionicons name="mail-outline" size={20} color="#22c55e" />
                    </View>
                    <Controller
                      control={control}
                      render={({ field }) => (
                        <TextInput
                          {...field}
                          onChangeText={field.onChange}
                          className="h-14 flex-1"
                          placeholder="Your email address"
                          keyboardType="email-address"
                          autoCapitalize="none"
                          placeholderTextColor="#9ca3af"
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
                    <Text className="text-red-500 mt-1 text-sm">
                      {errors.email.message}
                    </Text>
                  )}
                </View>
              </View>

              {/* Password Input */}
              <View>
                <Text className="text-gray-700 font-medium mb-2">Password</Text>
                <View className="mb-4">
                  <View
                    className={`flex-row items-center bg-gray-50 rounded-xl px-4 border ${errors.password ? "border-red-400" : "border-gray-200"}`}
                  >
                    <View className="p-2 bg-green-50 rounded-full mr-2">
                      <Ionicons
                        name="lock-closed-outline"
                        size={20}
                        color="#22c55e"
                      />
                    </View>
                    <Controller
                      control={control}
                      render={({ field }) => (
                        <TextInput
                          {...field}
                          onChangeText={field.onChange}
                          className="h-14 flex-1"
                          placeholder="Your password"
                          secureTextEntry={!passwordVisible}
                          autoCapitalize="none"
                          placeholderTextColor="#9ca3af"
                        />
                      )}
                      name="password"
                      rules={{
                        required: "Password is required",
                      }}
                    />
                    <TouchableOpacity
                      onPress={() => setPasswordVisible(!passwordVisible)}
                      className="p-2"
                    >
                      <Ionicons
                        name={
                          passwordVisible ? "eye-outline" : "eye-off-outline"
                        }
                        size={20}
                        color="#22c55e"
                      />
                    </TouchableOpacity>
                  </View>
                  {errors.password && (
                    <Text className="text-red-500 mt-1 text-sm">
                      {errors.password.message}
                    </Text>
                  )}
                </View>
              </View>

              {/* Forgot Password */}
              <TouchableOpacity className="self-end mb-4" activeOpacity={0.7}>
                <Text className="text-green-600 font-medium">
                  Forgot Password?
                </Text>
              </TouchableOpacity>

              {/* Sign In Button */}
              <View className="mt-4 mb-6">
                {/* Regular Button (Fallback if LinearGradient has issues) */}
                {Platform.OS === "web" ? (
                  <Pressable
                    onPress={handleSubmit(onSubmit)}
                    disabled={isSubmitting}
                    className="w-full bg-green-500 rounded-xl h-14 items-center justify-center"
                    style={{
                      transform: [{ scale: isButtonPressed ? 0.98 : 1 }],
                    }}
                  >
                    {isSubmitting ? (
                      <ActivityIndicator size="small" color="white" />
                    ) : (
                      <Text className="text-white text-lg font-bold">
                        Sign in
                      </Text>
                    )}
                  </Pressable>
                ) : (
                  // Animated Button with Gradient
                  <Animated.View
                    style={{ transform: [{ scale: buttonScale }] }}
                  >
                    <Pressable
                      onPress={handleSubmit(onSubmit)}
                      onPressIn={handlePressIn}
                      onPressOut={handlePressOut}
                      disabled={isSubmitting}
                      style={{
                        height: 56,
                        borderRadius: 12,
                        overflow: "hidden",
                      }}
                    >
                      <LinearGradient
                        colors={
                          isButtonPressed
                            ? ["#22c55e", "#16a34a"]
                            : ["#10b981", "#059669"]
                        }
                        start={[0, 0]}
                        end={[1, 0]}
                        style={{
                          width: "100%",
                          height: "100%",
                          justifyContent: "center",
                          alignItems: "center",
                        }}
                      >
                        {isSubmitting ? (
                          <ActivityIndicator size="small" color="white" />
                        ) : (
                          <Text
                            style={{
                              color: "white",
                              fontSize: 18,
                              fontWeight: "bold",
                            }}
                          >
                            Sign in
                          </Text>
                        )}
                      </LinearGradient>
                    </Pressable>
                  </Animated.View>
                )}
              </View>

              {/* Create Account Link */}
              <View className="flex-row justify-center mt-4">
                <Text className="text-gray-600">Don't have an account? </Text>
                <TouchableOpacity
                  onPress={() => router.push("/sign-up")}
                  activeOpacity={0.7}
                >
                  <Text className="text-green-600 font-medium">Create new</Text>
                </TouchableOpacity>
              </View>
            </View>
          </Animated.View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
