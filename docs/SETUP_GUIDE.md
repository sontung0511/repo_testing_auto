# Setup Guide — Mobile E2E Automation

This guide walks through setting up the full automation environment from scratch on macOS (primary) or Linux (CI).

---

## Prerequisites

| Tool           | Version | Notes                                    |
| -------------- | ------- | ---------------------------------------- |
| Node.js        | ≥ 18    | Use [nvm](https://github.com/nvm-sh/nvm) |
| npm            | ≥ 9     | Bundled with Node                        |
| Java JDK       | 17      | Required by Android SDK                  |
| Android Studio | Latest  | Includes SDK + Emulator                  |
| Xcode          | ≥ 15    | macOS only, App Store                    |
| Homebrew       | Latest  | macOS package manager                    |

---

## 1. Node.js

```bash
# Install nvm
curl -o- https://raw.githubusercontent.com/nvm-sh/nvm/v0.39.7/install.sh | bash
source ~/.nvm/nvm.sh

# Install and use Node 20
nvm install 20
nvm use 20
nvm alias default 20

node --version   # should print v20.x.x
```

---

## 2. Appium

```bash
# Install Appium globally
npm install -g appium@2

# Verify
appium --version

# Install platform drivers
appium driver install uiautomator2   # Android
appium driver install xcuitest       # iOS (macOS only)

# Check installed drivers
appium driver list --installed

# Run Appium Doctor to verify environment
npm install -g appium-doctor
appium-doctor --android
appium-doctor --ios      # macOS only
```

---

## 3. Android Setup

### 3a. Java JDK

```bash
# macOS
brew install --cask temurin@17
export JAVA_HOME=$(/usr/libexec/java_home -v 17)

# Ubuntu/Debian
sudo apt-get install -y openjdk-17-jdk
export JAVA_HOME=/usr/lib/jvm/java-17-openjdk-amd64
```

### 3b. Android Studio + SDK

1. Download from [developer.android.com/studio](https://developer.android.com/studio)
2. Open SDK Manager → install:
   - Android SDK Platform 33 (Android 13)
   - Android SDK Build-Tools 33.0.0
   - Android Emulator
   - Android SDK Platform-Tools

```bash
# Add to ~/.zshrc or ~/.bashrc
export ANDROID_HOME=$HOME/Library/Android/sdk          # macOS
# export ANDROID_HOME=$HOME/Android/Sdk                # Linux
export PATH=$PATH:$ANDROID_HOME/emulator
export PATH=$PATH:$ANDROID_HOME/platform-tools
export PATH=$PATH:$ANDROID_HOME/tools/bin

source ~/.zshrc
adb --version   # should print Android Debug Bridge version x.x.x
```

### 3c. Create Android Virtual Device (AVD)

```bash
# List available system images
sdkmanager --list | grep "system-images"

# Install a system image
sdkmanager "system-images;android-33;google_apis;x86_64"

# Create AVD
avdmanager create avd \
  -n "Pixel_7_API_33" \
  -k "system-images;android-33;google_apis;x86_64" \
  -d "pixel_7"

# List AVDs
avdmanager list avd
```

### 3d. Start the Emulator

```bash
npm run emulator:start:android
# or directly:
bash scripts/start-android-emulator.sh Pixel_7_API_33

# Verify emulator is connected
adb devices
```

---

## 4. iOS Setup (macOS only)

### 4a. Xcode

Install from App Store or:

```bash
xcode-select --install
```

Accept the license:

```bash
sudo xcodebuild -license accept
```

### 4b. Xcode Command Line Tools

```bash
xcode-select -p   # should print /Applications/Xcode.app/Contents/Developer
```

### 4c. Simulator

```bash
# List available simulators
xcrun simctl list devices available

# Boot a simulator
npm run simulator:start:ios
# or:
bash scripts/start-ios-simulator.sh "iPhone 15" "17.0"

# Open Simulator app
open -a Simulator
```

### 4d. WebDriverAgent (WDA)

WDA is bundled with `appium-xcuitest-driver`. For real device runs:

```bash
# Generate a provisioning profile in Xcode for WDA
# Set XCODE_ORG_ID and XCODE_SIGNING_ID in config/env/.env.dev
```

---

## 5. Project Installation

```bash
git clone <repo-url> mobile-e2e
cd mobile-e2e

# Install dependencies
npm install

# Setup environment config
cp config/env/.env.dev config/env/.env.local
```

Edit `config/env/.env.dev` (or create `.env.local`) with your values:

```dotenv
ANDROID_APP_PACKAGE=com.yourapp.debug
ANDROID_APP_ACTIVITY=com.yourapp.MainActivity
IOS_BUNDLE_ID=com.yourapp.debug
TEST_USER_EMAIL=test@example.com
TEST_USER_PASSWORD=yourpassword
```

---

## 6. Run Your First Test

```bash
# Start Appium (keep this terminal open)
npm run appium:start

# In a new terminal — Android
npm run emulator:start:android
npm run test:android:smoke

# iOS (macOS only)
npm run simulator:start:ios
npm run test:ios:smoke
```

---

## 7. View Reports

```bash
# After a test run:
npm run report:generate    # Opens Allure HTML report in browser

# HTML report also available at:
open reports/html/report.html
```

---

## 8. Verify Appium Server Is Running

```bash
curl http://localhost:4723/status
# Expected: {"value":{"ready":true,...}}
```

---

## Troubleshooting: Environment Check

Run `appium-doctor` and resolve any issues it reports:

```bash
appium-doctor --android
appium-doctor --ios
```

Common fixes:
| Issue | Fix |
|---|---|
| `ANDROID_HOME not set` | Add export to shell profile and `source` it |
| `adb: command not found` | Add `$ANDROID_HOME/platform-tools` to PATH |
| `Xcode not found` | Install Xcode and run `xcode-select --install` |
| `WDA build failed` | Set `XCODE_ORG_ID` and ensure valid provisioning profile |
| `Emulator failed to boot` | Ensure BIOS / KVM hardware virtualisation is enabled |
