# Family Safe Agent — Transparent Parental Control Client

![License](https://img.shields.io/badge/License-MIT-blue.svg)
![Platform](https://img.shields.io/badge/Platform-Android%20%7C%20Expo-green.svg)
![Compliance](https://img.shields.io/badge/Google%20Play-Policy%20Compliant-success.svg)

**Family Safe Agent** is a policy-compliant, transparent parental monitoring client for Android. Built with React Native and Expo, it provides real-time application usage metrics, screen time allocation tracking, and safe geofence location reporting for authorized parental supervision.

---

## 🛡️ Policy & Security Compliance

This application is strictly designed for **transparent parental supervision** in full compliance with **Google Play Policies** (specifically the *Families Policy* and *Stalkerware / Monitoring Applications Policy*):

- **Explicit Transparency:** The app cannot be hidden or disguised as an unrelated utility.
- **Persistent Status Notification:** Features an un-dismissible foreground status banner informing the user that active supervision is enabled.
- **Zero Unauthorized Data Collection:** Completely excludes invasive permissions such as `READ_SMS` and `READ_CALL_LOG`.
- **Consent-Driven Enrollment:** Requires explicit parent and child authorization flows before data sync activates.

---

## ✨ Features

- **Device Enrollment & Pairing:** Seamless onboarding wizard for binding child devices to a parent dashboard.
- **Screen Time Allocation:** Live visualization of daily allotted vs. consumed screen time limits.
- **App Usage Telemetry:** Aggregated metrics of active applications and time spent per app.
- **Location Safety Sync:** Geofence coordinate reporting for safe zone validation.
- **On-Demand Rule Sync:** Manual synchronization trigger to refresh policy rules from the API Gateway.

---

## 🛠️ Tech Stack

- **Framework:** React Native / Expo (SDK 54)
- **UI Library:** React Native Paper (Material Design 3)
- **Icons:** Expo Vector Icons / Material Community Icons
- **State Management:** React Hooks (`useState`, `useEffect`)

---

## 🚀 Getting Started

### Prerequisites

- [Node.js](https://nodejs.org/) (v18 or higher)
- [npm](https://www.npmjs.com/) or [yarn](https://yarnpkg.com/)
- [Expo Go App](https://expo.dev/go) on your mobile device, or an Android Emulator

### Installation

1. Navigate to the project directory:
   ```bash
   cd trusting/trusting-violet-strawberries
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Start the Expo development server:
   ```bash
   npx expo start
   ```

4. Scan the generated QR code with **Expo Go** (Android) or press `a` to open in an Android Emulator.

---

## 📁 Project Structure

```text
trusting-violet-strawberries/
├── App.js               # Main Application Component & State Machine
├── app.json             # Expo configuration manifest
├── index.js             # Entry point / root component registration
├── package.json         # Dependencies and script definitions
├── components/          # Reusable UI elements
└── assets/              # App icons and visual assets
```

---

## 🗺️ Roadmap & Flutter Integration

- [x] **Phase 1 (Current):** React Native / Expo UI prototype with compliant telemetry mocks.
- [ ] **Phase 2:** Native Android (Kotlin) module integration for `UsageStatsManager` & `FusedLocationProviderClient`.
- [ ] **Phase 3:** High-performance Flutter frontend migration for cross-platform admin & child clients.
- [ ] **Phase 4:** Encrypted REST API backend & FCM push synchronization gateway.

---

## 📜 Disclaimer & Usage

This software is strictly intended for **educational and authorized parental control use cases** on devices owned or legally supervised by the user. Unauthorized surveillance or misuse against non-consenting individuals is illegal under applicable privacy laws.
