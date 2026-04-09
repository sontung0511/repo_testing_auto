# Execution Playbook — Mobile E2E Automation

Operational guide for running, interpreting, debugging, and maintaining the test suite.

---

## 1. Running Tests

### Smoke Suite (PR Gate)

Runs critical happy-path tests only (~5 min):

```bash
# Android
TEST_ENV=staging npm run test:android:smoke

# iOS
TEST_ENV=staging npm run test:ios:smoke
```

### Regression Suite (Nightly)

Runs all test specs (~30–60 min depending on device count):

```bash
TEST_ENV=staging npm run test:android:regression
TEST_ENV=staging npm run test:ios:regression
```

### Single Spec (Debug Mode)

```bash
npx wdio config/wdio.android.conf.ts --spec tests/specs/smoke/login.spec.ts
```

### Specific Test by Title (grep)

```bash
npx wdio config/wdio.android.conf.ts \
  --spec tests/specs/smoke/login.spec.ts \
  --mochaOpts.grep "TC-102"
```

### Parallel (Multiple Emulators)

```bash
npm run test:android:parallel
```

---

## 2. Environment Selection

| Env       | Config File    | Use For             |
| --------- | -------------- | ------------------- |
| `dev`     | `.env.dev`     | Feature development |
| `staging` | `.env.staging` | PR gate + nightly   |

```bash
TEST_ENV=staging npm run test:android:smoke
TEST_ENV=dev     npm run test:android:smoke
```

---

## 3. Interpreting Results

### Terminal Output (spec reporter)

```
[0-0] RUNNING in Android - tests/specs/smoke/login.spec.ts
[0-0] ✓ [TC-101] should display the login screen               (1.2s)
[0-0] ✓ [TC-102] should log in successfully with valid credentials (4.8s)
[0-0] ✗ [TC-103] should show an error message with wrong password
  Error: Element "~login-error-message" was not displayed within 8000ms
```

### HTML Report

```bash
npm run report:generate
# Opens http://localhost:PORT/allure-report
```

Alternatively:

```bash
open reports/html/report.html
```

### JUnit XML (for CI parsing)

Located at `reports/junit/results-0-0.xml` (one file per WDIO worker).

---

## 4. Debugging a Failed Test

### Step 1 — Read the error

- Check `reports/screenshots/FAIL_*.png` — shows the screen state at failure time
- Check Appium server logs for the session that failed

### Step 2 — Run in isolation

```bash
npx wdio config/wdio.android.conf.ts \
  --spec tests/specs/smoke/login.spec.ts \
  --mochaOpts.grep "TC-103"
```

### Step 3 — Enable verbose logging

Add `logLevel: 'debug'` to `config/wdio.base.conf.ts` temporarily:

```ts
logLevel: 'debug',
```

### Step 4 — Increase timeouts

If the failure is a timeout, first check whether the element selector is correct before increasing the timeout. Use Appium Inspector to verify locators.

### Step 5 — Appium Inspector

```bash
# Install
npm install -g appium-inspector
# Or download GUI from https://github.com/appium/appium-inspector/releases

# Connect to your running Appium server (localhost:4723)
# Use accessibility id (~accessibilityId) to find elements
```

---

## 5. Rerunning Failed Cases

### Automatic retry (configured in base config)

Mocha retries are set to `1` by default. Increase only if necessary:

```ts
// config/wdio.base.conf.ts
mochaOpts: {
  retries: 2,  // max 2 retries per test
}
```

### Manual rerun of failed specs

```bash
# Pass the specific spec file(s) that failed
npx wdio config/wdio.android.conf.ts \
  --spec tests/specs/regression/logout.spec.ts \
         tests/specs/regression/signup.spec.ts
```

---

## 6. Flaky Test Management

### Definition

A test is **flaky** if it passes and fails on the same code without any change to the app.

### Acceptable flaky rate

**< 5%** of total test runs. Any test failing > 1 in 20 runs must be addressed.

### Flakiness root causes and fixes

