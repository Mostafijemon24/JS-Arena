# JS Arena — Mobile (Capacitor) Build Guide

JS Arena ships as the same bundler-free HTML/CSS/ES-module web app, wrapped in a
[Capacitor](https://capacitorjs.com) native shell for Android and iOS. The web
app is **not** rewritten or ported to a framework — Capacitor loads the exact
same `www/` build inside a native WebView.

```
JS Arena UI  →  HTML / CSS / ES Modules  →  Mobile WebView  →  Capacitor  →  Android / iOS
```

## Prerequisites

| Target  | Required |
| ------- | -------- |
| Web     | Node 20+ |
| Android | JDK **21** (Capacitor 8 requires it), Android SDK (`ANDROID_HOME`), Android Studio or `cmdline-tools` |
| iOS     | macOS + **full Xcode** (not just Command Line Tools). Capacitor 8 uses Swift Package Manager — **no CocoaPods** |

> **JDK 21 note:** Capacitor 8 fails on JDK 17 with `invalid source release: 21`.
> On macOS (Homebrew): `brew install openjdk@21`, then before any Android build:
> ```bash
> export JAVA_HOME=/opt/homebrew/opt/openjdk@21
> export PATH="$JAVA_HOME/bin:$PATH"
> ```

## Install

```bash
npm install
```

## Web (unchanged dev workflow)

```bash
npm run dev:web     # static dev server at http://localhost:4173
npm run build:web   # assemble www/ (index.html, sandbox.html, src/, self-hosted fonts)
npm test            # node --test  (196 tests)
npm run check       # node --check across all source files
```

## Sync the web build into the native projects

```bash
npm run sync            # build:web + cap sync (both platforms)
npm run sync:android    # build:web + cap sync android
npm run sync:ios        # build:web + cap sync ios
```

## Android

```bash
# One-time: create android/local.properties pointing at the SDK, e.g.
#   sdk.dir=/Users/<you>/Library/Android/sdk

export JAVA_HOME=/opt/homebrew/opt/openjdk@21        # see JDK 21 note above
export PATH="$JAVA_HOME/bin:$PATH"

npm run android:build     # sync + ./gradlew assembleDebug  → debug APK
npm run android:install   # install the debug build on a connected device/emulator
npm run android:open      # open the project in Android Studio

# Debug APK output:
#   android/app/build/outputs/apk/debug/app-debug.apk
```

Run on an emulator (headless example):

```bash
$ANDROID_HOME/emulator/emulator -avd <AVD_NAME> -no-window -no-audio -gpu swiftshader_indirect
adb install -r android/app/build/outputs/apk/debug/app-debug.apk
adb shell monkey -p com.jsarena.app -c android.intent.category.LAUNCHER 1
```

Release build (configure signing in `android/app/build.gradle` first):

```bash
cd android && ./gradlew assembleRelease
```

## iOS (requires full Xcode)

```bash
npm run ios:open    # open ios/App/App.xcodeproj in Xcode, then Run (⌘R)
npm run ios:build   # headless: xcodebuild for the iOS Simulator
```

Capacitor 8 resolves plugins through Swift Package Manager automatically when the
project opens in Xcode — there is no `pod install` step.

## App identity assets

Icons and splash screens are generated from the SVG sources in `assets/` via
`@capacitor/assets`:

```bash
npx capacitor-assets generate --iconBackgroundColor '#0a0b0e' --splashBackgroundColor '#0a0b0e'
```

Sources: `assets/icon-only.svg`, `assets/icon-foreground.svg`,
`assets/icon-background.svg`, `assets/splash.svg`, `assets/splash-dark.svg`.
