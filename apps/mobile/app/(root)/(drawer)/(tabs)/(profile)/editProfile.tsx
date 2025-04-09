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
  Modal,
  FlatList,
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
      name: "",
      bio: "",
      major: "",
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

  // When majors data is available, store it and initialize the filtered list
  useEffect(() => {
    if (majorsData) {
      setMajorsList(majorsData);
      setFilteredMajors(majorsData);
    }
  }, [majorsData]);

  // When profile loads, populate the form fields
  useEffect(() => {
    if (profile) {
      setValue("name", profile.name);
      setValue("bio", profile.bio ?? "");
      // Assuming profile.major contains the major name string
      setValue("major", profile.major);
      setValue("image", profile.image ?? "");
    }
  }, [profile, setValue]);

  // Filter the majors list based on the search query in the dropdown modal
  useEffect(() => {
    if (!searchQuery.trim()) {
      setFilteredMajors(majorsList);
    } else {
      const filtered = majorsList.filter((m: any) =>
        m.name.toLowerCase().includes(searchQuery.toLowerCase()),
      );
      setFilteredMajors(filtered);
    }
  }, [searchQuery, majorsList]);

  // Handle form submission while looking up the correct major based on its name
  const onSubmit = async (data: ProfileForm) => {
    console.log("Submitting form with data:", data);

    // Lookup the selected major by name
    const foundMajor = majorsList.find(
      (major: any) =>
        major.name.toLowerCase() === data.major.trim().toLowerCase(),
    );

    if (!foundMajor) {
      Alert.alert("Error", "Major not found. Please check your input.");
      return;
    }

    // Replace the major name with its UUID before updating
    const updatedData = { ...data, major: foundMajor.id };

    try {
      await updateProfileMutation.mutateAsync(updatedData);
      Alert.alert("Success", "Profile updated successfully!");
      refetch();
    } catch (error: any) {
      Alert.alert("Error", error.message || "Update failed");
    }
  };

  // Show a loading indicator if data is still loading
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
    <>
      <ScrollView
        contentContainerStyle={{ paddingBottom: 40 }}
        className="flex-1 bg-gray-50 px-4"
        style={{ paddingTop: insets.top }}
      >
        {/* Avatar / Profile Image */}
        <View className="flex items-center mb-6">
          <View className="h-24 w-24 bg-white rounded-full overflow-hidden shadow-sm border-2 border-white">
            {profile.image ? (
              <Image
                source={{ uri: profile.image }}
                className="w-full h-full"
              />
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
                  className="pl-4 bg-white border border-gray-200 focus:border-emerald-500 rounded-xl h-12 text-base"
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
                  className="pl-4 pt-3 bg-white border border-gray-200 focus:border-emerald-500 rounded-xl min-h-[120px] text-base"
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
                  onPress={() => {
                    setValue("major", item.name);
                    setShowMajorDropdown(false);
                  }}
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
    </>
  );
}
