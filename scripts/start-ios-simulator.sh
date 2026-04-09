#!/usr/bin/env bash
# ─────────────────────────────────────────────────────────────────────────────
# Start iOS Simulator
#
# Usage:
#   bash scripts/start-ios-simulator.sh [DEVICE_NAME] [OS_VERSION]
#
# Examples:
#   bash scripts/start-ios-simulator.sh
#   bash scripts/start-ios-simulator.sh "iPhone 15" "17.0"
# ─────────────────────────────────────────────────────────────────────────────
set -euo pipefail

DEVICE_NAME="${1:-${IOS_DEVICE_NAME:-iPhone 15}}"
OS_VERSION="${2:-${IOS_PLATFORM_VERSION:-17.0}}"

echo "==> Looking up simulator: '$DEVICE_NAME' (iOS $OS_VERSION)…"

# Find the UDID for the requested simulator
UDID=$(xcrun simctl list devices available --json \
  | python3 -c "
import json, sys
data = json.load(sys.stdin)
target_name    = '$DEVICE_NAME'
target_version = '$OS_VERSION'
for runtime, devices in data['devices'].items():
    if target_version in runtime:
        for d in devices:
            if d['name'] == target_name and d['isAvailable']:
                print(d['udid'])
                sys.exit(0)
print('NOT_FOUND')
" 2>/dev/null || echo "NOT_FOUND")

if [[ "$UDID" == "NOT_FOUND" || -z "$UDID" ]]; then
  echo "ERROR: Simulator '$DEVICE_NAME' (iOS $OS_VERSION) not found."
  echo "       Available simulators:"
  xcrun simctl list devices available
  exit 1
fi

echo "    UDID: $UDID"

STATE=$(xcrun simctl list devices | grep "$UDID" | grep -o 'Booted\|Shutdown' || echo "Unknown")

if [[ "$STATE" == "Booted" ]]; then
  echo "==> Simulator already booted."
else
  echo "==> Booting simulator…"
  xcrun simctl boot "$UDID"
fi

# Open the Simulator.app to make it visible (optional for CI, useful for local dev)
if [[ "${CI:-false}" != "true" ]]; then
  open -a Simulator
fi

# Wait until fully booted
echo "==> Waiting for simulator to finish booting…"
xcrun simctl bootstatus "$UDID" -b

echo "==> iOS Simulator '$DEVICE_NAME' (iOS $OS_VERSION) is ready."
echo "    UDID: $UDID"

# Export UDID so calling process can use it
export IOS_UDID="$UDID"
