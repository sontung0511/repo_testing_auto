#!/usr/bin/env bash
# ─────────────────────────────────────────────────────────────────────────────
# Stop iOS Simulator
#
# Usage:
#   bash scripts/stop-ios-simulator.sh [UDID|all]
#
# Pass 'all' to shut down every booted simulator.
# ─────────────────────────────────────────────────────────────────────────────
set -euo pipefail

TARGET="${1:-all}"

if [[ "$TARGET" == "all" ]]; then
  echo "==> Shutting down all booted simulators…"
  xcrun simctl shutdown all
else
  echo "==> Shutting down simulator: $TARGET"
  xcrun simctl shutdown "$TARGET"
fi

echo "==> Done."
