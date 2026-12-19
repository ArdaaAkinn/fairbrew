// Finds places in OpenStreetMap through Photon, a free search service run by
// komoot. It needs no API key, but its terms ask for fair use, so only search
// when the user asks for it.

import type { LatLng } from "react-native-maps";
import { getDistance } from "./geo";
import { PLACE_TYPES, type PlaceTypeId } from "./placeTypes";

const PHOTON_URL = "https://photon.komoot.io/reverse";
const SEARCH_RADIUS_KM = 1.5;
const MAX_RESULTS = 20;
const TIMEOUT_MS = 10000;

export type Place = {
  id: string;
  name: string;
  coordinate: LatLng;
  distance: number; // metres from the search center, in a straight line
};

// The parts of Photon's reply that we use. The format is called GeoJSON.
type PhotonReply = {
  features: {
    geometry: { coordinates: [number, number] }; // longitude comes first!
    properties: { osm_type: string; osm_id: number; name?: string };
  }[];
};

// The closest named places of one type around a point, nearest first.
export async function findPlaces(
  typeId: PlaceTypeId,
  center: LatLng,
): Promise<Place[]> {
  const type = PLACE_TYPES.find((t) => t.id === typeId)!;

  const url =
    `${PHOTON_URL}?lat=${center.latitude}&lon=${center.longitude}` +
    `&radius=${SEARCH_RADIUS_KM}&limit=${MAX_RESULTS}` +
    `&osm_tag=${type.osmKey}:${type.osmValue}`;

  const reply = await getJson<PhotonReply>(url);

  const places: Place[] = [];
  for (const { geometry, properties } of reply.features) {
    if (!properties.name) continue;
    const [longitude, latitude] = geometry.coordinates;
    const coordinate = { latitude, longitude };
    places.push({
      id: `${properties.osm_type}${properties.osm_id}`, // ids are only unique per type
      name: properties.name,
      coordinate,
      distance: getDistance(center, coordinate),
    });
  }

  return places.sort((a, b) => a.distance - b.distance);
}

async function getJson<T>(url: string): Promise<T> {
  // fetch has no time limit of its own, so cancel it if the server is too slow.
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);
  try {
    const response = await fetch(url, {
      // Photon blocks Android's default User-Agent with a 403 error, so say
      // what kind of app is asking.
      headers: { "User-Agent": "place-finder/1.0" },
      signal: controller.signal,
    });
    if (!response.ok) {
      throw new Error(`The server replied with status ${response.status}`);
    }
    return await response.json();
  } finally {
    clearTimeout(timer);
  }
}
