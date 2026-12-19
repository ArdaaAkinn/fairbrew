import { FlatList, Pressable, StyleSheet, Text, View } from "react-native";
import { getGap, type TimedPlace } from "./fairness";

type Props = {
  places: TimedPlace[]; // fairest first
  friendNames: string[]; // in the same order as each place's times
  onSelect: (place: TimedPlace) => void;
  onOpenInMaps: (place: TimedPlace) => void;
  onClose: () => void;
};

const toMinutes = (seconds: number) => Math.round(seconds / 60);

// The panel of search results at the bottom of the screen.
export function ResultsList({
  places,
  friendNames,
  onSelect,
  onOpenInMaps,
  onClose,
}: Props) {
  return (
    <View style={styles.panel}>
      <View style={styles.header}>
        <Text style={styles.title}>Fairest places</Text>
        <Pressable onPress={onClose} accessibilityRole="button" hitSlop={12}>
          <Text style={styles.link}>Close</Text>
        </Pressable>
      </View>

      {/* FlatList only draws the rows on screen, so long lists stay fast. */}
      <FlatList
        data={places}
        ListFooterComponent={
          <Text style={styles.credit}>
            {"© OpenStreetMap contributors · openrouteservice by HeiGIT"}
          </Text>
        }
        keyExtractor={(place) => place.id}
        renderItem={({ item: place, index }) => (
          <View style={styles.row}>
            <Pressable
              style={styles.details}
              onPress={() => onSelect(place)}
              accessibilityRole="button"
            >
              <Text style={styles.name}>
                {index + 1}. {place.name}
              </Text>
              <Text style={styles.times}>
                {place.times
                  .map((time, i) => `${friendNames[i]}: ${toMinutes(time)} min`)
                  .join("  ·  ")}
              </Text>
              <Text style={styles.gap}>
                {toMinutes(getGap(place.times))} min apart
              </Text>
            </Pressable>

            <Pressable
              onPress={() => onOpenInMaps(place)}
              accessibilityRole="button"
              accessibilityLabel={`Open ${place.name} in Maps`}
              hitSlop={12}
            >
              <Text style={styles.link}>Maps</Text>
            </Pressable>
          </View>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  panel: {
    position: "absolute",
    left: 0,
    right: 0,
    bottom: 0,
    maxHeight: "45%", // the map stays visible above it
    paddingTop: 16,
    paddingBottom: 48, // clear of the phone's navigation bar
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    backgroundColor: "#fff",
    elevation: 8,
    shadowColor: "#000",
    shadowOpacity: 0.2,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: -2 },
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 20,
    paddingBottom: 8,
  },
  title: { fontSize: 18, fontWeight: "600", color: "#1f2937" },
  link: { fontSize: 16, color: "#2563eb" },
  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: 16,
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderTopWidth: StyleSheet.hairlineWidth, // the thinnest line the screen can show
    borderTopColor: "#d1d5db",
  },
  details: { flex: 1, gap: 2 },
  name: { fontSize: 16, fontWeight: "500", color: "#1f2937" },
  times: { fontSize: 14, color: "#4b5563" },
  gap: { fontSize: 14, color: "#15803d" },
  credit: {
    fontSize: 12,
    color: "#6b7280",
    textAlign: "center",
    paddingVertical: 8,
  },
});
