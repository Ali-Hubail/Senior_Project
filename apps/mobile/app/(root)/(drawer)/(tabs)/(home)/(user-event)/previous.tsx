import { cn } from "@repo/ui/lib/utils";
import { authClient } from "@/lib/auth-client";
import { View, FlatList, Text, ActivityIndicator } from "react-native";
import { api } from "@/lib/trpc-client";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import ViewEvent from "@/components/view-event";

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
      <View className="flex-1 bg-gray-100">
        {eventsPending ? (
          <View className="flex-1 justify-center items-center">
            <ActivityIndicator size="large" color="#0000ff" />
          </View>
        ) : events && events.length > 0 ? (
          <FlatList
            data={events}
            keyExtractor={(item) => item.events.id}
            renderItem={({ item }) => (
              <ViewEvent
                event={{
                  Event: {
                    ...item.events,
                    eventImage: item.events.image,
                    ownerImage: item.clubs.image,
                  },
                }}
                showCancel={false}
              />
            )}
            contentContainerStyle={{ paddingVertical: 16 }}
          />
        ) : (
          <View className="flex-1 justify-center items-center p-4">
            <Text className="text-gray-500 text-lg">
              No previous events found
            </Text>
          </View>
        )}
      </View>
    </>
  );
};

export default Previous;
