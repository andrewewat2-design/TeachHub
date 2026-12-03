# TeachHub Android

A lightweight native Android client shell for TeachHub.

## Current scope

- Native launch screen and institution URL setup.
- HTTPS-only institution endpoint.
- Opens the existing TeachHub web application inside Android WebView.
- Stores the institution URL locally on the device.
- Keeps browser navigation and the web application as the source of course and account functionality.

## Deliberate limitations

This is an initial client shell, not a replacement for the TeachHub server. It does not create student accounts, authenticate users independently, store academic records, or claim offline access. Those functions remain with the institution's TeachHub deployment.

The app does not enable cleartext HTTP, file access, mixed content, or broad cross-domain navigation. External HTTPS, telephone, and email links are handed to Android.

## Build

Open the `android` directory in Android Studio with JDK 17 and Android SDK 35, or use the repository's Android GitHub Actions workflow to build a debug APK.

Package: `com.teachhub.mobile`
Minimum Android: 6.0 (API 23)


Build verification is performed by `.github/workflows/android.yml`; the debug APK is published as a workflow artifact after a successful run. The workflow installs the Android SDK platform and build-tools explicitly using the action's comma-separated package list.
