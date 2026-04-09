#!/usr/bin/env bash
# ─────────────────────────────────────────────────────────────────────────────
# Stop Android Emulator
#
# Usage:
#   bash scripts/stop-android-emulator.sh [SERIAL]
#
# If SERIAL is omitted, stops the first connected emulator.
# ─────────────────────────────────────────────────────────────────────────────
set -euo pipefail

ADB="${ANDROID_HOME:-$HOME/Library/Android/sdk}/platform-tools/adb"
SERIAL="${1:-}"

if [[ -z "$SERIAL" ]]; then
  # Find the first connected emulator
  SERIAL=$("$ADB" devices | awk '/emulator/{print $1; exit}')
fi

if [[ -z "$SERIAL" ]]; then
  echo "==> No running emulator found. Nothing to stop."
  exit 0
fi

echo "==> Stopping emulator: $SERIAL"
"$ADB" -s "$SERIAL" emu kill || true
echo "==> Done."
