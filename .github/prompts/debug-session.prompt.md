---
description: "Debug a failing Appium session or test run error. Use when a test throws a session error, capability error, element not found, or Appium driver exception."
argument-hint: "Paste the error message and/or Appium log excerpt (e.g. 'Error: Session not created. App package com.example.app was not found')"
---

Debug the following Appium / WebdriverIO error and provide a concrete fix.

## Error input

**$input**

## Diagnosis approach

### Step 1 — Classify the error type

| Error pattern                                      | Category                             |
| -------------------------------------------------- | ------------------------------------ |
| `Session not created` / `Could not start activity` | Capabilities / device config         |
| `element not found` / `timeout waiting for`        | Locator or wait strategy             |
| `EPIPE` / `socket hang up` / `connection refused`  | Appium server not running or crashed |
| `WDA build failed` / `XCUITestError`               | Xcode / signing issue (iOS only)     |
| `INSTALL_FAILED` / `APK not installed`             | Build artifact / ADB issue           |
| `No such driver` / `driver not installed`          | Appium driver missing                |
| `detached from debugger` / `process died`          | App crashed during test              |

### Step 2 — Check the relevant config

Read the appropriate config file(s):

- Capabilities → [config/wdio.android.conf.ts](../config/wdio.android.conf.ts) or [config/wdio.ios.conf.ts](../config/wdio.ios.conf.ts)
- Env values → [config/env/env.config.ts](../config/env/env.config.ts)
- Timeouts → [utils/constants.ts](../utils/constants.ts)

### Step 3 — Consult the playbook

Check [docs/PLAYBOOK.md](../docs/PLAYBOOK.md) section "CI Troubleshooting" for known fixes.

## Output format

1. **Error classification** — one line naming the category
2. **Root cause** — specific reason this error occurred
3. **Fix** — exact change needed (config value, command to run, code edit)
4. **Prevention** — one sentence on how to avoid recurrence
