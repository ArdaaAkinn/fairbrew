// Gets real travel times from openrouteservice.

import type { LatLng } from "react-native-maps";
import { TRAVEL_MODES, type TravelMode } from "./travelModes";

const MATRIX_URL = "https://api.heigit.org/openrouteservice/v2/matrix";
const TIMEOUT_MS = 15000;

export type Traveller = { coordinate: LatLng; mode: TravelMode };

// null means there is no route, for example to an island without a bridge.
type Duration = number | null;

// Travel times in seconds, as times[place][traveller], in the order given.
export async function getTravelTimes(
  travellers: Traveller[],
  places: LatLng[],
): Promise<Duration[][]> {
  const times = places.map(() => travellers.map((): Duration => null));
  if (places.length === 0) return times;

  // One request covers everyone who travels the same way, so a group needs at
  // most one request per travel mode. They run at the same time.
  await Promise.all(
    TRAVEL_MODES.map(async (mode) => {
      const indexes = travellers.flatMap((t, i) => (t.mode === mode.id ? [i] : []));
      if (indexes.length === 0) return;

      const starts = indexes.map((i) => travellers[i].coordinate);
      const durations = await requestMatrix(mode.orsProfile, starts, places);

      // Put each answer back in its traveller's original position.
      durations.forEach((row, r) =>
        row.forEach((seconds, place) => {
          times[place][indexes[r]] = seconds;
        }),
      );
    }),
  );

  return times;
}

// Returns durations[start][end] in seconds.
async function requestMatrix(
  profile: string,
  starts: LatLng[],
  ends: LatLng[],
): Promise<Duration[][]> {
  // Expo copies EXPO_PUBLIC_ values from .env.local into the app.
  const key = process.env.EXPO_PUBLIC_ORS_KEY;
  if (!key) throw new Error("EXPO_PUBLIC_ORS_KEY is missing from .env.local");

  // fetch has no time limit of its own, so cancel it if the server is too slow.
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);
  try {
    const response = await fetch(`${MATRIX_URL}/${profile}`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "User-Agent": "place-finder/1.0",
        Authorization: key,
      },
      body: JSON.stringify({
        // One list of points, longitude first. sources and destinations say
        // which positions in that list are starts and which are ends.
        locations: [...starts, ...ends].map((p) => [p.longitude, p.latitude]),
        sources: starts.map((_, i) => String(i)),
        destinations: ends.map((_, i) => String(starts.length + i)),
        metrics: ["duration"],
      }),
      signal: controller.signal,
    });
    if (!response.ok) {
      throw new Error(`openrouteservice replied with status ${response.status}`);
    }
    const data: { durations: Duration[][] } = await response.json();
    return data.durations;
  } finally {
    clearTimeout(timer);
  }
}
