Table of Contents

  1.  Project Overview

  2.  Prerequisites

  3.  Installation

  4.  Configuration

  5.  Running the App

  6.  Notes on Dependencies

1. Project Overview

This repository contains the front-end of Shawke w Sekine, a React Native mobile application (built with Expo) for sharing recipes, viewing feeds, and social interactions (likes, comments, follows). Users authenticate via JWT, which is stored securely on the device.

2. Prerequisites

Before you begin, ensure you have the following installed on your local machine:

    Node.js (v16 or later) and npm (v8 or later)
    Download/install from https://nodejs.org/

    Expo CLI
    Install globally if not already:

npm install --global expo-cli

Git (for cloning the repository)

A physical device or simulator/emulator (Android or iOS) to run the Expo app.

3. Installation

cd shawkewsekine

Install dependencies

npm install

This will install all packages listed under dependencies and devDependencies in package.json.

Verify installation
You should see the following (at minimum) among others:

    expo@53.0.9
    react@19.0.0
    react-native@0.79.2
    axios@1.7.5
    expo-image-picker@~16.1.4
    expo-secure-store@~14.2.3

4. Configuration

    Set API base URL
    In lib/apiClient.js, verify that BASE_URL points to your running back-end server. For example:

export const BASE_URL = "http://192.168.0.108:3000";(line 4)

    If you’re using an Android emulator, replace localhost with 10.0.2.2.

    If you’re on a physical device, use your computer’s LAN IP (e.g., 192.168.x.x).

Change IP address in API base URL on line 29 in Sign-up.jsx page to local development device IP address

Ensure any native modules are installed

    expo-image-picker for gallery access

    expo-secure-store for JWT storage
    These were added automatically via npm install, but if you face issues, run:

    expo install expo-image-picker expo-secure-store

5. Running the App

    Start the back-end server (see the Back-End README for details). Make sure it is running and accessible at the BASE_URL you configured above.

    Launch Expo

    npx expo start -c

    This opens the Expo Dev Tools in your browser.

    Run on a simulator or device

        iOS Simulator: Press i in the terminal (macOS only).

        Android Emulator: Press a in the terminal (must have an AVD running).

        Physical Device: Scan the QR code with the Expo Go app (iOS or Android).

    Verify
    Once the app loads, you should see the sign-in screen. If the back-end is running, you can register/login and navigate through the tabs (Home, Create, Profile).


6. Notes on Dependencies

Below is a summary of all major dependencies listed in package.json:

    Core Framework

        expo (v53.0.9)

        react (v19.0.0)

        react-native (v0.79.2)

    Navigation & Routing

        expo-router (~5.0.7)

        react-native-gesture-handler (~2.24.0)

        react-native-reanimated (~3.17.4)

        react-native-screens (~4.10.0)

    UI & Styling

        nativewind (^2.0.11) (Tailwind integration)

        tailwindcss (v3.3.2) (Dev only)

    State & Context

        @types/react (~19.0.10)

        typescript (~5.8.3)

    HTTP & API

        axios (^1.7.5)

    Authentication & Storage

        expo-secure-store (~14.2.3)

        expo-auth-session (not used, if present remove)

    Native Modules

        expo-image-picker (~16.1.4)

        expo-document-picker (~13.1.5)

        expo-av (~15.1.4)

        expo-constants (~17.1.6)

        expo-device (~7.1.4)

    Back-end Library (for testing)

        express (^4.19.2)

        cors (^2.8.5)

        mysql (^2.18.1)

        mysql2 (^3.11.0)

        nodemon (^3.1.4) (used if running full stack in the same folder)