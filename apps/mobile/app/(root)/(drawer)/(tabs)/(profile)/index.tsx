import { useState } from "react";
import {
  View,
  Text,
  Switch,
  TouchableOpacity,
  SafeAreaView,
  Pressable,
} from "react-native";
import { useRouter } from "expo-router";
import { authClient } from "@/lib/auth-client";
import Ionicons from "@expo/vector-icons/Ionicons";

const SettingsScreen = () => {
  const router = useRouter();
  const { data: session } = authClient.useSession();
  const [isDarkMode, setIsDarkMode] = useState(false);
  const [notificationsEnabled, setNotificationsEnabled] = useState(true);

  if (!session) {
    router.replace("/(auth)/sign-in");
    return null;
  }

  const MenuItem = ({
    icon,
    title,
    hasSwitch,
    switchValue,
    onSwitchChange,
    hasArrow = true,
  }: {
    icon: keyof typeof Ionicons.glyphMap;
    title: string;
    hasSwitch?: boolean;
    switchValue?: boolean;
    onSwitchChange?: (value: boolean) => void;
    hasArrow?: boolean;
  }) => (
    <TouchableOpacity className="flex-row items-center px-4 py-3 border-b border-gray-200">
      <View className="w-8 items-center">
        <Ionicons name={icon} size={24} color="#4CAF50" />
      </View>
      <Text className="flex-1 ml-4 text-base">{title}</Text>
      {hasSwitch ? (
        <Switch
          value={switchValue}
          onValueChange={onSwitchChange}
          trackColor={{ false: "#767577", true: "#4CAF50" }}
          thumbColor="white"
        />
      ) : hasArrow ? (
        <Ionicons name="chevron-forward" size={24} color="#ccc" />
      ) : null}
    </TouchableOpacity>
  );

  return (
    <SafeAreaView className="flex-1 bg-white">
      <View className="p-4 border-b border-gray-200">
        <Text className="text-xl font-semibold">Settings</Text>
      </View>

      {/* Profile Section */}
      <TouchableOpacity className="flex-row items-center px-4 py-4 border-b border-gray-200">
        <View className="w-12 h-12 rounded-full bg-gray-200 justify-center items-center">
          <Text className="text-lg font-medium">
            {session?.user?.name?.[0] || "U"}
          </Text>
        </View>
        <View className="flex-1 ml-4">
          <Text className="text-base font-semibold">
            {session?.user?.name || "User"}
          </Text>
        </View>
        <Pressable
          onPress={() =>
            router.push("/(root)/(drawer)/(tabs)/(profile)/editProfile")
          }
        >
          <Text className="text-green-600 text-sm">Edit profile</Text>
        </Pressable>
      </TouchableOpacity>

      {/* Menu Items */}
      <View className="mt-4">
        <MenuItem
          icon="moon"
          title="Dark Mode"
          hasSwitch
          switchValue={isDarkMode}
          onSwitchChange={setIsDarkMode}
        />
        <MenuItem
          icon="notifications"
          title="Notifications"
          hasSwitch
          switchValue={notificationsEnabled}
          onSwitchChange={setNotificationsEnabled}
        />
        <MenuItem icon="language" title="Language" />
        <MenuItem icon="help-circle" title="Questions" />
      </View>
    </SafeAreaView>
  );
};

export default SettingsScreen;
