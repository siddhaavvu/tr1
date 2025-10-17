# Bluetooth Mesh - Offline P2P Messaging App

A React Native Android app that enables peer-to-peer text messaging over Bluetooth without internet connectivity. Built using Expo with prebuild to generate native Android code, this app uses BLE (Bluetooth Low Energy) for device discovery and implements a simple flood/relay mesh networking algorithm for message propagation.

## 🎯 Project Overview

**Goal**: Create a fully offline Android APK that allows phones to exchange short text messages peer-to-peer via Bluetooth in a mesh network configuration suitable for a school project.

**Key Features**:
- ✅ Offline-only operation (no internet required at runtime)
- ✅ BLE device discovery and scanning
- ✅ Direct peer-to-peer messaging
- ✅ Public broadcast messaging
- ✅ Simple flood/relay mesh with TTL (Time-To-Live) hop limiting
- ✅ Message deduplication to prevent loops
- ✅ Local message storage using AsyncStorage
- ✅ Modern, native-feeling UI

## 📋 Prerequisites

Before building the APK, ensure you have the following installed on your machine:

### Required Software

1. **Node.js** (v18 or higher)
   ```bash
   node --version  # Should be v18+
   ```

2. **Yarn** (v1.22+)
   ```bash
   npm install -g yarn
   ```

3. **Java Development Kit (JDK)** (v17 recommended)
   ```bash
   java -version  # Should be 17.x
   ```
   - Download from: https://adoptium.net/

4. **Android Studio** (latest version)
   - Download from: https://developer.android.com/studio
   - During installation, ensure you install:
     - Android SDK
     - Android SDK Platform (API 34)
     - Android Virtual Device (optional for emulator)

5. **Android SDK Tools**
   - After installing Android Studio, open it and go to:
     - Tools → SDK Manager → SDK Tools tab
     - Install: Android SDK Build-Tools, Android SDK Command-line Tools, Android Emulator

### Environment Variables

Set up the following environment variables:

**Windows (PowerShell)**:
```powershell
$env:ANDROID_HOME = "C:\\Users\\YourUsername\\AppData\\Local\\Android\\Sdk"
$env:PATH += ";$env:ANDROID_HOME\\platform-tools;$env:ANDROID_HOME\\emulator;$env:ANDROID_HOME\\tools;$env:ANDROID_HOME\\tools\\bin"
```

**macOS/Linux (Bash/Zsh)**:
```bash
export ANDROID_HOME=$HOME/Library/Android/sdk  # macOS
# OR
export ANDROID_HOME=$HOME/Android/Sdk  # Linux

export PATH=$PATH:$ANDROID_HOME/platform-tools
export PATH=$PATH:$ANDROID_HOME/emulator
export PATH=$PATH:$ANDROID_HOME/tools
export PATH=$PATH:$ANDROID_HOME/tools/bin
```

Add these to your `.bashrc`, `.zshrc`, or `.bash_profile` to make them permanent.

## 🚀 Installation & Setup

### Step 1: Clone and Install Dependencies

```bash
# Navigate to the project directory
cd /path/to/bluetooth-mesh-app/frontend

# Install dependencies
yarn install

# OR if using npm
npm install
```

### Step 2: Generate Android Native Code (if not already done)

If the `android/` folder doesn't exist, generate it:

```bash
npx expo prebuild --platform android --clean
```

This command:
- Generates the complete `android/` folder with native code
- Configures Bluetooth permissions in AndroidManifest.xml
- Sets up gradle build scripts

## 🔨 Building the APK

### Option 1: Build Unsigned Debug APK (Quick Testing)

This is the fastest way to get an APK for testing on your devices:

```bash
cd android
./gradlew assembleDebug
```

**Output Location**: `android/app/build/outputs/apk/debug/app-debug.apk`

**Installation**:
```bash
# Install via ADB (USB debugging must be enabled on your Android device)
adb install -r android/app/build/outputs/apk/debug/app-debug.apk
```

### Option 2: Build Unsigned Release APK

For a smaller, optimized APK without signing:

```bash
cd android
./gradlew assembleRelease
```

**Output Location**: `android/app/build/outputs/apk/release/app-release-unsigned.apk`

**Note**: This APK is unsigned and may require installation via ADB or manually enabling "Install from Unknown Sources" on your device.

### Option 3: Build Signed Release APK (Recommended for Distribution)

To create a production-ready signed APK:

#### Step 3a: Create a Keystore

```bash
cd android/app

# Generate keystore
keytool -genkeypair -v -storetype PKCS12 \\
  -keystore bluetooth-mesh-release-key.keystore \\
  -alias bluetooth-mesh-key \\
  -keyalg RSA \\
  -keysize 2048 \\
  -validity 10000
```

You'll be prompted for:
- Keystore password (remember this!)
- Key password (can be same as keystore)
- Your name, organization, etc.

**IMPORTANT**: Save your keystore file and passwords securely! You'll need them for future updates.

#### Step 3b: Configure Gradle Signing

Create or edit `android/gradle.properties` and add:

