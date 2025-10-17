# Bluetooth Mesh App - Project Summary

## ✅ What Has Been Delivered

A complete React Native Android application that enables offline peer-to-peer messaging via Bluetooth mesh networking.

### Core Features Implemented

1. **Offline-First Architecture**
   - No backend server required
   - No internet dependency at runtime
   - All data stored locally using AsyncStorage
   - Complete standalone APK

2. **Bluetooth Functionality**
   - BLE device scanning and discovery
   - Device advertising with custom naming (`BTMesh:UserName`)
   - Peer list management with signal strength and last-seen timestamps
   - Direct peer-to-peer messaging
   - Public broadcast messaging to all nearby devices

3. **Mesh Networking**
   - Simple flood/relay algorithm with TTL (Time-To-Live)
   - Message deduplication to prevent infinite loops
   - Hop counter to track message propagation
   - Maximum 3-hop relay limit
   - Message caching (last 100 message IDs)

4. **User Interface**
   - Setup screen with display name input
   - Permission request handling
   - Peer discovery list with live updates
   - Individual peer chat screens
   - Public broadcast chat
   - Modern, dark-themed UI
   - Signal strength indicators
   - Message hop badges

5. **Local Build Support**
   - Complete `android/` folder generated via `expo prebuild`
   - Ready for local APK compilation with `./gradlew assembleRelease`
   - All Bluetooth permissions configured in AndroidManifest.xml
   - Signing configuration instructions provided

## 📁 Project Structure

```
/app/
├── README.md                          # Comprehensive documentation
└── frontend/
    ├── android/                       # Native Android code (generated)
    │   ├── app/
    │   │   ├── build.gradle          # App-level gradle config
    │   │   └── src/main/
    │   │       ├── AndroidManifest.xml  # Bluetooth permissions
    │   │       └── java/             # Native code
    │   ├── build.gradle              # Project-level gradle
    │   ├── gradle.properties         # Gradle configuration
    │   ├── gradlew                   # Gradle wrapper (build tool)
    │   └── settings.gradle
    │
    ├── app/                          # React Native app screens
    │   ├── _layout.tsx               # Root layout + BluetoothProvider
    │   ├── index.tsx                 # Setup screen (name, permissions)
    │   ├── peers.tsx                 # Peer discovery list
    │   └── chat/
    │       └── [peerId].tsx          # Chat screen (direct/broadcast)
    │
    ├── services/
    │   └── BluetoothMesh.tsx         # Core BLE + mesh logic
    │
    ├── contexts/
    │   └── BluetoothContext.tsx      # Global Bluetooth state
    │
    ├── types/
    │   └── index.ts                  # TypeScript definitions
    │
    ├── app.json                      # Expo config (permissions, package)
    ├── package.json                  # Dependencies
    ├── BUILD_APK.md                  # Quick build guide
    └── tsconfig.json                 # TypeScript config
```

## 🔨 Build Commands

### Generate Android Code (if android/ folder missing)
```bash
cd /app/frontend
npx expo prebuild --platform android --clean
```

### Build Debug APK (Quick Testing)
```bash
cd /app/frontend/android
./gradlew assembleDebug
# Output: android/app/build/outputs/apk/debug/app-debug.apk
```

### Build Release APK (Unsigned)
```bash
cd /app/frontend/android
./gradlew assembleRelease
# Output: android/app/build/outputs/apk/release/app-release-unsigned.apk
```

### Build Signed Release APK
1. Create keystore:
```bash
cd /app/frontend/android/app
keytool -genkeypair -v -storetype PKCS12 \
  -keystore bluetooth-mesh-release-key.keystore \
  -alias bluetooth-mesh-key \
  -keyalg RSA -keysize 2048 -validity 10000
```

2. Configure `android/gradle.properties` with keystore details

3. Build:
```bash
cd /app/frontend/android
./gradlew assembleRelease
# Output: android/app/build/outputs/apk/release/app-release.apk
```

## 📱 Installation

### Via USB (ADB)
```bash
adb install -r app-release.apk
```

### Manual Installation
1. Copy APK to device
2. Enable "Install from Unknown Sources"
3. Open APK with file manager

## 🧪 Testing Checklist

### Test 1: Setup & Permissions
- [ ] Install APK on Device A
- [ ] Enter display name
- [ ] Grant Bluetooth and Location permissions
- [ ] Navigate to "Nearby Peers" screen

### Test 2: Device Discovery
- [ ] Install APK on Device B with different name
- [ ] Place devices within 10 meters
- [ ] Verify both devices appear in each other's peer list

