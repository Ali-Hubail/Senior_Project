import { cn } from "@/lib/utils";
import { Stack, usePathname, useRouter } from "expo-router";
import { View, Pressable, Text } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

const Layout = () => {
  const pathname = usePathname();
  const router = useRouter();
  console.log(pathname);
  return (
    <Stack
      screenOptions={{
        headerShown: true,
        header: () => {
          if (["/upcoming", "/previous"].includes(pathname)) {
            return (
              <SafeAreaView className="mt-20">
                <View className={cn("justify-center items-center")}>
                  <View className="flex flex-row justify-center items-center w-64 px-6 gap-4">
                    <Pressable
                      onPress={() =>
                        router.replace(
                          "/(root)/(drawer)/(tabs)/(home)/(user-event)/previous",
                        )
                      }
                      className={cn(
                        "flex flex-row justify-center items-center w-full bg-gray-600 rounded-2xl py-2 h-12",
                        pathname === "/previous" && "bg-green-600",
                      )}
                    >
                      <Text className="text-white text-xl">Previous</Text>
                    </Pressable>
                    <Pressable
                      onPress={() =>
                        router.replace(
                          "/(root)/(drawer)/(tabs)/(home)/(user-event)/upcoming",
                        )
                      }
                      className={cn(
                        "flex flex-row justify-center items-center w-full bg-gray-600 rounded-2xl py-2 h-12",
                        pathname === "/upcoming" && "bg-green-600",
                      )}
                    >
                      <Text className="text-white text-xl">Upcoming</Text>
                    </Pressable>
                  </View>
                </View>
              </SafeAreaView>
            );
          }
        },
      }}
    >
      <Stack.Screen name="upcoming" />
      <Stack.Screen name="previous" />
    </Stack>
  );
};
export default Layout;
