import { Pressable, ScrollView, StyleSheet, Text } from "react-native";
import { PLACE_TYPES, PlaceTypeId } from "./placeTypes";

type Props = {
  selected: PlaceTypeId;
  onSelect: (id: PlaceTypeId) => void;
};

// A row of buttons that scrolls sideways. It doesn't store the choice itself:
// the parent passes in `selected` and is told about taps through `onSelect`.
export function PlaceTypePicker({ selected, onSelect }: Props) {
  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      style={styles.row}
      contentContainerStyle={styles.rowContent}
    >
      {PLACE_TYPES.map((type) => {
        const isSelected = type.id === selected;
        return (
          <Pressable
            key={type.id}
            onPress={() => onSelect(type.id)}
            accessibilityRole="button"
            accessibilityState={{ selected: isSelected }}
            style={[styles.chip, isSelected && styles.chipSelected]}
          >
            <Text style={[styles.label, isSelected && styles.labelSelected]}>
              {type.label}
            </Text>
          </Pressable>
        );
      })}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  row: {
    position: "absolute",
    bottom: 64, // leaves room for the Google logo and the phone's navigation bar
    left: 0,
    right: 0,
  },
  rowContent: {
    gap: 8,
    paddingHorizontal: 16,
    paddingVertical: 6, // room for the shadow
  },
  chip: {
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 24,
    backgroundColor: "#fff",
    elevation: 3,
    shadowColor: "#000",
    shadowOpacity: 0.15,
    shadowRadius: 4,
    shadowOffset: { width: 0, height: 1 },
  },
  chipSelected: {
    backgroundColor: "#1f2937",
  },
  label: {
    fontSize: 15,
    color: "#1f2937",
  },
  labelSelected: {
    color: "#fff",
  },
});
