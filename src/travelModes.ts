// The ways a friend can travel.
//
// `orsProfile` is openrouteservice's name for it, used to ask for travel times.
export const TRAVEL_MODES = [
  { id: "walk", label: "🚶 Walk", orsProfile: "foot-walking", speedKmh: 5 },
  { id: "car", label: "🚗 Car", orsProfile: "driving-car", speedKmh: 30 },
] as const;

// "walk" | "car"
export type TravelMode = (typeof TRAVEL_MODES)[number]["id"];
