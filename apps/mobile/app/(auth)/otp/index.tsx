// import { useState } from "react";
// import { z } from "zod";
// import {
//   View,
//   Text,
//   TouchableOpacity,
//   SafeAreaView,
//   Alert,
//   TextInput,
//   Pressable,
//   ActivityIndicator,
// } from "react-native";
// import Ionicons from "@expo/vector-icons/Ionicons";
// import { router, Stack, useLocalSearchParams } from "expo-router";
// import { Controller, useForm } from "react-hook-form";
// import { authClient } from "@/lib/auth-client";
// import { zodResolver } from "@hookform/resolvers/zod";
// const otpSchema = z.object({
//   otp: z.string().max(4).min(4),
//   email: z.string().email(),
// });
// export default function VerifyCode() {
//   const { email } = useLocalSearchParams<{ email?: string }>();
//   const form = useForm<z.infer<typeof otpSchema>>({
//     resolver: zodResolver(otpSchema),
//     defaultValues: {
//       email: email ?? "",
//       otp: "",
//     },
//   });
//   const {
//     control,
//     handleSubmit,
//     formState: { errors },
//   } = form;

//   const onSubmit = async (values: z.infer<typeof otpSchema>) => {
//     await authClient.emailOtp.verifyEmail(
//       {
//         email: values.email,
//         otp: values.otp,
//       },
//       {
//         onError: (ctx) => {
//           console.log(ctx.error);
//           Alert.alert("Error", ctx.error.stack);
//         },
//         onSuccess: () => {
//           router.push("/(root)/(drawer)/(tabs)/(home)");
//         },
//       },
//     );
//   };
//   return (
//     <View className="px-6 space-y-4">
//       <Text className="text-2xl font-bold">Verify the code</Text>
//       <Text className="text-gray-500">
//         Enter the code we sent to the following email address:
//       </Text>
//       <Text className="text-gray-500">s20xxxxxxxxx@kfupm.edu.sa</Text>
//       <Controller
//         control={control}
//         render={({ field }) => (
//           <TextInput
//             {...field}
//             onChangeText={field.onChange}
//             className="h-12 border-1 border-gray-200 my-4 p-2 bg-white rounded-lg"
//             placeholder="Email"
//           />
//         )}
//         name="otp"
//         rules={{
//           required: "You must enter your OTP",
//         }}
//       />
//       {errors.otp && (
//         <Text className="text-red-500 my-2">{errors.otp.message}</Text>
//       )}

//       <Pressable
//         onPress={handleSubmit(onSubmit)}
//         className="w-full bg-blue-500 rounded-lg py-4 px-8 justify-center items-center"
//       >
//         {form.formState.isSubmitting ? (
//           <ActivityIndicator size="small" color="white" />
//         ) : (
//           <Text className="text-white text-xl font-bold">Check the code</Text>
//         )}
//       </Pressable>

//       <TouchableOpacity
//         className="items-center py-2"
//         onPress={async () => {
//           await authClient.emailOtp.sendVerificationOtp({
//             email: email!,
//             type: "email-verification",
//           });
//         }}
//       >
//         <Text className="text-green-500 font-medium">Resend code</Text>
//       </TouchableOpacity>
//     </View>
//   );
// }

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
            render={({ field: { onChange, value } }) => (
              <View>
                <TextInput
                  value={value}
                  onChangeText={(text) => {
                    // Only allow numbers and limit to 4 digits
                    const numericText = text.replace(/[^0-9]/g, "");
                    if (numericText.length <= 4) {
                      onChange(numericText);
                    }
                  }}
                  maxLength={4}
                  keyboardType="number-pad"
                  autoFocus
                  className="h-16 opacity-0 absolute w-full"
                  caretHidden={true}
                />
                <View className="flex-row justify-between">
                  {[0, 1, 2, 3].map((index) => (
                    <Pressable
                      key={index}
                      onPress={() => {
                        // This ensures the hidden input gets focus when a cell is tapped
                        const input = document.querySelector("input");
                        if (input) input.focus();
                      }}
                      className={`w-16 h-16 rounded-lg justify-center items-center border
                        ${value && value[index] ? "border-green-700" : "border-gray-200"}`}
                    >
                      <Text className="text-2xl font-semibold">
                        {value ? value[index] : ""}
                      </Text>
                    </Pressable>
                  ))}
                </View>
              </View>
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
