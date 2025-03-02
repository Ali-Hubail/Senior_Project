// import { signUpSchema } from "@repo/validators";
// import { Controller, useForm } from "react-hook-form";
// import { zodResolver } from "@hookform/resolvers/zod";
// import { z } from "zod";
// import { authClient } from "@/lib/auth-client";
// import {
//   Alert,
//   TextInput,
//   View,
//   Text,
//   Pressable,
//   ActivityIndicator,
// } from "react-native";
// import { useRouter } from "expo-router";

// const SignUpScreen = () => {
//   const router = useRouter();
//   const form = useForm<z.infer<typeof signUpSchema>>({
//     resolver: zodResolver(signUpSchema),
//     defaultValues: {
//       name: "",
//       email: "",
//       password: "",
//     },
//   });
//   const {
//     control,
//     handleSubmit,
//     formState: { errors },
//   } = form;

//   const onSubmit = async (values: z.infer<typeof signUpSchema>) => {
//     await authClient.signUp.email(
//       {
//         email: values.email,
//         password: values.password,
//         name: values.name,
//       },
//       {
//         onError: (ctx) => {
//           Alert.alert("Error", ctx.error.message);
//         },
//         onSuccess: async () => {
//           router.push({
//             pathname: "/(auth)/otp",
//             params: { email: values.email },
//           });
//         },
//       },
//     );
//   };
//   return (
//     <View className={"p-4"}>
//       {/* Form Girdileri */}
//       <Controller
//         control={control}
//         render={({ field }) => (
//           <TextInput
//             {...field}
//             onChangeText={field.onChange}
//             className="h-12 border-1 border-gray-200 my-4 p-2 bg-white rounded-lg"
//             placeholder="Your Name"
//           />
//         )}
//         name="name"
//         rules={{ required: "You must enter your name" }}
//       />
//       {errors.name && (
//         <Text className="text-red-500 my-2">{errors.name.message}</Text>
//       )}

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
//         name="email"
//         rules={{
//           required: "You must enter your email",
//           pattern: {
//             value: /^\S+@\S+$/i,
//             message: "Enter a valid email address",
//           },
//         }}
//       />
//       {errors.email && (
//         <Text className="text-red-500 my-2">{errors.email.message}</Text>
//       )}

//       <Controller
//         control={control}
//         render={({ field }) => (
//           <TextInput
//             {...field}
//             onChangeText={field.onChange}
//             className="h-12 border-1 border-gray-200 my-4 p-2 bg-white rounded-lg"
//             placeholder="Password"
//             secureTextEntry
//           />
//         )}
//         name="password"
//         rules={{
//           required: "You must enter 8 characters password",
//         }}
//       />
//       {errors.password && (
//         <Text className="text-red-500 my-2">{errors.password.message}</Text>
//       )}
//       <Pressable onPress={handleSubmit(onSubmit)}>
//         {form.formState.isSubmitting ? (
//           <ActivityIndicator size="small" color="white" />
//         ) : (
//           <Text className="text-white">Submit</Text>
//         )}
//       </Pressable>
//     </View>
//   );
// };

// export default SignUpScreen;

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
} from "react-native";
import { useRouter } from "expo-router";
import { useState } from "react";
import { Ionicons } from "@expo/vector-icons";

const SignUpScreen = () => {
  const router = useRouter();
  const [passwordVisible, setPasswordVisible] = useState(false);
  const [termsAccepted, setTermsAccepted] = useState(false);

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

  const onSubmit = async (values: z.infer<typeof signUpSchema>) => {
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

  return (
    <SafeAreaView className="flex-1 bg-white">
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        className="flex-1"
      >
        <ScrollView contentContainerStyle={{ flexGrow: 1 }}>
          <View className="px-8 pt-6 pb-12 flex-1">
            {/* Header */}
            <View className="mb-8">
              <Text className="text-3xl font-bold text-gray-800 mb-2">
                Sign Up
              </Text>
              <Text className="text-gray-500">
                Create a new account to get started
              </Text>
            </View>

            {/* Form */}
            <View className="space-y-5">
              {/* Full Name Input */}
              <View>
                <Text className="text-gray-700 mb-2 font-medium">
                  Full Name
                </Text>
                <View className="flex-row items-center border border-gray-200 rounded-xl bg-gray-50 px-4">
                  <Ionicons name="person-outline" size={20} color="#777" />
                  <Controller
                    control={control}
                    render={({ field }) => (
                      <TextInput
                        {...field}
                        onChangeText={field.onChange}
                        className="h-14 flex-1 ml-3"
                        placeholder="Your full name"
                      />
                    )}
                    name="name"
                    rules={{ required: "Full name is required" }}
                  />
                </View>
                {errors.name && (
                  <Text className="text-red-500 mt-1 text-sm">
                    {errors.name.message}
                  </Text>
                )}
              </View>

              {/* Email Input */}
              <View>
                <Text className="text-gray-700 mb-2 font-medium">Email</Text>
                <View className="flex-row items-center border border-gray-200 rounded-xl bg-gray-50 px-4">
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

              {/* Password Input */}
              <View>
                <Text className="text-gray-700 mb-2 font-medium">Password</Text>
                <View className="flex-row items-center border border-gray-200 rounded-xl bg-gray-50 px-4">
                  <Ionicons name="lock-closed-outline" size={20} color="#777" />
                  <Controller
                    control={control}
                    render={({ field }) => (
                      <TextInput
                        {...field}
                        onChangeText={field.onChange}
                        className="h-14 flex-1 ml-3"
                        placeholder="Create a password"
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

              {/* Terms and Conditions Checkbox */}
              <View className="flex-row items-center mt-2">
                <TouchableOpacity
                  onPress={() => setTermsAccepted(!termsAccepted)}
                  className="h-6 w-6 border border-gray-300 rounded items-center justify-center mr-3"
                  style={{
                    backgroundColor: termsAccepted ? "#34A85D" : "white",
                  }}
                >
                  {termsAccepted && (
                    <Ionicons name="checkmark" size={16} color="white" />
                  )}
                </TouchableOpacity>
                <Text className="text-gray-600 flex-1">
                  By creating an account, you agree to our Terms and Conditions.
                </Text>
              </View>

              {/* Sign Up Button */}
              <View className="mt-10 px-4">
                <TouchableOpacity
                  onPress={handleSubmit(onSubmit)}
                  disabled={isSubmitting}
                  className="w-full rounded-full bg-green-500 py-4 items-center justify-center"
                  style={{ height: 56 }}
                >
                  {isSubmitting ? (
                    <ActivityIndicator size="small" color="white" />
                  ) : (
                    <Text className="text-white text-xl font-bold text-center">
                      Create a new account
                    </Text>
                  )}
                </TouchableOpacity>
              </View>
            </View>

            {/* Already have an account */}
            <View className="flex-row justify-center mt-10">
              <Text className="text-gray-600">Already have an account? </Text>
              <TouchableOpacity onPress={() => router.push("/sign-in")}>
                <Text className="text-green-600 font-bold">Log in</Text>
              </TouchableOpacity>
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

export default SignUpScreen;
