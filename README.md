# Meetup Spot

A mobile app that finds a fair place for friends to meet. Pin two or more
friends on a map, choose how each one travels (walking, car, public
transport), and the app lists nearby cafés where everyone's travel time is
about the same.

Built with [Expo](https://expo.dev) (React Native + TypeScript) and free
[OpenStreetMap](https://www.openstreetmap.org) data.

## Run it on your phone

1. Install [Node.js](https://nodejs.org) (the LTS version).
2. Install the **Expo Go** app on your phone (App Store or Google Play).
3. In this folder, run:

   ```bash
   npm install
   npx expo start
   ```

4. A QR code appears in the terminal. Scan it with the Camera app (iPhone) or
   from inside Expo Go (Android). Your phone and computer must be on the same
   Wi-Fi. If they can't see each other, try `npx expo start --tunnel`.

Save a file and the app reloads on your phone within a second or two.

## How the project is laid out

| File | What it is |
| --- | --- |
| `index.ts` | Starts the app and registers `App` as the first screen. |
| `App.tsx` | The map screen. All the code lives here for now. |
| `app.json` | App settings: name, icons, and the text shown when asking for location permission. |
| `package.json` | The libraries the app uses (`react-native-maps`, `expo-location`, …). |

## Roadmap

- [x] **Step 1:** Show a map centered on your location
- [ ] **Step 2:** Tap the map to pin friends, and remove pins
- [ ] **Step 3:** Find cafés near the middle of the group (OpenStreetMap Overpass API)
- [ ] **Step 4:** Travel modes per friend, with real travel times (openrouteservice)
- [ ] **Step 5:** Rank cafés by fairness, results list, "open in Maps"
- [ ] **Step 6:** Polish, screenshots, and a demo build
