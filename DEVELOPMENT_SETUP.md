# Development Environment Notes

## Current Environment (Cloud Container)

This project was developed in a cloud-based Kubernetes container with:
- Node.js and Yarn installed
- Expo Metro bundler for live preview
- React Native development tools

**What works in this environment:**
- ✅ Code editing and development
- ✅ Package installation
- ✅ `npx expo prebuild` to generate android/ folder
- ✅ Expo development server
- ✅ Testing UI via Expo Go app

**What requires local machine:**
- ❌ Gradle builds (needs Java JDK 17+)
- ❌ Android SDK tools
- ❌ APK compilation
- ❌ Real Bluetooth testing (needs physical devices)

## Local Machine Setup Required for APK Build

To build the APK locally, you need to set up your machine:

### 1. Install Prerequisites

#### Java Development Kit (JDK 17)
```bash
# Download from: https://adoptium.net/
# Or via package manager:

# macOS
brew install openjdk@17

# Ubuntu/Debian
sudo apt install openjdk-17-jdk

# Windows
# Download installer from Adoptium
```

#### Android Studio
1. Download from: https://developer.android.com/studio
2. Install with default components
3. Open Android Studio → More Actions → SDK Manager
4. Install:
   - Android SDK Platform 34
   - Android SDK Build-Tools
   - Android SDK Command-line Tools

### 2. Set Environment Variables

#### macOS/Linux
Add to `~/.bashrc`, `~/.zshrc`, or `~/.bash_profile`:

```bash
export ANDROID_HOME=$HOME/Library/Android/sdk  # macOS
# OR
export ANDROID_HOME=$HOME/Android/Sdk  # Linux

export PATH=$PATH:$ANDROID_HOME/platform-tools
export PATH=$PATH:$ANDROID_HOME/emulator
export PATH=$PATH:$ANDROID_HOME/tools
export PATH=$PATH:$ANDROID_HOME/tools/bin

export JAVA_HOME=/Library/Java/JavaVirtualMachines/temurin-17.jdk/Contents/Home  # macOS
# OR
export JAVA_HOME=/usr/lib/jvm/java-17-openjdk-amd64  # Linux
```

Then reload:
```bash
source ~/.bashrc  # or ~/.zshrc
```

#### Windows PowerShell
```powershell
$env:ANDROID_HOME = "C:\Users\YourUsername\AppData\Local\Android\Sdk"
$env:JAVA_HOME = "C:\Program Files\Eclipse Adoptium\jdk-17.0.x-hotspot"
$env:PATH += ";$env:ANDROID_HOME\platform-tools;$env:ANDROID_HOME\tools;$env:JAVA_HOME\bin"
```

Add permanently via System Properties → Environment Variables.

### 3. Verify Installation

```bash
# Check Java
java -version
# Should show: openjdk version "17.x.x"

# Check Android SDK
echo $ANDROID_HOME  # Should show path to Android SDK
ls $ANDROID_HOME/platforms  # Should list Android platforms

# Check Gradle (from android/ folder)
cd /path/to/project/frontend/android
./gradlew --version  # Should show Gradle version
```

## Getting the Project on Your Local Machine

### Option 1: Direct Download
If you have access to download the project files, copy the entire `/app` folder to your local machine.

### Option 2: Git Clone (if repository available)
```bash
git clone <repository-url>
cd bluetooth-mesh-app/frontend
```

### Option 3: Copy from Container
If you have access to the container, you can copy files:
```bash
# From your local machine
kubectl cp <namespace>/<pod-name>:/app ./bluetooth-mesh-app
```

## Building APK Locally

Once you have the project and prerequisites installed:

```bash
cd /path/to/bluetooth-mesh-app/frontend/android

# Clean build (first time)
./gradlew clean

# Build debug APK
./gradlew assembleDebug

# Build release APK
./gradlew assembleRelease
```

## Common Issues

### "JAVA_HOME is not set"
```bash
# Set JAVA_HOME to your JDK installation
export JAVA_HOME=/path/to/jdk-17
```

### "SDK location not found"
```bash
# Set ANDROID_HOME
export ANDROID_HOME=/path/to/Android/Sdk
```

### "gradlew: Permission denied"
```bash
chmod +x android/gradlew
```

### Gradle Build Fails
```bash
cd android
./gradlew clean
rm -rf .gradle
rm -rf app/build
./gradlew assembleRelease --refresh-dependencies
```

## Development Workflow

### While Developing (Container or Local)
```bash
cd frontend
npx expo start
# Scan QR code with Expo Go app to test on device
```

### When Ready to Build APK (Local Machine Only)
```bash
cd frontend/android
./gradlew assembleRelease
# APK location: app/build/outputs/apk/release/app-release.apk
```

## Files Already Generated

The `android/` folder has already been generated via `expo prebuild` and is included in the project. You don't need to run prebuild again unless:
- You modify app.json permissions or configuration
- You update native dependencies
- The android/ folder gets deleted

## Testing Without Building APK

If you don't have Android SDK locally, you can still:
- Test UI using Expo Go app on your phone
- Preview functionality (except real Bluetooth)
- Verify screens and navigation
- Test message UI (with mock data)

## Summary

**In Cloud Container**: Development, coding, live preview  
**On Local Machine**: APK building, production deployment, real Bluetooth testing

---

For detailed build instructions, see: `/app/README.md`  
For quick commands, see: `/app/frontend/BUILD_APK.md`
