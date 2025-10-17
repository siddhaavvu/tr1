# Offline APK Build Guide - No Development Server Required

## Overview

This guide explains how to build a **fully standalone, offline Android APK** with all JavaScript and assets bundled inside. The APK will NOT require:
- ❌ Expo Go app
- ❌ Metro bundler
- ❌ ngrok tunnel
- ❌ Development server
- ❌ Internet connection to load JavaScript

## Configuration for Offline Builds

### ✅ Already Configured

The project is already configured for offline standalone builds:

**1. app.json** - Expo Updates Disabled:
```json
{
  "expo": {
    "updates": {
      "enabled": false,
      "fallbackToCacheTimeout": 0
    }
  }
}
```

**2. AndroidManifest.xml** - Updates Disabled:
```xml
<meta-data android:name="expo.modules.updates.ENABLED" android:value="false"/>
```

**3. android/app/build.gradle** - Bundle Command Configured:
```gradle
react {
    bundleCommand = "export:embed"
    // This tells gradle to use Expo's export command to bundle JS into APK
}
```

## How the Offline Build Works

### Step 1: JavaScript Bundle Generation

When you run `./gradlew assembleRelease`, the gradle build automatically:

1. Executes `npx expo export:embed --platform android`
2. Bundles all JavaScript code into a single file
3. Compiles assets (images, fonts)
4. Places bundle in: `android/app/build/generated/assets/react/release/index.android.bundle`
5. Embeds everything into the APK

### Step 2: APK Assembly

Gradle then:
1. Compiles Java/Kotlin native code
2. Includes the JavaScript bundle from step 1
3. Packages all assets
4. Creates final APK with everything embedded

## Building the Offline APK

### Prerequisites

Ensure you have installed:
- Java JDK 17
- Android SDK (with ANDROID_HOME set)
- Node.js 18+

### Build Commands

```bash
# Navigate to android folder
cd /path/to/bluetooth-mesh-app/frontend/android

# Build release APK (includes JS bundling automatically)
./gradlew assembleRelease

# Output location:
# android/app/build/outputs/apk/release/app-release-unsigned.apk
```

The gradle build will automatically:
- ✅ Bundle JavaScript using `expo export:embed`
- ✅ Compile with Hermes bytecode for performance
- ✅ Embed all assets
- ✅ Create standalone APK

### Verify Bundled Assets

After building, you can verify the JavaScript bundle is included:

```bash
# Check if bundle exists in APK build directory
ls -lh android/app/build/generated/assets/react/release/

# Should show:
# index.android.bundle        (Your JavaScript code)
# index.android.bundle.map    (Source map - optional)
```

## Optional: Manual JavaScript Export

If you want to manually export the JavaScript bundle before building (for inspection or debugging):

```bash
cd /path/to/bluetooth-mesh-app/frontend

# Export JavaScript and assets
npx expo export --platform android --output-dir dist

# This creates:
# dist/_expo/static/js/android/*.js    (bundled JavaScript)
# dist/assets/                          (images, fonts, etc.)
```

**Note**: This manual export is NOT required for building the APK. Gradle does it automatically during `assembleRelease`.

## What Happens at Runtime

When the APK runs on a device:

1. App launches → MainActivity starts
2. React Native bridge initializes
3. Loads `index.android.bundle` from **local APK assets** (NOT from network)
4. Executes JavaScript → App renders
5. All operations are **100% offline**

**No network requests are made for:**
- JavaScript code
- React Native bundle
- Application assets
- App functionality

## Debugging Offline Build

### Check if JavaScript is bundled:

```bash
# Extract APK contents
unzip -l android/app/build/outputs/apk/release/app-release-unsigned.apk | grep "\.bundle"

# Should show:
# assets/index.android.bundle
```

### Check bundling during build:

```bash
cd android
./gradlew assembleRelease --info | grep -i "bundle"

# Look for lines like:
# > Task :app:createBundleReleaseJsAndAssets
# > Task :expo-export:embed
```

### If bundling fails:

```bash
# Clean and rebuild
cd android
./gradlew clean
rm -rf app/build
./gradlew assembleRelease --stacktrace
```

## Common Issues

### "Could not find JS bundle"

**Solution**: Ensure gradle build completed successfully. Check:
```bash
ls android/app/build/generated/assets/react/release/
```

Should contain `index.android.bundle`.

### "Metro server not running"

This error should NOT occur in release builds. If it does:
1. Verify `expo.modules.updates.ENABLED` is `false` in AndroidManifest.xml
2. Rebuild: `cd android && ./gradlew clean assembleRelease`

### JavaScript bundle is too large

The bundle includes all dependencies. To optimize:
```bash
# Enable Hermes (already enabled by default)
# Hermes compiles JS to bytecode for smaller size and faster startup
```

## Offline APK Characteristics

### Bundle Size
- Debug APK: ~60-80 MB (includes debug info)
- Release APK: ~30-50 MB (optimized, Hermes bytecode)

### Bundle Contents
- ✅ All React Native JavaScript code
- ✅ All TypeScript code (compiled to JS)
- ✅ All npm dependencies (react, expo, ble-plx, etc.)
- ✅ All app screens and components
- ✅ Images, icons, fonts
- ✅ Native code (Java/Kotlin)
- ✅ React Native native modules
- ✅ Bluetooth libraries

### What's NOT Included
- ❌ node_modules folder
- ❌ Source TypeScript files
- ❌ Development tools
- ❌ Metro bundler
- ❌ Expo Go app

## Testing Offline Operation

### Test 1: Airplane Mode
```bash
1. Install APK: adb install -r app-release.apk
2. Enable Airplane Mode on device
3. Launch app
4. Verify: App launches and works normally
```

### Test 2: No Dev Server
```bash
1. Ensure Metro bundler is NOT running
2. Ensure no `expo start` is active
3. Launch app on device
4. Verify: App works without any development server
```

### Test 3: Complete Isolation
```bash
1. Build APK on machine A
2. Copy APK to machine B (via USB drive, no network)
3. Install on device (never connected to machine A)
4. Launch app
5. Verify: App works completely standalone
```

## Production Build Checklist

Before distributing your APK:

- [ ] Verify `app.json` has `"updates": { "enabled": false }`
- [ ] Build release APK: `cd android && ./gradlew assembleRelease`
- [ ] Check bundle exists: `ls android/app/build/generated/assets/react/release/index.android.bundle`
- [ ] Test on device in Airplane Mode
- [ ] Verify no "Metro" or "development server" errors
- [ ] Test all app features work offline
- [ ] Sign APK for distribution (optional, see README.md)

## Summary

**Development Mode** (Expo Go):
- Requires: Metro bundler, Expo Go app, ngrok tunnel
- JS loaded: From development server over network
- Use for: Rapid development and testing

**Production Mode** (Standalone APK):
- Requires: Nothing! Fully standalone
- JS loaded: From bundled assets inside APK
- Use for: Distribution, real-world use, school project demo

**This project is configured for Production Mode!**

The gradle build automatically bundles everything. Just run:
```bash
cd android && ./gradlew assembleRelease
```

No additional steps required!

---

**Key Takeaway**: When you build the APK with `./gradlew assembleRelease`, the JavaScript bundle is automatically generated and embedded. The resulting APK is 100% offline and standalone.
