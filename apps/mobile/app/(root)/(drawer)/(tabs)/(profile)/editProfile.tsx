"use client";
import { useEffect, useState } from "react";
import {
  View,
  Text,
  ScrollView,
  TextInput,
  TouchableOpacity,
  Image,
  ActivityIndicator,
  Alert,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { useForm, Controller } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { api } from "@/lib/trpc-client";
import { profileSchema } from "@repo/validators";

type ProfileForm = z.infer<typeof profileSchema>;

export default function SimpleProfile() {
  const insets = useSafeAreaInsets();
  const [majorsList, setMajorsList] = useState<any[]>([]);

  // Set up react-hook-form with Zod validation
  const {
    control,
    handleSubmit,
    setValue,
    formState: { errors },
  } = useForm<ProfileForm>({
    resolver: zodResolver(profileSchema),
    defaultValues: {
      name: "",
      bio: "",
      major: "", // User enters the major name (e.g., "SWE")
      image: "",
    },
  });

  // Fetch profile, update profile, and fetch majors via tRPC
  const {
    data: profile,
    isLoading,
    refetch,
  } = api.profile.getProfile.useQuery();
  const updateProfileMutation = api.profile.updateProfile.useMutation();
  const { data: majorsData, isLoading: majorsLoading } =
    api.profile.getMajors.useQuery();

  // Populate majors list when data is available
  useEffect(() => {
    if (majorsData) {
      setMajorsList(majorsData);
    }
  }, [majorsData]);

  // When profile data loads, populate the form fields
  useEffect(() => {
    if (profile) {
      setValue("name", profile.name);
      setValue("bio", profile.bio ?? "");
      // Ensure the major field displays the major name
      setValue("major", profile.major); // Assuming profile.major is a name
      setValue("image", profile.image ?? "");
    }
  }, [profile, setValue]);

  // Handle form submission with validation feedback
  const onSubmit = async (data: ProfileForm) => {
    console.log("Submitting form with data:", data);

    // Look up the major by name from the majors list
    const foundMajor = majorsList.find(
      (major: any) =>
        major.name.toLowerCase() === data.major.trim().toLowerCase(),
    );

    if (!foundMajor) {
      Alert.alert("Error", "Major not found. Please check your input.");
      return;
    }

    // Replace the major name with its UUID
    const updatedData = { ...data, major: foundMajor.id };

    try {
      await updateProfileMutation.mutateAsync(updatedData);
      Alert.alert("Success", "Profile updated successfully!");
      refetch();
    } catch (error: any) {
      Alert.alert("Error", error.message || "Update failed");
    }
  };

  // Loading state
  if (isLoading || majorsLoading) {
    return (
      <View className="flex-1 justify-center items-center bg-gray-50">
        <ActivityIndicator size="large" />
        <Text className="text-gray-500 mt-2">Loading profile...</Text>
      </View>
    );
  }
  if (!profile) {
    return (
      <View className="flex-1 justify-center items-center bg-gray-50">
        <ActivityIndicator size="large" />
        <Text className="text-gray-500 mt-2">Create a profile...</Text>
      </View>
    );
  }

  return (
    <ScrollView
      contentContainerStyle={{ paddingBottom: 40 }}
      className="flex-1 bg-gray-50 px-4"
      style={{ paddingTop: insets.top }}
    >
      {/* Header Section */}
      <View className="mt-8 mb-6">
        <Text className="text-3xl font-semibold text-gray-900 mb-1">
          Profile
        </Text>
        <Text className="text-gray-500">
          Update your personal information and academic details
        </Text>
      </View>

      {/* Avatar / Profile Image */}
      <View className="flex items-center mb-6">
        <View className="h-24 w-24 bg-white rounded-full overflow-hidden shadow-sm border-2 border-white">
          {profile.image ? (
            <Image source={{ uri: profile.image }} className="w-full h-full" />
          ) : (
            <View className="flex-1 justify-center items-center bg-emerald-100">
              <Text className="text-emerald-700 text-xl font-bold">
                {profile.name
                  .split(" ")
                  .map((n: string) => n[0])
                  .join("")}
              </Text>
            </View>
          )}
        </View>
      </View>

      {/* Full Name Field */}
      <View className="space-y-2 mb-4">
        <Text className="text-gray-700 text-sm font-medium">Full Name</Text>
        <View className="relative">
          <View className="absolute left-3 top-3">
            <Ionicons name="person-outline" size={20} color="#9CA3AF" />
          </View>
          <Controller
            control={control}
            name="name"
            render={({ field: { onChange, onBlur, value } }) => (
              <TextInput
                placeholder="Enter your full name"
                onBlur={onBlur}
                onChangeText={onChange}
                value={value}
                className="pl-10 bg-white border border-gray-200 focus:border-emerald-500 rounded-xl h-12 text-base"
              />
            )}
          />
          {errors.name && (
            <Text className="text-red-500 text-xs mt-1">
              {errors.name.message}
            </Text>
          )}
        </View>
      </View>

      {/* Major Field (Text Input for Major Name) */}
      <View className="space-y-2 mb-4">
        <Text className="text-gray-700 text-sm font-medium">
          Major (e.g., SWE)
        </Text>
        <View className="relative">
          <View className="absolute left-3 top-3">
            <Ionicons name="school-outline" size={20} color="#9CA3AF" />
          </View>
          <Controller
            control={control}
            name="major"
            render={({ field: { onChange, onBlur, value } }) => (
              <TextInput
                placeholder="Enter your major (e.g., SWE)"
                onBlur={onBlur}
                onChangeText={onChange}
                value={value}
                className="pl-10 bg-white border border-gray-200 focus:border-emerald-500 rounded-xl h-12 text-base"
              />
            )}
          />
          {errors.major && (
            <Text className="text-red-500 text-xs mt-1">
              {errors.major.message}
            </Text>
          )}
        </View>
      </View>

      {/* Bio Field */}
      <View className="space-y-2 mb-4">
        <Text className="text-gray-700 text-sm font-medium">Bio</Text>
        <View className="relative">
          <View className="absolute left-3 top-3">
            <Ionicons name="chatbox-outline" size={20} color="#9CA3AF" />
          </View>
          <Controller
            control={control}
            name="bio"
            render={({ field: { onChange, onBlur, value } }) => (
              <TextInput
                placeholder="Write a short bio about yourself"
                onBlur={onBlur}
                onChangeText={onChange}
                value={value}
                multiline
                className="pl-10 pt-3 bg-white border border-gray-200 focus:border-emerald-500 rounded-xl min-h-[120px] text-base"
              />
            )}
          />
          {errors.bio && (
            <Text className="text-red-500 text-xs mt-1">
              {errors.bio.message}
            </Text>
          )}
        </View>
      </View>

      {/* Save Changes Button */}
      <TouchableOpacity
        onPress={handleSubmit(onSubmit)}
        className="w-full bg-emerald-500 rounded-xl py-4 mt-4"
      >
        <Text className="text-white text-lg font-medium text-center">
          Save Changes
        </Text>
      </TouchableOpacity>
    </ScrollView>
  );
}