| Root Cause                             | Fix                                                                         |
| -------------------------------------- | --------------------------------------------------------------------------- |
| Timing — element not yet displayed     | Increase `waitForDisplayed` timeout; check if API call is slow              |
| Animation not complete                 | Add `await driver.pause(300)` after tap that triggers animation             |
| Race condition — two async renders     | Use `waitUntil` condition polling instead of fixed pause                    |
| Wrong locator — changes between builds | Coordinate with dev team to add stable `testID` / `accessibilityIdentifier` |
| Device slow (CI emulator)              | Increase `DEFAULT_TIMEOUT` for CI runs via env var                          |
| Alert popup not handled                | Add `AlertHandler.allowPermissionIfPresent()` in `before` hook              |
| Test data collision                    | Use `randomEmail()` to generate unique data per test                        |
| Shared state between tests             | Add `beforeEach` to navigate to starting screen                             |

### Tracking flaky tests

Tag suspected flaky tests with a comment and open a ticket:

```ts
// FLAKY: TC-103 — https://jira.example.com/MOBILE-456
it('[TC-103] should show error with wrong password', ...)
```

---

## 7. TestRail Integration

### Push results automatically (staging + nightly)

Results are pushed when `TESTRAIL_PUSH=true` in the environment config.

```bash
TESTRAIL_PUSH=true TEST_ENV=staging npm run test:android:regression
```

### Manual push

Ensure secrets are set and:

```bash
TESTRAIL_PUSH=true \
TESTRAIL_HOST=https://yourorg.testrail.io \
TESTRAIL_USER=you@example.com \
TESTRAIL_API_KEY=yourkey \
npm run test:android:smoke
```

### TestRail Case Mapping Convention

Embed the TestRail case ID in the `it()` title:

```ts
it('[TC-102] should log in successfully', async () => { ... })
```

The `TestRailReporter` parses `[TC-NNN]`, `TC-NNN`, or `CNNN` patterns.

---

## 8. Naming Conventions

### Test file naming

```
{feature}.spec.ts
login.spec.ts, checkout.spec.ts
```

### Test title format

```
[TC-NNN] should {action} when {condition}
[TC-102] should log in successfully with valid credentials
[TC-403] should show validation error for invalid email format
```

### Screen object naming

```
{Feature}Screen  →  LoginScreen, HomeScreen, CheckoutScreen
```

### Selector naming (within screen objects)

```ts
const selectors = {
  emailInput: "~email-input", // ~accessibilityId preferred
  loginButton: "~login-button",
  errorMessage: "~login-error-message",
};
```

---

## 9. Locator Strategy (Priority Order)

1. **`~accessibilityId`** — Set `testID` (React Native) or `accessibilityIdentifier` (iOS) / `contentDescription` (Android). Most stable.
2. **`id=resourceId`** — Android resource ID. Fragile if minified.
3. **`-ios predicate string`** / **`-android uiautomator`** — Attribute-based, more flexible.
4. **`xpath`** — Last resort only. Avoid deeply nested XPath.

---

## 10. Wait Strategy (Priority Order)

1. `waitForDisplayed` — use for most interactions
2. `waitForEnabled` — before tapping buttons that may be disabled
3. `waitForExist` — for elements in DOM that may not be visible
4. `waitUntil(condition)` — for complex state checks (network, animations)
5. `driver.pause(ms)` — only for fixed animation delays; never use as a substitute for proper waits

---

## 11. CI Troubleshooting

| Symptom                    | Likely cause                               | Fix                                                               |
| -------------------------- | ------------------------------------------ | ----------------------------------------------------------------- |
| `Session not created`      | Appium not started or driver not installed | Check `appium driver list --installed`; restart Appium            |
| `Could not start activity` | Wrong appPackage/appActivity               | Verify with `adb shell dumpsys window`                            |
| `WDA build failed`         | Xcode signing issue                        | Set `XCODE_ORG_ID` and run `appium driver run xcuitest build-wda` |
| Emulator never boots       | KVM not enabled in CI                      | Add KVM enable step (see workflow)                                |
| Test times out on CI       | CI machine slower than local               | Increase `DEFAULT_TIMEOUT` or add CI-specific timeout multiplier  |
| APK not installed          | Build artifact not downloaded              | Check APK download step in workflow                               |
