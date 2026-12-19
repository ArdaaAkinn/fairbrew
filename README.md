# Fairbrew

A mobile app that finds a fair place for friends to meet. Pin two or more
friends on a map, pick a kind of place (café, restaurant, library, park, cinema
or shopping centre), and choose how each one travels (walking, car, public
transport). The app lists nearby places where everyone's travel time is about
the same.

This is a work in progress. The roadmap below shows what works so far.

Built with [Expo](https://expo.dev) (React Native + TypeScript) and free
[OpenStreetMap](https://www.openstreetmap.org) data.

## Run it on your phone

1. Install [Node.js](https://nodejs.org) (the LTS version).
2. Install the **Expo Go** app on your phone (App Store or Google Play).
3. Get a free API key from [openrouteservice](https://openrouteservice.org) and
   put it in a file called `.env.local` in this folder:

   ```
   EXPO_PUBLIC_ORS_KEY=your_key_here
   ```

4. In this folder, run:

   ```bash
   npm install
   npx expo start
   ```

5. A QR code appears in the terminal. Scan it with the Camera app (iPhone) or
   from inside Expo Go (Android). Your phone and computer must be on the same
   Wi-Fi. If they can't see each other, try `npx expo start --tunnel`.

Save a file and the app reloads on your phone within a second or two.

## How the project is laid out

| File | What it is |
| --- | --- |
| `index.ts` | Starts the app and registers `App` as the first screen. |
| `App.tsx` | The map screen: friend pins, the middle of the group, and search results. |
| `src/PlaceTypePicker.tsx` | The row of buttons for choosing a kind of place. |
| `src/placeTypes.ts` | The kinds of place and their OpenStreetMap tags. |
| `src/places.ts` | Searches OpenStreetMap through Photon. |
| `src/geo.ts` | Midpoint and distance calculations. |
| `src/ResultsList.tsx` | The list of results, with each friend's travel time. |
| `src/FriendCard.tsx` | The card for changing how a friend travels, or removing them. |
| `src/travelModes.ts` | The ways a friend can travel. |
| `src/travelTimes.ts` | Gets travel times from openrouteservice. |
| `src/fairness.ts` | Ranks places: smallest gap in travel times first, then shortest total. |
| `app.json` | App settings: name, icons, and the text shown when asking for location permission. |
| `package.json` | The libraries the app uses (`react-native-maps`, `expo-location`, …). |

## Roadmap

- [x] **Step 1:** Show a map centered on your location
- [x] **Step 2:** Tap the map to pin friends, and remove pins
- [x] **Step 3:** Choose a kind of place and find it near the middle of the group (OpenStreetMap data, through Photon)
- [x] **Step 4:** Walk or car per friend, with real travel times (openrouteservice), ranked by fairness
- [x] **Step 5:** Results list with travel times, "open in Maps"
- [ ] **Step 6:** Polish, screenshots, and a demo build
- [ ] **Later:** Public transport
