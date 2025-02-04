// import { createAuthClient } from "better-auth/react";
// import { expoClient } from "@better-auth/expo/client";
// import * as SecureStore from "expo-secure-store";

// export const authClient = createAuthClient({
//   plugins: [
//     expoClient({
//       scheme: "exp",
//       storage: SecureStore,
//     }),
//   ],
//   baseURL: "http://localhost:8080",
// });
// auth-client.ts
import { emailOTPClient } from "better-auth/client/plugins";
import { Platform } from "react-native";
import { createAuthClient } from "better-auth/react";
import { expoClient } from "@better-auth/expo/client";
import * as SecureStore from "expo-secure-store";

// Use 10.0.2.2 for Android, localhost for other platforms
const baseURL = Platform.select({
  android: "http://10.0.2.2:8080",
  default: "http://localhost:8080",
});

export const authClient = createAuthClient({
  plugins: [
    emailOTPClient(),
    expoClient({
      scheme: "exp",
      storage: SecureStore,
    }),
  ],
  baseURL: baseURL,
});
