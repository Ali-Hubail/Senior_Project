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
} from "react-native";
import { router } from "expo-router";
import { useState } from "react";
import { Ionicons } from "@expo/vector-icons";

export default function SignInScreen() {
  const [passwordVisible, setPasswordVisible] = useState(false);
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

  const onSubmit = async (values: z.infer<typeof signInSchema>) => {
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

  return (
    <SafeAreaView className="flex-1 bg-white">
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        className="flex-1"
      >
        <ScrollView contentContainerStyle={{ flexGrow: 1 }}>
          <View className="px-6 pt-6 pb-12 flex-1">
            {/* Header */}
            <View className="mb-8">
              <Text className="text-3xl font-bold text-gray-800 mb-2">
                Welcome back
              </Text>
              <Text className="text-gray-500">Please sign in to continue</Text>
            </View>

            {/* Form */}
            <View className="space-y-4">
              {/* Email Input Label */}
              <Text className="text-gray-700 font-medium">Email</Text>

              {/* Email Input */}
              <View className="mb-2">
                <View className="flex-row items-center bg-gray-50 rounded-xl px-4 border border-gray-200">
                  <Ionicons name="mail-outline" size={20} color="#777" />
                  <Controller
                    control={control}
                    render={({ field }) => (
                      <TextInput
                        {...field}
                        onChangeText={field.onChange}
                        className="h-14 flex-1 ml-3"
                        placeholder="Your email address"
                        keyboardType="email-address"
                        autoCapitalize="none"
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

              {/* Password Input Label */}
              <Text className="text-gray-700 font-medium">Password</Text>

              {/* Password Input */}
              <View className="mb-2">
                <View className="flex-row items-center bg-gray-50 rounded-xl px-4 border border-gray-200">
                  <Ionicons name="lock-closed-outline" size={20} color="#777" />
                  <Controller
                    control={control}
                    render={({ field }) => (
                      <TextInput
                        {...field}
                        onChangeText={field.onChange}
                        className="h-14 flex-1 ml-3"
                        placeholder="Your password"
                        secureTextEntry={!passwordVisible}
                        autoCapitalize="none"
                      />
                    )}
                    name="password"
                    rules={{
                      required: "Password is required",
                    }}
                  />
                  <TouchableOpacity
                    onPress={() => setPasswordVisible(!passwordVisible)}
                  >
                    <Ionicons
                      name={passwordVisible ? "eye-outline" : "eye-off-outline"}
                      size={20}
                      color="#777"
                    />
                  </TouchableOpacity>
                </View>
                {errors.password && (
                  <Text className="text-red-500 mt-1 text-sm">
                    {errors.password.message}
                  </Text>
                )}
              </View>

              {/* Forgot Password */}
              <TouchableOpacity className="self-end mb-4">
                <Text className="text-green-600 font-medium">
                  Forgot Password?
                </Text>
              </TouchableOpacity>

              {/* Sign In Button - Matching welcome page style */}
              <Pressable
                onPress={handleSubmit(onSubmit)}
                disabled={isSubmitting}
                className="w-full bg-green-500 rounded-lg py-4 items-center justify-center mt-4"
              >
                {isSubmitting ? (
                  <ActivityIndicator size="small" color="white" />
                ) : (
                  <Text className="text-white text-lg font-bold text-center">
                    Sign in
                  </Text>
                )}
              </Pressable>

              {/* Create Account Link */}
              <View className="flex-row justify-center mt-6">
                <Text className="text-gray-600">Don't have an account? </Text>
                <TouchableOpacity onPress={() => router.push("/sign-up")}>
                  <Text className="text-green-600 font-medium">Create new</Text>
                </TouchableOpacity>
              </View>
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
