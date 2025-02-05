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
import { router, useLocalSearchParams } from "expo-router";
import { Controller, useForm } from "react-hook-form";
import { authClient } from "@/lib/auth-client";
import { zodResolver } from "@hookform/resolvers/zod";
import { OTPInput } from "@/components/otp-input";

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
    <SafeAreaView className="flex-1 bg-white">
      <View className="px-6">
        {/* Header */}
        <View className="py-4">
          <Text className="text-lg mt-2">Verify the code</Text>
        </View>

        {/* Instructions */}
        <View className="mt-6">
          <Text className="text-gray-500 text-base">
            Enter the code we sent to the following email address:
          </Text>
          <Text className="text-gray-500 mt-1">
            {email ?? "s20xxxxxxxxx@kfupm.edu.sa"}
          </Text>
        </View>

        {/* OTP Input */}
        <View className="mt-8">
          <Controller
            control={control}
            render={({ field: { onChange } }) => (
              <OTPInput length={4} onComplete={(otp) => onChange(otp)} />
            )}
            name="otp"
            rules={{
              required: "You must enter your OTP",
            }}
          />
        </View>

        {/* Submit Button */}
        <Pressable
          onPress={handleSubmit(onSubmit)}
          className="w-full bg-green-500 rounded-full py-4 px-8 justify-center items-center mt-8"
        >
          {form.formState.isSubmitting ? (
            <ActivityIndicator size="small" color="white" />
          ) : (
            <Text className="text-white text-lg font-semibold">
              Check the code
            </Text>
          )}
        </Pressable>

        {/* Resend Code */}
        <TouchableOpacity
          className="items-center py-4"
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
    </SafeAreaView>
  );
}
