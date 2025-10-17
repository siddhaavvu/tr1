# Offline APK Verification Guide

## How to Verify Your APK is Truly Offline

This guide helps you verify that the built APK is completely standalone with no dependencies on development servers, ngrok, or Expo Go.

## ✅ Configuration Verification

### 1. Check app.json

```bash
cd /path/to/bluetooth-mesh-app/frontend
cat app.json | grep -A3 "updates"
```

**Expected output:**
```json
"updates": {
  "enabled": false,
  "fallbackToCacheTimeout": 0
}
```

✅ **Pass**: `"enabled": false`  
❌ **Fail**: `"enabled": true` (will try to fetch updates over network)

### 2. Check AndroidManifest.xml

```bash
cd /path/to/bluetooth-mesh-app/frontend
grep "expo.modules.updates.ENABLED" android/app/src/main/AndroidManifest.xml
```

**Expected output:**
```xml
<meta-data android:name="expo.modules.updates.ENABLED" android:value="false"/>
```

✅ **Pass**: `android:value="false"`  
❌ **Fail**: `android:value="true"`

### 3. Check gradle bundleCommand

```bash
cd /path/to/bluetooth-mesh-app/frontend
grep "bundleCommand" android/app/build.gradle
```

**Expected output:**
```gradle
bundleCommand = "export:embed"
```

✅ **Pass**: Uses `export:embed` (bundles JS into APK)  
❌ **Fail**: Missing or different command

## 🔍 Build Verification

### 1. Build the APK

```bash
cd /path/to/bluetooth-mesh-app/frontend/android
./gradlew assembleRelease --info 2>&1 | tee build.log
```

### 2. Check for Bundle Task Execution

```bash
grep -i "bundle" build.log | head -20
```

**Look for these tasks:**
```
> Task :expo-modules-core:generateExpoModulesPackageList
> Task :app:createBundleReleaseJsAndAssets
> Task :app:copyReactNativeBundledJs
```

