import { Pressable, StyleSheet, Text, View } from "react-native";
import { TRAVEL_MODES, type TravelMode } from "./travelModes";

type Props = {
  name: string;
  mode: TravelMode;
  onChangeMode: (mode: TravelMode) => void;
  onRemove: () => void;
  onClose: () => void;
};

// The card that opens when you tap a friend's pin. Like the picker, it stores
// nothing itself: it shows what it's given and reports what was tapped.
export function FriendCard({
  name,
  mode,
  onChangeMode,
  onRemove,
  onClose,
}: Props) {
  return (
    <View style={styles.card}>
      <View style={styles.row}>
        <Text style={styles.name}>{name}</Text>
        <Pressable onPress={onClose} accessibilityRole="button" hitSlop={12}>
          <Text style={styles.done}>Done</Text>
        </Pressable>
      </View>

      <View style={styles.modes}>
        {TRAVEL_MODES.map((option) => {
          const isSelected = option.id === mode;
          return (
            <Pressable
              key={option.id}
              onPress={() => onChangeMode(option.id)}
              accessibilityRole="button"
              accessibilityState={{ selected: isSelected }}
              style={[styles.mode, isSelected && styles.modeSelected]}
            >
              <Text
                style={[styles.modeText, isSelected && styles.modeTextSelected]}
              >
                {option.label}
              </Text>
            </Pressable>
          );
        })}
      </View>

      <Pressable
        onPress={onRemove}
        accessibilityRole="button"
        style={styles.remove}
      >
        <Text style={styles.removeText}>Remove friend</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    position: "absolute",
    left: 16,
    right: 16,
    bottom: 64, // clear of the phone's navigation bar, like the picker
    padding: 16,
    gap: 12,
    borderRadius: 16,
    backgroundColor: "#fff",
    elevation: 6,
    shadowColor: "#000",
    shadowOpacity: 0.2,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 2 },
  },
  row: {
    flexDirection: "row", // React Native stacks top to bottom by default
    justifyContent: "space-between",
    alignItems: "center",
  },
  name: { fontSize: 18, fontWeight: "600", color: "#1f2937" },
  done: { fontSize: 16, color: "#2563eb" },
  modes: { flexDirection: "row", gap: 8 },
  mode: {
    flex: 1, // share the width equally
    alignItems: "center",
    paddingVertical: 12,
    borderRadius: 12,
    backgroundColor: "#f3f4f6",
  },
  modeSelected: { backgroundColor: "#1f2937" },
  modeText: { fontSize: 16, color: "#1f2937" },
  modeTextSelected: { color: "#fff" },
  remove: { alignItems: "center", paddingVertical: 10 },
  removeText: { fontSize: 16, color: "#dc2626" },
});
