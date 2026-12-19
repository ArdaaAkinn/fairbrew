// Finds places in OpenStreetMap through the free Overpass API.

import type { LatLng } from "react-native-maps";
import { getDistance } from "./geo";
import { PLACE_TYPES, type PlaceTypeId } from "./placeTypes";

// Free public servers, tried in this order. The first has the newest data but
// is often too busy to answer. The second is a backup.
const OVERPASS_URLS = [
  "https://overpass-api.de/api/interpreter",
  "https://overpass.private.coffee/api/interpreter",
];
const SEARCH_RADIUS = 1500; // metres
const MAX_RESULTS = 20;
const ROUNDS = 2; // how many times to go through the list of servers
const TIMEOUT_MS = 12000; // per request

export type Place = {
  id: string;
  name: string;
  coordinate: LatLng;
  distance: number; // metres from the search center, in a straight line
};

// The parts of Overpass's reply that we use. Small places are a "node" with
// its own position. Buildings and parks are shapes, so they have a "center".
type OverpassElement = {
  type: "node" | "way" | "relation";
  id: number;
  lat?: number;
  lon?: number;
  center?: { lat: number; lon: number };
  tags?: Record<string, string>;
};

// The closest named places of one type around a point, nearest first.
export async function findPlaces(
  typeId: PlaceTypeId,
  center: LatLng,
): Promise<Place[]> {
  const type = PLACE_TYPES.find((t) => t.id === typeId)!;

  // nwr = nodes, ways and relations. "out center" adds a center to shapes.
  const query = `
    [out:json][timeout:10];
    nwr["${type.osmKey}"="${type.osmValue}"]["name"]
      (around:${SEARCH_RADIUS},${center.latitude},${center.longitude});
    out center;`;

  const elements = await runQuery(query);

  const places: Place[] = [];
  for (const element of elements) {
    const position = element.center ?? element;
    const name = element.tags?.name;
    if (!name || position.lat === undefined || position.lon === undefined) {
      continue;
    }
    const coordinate = { latitude: position.lat, longitude: position.lon };
    places.push({
      id: `${element.type}/${element.id}`, // ids are only unique per type
      name,
      coordinate,
      distance: getDistance(center, coordinate),
    });
  }

  return places.sort((a, b) => a.distance - b.distance).slice(0, MAX_RESULTS);
}

// Tries each server in turn. If they all fail, waits a second and goes round
// once more before giving up.
async function runQuery(query: string): Promise<OverpassElement[]> {
  let lastError: unknown;

  for (let round = 1; round <= ROUNDS; round++) {
    if (round > 1) await new Promise((resolve) => setTimeout(resolve, 1000));

    for (const url of OVERPASS_URLS) {
      try {
        return await post(url, query);
      } catch (error) {
        lastError = error;
      }
    }
  }

  throw lastError;
}

// Sends the query to one server. Throws if there is no usable answer.
async function post(url: string, query: string): Promise<OverpassElement[]> {
  // fetch has no time limit of its own, so cancel it if the server is too slow.
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);
  try {
    const response = await fetch(url, {
      method: "POST",
      headers: {
        "Content-Type": "application/x-www-form-urlencoded",
        // Overpass rejects the default User-Agent with a 406 error, so every
        // request has to say what kind of app is asking.
        "User-Agent": "place-finder/1.0",
      },
      body: `data=${encodeURIComponent(query)}`,
      signal: controller.signal,
    });
    if (!response.ok) {
      throw new Error(`Overpass replied with status ${response.status}`);
    }

    const data = await response.json();
    // Overpass can reply "200 OK" and still report a failure in "remark".
    if (data.remark?.includes("error")) throw new Error(data.remark);
    return data.elements;
  } finally {
    clearTimeout(timer);
  }
}