✅ **Pass**: You see `createBundleReleaseJsAndAssets` task  
❌ **Fail**: No bundling tasks (JS won't be in APK)

### 3. Verify JavaScript Bundle Exists

```bash
cd /path/to/bluetooth-mesh-app/frontend
ls -lh android/app/build/generated/assets/react/release/
```

**Expected files:**
```
index.android.bundle         (~2-5 MB)
index.android.bundle.map     (source map, optional)
```

✅ **Pass**: `index.android.bundle` exists and is > 1 MB  
❌ **Fail**: File missing or very small (< 100 KB)

### 4. Check APK Contents

```bash
cd /path/to/bluetooth-mesh-app/frontend
unzip -l android/app/build/outputs/apk/release/app-release-unsigned.apk | grep "\.bundle"
```

**Expected output:**
```
  2485623  2025-10-17 16:30   assets/index.android.bundle
```

✅ **Pass**: `assets/index.android.bundle` is listed  
❌ **Fail**: No .bundle file in APK

### 5. Check for No Development Server References

```bash
cd /path/to/bluetooth-mesh-app/frontend
unzip -l android/app/build/outputs/apk/release/app-release-unsigned.apk | grep -E "(ngrok|localbeam|8081)"
```

**Expected output:**
```
(nothing - no matches)
```

✅ **Pass**: No results (no dev server references)  
❌ **Fail**: Found ngrok or localhost URLs

## 🧪 Runtime Testing

### Test 1: Airplane Mode Test

**Purpose**: Verify app works without any network

```bash
# Steps:
1. Install APK: adb install -r app-release-unsigned.apk
2. Enable Airplane Mode on device
3. Ensure WiFi and mobile data are OFF
4. Launch "BluetoothMesh" app
5. App should launch and show setup screen
6. Enter name and grant permissions
7. Navigate to peers screen

# Expected Result:
✅ App launches successfully
✅ All screens load and work
✅ No "unable to connect" errors
✅ No "Metro" or "development server" errors
```

### Test 2: No Development Environment Test

**Purpose**: Verify APK doesn't require development tools

```bash
# Steps:
1. Stop any running Expo or Metro servers:
   - Kill any `expo start` processes
   - Close Expo Go app if open
   - Stop Metro bundler
   
2. Verify no Metro running:
   curl http://localhost:8081/status || echo "Good - no Metro running"
   
3. Launch app on device
4. App should work normally

# Expected Result:
✅ App works without Metro bundler
✅ App works without Expo Go
✅ No errors about missing development server
```

### Test 3: Fresh Install Test

**Purpose**: Verify APK is truly standalone

```bash
# Steps:
1. Completely uninstall app from device:
   adb uninstall com.bluetoothmesh.app
   
2. Clear all app data (if reinstalling):
   adb shell pm clear com.bluetoothmesh.app
   
3. Disconnect device from development machine
   
4. Copy APK to device via another method:
   - Google Drive
   - USB drive
   - Email
   - Any non-development transfer
   
5. Install APK on device (enable "Install from Unknown Sources")

6. Launch app (never connected to development machine)

# Expected Result:
✅ App installs and runs
✅ No errors or crashes
✅ All features work
```

### Test 4: Network Inspector Test (Advanced)

**Purpose**: Verify no network requests are made

```bash
# Using Android Studio:
1. Open Android Studio
2. Tools → Device Manager → Connect device
3. View → Tool Windows → Profiler
4. Select your device
5. Click "+" → Network
6. Launch BluetoothMesh app
7. Use the app (enter name, navigate screens)
8. Observe network requests

# Expected Result:
✅ No network requests to:
   - ngrok.io
   - localbeam.preview.emergentagent.com
   - localhost:8081
   - Any Metro bundler endpoints
✅ Possibly system requests (Google Play Services, etc.) but nothing from your app
```

## 🐛 Common Issues & Fixes

### Issue: "Could not load bundle"

**Cause**: JavaScript bundle not embedded in APK

**Fix**:
```bash
cd android
./gradlew clean
rm -rf app/build
./gradlew assembleRelease --stacktrace
```

Verify bundle was created:
```bash
ls -lh app/build/generated/assets/react/release/index.android.bundle
```

### Issue: App shows "Connecting to development server"

**Cause**: App built in debug mode or updates enabled

**Fix**:
1. Check app.json: `"updates": { "enabled": false }`
2. Rebuild: `cd android && ./gradlew assembleRelease`
3. Use **release** APK, not debug

### Issue: "Metro bundler not running" error

**Cause**: App trying to connect to dev server

**Fix**:
1. Verify AndroidManifest.xml has `expo.modules.updates.ENABLED = false`
2. Run `npx expo prebuild --platform android --clean`
3. Rebuild: `cd android && ./gradlew assembleRelease`

### Issue: APK is very small (< 20 MB)

**Cause**: JavaScript bundle might be missing

**Fix**:
```bash
# Normal APK sizes:
# Debug: 60-80 MB (includes debug symbols)
# Release: 30-50 MB (optimized)

# If yours is < 20 MB, bundle is likely missing:
unzip -l app-release.apk | grep bundle

# If no bundle found, rebuild:
cd android
./gradlew clean assembleRelease
```

## 📊 Quick Verification Checklist

Before distributing your APK, verify:

- [ ] `app.json` has `"updates": { "enabled": false }`
- [ ] AndroidManifest has `expo.modules.updates.ENABLED = false`
- [ ] Build log shows `createBundleReleaseJsAndAssets` task
- [ ] File exists: `android/app/build/generated/assets/react/release/index.android.bundle`
- [ ] APK contains: `assets/index.android.bundle` (verify with unzip -l)
- [ ] APK size is 30-80 MB (depending on debug/release)
- [ ] App launches in Airplane Mode
- [ ] App works without Metro bundler running
- [ ] No "development server" or "ngrok" errors
- [ ] App runs on device never connected to dev machine

## ✅ Success Criteria

Your APK is truly offline and standalone if:

✅ **Configuration**: Updates disabled in app.json and AndroidManifest  
✅ **Build**: JavaScript bundle embedded in APK assets  
✅ **Size**: APK is appropriately sized (30-80 MB)  
✅ **Runtime**: Works in Airplane Mode without errors  
✅ **Independence**: Runs without any development tools  
✅ **Network**: Makes no requests to dev servers or ngrok  

---

**If all checks pass, your APK is ready for distribution!**

The app will run completely offline on any Android 10+ device without any dependencies on development infrastructure, Expo Go, or internet connectivity.