```properties
MYAPP_RELEASE_STORE_FILE=bluetooth-mesh-release-key.keystore
MYAPP_RELEASE_KEY_ALIAS=bluetooth-mesh-key
MYAPP_RELEASE_STORE_PASSWORD=your_keystore_password
MYAPP_RELEASE_KEY_PASSWORD=your_key_password
```

Edit `android/app/build.gradle` to add the signing config:

```gradle
android {
    ...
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
            ...
            signingConfig signingConfigs.release
        }
    }
}
```

#### Step 3c: Build Signed APK

```bash
cd android
./gradlew assembleRelease
```

**Output Location**: `android/app/build/outputs/apk/release/app-release.apk`

This APK can be distributed and installed on any Android device.

### Alternative: Build Using Android Studio

1. Open `android/` folder in Android Studio
2. Wait for Gradle sync to complete
3. Go to **Build → Generate Signed Bundle / APK**
4. Select **APK**
5. Follow the wizard to either create a new keystore or use existing one
6. Choose **release** build variant
7. Click **Finish**

The APK will be in `android/app/build/outputs/apk/release/`

## 📱 Installing on Android Devices

### Method 1: USB Installation (ADB)

1. Enable USB Debugging on your Android device:
   - Go to Settings → About Phone → Tap "Build Number" 7 times
   - Go back → Developer Options → Enable "USB Debugging"

2. Connect your device via USB

3. Install the APK:
```bash
adb install -r path/to/app-release.apk
```

### Method 2: Manual Installation

1. Copy the APK file to your device (via USB, cloud storage, etc.)
2. On your device:
   - Go to Settings → Security
   - Enable "Install from Unknown Sources" (or "Install Unknown Apps" on newer Android versions)
3. Open the APK file using a file manager
4. Tap "Install"

## 🧪 Testing Guide

### Prerequisites for Testing

- **2-4 Android devices** running Android 10+ (API 29+)
- All devices must have:
  - Bluetooth enabled
  - Location services enabled (required for BLE scanning on Android)
  - The Bluetooth Mesh app installed

### 6-Step Testing Plan

#### Test 1: Setup & Permissions
1. Install the APK on Device A
2. Open the app
3. Grant all Bluetooth and Location permissions when prompted
4. Enter a display name (e.g., "Alice")
5. Tap "Start Messaging"
6. Verify: App navigates to "Nearby Peers" screen

#### Test 2: Device Discovery
1. Install the APK on Device B
2. Complete setup with a different name (e.g., "Bob")
3. Place Device A and Device B within 10 meters
4. Wait 5-10 seconds
5. Verify: Device A shows "Bob" in peer list
6. Verify: Device B shows "Alice" in peer list

#### Test 3: Direct Messaging
1. On Device A, tap "Bob" in the peer list
2. Send message: "Hello Bob!"
3. Wait 2-3 seconds
4. Verify: Message appears in chat on Device A
5. On Device B, tap "Alice" in the peer list
6. Verify: "Hello Bob!" message is visible from Alice

#### Test 4: Public Broadcast
1. On Device A, go back to peer list
2. Tap "Public Broadcast"
3. Send message: "Hello everyone!"
4. On Device B, tap "Public Broadcast"
5. Verify: Message from Alice appears
6. Send reply from Device B
7. Verify: Both devices see all broadcast messages

#### Test 5: Multi-Hop Relay (Mesh Test)
1. Set up 3 devices: A, B, C
2. Place them in a line: A ←(5m)→ B ←(5m)→ C
3. Ensure A cannot directly see C (>10m apart)
4. Ensure B can see both A and C
5. From Device A, send a broadcast message
6. Verify: Device C receives the message through Device B (relay)
7. Check message details on Device C for "1 hop" or "2 hops" badge

#### Test 6: Offline Operation
1. Enable Airplane mode on all devices
2. Manually enable Bluetooth (leave WiFi/data off)
3. Verify: App continues to function
4. Send messages between devices
5. Verify: Messages are delivered
6. Verify: No internet connectivity errors

### Emulator Testing (UI Only)

You can test the UI on Android Emulator, but Bluetooth functionality will be limited:

```bash
# Start Metro bundler in development mode
cd /path/to/bluetooth-mesh-app/frontend
npx expo start

# In another terminal, run Android
npx expo run:android
```

**Note**: Android emulators do not support real Bluetooth hardware. You can only test:
- UI/UX flow
- Navigation
- Permission dialogs (simulated)
- Message storage (local only)

## 🏗️ Project Structure

