// import { useState } from "react";
// import {
//   View,
//   Text,
//   Switch,
//   TouchableOpacity,
//   SafeAreaView,
//   Pressable,
// } from "react-native";
// import { useRouter } from "expo-router";
// import { authClient } from "@/lib/auth-client";
// import Ionicons from "@expo/vector-icons/Ionicons";

// const SettingsScreen = () => {
//   const router = useRouter();
//   const { data: session } = authClient.useSession();
//   const [isDarkMode, setIsDarkMode] = useState(false);
//   const [notificationsEnabled, setNotificationsEnabled] = useState(true);

//   if (!session) {
//     router.replace("/(auth)/sign-in");
//     return null;
//   }

//   const MenuItem = ({
//     icon,
//     title,
//     hasSwitch,
//     switchValue,
//     onSwitchChange,
//     hasArrow = true,
//   }: {
//     icon: keyof typeof Ionicons.glyphMap;
//     title: string;
//     hasSwitch?: boolean;
//     switchValue?: boolean;
//     onSwitchChange?: (value: boolean) => void;
//     hasArrow?: boolean;
//   }) => (
//     <TouchableOpacity className="flex-row items-center px-4 py-3 border-b border-gray-200">
//       <View className="w-8 items-center">
//         <Ionicons name={icon} size={24} color="#4CAF50" />
//       </View>
//       <Text className="flex-1 ml-4 text-base">{title}</Text>
//       {hasSwitch ? (
//         <Switch
//           value={switchValue}
//           onValueChange={onSwitchChange}
//           trackColor={{ false: "#767577", true: "#4CAF50" }}
//           thumbColor="white"
//         />
//       ) : hasArrow ? (
//         <Ionicons name="chevron-forward" size={24} color="#ccc" />
//       ) : null}
//     </TouchableOpacity>
//   );

//   return (
//     <SafeAreaView className="flex-1 bg-white">
//       <View className="p-4 border-b border-gray-200">
//         <Text className="text-xl font-semibold">Settings</Text>
//       </View>

//       {/* Profile Section */}
//       <TouchableOpacity className="flex-row items-center px-4 py-4 border-b border-gray-200">
//         <View className="w-12 h-12 rounded-full bg-gray-200 justify-center items-center">
//           <Text className="text-lg font-medium">
//             {session?.user?.name?.[0] || "U"}
//           </Text>
//         </View>
//         <View className="flex-1 ml-4">
//           <Text className="text-base font-semibold">
//             {session?.user?.name || "User"}
//           </Text>
//         </View>
//         <Pressable
//           onPress={() =>
//             router.push("/(root)/(drawer)/(tabs)/(profile)/editProfile")
//           }
//         >
//           <Text className="text-green-600 text-sm">Edit profile</Text>
//         </Pressable>
//       </TouchableOpacity>

//       {/* Menu Items */}
//       <View className="mt-4">
//         <MenuItem
//           icon="moon"
//           title="Dark Mode"
//           hasSwitch
//           switchValue={isDarkMode}
//           onSwitchChange={setIsDarkMode}
//         />
//         <MenuItem
//           icon="notifications"
//           title="Notifications"
//           hasSwitch
//           switchValue={notificationsEnabled}
//           onSwitchChange={setNotificationsEnabled}
//         />
//         <MenuItem icon="language" title="Language" />
//         <MenuItem icon="help-circle" title="Questions" />
//       </View>
//     </SafeAreaView>
//   );
// };

// export default SettingsScreen;
import { useState } from "react";
import {
  View,
  Text,
  Switch,
  TouchableOpacity,
  SafeAreaView,
  Pressable,
  ScrollView,
  StatusBar,
  Platform,
} from "react-native";
import { useRouter } from "expo-router";
import { authClient } from "@/lib/auth-client";
import Ionicons from "@expo/vector-icons/Ionicons";

