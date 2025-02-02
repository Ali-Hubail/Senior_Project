// import Constants from "expo-constants";
// import { Platform } from "react-native";

// /**
//  * Extend this function when going to production by
//  * setting the baseUrl to your production API URL.
//  */
// export const getBaseUrl = () => {
//   const url = Platform.select({
//     web: "http://localhost:8080/trpc",
//     ios: "http://localhost:8080/trpc",
//     android: "http://10.0.2.2:8080/trpc",
//     default: "http://localhost:8080/trpc",
//   });
//   const debuggerHost = Constants.expoConfig?.hostUri;
//   const localhost = debuggerHost?.split(":")[0] || "localhost";
//   if (!localhost) console.log("Failed to get localhost. Point to prod server");
//   // return `http://${localhost}:8080/trpc`;
//   return url;
// };

// base-url.ts
import Constants from "expo-constants";
import { Platform } from "react-native";

export const getBaseUrl = () => {
  const url = Platform.select({
    web: "http://localhost:8080/trpc",
    ios: "http://localhost:8080/trpc",
    android: "http://10.0.2.2:8080/trpc",
    default: "http://localhost:8080/trpc",
  });
  const debuggerHost = Constants.expoConfig?.hostUri;
  const localhost = debuggerHost?.split(":")[0] || "localhost";
  if (!localhost) console.log("Failed to get localhost. Point to prod server");
  return url;
};