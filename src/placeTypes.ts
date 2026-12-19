// The kinds of place a group can search for.
//
// OpenStreetMap describes every place with key=value tags, for example
// amenity=cafe. To support another kind of place, add a line here.
export const PLACE_TYPES = [
  { id: "cafe", label: "☕ Café", osmKey: "amenity", osmValue: "cafe" },
  { id: "restaurant", label: "🍽️ Restaurant", osmKey: "amenity", osmValue: "restaurant" },
  { id: "library", label: "📚 Library", osmKey: "amenity", osmValue: "library" },
  { id: "park", label: "🌳 Park", osmKey: "leisure", osmValue: "park" },
  { id: "cinema", label: "🎬 Cinema", osmKey: "amenity", osmValue: "cinema" },
  { id: "mall", label: "🛍️ Shopping centre", osmKey: "shop", osmValue: "mall" },
] as const;

export type PlaceType = (typeof PLACE_TYPES)[number];

// "cafe" | "restaurant" | "library" | ... built from the list above, so a typo
// like "libary" is a type error.
export type PlaceTypeId = PlaceType["id"];
