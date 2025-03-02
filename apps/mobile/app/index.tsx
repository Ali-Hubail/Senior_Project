import { useEffect, useRef } from "react";
import {
  Pressable,
  Text,
  View,
  Image,
  SafeAreaView,
  StatusBar,
  Dimensions,
  Animated,
  Easing,
} from "react-native";
import { Redirect, useRouter } from "expo-router";
import { authClient } from "@/lib/auth-client";
import { Ionicons } from "@expo/vector-icons";

export default function Index() {
  const { data: session } = authClient.useSession();
  const router = useRouter();

  // Animations
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(50)).current;
  const scaleAnim = useRef(new Animated.Value(0.9)).current;
  const logoAnim = useRef(new Animated.Value(0)).current;
  const buttonAnim = useRef(new Animated.Value(0)).current;
  const socialAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    // Logo bounce animation
    Animated.spring(logoAnim, {
      toValue: 1,
      friction: 8,
      tension: 40,
      useNativeDriver: true,
    }).start();

    // Fade in main content
    Animated.timing(fadeAnim, {
      toValue: 1,
      duration: 800,
      useNativeDriver: true,
      easing: Easing.out(Easing.cubic),
    }).start();

    // Slide up content
    Animated.timing(slideAnim, {
      toValue: 0,
      duration: 800,
      useNativeDriver: true,
      easing: Easing.out(Easing.cubic),
    }).start();

    // Scale content
    Animated.timing(scaleAnim, {
      toValue: 1,
      duration: 800,
      useNativeDriver: true,
      easing: Easing.out(Easing.cubic),
    }).start();

    // Button animation (delayed)
    Animated.timing(buttonAnim, {
      toValue: 1,
      duration: 600,
      delay: 400,
      useNativeDriver: true,
      easing: Easing.out(Easing.cubic),
    }).start();

    // Social buttons animation (delayed more)
    Animated.timing(socialAnim, {
      toValue: 1,
      duration: 600,
      delay: 700,
      useNativeDriver: true,
      easing: Easing.out(Easing.cubic),
    }).start();
  }, []);

  // Button press animation function
  const animateButtonPress = (scale: Animated.Value | Animated.ValueXY) => {
    Animated.spring(scale, {
      toValue: 0.95,
      friction: 5,
      tension: 100,
      useNativeDriver: true,
    }).start();
  };

  const animateButtonRelease = (scale: Animated.Value | Animated.ValueXY) => {
    Animated.spring(scale, {
      toValue: 1,
      friction: 3,
      tension: 40,
      useNativeDriver: true,
    }).start();
  };

  // Individual button animations
  const signInScale = useRef(new Animated.Value(1)).current;
  const signUpScale = useRef(new Animated.Value(1)).current;

  if (!session) {
    return (
      <SafeAreaView style={{ flex: 1, backgroundColor: "white" }}>
        <StatusBar barStyle="light-content" />

        {/* Animated Background Wave */}
        <View
          style={{
            position: "absolute",
            top: 0,
            left: 0,
            right: 0,
            overflow: "hidden",
          }}
        >
          <Image
            source={require("@/assets/images/vector2.png")}
            style={{
              width: "100%",
              height: 240,
              resizeMode: "cover",
            }}
          />

          {/* App Name with animation */}
          <Animated.View
            style={{
              position: "absolute",
              top: 60,
              alignSelf: "center",
              transform: [
                { scale: logoAnim },
                {
                  translateY: logoAnim.interpolate({
                    inputRange: [0, 1],
                    outputRange: [-20, 0],
                  }),
                },
              ],
            }}
          ></Animated.View>
        </View>

        {/* Main content with animations */}
        <Animated.View
          style={{
            flex: 1,
            alignItems: "center",
            justifyContent: "center",
            paddingHorizontal: 24,
            opacity: fadeAnim,
            transform: [{ translateY: slideAnim }, { scale: scaleAnim }],
          }}
        >
          {/* Illustration Container */}
          <Animated.View
            style={{
              width: 300,
              height: 260,
              alignItems: "center",
              justifyContent: "center",
              marginBottom: 40,
              transform: [{ scale: logoAnim }],
            }}
          >
            <Image
              source={require("@/assets/images/undrawLogin.png")}
              style={{
                width: "100%",
                height: "100%",
                resizeMode: "contain",
              }}
            />
          </Animated.View>

          {/* Welcome Text */}
          <View
            style={{
              marginBottom: 40,
              alignItems: "center",
            }}
          >
            <Text
              style={{
                fontSize: 32,
                fontWeight: "bold",
                color: "#333",
                marginBottom: 12,
              }}
            >
              Welcome
            </Text>
            <Text
              style={{
                fontSize: 16,
                color: "#666",
                textAlign: "center",
                maxWidth: 300,
                lineHeight: 24,
              }}
            >
              Sign in to your account or create a new one to get started
            </Text>
          </View>

          {/* Sign in Button with animation */}
          <Animated.View
            style={{
              width: "100%",
              opacity: buttonAnim,
              transform: [{ scale: buttonAnim }, { scale: signInScale }],
              marginBottom: 20,
              shadowColor: "#34A85D",
              shadowOffset: { width: 0, height: 8 },
              shadowOpacity: 0.3,
              shadowRadius: 12,
              elevation: 6,
            }}
          >
            <Pressable
              onPress={() => router.push("/(auth)/sign-in")}
              onPressIn={() => animateButtonPress(signInScale)}
              onPressOut={() => animateButtonRelease(signInScale)}
              style={{
                backgroundColor: "#34A85D",
                borderRadius: 100,
                height: 62,
                justifyContent: "center",
                alignItems: "center",
              }}
            >
              <Text
                style={{
                  fontSize: 20,
                  fontWeight: "bold",
                  color: "white",
                  letterSpacing: 0.5,
                }}
              >
                Sign in
              </Text>
            </Pressable>
          </Animated.View>

          {/* Sign up option with animation */}
          <Animated.View
            style={{
              flexDirection: "row",
              alignItems: "center",
              width: "100%",
              marginTop: 10,
              opacity: buttonAnim,
              transform: [{ scale: signUpScale }],
            }}
          >
            <View
              style={{
                height: 1,
                backgroundColor: "#e0e0e0",
                flex: 1,
              }}
            />

            <Pressable
              onPress={() => router.push("/(auth)/sign-up")}
              onPressIn={() => animateButtonPress(signUpScale)}
              onPressOut={() => animateButtonRelease(signUpScale)}
              style={{
                paddingHorizontal: 24,
                paddingVertical: 10,
              }}
            >
              <Text
                style={{
                  fontSize: 18,
                  color: "#34A85D",
                  fontWeight: "600",
                }}
              >
                Sign up
              </Text>
            </Pressable>

            <View
              style={{
                height: 1,
                backgroundColor: "#e0e0e0",
                flex: 1,
              }}
            />
          </Animated.View>

          {/* No additional content here - keeping it clean with just sign in and sign up */}
        </Animated.View>
      </SafeAreaView>
    );
  }

  return <Redirect href="/(root)/(drawer)/(tabs)/(home)" />;
}
