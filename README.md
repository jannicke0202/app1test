# ChallengeResolver

Cross-platform app (React Native + Expo with Firebase backend) where users discover and complete location-based street challenges. Built for TDS200 Kryssplattform, autumn 2026. Candidate number: 80.

## Run the project

1. `npm install`
2. The `.env` file with the Firebase configuration is included in this delivery. It must stay in the project root.
3. `npx expo start --clear`, then press `w` (web), `a` (Android emulator) or `i` (iOS simulator).

Tested on: web (Chrome) and Android emulator (Expo Go, SDK 57).

## Test account

| Email | Password |
|---|---|
| examiner@test.com | [password123] |

A second account (demo@test.com / [passord123]) has completed a few challenges, so the leaderboard and filters have data. Sample challenges are already in Firebase.

## How to test the main flow

1. Log in, open a challenge from the Challenges tab, and press Start challenge, then Continue.
2. **Location:** turn on *Mock location* and choose *Inside radius* (verified), *Just outside radius* or *Far away* (rejected), then press *Verify my location*. With mock off, real GPS or browser location is used.
3. **Photo:** take a photo (native only) or choose one from the library. It is uploaded to Firebase Storage.
4. **Answer** the question (case and accents are ignored). The challenge can only be completed when all three requirements are met.
5. The challenge shows as Completed with your photo, and points are added to your profile and the leaderboard.

## Implemented functionality

**Primary requirements:** challenges overview with per-user status (not started, in progress, completed); challenge details; resolve flow (GPS verification, photo evidence in Firebase Storage, answer); location verification with mock location mode; email/password authentication with independent per-user progress.

**Extensions:**
- Filtering and sorting (status, difficulty, category; newest, points, difficulty, nearest) in a side panel
- Error handling: loading states, readable error messages, permission denied for location and camera, network errors
- Challenge editing and deletion (creator only)
- Points, levels and leaderboard
- Security: Firestore and Storage rules (`firestore.rules`, `storage.rules`), data validation in forms and rules, client-side authorization
- Interactive map showing challenges with status colors and completion radius
- Google Sign-In (**web only**, see limitations)

## Project structure

- `src/app`: screens and routing (expo-router)
- `src/components`: reusable UI components
- `src/hooks`: state and logic (`useChallenges`, `useResolveChallenge`, `useLocationVerification`, ...)
- `src/api`: the only code that talks to Firebase (`authApi`, `challengeApi`, `progressApi`, `storageApi`, `userApi`)
- `src/lib`: pure helpers (distance calculation, validation, filters, scoring)
- `src/context`: authentication and mock location state

## Firebase data model

- `users/{uid}`: displayName, points, createdAt
- `users/{uid}/progress/{challengeId}`: status, answer, photoUrls, completedAt, usedMockLocation
- `challenges/{id}`: title, description, question, correctAnswer, latitude, longitude, radiusMeters, category, difficulty, points, createdBy, createdAt
- Storage: `evidence/{uid}/{challengeId}/{timestamp}.jpg`

## Known limitations

- Google Sign-In works on web only, because the native flow needs a development build and is not supported in Expo Go.
- The map uses Leaflet with OpenStreetMap tiles (native in a WebView) because Google Maps tiles did not render in Expo Go.
- Location and answer checks run on the client. A production version would verify them server-side (Cloud Functions).
- Deleting a challenge does not remove other users' progress or photos.

## Third-party libraries and references

Firebase JS SDK, expo-router, expo-location, expo-image-picker, expo-file-system, NativeWind, react-native-webview, Leaflet and react-leaflet, OpenStreetMap tiles. Template and lecture code from TDS200 is used as the project base. Generative AI usage is documented in the portfolio.

## Credits

- Map data © [OpenStreetMap](https://www.openstreetmap.org/copyright) contributors.
- Full list of code sources and references: see `REFERENCES.md`. Each source file also has a "Sources" comment at the top.
