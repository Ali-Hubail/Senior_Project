import {
  View,
  Text,
  Image,
  Pressable,
  ScrollView,
  ActivityIndicator,
} from "react-native";
import { Redirect, useRouter } from "expo-router";
import { api } from "@/lib/trpc-client";

export default function ClubsScreen() {
  const router = useRouter();

  const clubs = [
    { label: "Game Clubs", icon: require("@/assets/images/Game_clubs_2.png") },
    { label: "VC Clubs", icon: require("@/assets/images/VC_clubs_2.png") },
    { label: "ME Clubs", icon: require("@/assets/images/ME_2.png") },
    { label: "ISE Clubs", icon: require("@/assets/images/ISE_2.png") },
  ];

  // const upcomingEvents = [
  //   {
  //     title: "Competitive Programming",
  //     club: "CS Club",
  //     clubIcon: "💻",
  //     location: "B22-236",
  //     date: "25/09/2024",
  //     image: require("@/assets/images/Competitive_programming.png"),
  //   },
  //   {
  //     title: "Regenerative Engineering",
  //     club: "ME Club",
  //     clubIcon: "⚙️",
  //     location: "B6-125",
  //     date: "25/09/2024",
  //     image: require("@/assets/images/Regenerative_Engineering.png"),
  //   },
  // ];

  const {
    data: upcomingEvents,
    isPending: eventsPending,
    isError: eventsError,
  } = api.events.getAllEvents.useQuery();

  // if (!session) return <Redirect href="/(auth)/sign-in" />;
  if (eventsPending) return <ActivityIndicator size="large" color="blue" />;
  if (eventsError) return <Text>Error</Text>;

  return (
    <View style={{ flex: 1, backgroundColor: "white" }}>
      {/* Scrollable Content */}
      <ScrollView
        contentContainerStyle={{ paddingHorizontal: 16, paddingBottom: 80 }}
      >
        {/* Club Filters */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          style={{ marginVertical: 16 }}
        >
          {clubs.map((club, index) => (
            <View
              key={index}
              style={{
                flexDirection: "row",
                alignItems: "center",
                backgroundColor: "#FFFFFF",
                paddingVertical: 12,
                paddingHorizontal: 16,
                borderRadius: 20,
                marginRight: 10,
                borderWidth: 1,
                borderColor: "#E0E0E0",
                shadowColor: "#000",
                shadowOpacity: 0.1,
                shadowRadius: 5,
                elevation: 2,
              }}
            >
              <Image
                source={club.icon}
                style={{ width: 20, height: 20, marginRight: 8 }}
              />
              <Text style={{ fontSize: 14, fontWeight: "500", color: "#000" }}>
                {club.label}
              </Text>
            </View>
          ))}
        </ScrollView>

        {/* Section: Upcoming Events */}
        <View
          style={{
            flexDirection: "row",
            justifyContent: "space-between",
            alignItems: "center",
            marginBottom: 10,
          }}
        >
          <Text style={{ fontSize: 18, fontWeight: "bold" }}>
            Upcoming Events
          </Text>
          <Pressable onPress={() => console.log("See All")}>
            <Text style={{ color: "green" }}>See All</Text>
          </Pressable>
        </View>

        {/* Event List */}
        {upcomingEvents.map((event, index) => (
          <View
            key={index}
            style={{
              flexDirection: "row",
              alignItems: "center",
              backgroundColor: "#F8F8F8",
              padding: 12,
              borderRadius: 10,
              marginBottom: 10,
            }}
          >
            {/* Event Image */}
            <Image
              source={require("@/assets/images/Regenerative_Engineering.png")}
              style={{
                width: 60,
                height: 60,
                borderRadius: 10,
                marginRight: 12,
              }}
            />

            {/* Event Details */}
            <View style={{ flex: 1 }}>
              <Text style={{ fontSize: 16, fontWeight: "bold" }}>
                {event.title}
              </Text>
              <Text style={{ color: "gray", marginVertical: 5 }}>
                by{" "}
                <Text style={{ color: "green", fontWeight: "bold" }}>
                  {event.club} {event.clubIcon}
                </Text>
              </Text>

              {/* Location & Date */}
              <View
                style={{
                  flexDirection: "row",
                  alignItems: "center",
                  marginTop: 4,
                }}
              >
                <Image
                  source={require("@/assets/images/location.png")}
                  style={{ width: 14, height: 14, marginRight: 5 }}
                />
                <Text style={{ fontSize: 12, color: "gray", marginRight: 10 }}>
                  {event.location}
                </Text>

                <Image
                  source={require("@/assets/images/calendar.png")}
                  style={{ width: 14, height: 14, marginRight: 5 }}
                />
                <Text style={{ fontSize: 12, color: "gray" }}>
                  {event.eventDate?.toISOString().substring(0, 10)}
                </Text>
              </View>
            </View>

            {/* Join Button */}
            <Pressable
              style={{
                backgroundColor: "#16a34a",
                paddingHorizontal: 20,
                paddingVertical: 8,
                borderRadius: 8,
              }}
            >
              <Text style={{ color: "white" }}>Join</Text>
            </Pressable>
          </View>
        ))}

        {/* Section: Popular Now */}
        <View
          style={{
            flexDirection: "row",
            justifyContent: "space-between",
            alignItems: "center",
            marginBottom: 10,
          }}
        >
          <Text style={{ fontSize: 18, fontWeight: "bold" }}>Popular Now</Text>
          <Pressable onPress={() => console.log("See All")}>
            <Text style={{ color: "green" }}>See All</Text>
          </Pressable>
        </View>

        {/* Event Card (Valorant Tournament) */}
        <View
          style={{
            backgroundColor: "#2A2A2A",
            borderRadius: 12,
            marginBottom: 10,
          }}
        >
          {/* Event Image with Club Name */}
          <View style={{ position: "relative" }}>
            <Image
              source={require("@/assets/images/valorant_promo.png")}
              style={{ width: "100%", height: 180, borderRadius: 10 }}
            />

            {/* Club Name - Centered on Top */}
            <View
              style={{
                position: "absolute",
                top: 10,
                left: "50%",
                transform: [{ translateX: -80 }],
                backgroundColor: "rgba(255,255,255,0.9)",
                paddingHorizontal: 12,
                paddingVertical: 6,
                borderRadius: 16,
              }}
            >
              <Text
                style={{ fontSize: 12, fontWeight: "bold", color: "#4A4A4A" }}
              >
                Intellectual & Electronics Sports Club
              </Text>
            </View>
          </View>

          {/* Event Details */}
          <View
            style={{
              backgroundColor: "#EDEDED",
              padding: 12,
              borderBottomLeftRadius: 10,
              borderBottomRightRadius: 10,
            }}
          >
            <Text
              style={{ fontSize: 16, fontWeight: "bold", color: "#2A2A2A" }}
            >
              Valorant Tournament
            </Text>
            <Text style={{ fontSize: 12, color: "#4A4A4A", marginTop: 4 }}>
              THU 26 May, 09:00 - FRI 27 May, 10:00
            </Text>
          </View>
        </View>
      </ScrollView>
    </View>
  );
}
