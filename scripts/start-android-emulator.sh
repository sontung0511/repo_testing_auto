#!/usr/bin/env bash
# ─────────────────────────────────────────────────────────────────────────────
# Start Android Emulator
#
# Usage:
#   bash scripts/start-android-emulator.sh [AVD_NAME] [TIMEOUT_SECONDS]
#
# Examples:
#   bash scripts/start-android-emulator.sh
#   bash scripts/start-android-emulator.sh Pixel_7_API_33 120
# ─────────────────────────────────────────────────────────────────────────────
set -euo pipefail

AVD_NAME="${1:-${ANDROID_AVD_NAME:-Pixel_7_API_33}}"
TIMEOUT="${2:-120}"
EMULATOR_BIN="${ANDROID_HOME:-$HOME/Library/Android/sdk}/emulator/emulator"
ADB="${ANDROID_HOME:-$HOME/Library/Android/sdk}/platform-tools/adb"

echo "==> Starting Android emulator: $AVD_NAME"

# Check emulator binary exists
if [[ ! -x "$EMULATOR_BIN" ]]; then
  echo "ERROR: emulator binary not found at $EMULATOR_BIN"
  echo "       Set ANDROID_HOME or ANDROID_SDK_ROOT environment variable."
  exit 1
fi

# Start emulator in background
"$EMULATOR_BIN" -avd "$AVD_NAME" \
  -no-boot-anim \
  -no-audio \
  -no-window \
  -gpu swiftshader_indirect \
  &

EMULATOR_PID=$!
echo "    Emulator PID: $EMULATOR_PID"

# Wait for emulator to become online
echo "==> Waiting for device to come online (timeout: ${TIMEOUT}s)…"
"$ADB" wait-for-device

ELAPSED=0
BOOT_COMPLETE=""
while [[ -z "$BOOT_COMPLETE" && $ELAPSED -lt $TIMEOUT ]]; do
  BOOT_COMPLETE=$("$ADB" shell getprop sys.boot_completed 2>/dev/null | tr -d '\r' || true)
  if [[ "$BOOT_COMPLETE" != "1" ]]; then
    sleep 2
    ELAPSED=$((ELAPSED + 2))
  fi
done

if [[ "$BOOT_COMPLETE" != "1" ]]; then
  echo "ERROR: Emulator did not finish booting within ${TIMEOUT}s."
  kill "$EMULATOR_PID" 2>/dev/null || true
  exit 1
fi

# Disable animations for faster, more reliable UI tests
echo "==> Disabling animations…"
"$ADB" shell settings put global window_animation_scale 0.0
"$ADB" shell settings put global transition_animation_scale 0.0
"$ADB" shell settings put global animator_duration_scale 0.0

# Unlock screen
"$ADB" shell input keyevent 82

echo "==> Android emulator '$AVD_NAME' is ready."
