# Quick Build Guide - Local APK Generation

## ⚡ Key Point: JavaScript Bundling is AUTOMATIC

**You do NOT need to run `npx expo export` manually!**

When you run `./gradlew assembleRelease`, gradle automatically:
- ✅ Bundles JavaScript using `expo export:embed`
- ✅ Compiles with Hermes bytecode
- ✅ Embeds all assets into APK
- ✅ Creates standalone offline APK

**The APK will contain EVERYTHING needed to run offline.**

## Prerequisites Check

Before building, verify you have:

```bash
# Check Node.js (need v18+)
node --version

# Check Java (need v17)
java -version

# Check Android SDK (ANDROID_HOME must be set)
echo $ANDROID_HOME  # macOS/Linux
echo %ANDROID_HOME%  # Windows CMD
$env:ANDROID_HOME   # Windows PowerShell
```

If any are missing, see main README.md Prerequisites section.

## Quick Build Commands

### For Testing (Debug APK)

```bash
cd /path/to/bluetooth-mesh-app/frontend/android
./gradlew assembleDebug
```

**Output**: `android/app/build/outputs/apk/debug/app-debug.apk`

**Install**:
```bash
adb install -r android/app/build/outputs/apk/debug/app-debug.apk
```

### For Distribution (Release APK)

```bash
cd /path/to/bluetooth-mesh-app/frontend/android
./gradlew assembleRelease
```

**Output**: `android/app/build/outputs/apk/release/app-release-unsigned.apk`

**Note**: This is unsigned. To create a signed APK, follow "Signing Your APK" below.

## Signing Your APK (Required for Distribution)

### Step 1: Generate Keystore (First Time Only)

```bash
cd android/app

keytool -genkeypair -v -storetype PKCS12 \
  -keystore bluetooth-mesh-release-key.keystore \
  -alias bluetooth-mesh-key \
  -keyalg RSA -keysize 2048 -validity 10000
```

Enter passwords when prompted and save them securely!

### Step 2: Configure Gradle

Edit `android/gradle.properties` (create if doesn't exist):

```properties
MYAPP_RELEASE_STORE_FILE=bluetooth-mesh-release-key.keystore
MYAPP_RELEASE_KEY_ALIAS=bluetooth-mesh-key
MYAPP_RELEASE_STORE_PASSWORD=YOUR_KEYSTORE_PASSWORD
MYAPP_RELEASE_KEY_PASSWORD=YOUR_KEY_PASSWORD
```

### Step 3: Update Build Config

Edit `android/app/build.gradle`, add inside `android { ... }`:

```gradle
signingConfigs {
    release {
        if (project.hasProperty('MYAPP_RELEASE_STORE_FILE')) {
            storeFile file(MYAPP_RELEASE_STORE_FILE)
            storePassword MYAPP_RELEASE_STORE_PASSWORD
            keyAlias MYAPP_RELEASE_KEY_ALIAS
            keyPassword MYAPP_RELEASE_KEY_PASSWORD
        }
    }
}

buildTypes {
    release {
        signingConfig signingConfigs.release
        minifyEnabled false
        proguardFiles getDefaultProguardFile("proguard-android.txt"), "proguard-rules.pro"
    }
}
```

### Step 4: Build Signed APK

```bash
cd android
./gradlew assembleRelease
```

**Output**: `android/app/build/outputs/apk/release/app-release.apk` (signed!)

## Installing APK on Device

### Method 1: Via USB (ADB)

1. Enable Developer Options:
   - Settings → About Phone → Tap "Build Number" 7 times

2. Enable USB Debugging:
   - Settings → Developer Options → USB Debugging ON

3. Connect device and install:
```bash
adb install -r path/to/app-release.apk
```

### Method 2: Direct Install

1. Copy APK to device (via USB, cloud, email, etc.)
2. Enable: Settings → Security → Install from Unknown Sources
3. Open APK with file manager → Install

## Troubleshooting

### "SDK location not found"

```bash
# Set ANDROID_HOME
export ANDROID_HOME=/path/to/Android/Sdk  # macOS/Linux
$env:ANDROID_HOME = "C:\Users\...\Android\Sdk"  # Windows
```

### "gradlew: Permission denied"

```bash
chmod +x android/gradlew
./gradlew assembleRelease
```

### "Could not resolve dependencies"

```bash
cd android
./gradlew clean
./gradlew assembleRelease --refresh-dependencies
```

### Build fails with memory error

```bash
# Edit android/gradle.properties, add:
org.gradle.jvmargs=-Xmx4096m -XX:MaxPermSize=512m
```

## Testing on Emulator (UI Only)

**Note**: Emulator doesn't support real Bluetooth!

```bash
cd frontend
npx expo start
# Then press 'a' for Android
```

## Cleaning Build

If you encounter weird errors, clean everything:

```bash
cd android
./gradlew clean
rm -rf .gradle
rm -rf app/build

# Then rebuild
./gradlew assembleRelease
```

## File Locations Reference

```
frontend/
├── android/
│   ├── app/
│   │   ├── build.gradle              # App config (signing here)
│   │   ├── build/
│   │   │   └── outputs/
│   │   │       └── apk/
│   │   │           ├── debug/
│   │   │           │   └── app-debug.apk          # Debug APK
│   │   │           └── release/
│   │   │               └── app-release.apk        # Release APK
│   │   └── bluetooth-mesh-release-key.keystore    # Your keystore
│   ├── build.gradle                  # Project config
│   ├── gradle.properties             # Keystore credentials
│   └── gradlew                       # Gradle wrapper (use this!)
```

## Quick Commands Summary

```bash
# Generate android/ folder (if missing)
npx expo prebuild --platform android --clean

# Build debug APK
cd android && ./gradlew assembleDebug

# Build release APK (unsigned)
cd android && ./gradlew assembleRelease

# Install on device
adb install -r app-release.apk

# List connected devices
adb devices

# View device logs
adb logcat

# Uninstall app
adb uninstall com.bluetoothmesh.app
```

---

**For full documentation, see: /app/README.md**
