import type { LatLng } from "react-native-maps";

// The average position of a group of points, or null if there are none.
export function getMidpoint(points: LatLng[]): LatLng | null {
  if (points.length === 0) return null;

  let latitude = 0;
  let longitude = 0;

  for (const point of points) {
    latitude += point.latitude;
    longitude += point.longitude;
  }

  // your code: return the averages as { latitude: ..., longitude: ... }
  return {
    latitude: latitude / points.length,
    longitude: longitude / points.length,
  };
}
