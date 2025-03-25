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
  Modal,
  FlatList,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { useForm, Controller } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "expo-router";
import { api } from "@/lib/trpc-client";
import { authClient } from "@/lib/auth-client";

// Profile schema does not include "name" since it's coming from session
const profileSchema = z.object({
  bio: z.string().optional(),
  major: z.string().optional(),
  image: z.string().optional(),
});

type ProfileForm = z.infer<typeof profileSchema>;

export default function ProfileSetup() {
  const insets = useSafeAreaInsets();
  // Use expo-router's useRouter
  const router = useRouter();

  // Get the current session from authClient
  const { data: session } = authClient.useSession();

  const [majorsList, setMajorsList] = useState<any[]>([]);
  const [showMajorDropdown, setShowMajorDropdown] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [filteredMajors, setFilteredMajors] = useState<any[]>([]);

  const {
    control,
    handleSubmit,
    setValue,
    formState: { errors },
  } = useForm<ProfileForm>({
    resolver: zodResolver(profileSchema),
    defaultValues: {
      bio: "",
      major: "",
      image: "",
    },
  });

  // Fetch profile and majors via tRPC
  const { data: profile, isLoading } = api.profile.getProfile.useQuery();
  const updateProfileMutation = api.profile.updateProfile.useMutation();
  const { data: majorsData, isLoading: majorsLoading } =
    api.profile.getMajors.useQuery();

  // Populate majors list when fetched data is available
  useEffect(() => {
    if (majorsData) {
      setMajorsList(majorsData);
      setFilteredMajors(majorsData);
    }
  }, [majorsData]);

  // Filter majors based on the search query (using the "name" property)
  useEffect(() => {
    if (!searchQuery.trim()) {
      setFilteredMajors(majorsList);
    } else {
      const filtered = majorsList.filter((m) =>
        m.name.toLowerCase().includes(searchQuery.toLowerCase()),
      );
      setFilteredMajors(filtered);
    }
  }, [searchQuery, majorsList]);

  // When profile data loads, populate the form fields
  useEffect(() => {
    if (profile) {
      setValue("bio", profile.bio || "");
      setValue("major", profile.major || "");
      setValue("image", profile.image || "");
    }
  }, [profile, setValue]);

  // Skip profile setup and navigate to home
  const handleSkip = () => {
    router.push("/(root)/(drawer)/(tabs)/(home)");
  };

  // Update profile using the session's user name, then navigate to home
  const onSubmit = async (data: ProfileForm) => {
    const foundMajor = majorsList.find(
      (major: any) =>
        major.name.toLowerCase() === data.major!.trim().toLowerCase(),
    );

    // Replace the major name with its UUID
    try {
      const updatedData = {
        name: session!.user.name, // Send the session name
        bio: data.bio ?? "",
        major: foundMajor.id,
        image: data.image,
      };

      await updateProfileMutation.mutateAsync(updatedData);
      router.push("/(root)/(drawer)/(tabs)/(home)");
    } catch (error: any) {
      console.error("Failed to update profile:", error);
    }
  };

  // Select a major from the dropdown (using the "name" property)
  const selectMajor = (majorObj: any) => {
    setValue("major", majorObj.name);
    setShowMajorDropdown(false);
  };

  // Display loading spinner while fetching data
  if (isLoading || majorsLoading) {
    return (
      <View className="flex-1 justify-center items-center bg-gray-50">
        <ActivityIndicator size="large" color="#10b981" />
        <Text className="text-gray-500 mt-2">Loading...</Text>
      </View>
    );
  }

  return (
    <ScrollView
      className="flex-1 bg-gray-50 px-4"
      contentContainerStyle={{ paddingBottom: 40, paddingTop: insets.top }}
    >
      {/* Header Section */}
      <View className="mt-8 mb-6">
        <Text className="text-3xl font-semibold text-gray-900 mb-1">
          Complete Your Profile
        </Text>
        <Text className="text-gray-500">
          Tell us a bit about yourself (optional)
        </Text>
      </View>

      {/* Avatar / Profile Image */}
      <View className="flex items-center mb-6">
        <View className="h-24 w-24 bg-white rounded-full overflow-hidden shadow-sm border-2 border-white">
          {profile?.image ? (
            <Image source={{ uri: profile.image }} className="w-full h-full" />
          ) : (
            <View className="flex-1 justify-center items-center bg-emerald-100">
              <Text className="text-emerald-700 text-xl font-bold">
                {profile?.bio ? profile.bio.charAt(0).toUpperCase() : "?"}
              </Text>
            </View>
          )}
        </View>
        <TouchableOpacity className="mt-2">
          <Text className="text-emerald-600 font-medium">Upload Photo</Text>
        </TouchableOpacity>
      </View>

      {/* Major Field (Dropdown with Search) */}
      <View className="space-y-2 mb-4">
        <Text className="text-gray-700 text-sm font-medium">Major</Text>
        <View className="relative">
          <View className="absolute left-3 top-3 z-10">
            <Ionicons name="school-outline" size={20} color="#9CA3AF" />
          </View>
          <Controller
            control={control}
            name="major"
            render={({ field: { value } }) => (
              <TouchableOpacity
                onPress={() => setShowMajorDropdown(true)}
                className="pl-10 bg-white border border-gray-200 rounded-xl h-12 flex-row items-center justify-between"
              >
                <Text className={value ? "text-gray-900" : "text-gray-400"}>
                  {value || "Select your major"}
                </Text>
                <Ionicons
                  name="chevron-down"
                  size={20}
                  color="#9CA3AF"
                  style={{ marginRight: 12 }}
                />
              </TouchableOpacity>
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
          <View className="absolute left-3 top-3 z-10">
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
                className="pl-10 pt-3 bg-white border border-gray-200 rounded-xl min-h-[120px] text-base"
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

      {/* Action Buttons */}
      <View className="flex-row mt-6 space-x-4">
        <TouchableOpacity
          onPress={handleSkip}
          className="flex-1 border border-gray-300 rounded-xl py-4"
        >
          <Text className="text-gray-700 text-lg font-medium text-center">
            Skip
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          onPress={handleSubmit(onSubmit)}
          className="flex-1 bg-emerald-500 rounded-xl py-4"
        >
          <Text className="text-white text-lg font-medium text-center">
            Continue
          </Text>
        </TouchableOpacity>
      </View>

      {/* Major Selection Modal */}
      <Modal
        visible={showMajorDropdown}
        transparent={true}
        animationType="slide"
        onRequestClose={() => setShowMajorDropdown(false)}
      >
        <View className="flex-1 justify-end bg-black/50">
          <View className="bg-white rounded-t-3xl p-4 pb-8 h-2/3">
            <View className="flex-row justify-between items-center mb-4">
              <Text className="text-xl font-semibold">Select Your Major</Text>
              <TouchableOpacity onPress={() => setShowMajorDropdown(false)}>
                <Ionicons name="close" size={24} color="#374151" />
              </TouchableOpacity>
            </View>

            {/* Search input */}
            <View className="mb-4 relative">
              <View className="absolute left-3 top-3 z-10">
                <Ionicons name="search-outline" size={20} color="#9CA3AF" />
              </View>
              <TextInput
                placeholder="Search majors..."
                value={searchQuery}
                onChangeText={setSearchQuery}
                className="pl-10 bg-gray-100 rounded-xl h-12 text-base"
              />
            </View>

            {/* Majors list */}
            <FlatList
              data={filteredMajors}
              keyExtractor={(item) => item.id}
              renderItem={({ item }) => (
                <TouchableOpacity
                  onPress={() => selectMajor(item)}
                  className="py-3 border-b border-gray-100"
                >
                  <Text className="text-gray-800">{item.name}</Text>
                </TouchableOpacity>
              )}
              ListEmptyComponent={
                <Text className="text-gray-500 text-center py-4">
                  No majors found
                </Text>
              }
            />
          </View>
        </View>
      </Modal>
    </ScrollView>
  );
}
