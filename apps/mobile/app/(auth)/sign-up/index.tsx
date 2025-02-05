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
  TextInput,
  View,
  Text,
  Pressable,
  ActivityIndicator,
  TouchableOpacity,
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
    formState: { errors },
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
          Alert.alert("Error", ctx.error.message);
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
    <View className="flex-1 bg-white px-6 pt-12">
      {/* Full Name Input */}
      <Controller
        control={control}
        render={({ field }) => (
          <TextInput
            {...field}
            onChangeText={field.onChange}
            className="h-14 w-full border border-gray-200 my-2 p-4 bg-gray-100 rounded-lg"
            placeholder="Full name"
          />
        )}
        name="name"
        rules={{ required: "You must enter your name" }}
      />
      {errors.name && (
        <Text className="text-red-500">{errors.name.message}</Text>
      )}

      {/* Email Input */}
      <Controller
        control={control}
        render={({ field }) => (
          <TextInput
            {...field}
            onChangeText={field.onChange}
            className="h-14 w-full border border-gray-200 my-2 p-4 bg-gray-100 rounded-lg"
            placeholder="Email"
          />
        )}
        name="email"
        rules={{
          required: "You must enter your email",
          pattern: {
            value: /^\S+@\S+$/i,
            message: "Enter a valid email address",
          },
        }}
      />
      {errors.email && (
        <Text className="text-red-500">{errors.email.message}</Text>
      )}

      {/* Password Input */}
      <View className="relative">
        <Controller
          control={control}
          render={({ field }) => (
            <TextInput
              {...field}
              onChangeText={field.onChange}
              className="h-14 w-full border border-gray-200 my-2 p-4 bg-gray-100 rounded-lg pr-10"
              placeholder="Password"
              secureTextEntry={!passwordVisible}
            />
          )}
          name="password"
          rules={{
            required: "You must enter an 8-character password",
          }}
        />
        <TouchableOpacity
          onPress={() => setPasswordVisible(!passwordVisible)}
          className="absolute right-4 top-5"
        >
          <Ionicons
            name={passwordVisible ? "eye" : "eye-off"}
            size={20}
            color="gray"
          />
        </TouchableOpacity>
      </View>
      {errors.password && (
        <Text className="text-red-500">{errors.password.message}</Text>
      )}

      {/* Checkbox */}
      <View className="flex-row justify-between items-center mt-3">
        <Text className="text-gray-600 text-sm flex-1">
          By creating an account, you agree to our Terms and Conditions.
        </Text>
        <TouchableOpacity
          onPress={() => setTermsAccepted(!termsAccepted)}
          className="h-6 w-6 border border-gray-400 rounded flex items-center justify-center"
          style={{ backgroundColor: termsAccepted ? "#34A85D" : "white" }}
        >
          {termsAccepted && (
            <Ionicons name="checkmark" size={16} color="white" />
          )}
        </TouchableOpacity>
      </View>

      {/* Submit Button */}
      <Pressable
        onPress={handleSubmit(onSubmit)}
        className="w-full rounded-lg py-4 mt-6 items-center"
        style={{ backgroundColor: "#34A85D" }}
      >
        {form.formState.isSubmitting ? (
          <ActivityIndicator size="small" color="white" />
        ) : (
          <Text className="text-white text-lg font-bold">
            Create a new account
          </Text>
        )}
      </Pressable>

      {/* Already have an account? */}
      <Text className="text-center text-gray-500 mt-4">
        Already have an account?
        <Text
          className="text-[#34A85D]"
          onPress={() => router.push("/sign-in")}
        >
          {" "}
          Log in
        </Text>
      </Text>
    </View>
  );
};

export default SignUpScreen;