const SettingsScreen = () => {
  const router = useRouter();
  const { data: session } = authClient.useSession();
  const [isDarkMode, setIsDarkMode] = useState(false);
  const [notificationsEnabled, setNotificationsEnabled] = useState(true);
  const [soundEnabled, setSoundEnabled] = useState(true);

  if (!session) {
    router.replace("/(auth)/sign-in");
    return null;
  }

  const MenuItem = ({
    icon,
    title,
    subtitle,
    hasSwitch,
    switchValue,
    onSwitchChange,
    hasArrow = true,
    onPress,
    iconBackground = "bg-emerald-50",
    iconColor = "#1ed87e",
  }: {
    icon: keyof typeof Ionicons.glyphMap;
    title: string;
    subtitle?: string;
    hasSwitch?: boolean;
    switchValue?: boolean;
    onSwitchChange?: (value: boolean) => void;
    hasArrow?: boolean;
    onPress?: () => void;
    iconBackground?: string;
    iconColor?: string;
  }) => (
    <TouchableOpacity
      className="flex-row items-center mx-4 px-4 py-4 mb-2 bg-white rounded-2xl shadow-sm"
      onPress={onPress}
      style={{
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.1,
        shadowRadius: 2,
        elevation: 2,
      }}
    >
      <View
        className={`w-10 h-10 items-center justify-center ${iconBackground} rounded-full`}
      >
        <Ionicons name={icon} size={22} color={iconColor} />
      </View>
      <View className="flex-1 ml-4">
        <Text className="text-base font-medium text-gray-800">{title}</Text>
        {subtitle && (
          <Text className="text-xs text-gray-500 mt-0.5">{subtitle}</Text>
        )}
      </View>
      {hasSwitch ? (
        <Switch
          value={switchValue}
          onValueChange={onSwitchChange}
          trackColor={{ false: "#d1d5db", true: "#1ed87e" }}
          thumbColor="white"
          ios_backgroundColor="#d1d5db"
        />
      ) : hasArrow ? (
        <Ionicons name="chevron-forward" size={20} color="#9ca3af" />
      ) : null}
    </TouchableOpacity>
  );

  const SectionTitle = ({ title }: { title: string }) => (
    <Text className="text-sm font-bold text-gray-500 uppercase tracking-wider mx-6 mb-2 mt-6">
      {title}
    </Text>
  );

  return (
    <SafeAreaView className="flex-1 bg-white">
      <StatusBar barStyle="light-content" backgroundColor="#1ed87e" />

      {/* Note: No header here - we rely on the app's navigation header */}

      <ScrollView
        className="flex-1 bg-gray-50"
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingTop: 20, paddingBottom: 40 }}
      >
        {/* User Profile Section */}
        <View className="bg-white rounded-3xl shadow-md mx-4 p-4 mb-6">
          <View className="flex-row items-center">
            <View className="w-16 h-16 rounded-full bg-emerald-100 justify-center items-center shadow-sm">
              <Text className="text-2xl font-bold text-[#1ed87e]">
                {session?.user?.name?.[0] || "A"}
              </Text>
            </View>

            <View className="flex-1 ml-4">
              <Text className="text-lg font-semibold text-gray-800">
                {session?.user?.name || "User"}
              </Text>
              <Text className="text-gray-500 text-sm">
                {session?.user?.email || "user@example.com"}
              </Text>
            </View>

            <TouchableOpacity
              className="px-4 py-2 bg-emerald-50 rounded-lg"
              onPress={() =>
                router.push("/(root)/(drawer)/(tabs)/(profile)/editProfile")
              }
            >
              <Text className="text-[#1ed87e] font-medium">Edit</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Appearance Section */}
        <SectionTitle title="Appearance" />
        <MenuItem
          icon="moon"
          title="Dark Mode"
          subtitle="Switch to dark interface"
          hasSwitch
          switchValue={isDarkMode}
          onSwitchChange={setIsDarkMode}
        />

        {/* Preferences Section */}
        <SectionTitle title="Notifications" />
        <MenuItem
          icon="notifications"
          title="Push Notifications"
          subtitle="Receive alerts and reminders"
          hasSwitch
          switchValue={notificationsEnabled}
          onSwitchChange={setNotificationsEnabled}
        />
        <MenuItem
          icon="volume-high"
          title="Sound"
          subtitle="Enable notification sounds"
          hasSwitch
          switchValue={soundEnabled}
          onSwitchChange={setSoundEnabled}
        />

        {/* General Settings */}
        <SectionTitle title="General" />
        <MenuItem
          icon="language"
          title="Language"
          subtitle="Set your preferred language"
          hasArrow
        />
        <MenuItem
          icon="help-circle"
          title="Help & Support"
          subtitle="FAQ and contact information"
          hasArrow
        />

        {/* Account Section */}
        <SectionTitle title="Account" />
        <MenuItem
          icon="log-out"
          title="Sign Out"
          subtitle=""
          hasArrow={false}
          onPress={() => authClient.signOut()}
          iconBackground="bg-red-50"
          iconColor="#ef4444"
        />

        {/* App Info */}
        <View className="mt-8 mb-10 items-center">
          <Text className="text-gray-400 text-xs">Version 1.0.0</Text>
          <Text className="text-gray-400 text-xs mt-1">© 2025 Your App</Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

export default SettingsScreen;
