"use client";
import { useEffect, useState } from "react";
import {
  View,
  Text,
  FlatList,
  TextInput,
  TouchableOpacity,
  ActivityIndicator,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { useRouter, useLocalSearchParams } from "expo-router";
import { api } from "@/lib/trpc-client";
import EventCard from "@/components/event-card";

export default function AllEventsScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  // Read the "type" search param from the URL, which should be "club" or "university"
  const { type } = useLocalSearchParams();

  const { data: events, isLoading } = api.events.getAllEvents.useQuery();
  const [search, setSearch] = useState("");
  const [filteredEvents, setFilteredEvents] = useState<any[]>([]);

  // When events load, or when search/type changes, filter events accordingly
  useEffect(() => {
    if (events) {
      let filtered = events;
      // Filter by event type if provided
      if (type === "club") {
        filtered = events.filter((event) => event.eventType === "club");
      } else if (type === "university") {
        filtered = events.filter((event) => event.eventType !== "club");
      }
      // Filter further based on the search text (title or description)
      if (search.trim() !== "") {
        filtered = filtered.filter(
          (event) =>
            event.title!.toLowerCase().includes(search.toLowerCase()) ||
            (event.description &&
              event.description.toLowerCase().includes(search.toLowerCase())),
        );
      }
      setFilteredEvents(filtered);
    }
  }, [events, search, type]);

  if (isLoading) {
    return (
      <View
        style={{
          flex: 1,
          backgroundColor: "#fff",
          justifyContent: "center",
          alignItems: "center",
        }}
      >
        <ActivityIndicator size="large" color="#10b981" />
        <Text style={{ marginTop: 8, color: "#666" }}>Loading events...</Text>
      </View>
    );
  }

  // Determine header title based on the type filter
  const headerTitle =
    type === "club"
      ? "Club Events"
      : type === "university"
        ? "University Events"
        : "All Events";

  return (
    <View style={{ flex: 1, backgroundColor: "#fff", paddingTop: insets.top }}>
      {/* Header */}
      <View
        style={{
          paddingHorizontal: 16,
          paddingVertical: 12,
          borderBottomWidth: 1,
          borderBottomColor: "#eee",
        }}
      >
        <Text style={{ fontSize: 24, fontWeight: "bold" }}>{headerTitle}</Text>
      </View>

      {/* Search Bar */}
      <View style={{ padding: 16 }}>
        <View
          style={{
            flexDirection: "row",
            alignItems: "center",
            borderWidth: 1,
            borderColor: "#ccc",
            borderRadius: 8,
            paddingHorizontal: 8,
          }}
        >
          <Ionicons name="search" size={20} color="#888" />
          <TextInput
            placeholder="Search events..."
            value={search}
            onChangeText={setSearch}
            style={{ flex: 1, padding: 8 }}
          />
        </View>
      </View>

      {/* Events List */}
      <FlatList
        data={filteredEvents}
        keyExtractor={(item) => item.id}
        contentContainerStyle={{ paddingHorizontal: 16, paddingBottom: 20 }}
        renderItem={({ item }) => (
          <TouchableOpacity
            onPress={() => router.push(`/event/${item.id}`)}
            style={{ marginBottom: 16 }}
          >
            <EventCard event={item} />
          </TouchableOpacity>
        )}
        ListEmptyComponent={
          <View style={{ alignItems: "center", marginTop: 40 }}>
            <Text style={{ color: "#888", fontSize: 16 }}>
              No events found.
            </Text>
          </View>
        }
      />
    </View>
  );
}
