// App.tsx is the entry screen of the app. index.ts registers it with Expo.
//
// Step 1: show a full-screen map and, if the user allows it, center it on
// their current location.
// Step 2: tap the map to pin friends, tap a pin to remove it.

import { useEffect, useRef, useState } from "react";
import {
  Linking,
  Alert,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { StatusBar } from "expo-status-bar";
import MapView, {
  LatLng,
  MapPressEvent,
  Marker,
  Region,
} from "react-native-maps";
import * as Location from "expo-location";
import { PlaceTypePicker } from "./src/PlaceTypePicker";
import type { PlaceTypeId } from "./src/placeTypes";
import { getMidpoint } from "./src/geo";
import { findPlaces } from "./src/places";
import { FriendCard } from "./src/FriendCard";
import { TRAVEL_MODES, type TravelMode } from "./src/travelModes";
import { getTravelTimes } from "./src/travelTimes";
import { rankByFairness, type TimedPlace } from "./src/fairness";
import { ResultsList } from "./src/ResultsList";

// Where the map starts before we know the user's location (or if they say no).
// Change this to your own city if you like.
const DEFAULT_REGION: Region = {
  latitude: 51.5074,
  longitude: -0.1278,
  // The "deltas" control the zoom level: how many degrees of latitude and
  // longitude fit on screen. Smaller numbers mean more zoomed in.
  latitudeDelta: 0.08,
  longitudeDelta: 0.08,
};

// One pinned friend. Step 4 will add how they travel.
type Friend = {
  name: string;
  id: number;
  coordinate: LatLng; // { latitude, longitude }
  mode: TravelMode;
};

export default function App() {
  // useRef gives us a handle to the MapView so we can move its camera later.
  const mapRef = useRef<MapView>(null);

  // useState stores a value that, when it changes, makes React redraw the screen.
  const [status, setStatus] = useState("Finding your location…");

  const [friends, setFriends] = useState<Friend[]>([]);
  const [placeType, setPlaceType] = useState<PlaceTypeId>("cafe");
  const [places, setPlaces] = useState<TimedPlace[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [selectedId, setSelectedId] = useState<number | null>(null);

  // The id for the next friend. It's a ref, not state, because changing it
  // doesn't need a redraw.
  const nextId = useRef(1);
  const searchId = useRef(0);

  // useEffect with an empty [] list runs once, right after the screen first appears.
  useEffect(() => {
    (async () => {
      // On a phone, location is private: we must ask for permission first.
      const { granted } = await Location.requestForegroundPermissionsAsync();
      if (!granted) {
        setStatus("Location permission denied. Showing the default area.");
        return;
      }

      const position = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.Balanced,
      });

      // Smoothly move the map to where the user is (over 800 ms).
      mapRef.current?.animateToRegion(
        {
          latitude: position.coords.latitude,
          longitude: position.coords.longitude,
          latitudeDelta: 0.03,
          longitudeDelta: 0.03,
        },
        800,
      );
      setStatus("Tap the map to pin a friend");
    })().catch(() => setStatus("Could not get your location."));
  }, []);

  function clearPlaces() {
    searchId.current++; // any search still running is now out of date
    setPlaces([]);
  }

  function addFriend(event: MapPressEvent) {
    // Data from the native map arrives on event.nativeEvent.
    const { coordinate } = event.nativeEvent;
    const id = nextId.current++;
    setFriends((current) => [
      ...current,
      { id, coordinate, mode: "walk", name: "Friend" },
    ]);
    clearPlaces();
  }

  function removeFriend(id: number) {
    setFriends((current) => current.filter((friend) => friend.id !== id));
    clearPlaces();
  }

  function changeMode(id: number, mode: TravelMode) {
    setFriends((current) =>
      current.map((friend) =>
        friend.id === id ? { ...friend, mode } : friend,
      ),
    );
    clearPlaces();
  }

  function renameFriend(id: number, name: string) {
    setFriends((current) =>
      current.map((friend) =>
        friend.id === id ? { ...friend, name } : friend,
      ),
    );
  }

  function changePlaceType(id: PlaceTypeId) {
    setPlaceType(id);
    clearPlaces();
  }

  async function search() {
    if (!midpoint) return;
    setIsSearching(true);
    const id = ++searchId.current;
    try {
      const found = await findPlaces(placeType, midpoint);
      const times = await getTravelTimes(
        friends,
        found.map((p) => p.coordinate),
      );

      // Keep only the places that everyone can reach.
      const timed: TimedPlace[] = [];
      found.forEach((place, i) => {
        const placeTimes = times[i].filter((t) => t !== null);
        if (placeTimes.length === friends.length) {
          timed.push({ ...place, times: placeTimes });
        }
      });

      if (id !== searchId.current) return;

      setPlaces(rankByFairness(timed));
      if (timed.length === 0) {
        Alert.alert(
          "Nothing found",
          "Try another kind of place, or move the pins.",
        );
      }
    } catch (error) {
      console.warn(error);
      Alert.alert("Search failed", "The map servers are busy. Try again soon.");
    } finally {
      setIsSearching(false); // runs whether it worked or not
    }
  }

  // Move the map to a place when its row is tapped.
  function showPlace(place: TimedPlace) {
    mapRef.current?.animateToRegion(
      { ...place.coordinate, latitudeDelta: 0.01, longitudeDelta: 0.01 },
      500,
    );
  }

  function openInMaps(place: TimedPlace) {
    const { latitude, longitude } = place.coordinate;
    const url = `https://www.google.com/maps/search/?api=1&query=${latitude},${longitude}`;
    Linking.openURL(url).catch(() => Alert.alert("Could not open Maps"));
  }

  const selectedFriend = friends.find((f) => f.id === selectedId);
  const weights = friends.map(
    (f) => 1 / TRAVEL_MODES.find((m) => m.id === f.mode)!.speedKmh,
  );
  const midpoint =
    friends.length >= 2
      ? getMidpoint(
          friends.map((f) => f.coordinate),
          weights,
        )
      : null;

  const bannerText =
    friends.length === 0
      ? status
      : `${friends.length} friend${friends.length !== 1 ? "s" : ""} pinned. Tap a pin to edit it.`;
  return (
    <View style={styles.container}>
      <MapView
        ref={mapRef}
        style={StyleSheet.absoluteFill}
        initialRegion={DEFAULT_REGION}
        showsUserLocation // the blue dot
        onPress={addFriend}
      >
        {friends.map((friend) => (
          <Marker
            key={friend.id}
            coordinate={friend.coordinate}
            onPress={() => {
              setSelectedId(friend.id);
            }}
            stopPropagation // iOS: don't also trigger the map's onPress
          />
        ))}

        {midpoint && (
          <Marker
            coordinate={midpoint}
            pinColor="blue"
            title="The middle"
            stopPropagation
          />
        )}

        {places.map((place, index) => (
          <Marker
            key={place.id}
            coordinate={place.coordinate}
            title={place.name}
            pinColor={index === 0 ? "orange" : "green"}
            description={place.times
              .map((t) => `${Math.round(t / 60)} min`)
              .join(", ")}
            stopPropagation
          />
        ))}
      </MapView>

      {/* A small banner floating on top of the map */}
      <View style={styles.banner}>
        <Text style={styles.bannerText}>{bannerText}</Text>
      </View>

      {selectedFriend ? (
        <FriendCard
          name={selectedFriend.name}
          onRename={(name) => renameFriend(selectedFriend.id, name)}
          mode={selectedFriend.mode}
          onChangeMode={(mode) => changeMode(selectedFriend.id, mode)}
          onRemove={() => removeFriend(selectedFriend.id)}
          onClose={() => setSelectedId(null)}
        />
      ) : places.length > 0 ? (
        <ResultsList
          places={places}
          friendNames={friends.map((f) => f.name)}
          onSelect={showPlace}
          onOpenInMaps={openInMaps}
          onClose={clearPlaces}
        />
      ) : (
        <>
          {midpoint && (
            <Pressable
              style={styles.searchButton}
              onPress={search}
              disabled={isSearching}
            >
              <Text style={styles.searchText}>
                {isSearching ? "Searching…" : "Find places"}
              </Text>
            </Pressable>
          )}

          <PlaceTypePicker selected={placeType} onSelect={changePlaceType} />
        </>
      )}
      <StatusBar style="dark" />
    </View>
  );
}

// StyleSheet works like CSS, but with camelCase names, and layout uses Flexbox.
const styles = StyleSheet.create({
  container: {
    flex: 1, // take up the whole screen
  },
  banner: {
    position: "absolute",
    top: 60,
    left: 16,
    right: 16,
    padding: 12,
    borderRadius: 12,
    backgroundColor: "rgba(255,255,255,0.95)",
    // A soft shadow (iOS uses shadow*, Android uses elevation)
    shadowColor: "#000",
    shadowOpacity: 0.15,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 2 },
    elevation: 4,
  },
  bannerText: {
    fontSize: 15,
    textAlign: "center",
  },
  searchButton: {
    position: "absolute",
    bottom: 136,
    alignSelf: "center",
    paddingHorizontal: 24,
    paddingVertical: 14,
    borderRadius: 28,
    backgroundColor: "#2563eb",
  },
  searchText: { color: "#fff", fontSize: 16 },
});
