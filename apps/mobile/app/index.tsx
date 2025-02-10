// import { Pressable, Text, View } from "react-native";
// import { Redirect, useRouter } from "expo-router";
// import { authClient } from "@/lib/auth-client";

// export default function Index() {
//   const { data: session } = authClient.useSession();
//   const router = useRouter();

//   if (!session) {
//     return (
//       <View className="flex justify-center items-center flex-1 gap-8">
//         <Text className="text-3xl font-semibold">Welcome to Monorepo</Text>
//         <Pressable
//           onPress={() => router.push("/(auth)/sign-up")}
//           className="bg-blue-500 rounded-lg w-64 py-4 px-8 justify-center items-center"
//         >
//           <Text className="text-xl font-semibold text-white">Sign Up</Text>
//         </Pressable>
//         <Pressable
//           onPress={() => router.push("/(auth)/sign-in")}
//           className="bg-blue-500 rounded-lg w-64 py-4 px-8 justify-center items-center"
//         >
//           <Text className="text-xl font-semibold text-white">Sign In</Text>
//         </Pressable>
//       </View>
//     );
//   }
//   return <Redirect href="/(root)/(drawer)/(tabs)/(home)" />;
// }

import { Pressable, Text, View, Image } from "react-native";
import { Redirect, useRouter } from "expo-router";
import { authClient } from "@/lib/auth-client";
// export default function Index() {
//   return <Redirect href="/otp" />;
// }
export default function Index() {
  const { data: session } = authClient.useSession();
  const router = useRouter();

  if (!session) {
    return (
      <View style={{ flex: 1, backgroundColor: "white", alignItems: "center" }}>
        {/* Green color at the top */}
        <Image
          source={require("@/assets/images/vector2.png")}
          style={{
            position: "absolute",
            top: 0,
            left: 0,
            width: "100%",
            height: 150,
            resizeMode: "cover",
          }}
        />

        {/* Main content */}
        <View
          style={{
            flex: 1,
            justifyContent: "center",
            alignItems: "center",
            marginTop: 100,
          }}
        >
          {/* Illustration */}
          <Image
            source={require("@/assets/images/undrawLogin.png")}
            style={{ width: 300, height: 300, resizeMode: "contain" }}
          />



            <Pressable
              onPress={() => router.push("/(root)/(drawer)/(tabs)/(clubs)")}
              style={{ position: "absolute" }}
            >
              <Text
                style={{ fontSize: 16, color: "#8B8688", fontWeight: "500" }}
              >
                Sign up
              </Text>
            </Pressable>




          {/* Log in Button */}
          <Pressable
            onPress={() => router.push("/(auth)/sign-in")}
            style={{
              backgroundColor: "#34A85D",
              borderRadius: 12,
              width: 310,
              height: 50,
              justifyContent: "center",
              alignItems: "center",
              marginTop: 24,
            }}
          >
            <Text style={{ fontSize: 20, fontWeight: "600", color: "white" }}>
              Sign in
            </Text>
          </Pressable>

          {/* Spacer */}
          <View style={{ height: 30 }} />

          {/* Green gradient with "Sign up" text */}
          <View
            style={{
              position: "relative",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <Image
              source={require("@/assets/images/line.png")}
              style={{
                width: 400,
                height: 50,
                resizeMode: "contain",
              }}
            />

            {/* Sign up Button */}
            <Pressable
              onPress={() => router.push("/(auth)/sign-up")}
              style={{ position: "absolute" }}
            >
              <Text
                style={{ fontSize: 16, color: "#8B8688", fontWeight: "500" }}
              >
                Sign up
              </Text>
            </Pressable>
          </View>
        </View>
      </View>
    );
  }

  return <Redirect href="/(root)/(drawer)/(tabs)/(home)" />;
}
