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
  SafeAreaView,
} from "react-native";
import { router, Stack } from "expo-router";
import { api } from "@/lib/trpc-client";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import ViewEvent from "@/components/view-event";

// Get the device's screen width

const Previous = () => {
  const { top } = useSafeAreaInsets();
  const { data: session } = authClient.useSession();

  const utils = api.useUtils();
  const {
    data: events,
    isPending: eventsPending,
    isError: eventsError,
  } = api.events.previousUserEvents.useQuery();

  return (
    <>
      <View className={"p-4"}>
        <FlatList
          data={events}
          keyExtractor={(item) => item.events.id}
          renderItem={({ item }) => (
            <ViewEvent event={{ Event: item.events }} showCancel={false} />
          )}
          contentContainerStyle={{ paddingBottom: 20 }} // Optional padding for spacing
        />
      </View>
    </>
  );
};

export default Previous;
