import type { LatLng } from "react-native-maps";

// The average position of a group of points, or null if there are none.
// The middle of a group. Points with a bigger weight pull it closer.
export function getMidpoint(
  points: LatLng[],
  weights: number[],
): LatLng | null {
  if (points.length === 0) return null;

  let latitude = 0;
  let longitude = 0;
  let totalWeight = 0;

  points.forEach((point, i) => {
    latitude += point.latitude * weights[i];
    longitude += point.longitude * weights[i];
    totalWeight += weights[i];
  });

  return {
    latitude: latitude / totalWeight,
    longitude: longitude / totalWeight,
  };
}

// Straight-line distance between two points in metres (the haversine formula,
// which accounts for the Earth being round).
export function getDistance(a: LatLng, b: LatLng): number {
  const EARTH_RADIUS = 6371000;
  const toRadians = (degrees: number) => (degrees * Math.PI) / 180;

  const dLat = toRadians(b.latitude - a.latitude);
  const dLon = toRadians(b.longitude - a.longitude);
  const h =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRadians(a.latitude)) *
      Math.cos(toRadians(b.latitude)) *
      Math.sin(dLon / 2) ** 2;

  return 2 * EARTH_RADIUS * Math.asin(Math.sqrt(h));
}