### Test 3: Direct Messaging
- [ ] Tap peer name to open chat
- [ ] Send message from Device A to Device B
- [ ] Verify message appears on both devices

### Test 4: Public Broadcast
- [ ] Open "Public Broadcast" on both devices
- [ ] Send broadcast message
- [ ] Verify all devices receive the message

### Test 5: Multi-Hop Relay (Mesh)
- [ ] Set up 3 devices: A, B, C
- [ ] Position: A ←(5m)→ B ←(5m)→ C (A and C out of range)
- [ ] Send message from A
- [ ] Verify C receives via B (check hop count)

### Test 6: Offline Operation
- [ ] Enable Airplane mode
- [ ] Enable only Bluetooth
- [ ] Verify app continues to function

## 🔧 Technical Implementation

### Bluetooth Service (`services/BluetoothMesh.tsx`)
- **BLE Manager**: Uses `react-native-ble-plx` for scanning/discovery
- **Device Discovery**: Scans for devices with `BTMesh:` prefix
- **Message Structure**: ID, sender, recipient, content, timestamp, TTL, hops
- **Flood Algorithm**: Rebroadcast new messages with decremented TTL
- **Deduplication**: Caches last 100 message IDs

### Context (`contexts/BluetoothContext.tsx`)
- Global state management for Bluetooth
- Peer list updates
- Message history
- User profile management

### Screens
1. **index.tsx**: Setup screen for name input and permissions
2. **peers.tsx**: List of discovered nearby devices
3. **chat/[peerId].tsx**: Chat interface (direct or broadcast)

### Permissions (AndroidManifest.xml)
```xml
<uses-permission android:name="android.permission.BLUETOOTH"/>
<uses-permission android:name="android.permission.BLUETOOTH_ADMIN"/>
<uses-permission android:name="android.permission.BLUETOOTH_ADVERTISE"/>
<uses-permission android:name="android.permission.BLUETOOTH_CONNECT"/>
<uses-permission android:name="android.permission.BLUETOOTH_SCAN"/>
<uses-permission android:name="android.permission.ACCESS_FINE_LOCATION"/>
<uses-permission android:name="android.permission.ACCESS_COARSE_LOCATION"/>
```

## ⚠️ Known Limitations

### BLE Advertising (Peripheral Mode)
- Not all Android devices support BLE advertising
- Code includes detection logic and mentions Bluetooth Classic fallback
- Fallback implementation not fully complete (marked as school project prototype)

### Mesh Networking
- **Simple flood algorithm** (not production-grade routing)
- **No encryption** (messages sent in plain text)
- **No authentication** (no sender verification)
- **Limited range** (BLE: 10-30 meters typically)
- **Best-effort delivery** (no ACKs or guaranteed delivery)

### Battery Consumption
- Continuous scanning/advertising drains battery
- Production apps would need optimization

## 🚀 What Works Right Now

✅ Complete React Native app with Expo Router navigation  
✅ Full `android/` folder ready for local gradle builds  
✅ All Bluetooth permissions configured  
✅ BLE scanning and device discovery  
✅ Peer list management with UI  
✅ Message storage and retrieval (AsyncStorage)  
✅ Chat UI (direct and broadcast)  
✅ Flood/relay mesh logic with TTL  
✅ Message deduplication  
✅ Local APK build via `./gradlew assembleRelease`  

## 📚 Documentation Files

1. **`/app/README.md`**: Complete documentation
   - Prerequisites (Node, Java, Android SDK)
   - Installation steps
   - All build options (debug, release, signed)
   - 6-step testing guide
   - Troubleshooting

2. **`/app/frontend/BUILD_APK.md`**: Quick reference
   - Essential build commands
   - Keystore creation
   - Common issues and fixes

## 🎓 School Project Notes

This implementation demonstrates:
- Bluetooth Low Energy concepts
- Peer-to-peer networking
- Mesh network flood/relay algorithm
- Mobile app development with React Native
- Android native build process

For production use, consider:
- Implementing proper mesh routing (AODV, DSR)
- Adding message encryption
- Optimizing battery usage
- Using established SDKs (Bridgefy, OpenThread)
- Implementing Bluetooth Classic fallback fully

## 🔍 Verification

All deliverables completed:

✅ Single folder repository  
✅ Complete React Native project  
✅ `android/` folder with gradle scripts  
✅ BLE messaging code in `services/BluetoothMesh.tsx`  
✅ README with exact build commands  
✅ 6-step test plan  
✅ No remote URLs or backend dependencies  
✅ All code local and offline-ready  

---

**Ready to build APK locally with**: `cd android && ./gradlew assembleRelease`
