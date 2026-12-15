# Simple Permission Contact List

<p align="center">
  <strong>A clean, lightweight Android contact browser</strong><br/>
  Modernization work in progress
</p>

<p align="center">
  <img src="docs/images/contacts-preview.svg" alt="Concept preview of the modern contact list screen" width="32%"/>
  <img src="docs/images/contact-details-preview.svg" alt="Concept preview of a contact card" width="32%"/>
</p>

> **Design previews:** The images above are illustrative UI concepts for the modernization, not screenshots captured from a running build. Real device screenshots will replace them after the updated app is built and tested.

## About

Simple Permission Contact List is an Android application that demonstrates reading contacts from the device after the user grants contact permission. The modernization keeps that original purpose while updating the project structure, build tooling, and interface.

## Modernization in progress

- Updated the Android Gradle Plugin, Kotlin, and Gradle toolchain.
- Migrated legacy synthetic view access to Android View Binding.
- Improved contact permission handling and safe cursor usage.
- Added contact search across names, phone numbers, and email addresses.
- Preparing a RecyclerView-based contact list with efficient list updates and redesigned contact cards.
- Added a GitHub Actions workflow to build the Android debug APK.

## Tech stack

- Kotlin
- Android SDK
- AndroidX AppCompat and Core KTX
- View Binding
- RecyclerView (planned for the refreshed list UI)
- Gradle

## Build

Open the `FM_Demolist` directory in Android Studio, or run:

```bash
cd FM_Demolist
./gradlew assembleDebug
```

The debug APK is generated under:

```
FM_Demolist/app/build/outputs/apk/debug/
```

## Permissions and privacy

The app requests access to contacts so it can display contact information stored on the device. Grant the permission only if you want to use this functionality. Contact data should remain on-device; this README makes no claim that the app has undergone an independent privacy or security audit.

## Project structure

```
FM_Demolist/
  app/
    src/main/
      java/       # Kotlin application code
      res/        # Android layouts and resources
    build.gradle
  gradle/
  gradlew
```

## Status

This repository is being modernized on the `modernization-2.0` branch. The original `master` branch is kept separate. Build and device-testing status will be updated after CI has produced a confirmed result.

## Contributing

Issues and pull requests are welcome. Please include Android version, device details, and reproduction steps when reporting a bug.