```
frontend/
├── android/                 # Native Android code (generated by expo prebuild)
│   ├── app/
│   │   ├── build.gradle    # App-level gradle config
│   │   └── src/main/
│   │       ├── AndroidManifest.xml  # Permissions & app config
│   │       └── java/       # Native Java/Kotlin code
│   ├── build.gradle        # Project-level gradle config
│   └── gradlew             # Gradle wrapper (use this to build)
├── app/                    # React Native screens (Expo Router)
│   ├── _layout.tsx         # Root layout with BluetoothProvider
│   ├── index.tsx           # Setup screen (name input, permissions)
│   ├── peers.tsx           # Peer discovery list screen
│   └── chat/
│       └── [peerId].tsx    # Chat screen (direct & broadcast)
├── contexts/
│   └── BluetoothContext.tsx  # Global Bluetooth state management
├── services/
│   └── BluetoothMesh.tsx   # BLE scanning, messaging, mesh logic
├── types/
│   └── index.ts            # TypeScript type definitions
├── assets/                 # Images, icons
├── app.json                # Expo configuration (permissions, package name)
├── package.json            # Dependencies
└── README.md               # This file
```

## 🔧 How It Works

### Bluetooth Mesh Implementation

This app implements a **simple flood/relay mesh network**:

1. **Device Discovery**:
   - Each device advertises its presence via BLE with name format: `BTMesh:UserName`
   - All devices continuously scan for nearby devices with `BTMesh:` prefix

2. **Message Structure**:
   ```typescript
   {
     id: string;           // Unique message ID
     senderId: string;     // Sender's device ID
     senderName: string;   // Sender's display name
     recipientId: string;  // Target device ID or 'broadcast'
     content: string;      // Message text
     timestamp: number;    // Unix timestamp
     ttl: number;          // Time-to-live (starts at 3)
     hops: number;         // Number of relay hops
   }
   ```

3. **Flood/Relay Algorithm**:
   - When a device receives a new message:
     - Check if message ID has been seen before → if yes, discard
     - Add message ID to cache (prevents duplicates)
     - If TTL > 0:
       - Decrement TTL
       - Increment hop counter
       - Rebroadcast to all nearby peers
     - If TTL = 0:
       - Stop relaying (message has reached hop limit)

4. **Message Deduplication**:
   - Each device maintains a cache of last 100 message IDs
   - Before relaying, checks if message has been seen
   - Prevents infinite relay loops

### Limitations (School Project Prototype)

This is a **simplified implementation** suitable for demonstration:

- **No encryption**: Messages are sent in plain text
- **No authentication**: No verification of sender identity
- **Limited range**: BLE typically works within 10-30 meters
- **BLE peripheral mode**: Not all Android devices support BLE advertising
  - Fallback to Bluetooth Classic is mentioned in code but not fully implemented
- **No guarantees**: Best-effort delivery, no ACKs or retries
- **Battery drain**: Continuous scanning/advertising consumes battery

For a production mesh network, consider:
- Using existing SDKs like Bridgefy, OpenThread, or Thread
- Implementing proper routing algorithms (AODV, DSR)
- Adding encryption and authentication
- Optimizing power consumption

## 🐛 Troubleshooting

### Build Errors

**Error**: `SDK location not found`
```bash
# Solution: Set ANDROID_HOME environment variable
export ANDROID_HOME=/path/to/Android/Sdk
```

**Error**: `Could not find gradle`
```bash
# Solution: Use gradlew instead of gradle
cd android
./gradlew assembleRelease
```

**Error**: `Execution failed for task ':app:processReleaseResources'`
```bash
# Solution: Clean and rebuild
cd android
./gradlew clean
./gradlew assembleRelease
```

### Runtime Issues

**Issue**: Bluetooth not working
- Ensure Bluetooth is enabled on device
- Grant all permissions (Bluetooth + Location)
- Location services must be ON (Android requirement for BLE)

**Issue**: No peers found
- Ensure both devices are running the app
- Check Bluetooth is enabled on both devices
- Ensure devices are within range (< 10 meters for initial test)
- Try restarting the app on both devices

**Issue**: Messages not sending
- Check Bluetooth connection
- Verify permissions are granted
- Look at device logs: `adb logcat | grep Bluetooth`

**Issue**: App crashes on startup
- Check Android version (must be API 29+ / Android 10+)
- Grant all permissions
- Check logcat for errors: `adb logcat`

## 📝 Development Notes

### Running in Development Mode

```bash
cd frontend
npx expo start

# In another terminal
npx expo run:android  # Runs on connected device or emulator
```

### Debugging Bluetooth

Enable Bluetooth debug logs:
```bash
adb logcat | grep -E "(Bluetooth|BLE|BluetoothMesh)"
```

### Testing with Multiple Devices

Use `adb` to install on multiple devices simultaneously:
```bash
# List connected devices
adb devices

# Install on specific device
adb -s DEVICE_SERIAL install -r app-release.apk
```

## 📄 License

This is a school project prototype. Feel free to use and modify for educational purposes.

## 🙏 Acknowledgments

- Built with React Native & Expo
- BLE functionality via react-native-ble-plx
- Bluetooth Classic fallback via react-native-bluetooth-classic (mentioned, not fully implemented)

## 📞 Support

For issues or questions:
1. Check the Troubleshooting section above
2. Review Android logcat: `adb logcat`
3. Ensure all prerequisites are installed correctly

---

**Version**: 1.0.0  
**Target Platform**: Android 10+ (API 29+)  
**Build Type**: Offline APK (no internet required)
