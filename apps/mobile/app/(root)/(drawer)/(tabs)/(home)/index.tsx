// import { chirpSchema } from "@repo/validators";
// import { Controller, useForm } from "react-hook-form";
// import { zodResolver } from "@hookform/resolvers/zod";
// import { z } from "zod";

// import { authClient } from "@/lib/auth-client";
// import {
//   Alert,
//   View,
//   Text,
//   Pressable,
//   ActivityIndicator,
//   ScrollView,
//   TextInput,
//   TouchableOpacity,
// } from "react-native";
// import { Redirect } from "expo-router";
// import { api } from "@/lib/trpc-client";

// const HomeScreen = () => {
//   const { data: session } = authClient.useSession();
//   const form = useForm<z.infer<typeof chirpSchema>>({
//     resolver: zodResolver(chirpSchema),
//     defaultValues: {
//       chirp: "",
//     },
//   });
//   const {
//     control,
//     handleSubmit,
//     formState: { errors },
//   } = form;

//   const utils = api.useUtils();
//   const { data: chirps, isPending, isError } = api.chirp.getChirps.useQuery();
//   const { mutate: addChirp } = api.chirp.addChirp.useMutation({
//     onSuccess: () => {
//       utils.chirp.getChirps.invalidate();
//       utils.chirp.infinite.invalidate();
//     },
//     onError: (ctx) => {
//       console.log(ctx);
//       Alert.alert("Error", ctx.message);
//     },
//   });
//   const onSubmit = async (data: z.infer<typeof chirpSchema>) => {
//     addChirp(data);
//     form.reset();
//   };

//   if (!session) return <Redirect href="/(auth)/sign-in" />;
//   if (isPending) return <ActivityIndicator size="large" color="blue" />;
//   if (isError) return <Text>Error</Text>;
//   return (
//     <View className={"p-4"}>
//       <View className="flex flex-row justify-between items-center">
//         <Text className="text-2xl font-bold">University Events</Text>
//         <TouchableOpacity>
//           <Text className="text-green-700">See All</Text>
//         </TouchableOpacity>
//       </View>

//       <Controller
//         control={control}
//         render={({ field }) => (
//           <TextInput
//             {...field}
//             placeholder="Write some chirps ..."
//             className="h-20 border-1 border-gray-200 my-4 p-2 bg-white rounded-lg"
//             onChangeText={field.onChange}
//           />
//         )}
//         name="chirp"
//         rules={{ required: "You must enter your name" }}
//       />
//       {errors.chirp && (
//         <Text className="text-red-500 my-2">{errors.chirp.message}</Text>
//       )}
//       <Pressable
//         onPress={handleSubmit(onSubmit)}
//         className="w-full bg-blue-500 rounded-lg py-2 px-8 justify-center items-center"
//       >
//         {form.formState.isSubmitting ? (
//           <ActivityIndicator size="small" color="white" />
//         ) : (
//           <Text className="text-white text-xl">Submit</Text>
//         )}
//       </Pressable>
//       <ScrollView>
//         {chirps &&
//           chirps.map((chirp) => {
//             return (
//               <View className="w-full max-w-sm my-4" key={chirp.id}>
//                 <View>
//                   <View className="flex flex-row justify-start items-center gap-4 my-4">
//                     <View className="w-10 h-10 rounded-full border-2 border-black bg-purple-500">
//                       <Text className="text-white">{chirp.user.name[0]}</Text>
//                     </View>
//                     <Text>{chirp.user.name}</Text>
//                   </View>
//                 </View>
//                 <View>
//                   <Text>{chirp.chirp}</Text>
//                 </View>
//                 <View>
//                   <Text className="text-gray-400">
//                     {new Date(chirp.updated_at).toLocaleString()}
//                   </Text>
//                 </View>
//               </View>
//             );
//           })}
//       </ScrollView>
//     </View>
//   );
// };
// export default HomeScreen;
import { chirpSchema } from "@repo/validators";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Ionicons } from "@expo/vector-icons";
import { cn } from "@repo/ui/lib/utils";

import { authClient } from "@/lib/auth-client";
import {
  Alert,
  View,
  Text,
  Pressable,
  ActivityIndicator,
  ScrollView,
  TextInput,
  TouchableOpacity,
  Image,
  FlatList,
} from "react-native";
import { Redirect, Tabs } from "expo-router";
import { api } from "@/lib/trpc-client";
import EventCard from "@/components/event-card";
import { useSafeAreaInsets } from "react-native-safe-area-context";

// Get the device's screen width

const HomeScreen = () => {
  const { top } = useSafeAreaInsets();
  const { data: session } = authClient.useSession();
  const form = useForm<z.infer<typeof chirpSchema>>({
    resolver: zodResolver(chirpSchema),
    defaultValues: {
      chirp: "",
    },
  });
  const {
    control,
    handleSubmit,
    formState: { errors },
  } = form;

  const utils = api.useUtils();
  const { data: chirps, isPending, isError } = api.chirp.getChirps.useQuery();
  const { mutate: addChirp } = api.chirp.addChirp.useMutation({
    onSuccess: () => {
      utils.chirp.getChirps.invalidate();
      utils.chirp.infinite.invalidate();
    },
    onError: (ctx) => {
      console.log(ctx);
      Alert.alert("Error", ctx.message);
    },
  });
  const onSubmit = async (data: z.infer<typeof chirpSchema>) => {
    addChirp(data);
    form.reset();
  };

  if (!session) return <Redirect href="/(auth)/sign-in" />;
  if (isPending) return <ActivityIndicator size="large" color="blue" />;
  if (isError) return <Text>Error</Text>;
  return (
    <>
      <Tabs.Screen
        name="(home)"
        options={{
          headerShown: true,
          header: () => {
            return (
              <View
                style={{ backgroundColor: "white", paddingTop: top + 20 }}
                className="flex-row items-center justify-center gap-4"
              >
                <Ionicons
                  name="person-circle-outline"
                  size={48}
                  color="green"
                />
                <Ionicons
                  name="notifications-outline"
                  size={48}
                  color="black"
                />
                <View className="flex-col justify-center">
                  <Text className="text-black text-2xl">
                    <Text className="text-green-700">Welcome&nbsp;</Text>
                    {session?.user.name}
                  </Text>
                  <Text className="text-gray-400 text-xl">
                    What do you want to see today?
                  </Text>
                </View>
              </View>
            );
          },
        }}
      />
      <View className={"p-4"}>
        <View className="flex flex-row justify-between items-center">
          <Text className="text-2xl font-bold">Univeristy Events</Text>

          <TouchableOpacity>
            <Text className="text-green-700">See All</Text>
          </TouchableOpacity>
        </View>
        <View className="justify-center items-center">
          <Image
            source={require("/Users/alimohammed/Desktop/Senior Project/apps/mobile/assets/images/adaptive-icon.png")}
            className="w-80 h-80 rounded-lg "
            resizeMode="cover"
          />
        </View>
        <View className="flex flex-row justify-between items-center">
          <Text className="text-2xl font-bold">Clubs Events</Text>
          <TouchableOpacity>
            <Text className="text-green-700">See All</Text>
          </TouchableOpacity>
        </View>
        <FlatList data={chirps} renderItem={({ item }) => <EventCard />} />
      </View>
    </>
  );
};

export default HomeScreen;
