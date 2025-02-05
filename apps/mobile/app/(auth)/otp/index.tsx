import { useState } from "react";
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
} from "react-native";
import Ionicons from "@expo/vector-icons/Ionicons";
import { router, Stack, useLocalSearchParams } from "expo-router";
import { Controller, useForm } from "react-hook-form";
import { authClient } from "@/lib/auth-client";
import { zodResolver } from "@hookform/resolvers/zod";
const otpSchema = z.object({
  otp: z.string().max(4).min(4),
  email: z.string().email(),
});
export default function VerifyCode() {
  const { email } = useLocalSearchParams<{ email?: string }>();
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
    formState: { errors },
  } = form;

  const onSubmit = async (values: z.infer<typeof otpSchema>) => {
    await authClient.emailOtp.verifyEmail(
      {
        email: values.email,
        otp: values.otp,
      },
      {
        onError: (ctx) => {
          console.log(ctx.error);
          Alert.alert("Error", ctx.error.stack);
        },
        onSuccess: () => {
          router.push("/(root)/(drawer)/(tabs)/(home)");
        },
      },
    );
  };
  return (
    <View className="px-6 space-y-4">
      <Text className="text-2xl font-bold">Verify the code</Text>
      <Text className="text-gray-500">
        Enter the code we sent to the following email address:
      </Text>
      <Text className="text-gray-500">s20xxxxxxxxx@kfupm.edu.sa</Text>
      <Controller
        control={control}
        render={({ field }) => (
          <TextInput
            {...field}
            onChangeText={field.onChange}
            className="h-12 border-1 border-gray-200 my-4 p-2 bg-white rounded-lg"
            placeholder="Email"
          />
        )}
        name="otp"
        rules={{
          required: "You must enter your OTP",
        }}
      />
      {errors.otp && (
        <Text className="text-red-500 my-2">{errors.otp.message}</Text>
      )}

      <Pressable
        onPress={handleSubmit(onSubmit)}
        className="w-full bg-blue-500 rounded-lg py-4 px-8 justify-center items-center"
      >
        {form.formState.isSubmitting ? (
          <ActivityIndicator size="small" color="white" />
        ) : (
          <Text className="text-white text-xl font-bold">Check the code</Text>
        )}
      </Pressable>

      <TouchableOpacity
        className="items-center py-2"
        onPress={async () => {
          await authClient.emailOtp.sendVerificationOtp({
            email: email!,
            type: "email-verification",
          });
        }}
      >
        <Text className="text-green-500 font-medium">Resend code</Text>
      </TouchableOpacity>
    </View>
  );
}
