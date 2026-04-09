# Mobile E2E Automation Framework

> **Stack:** Appium 2 · WebdriverIO 8 · TypeScript · Mocha · Allure · TestRail

A production-ready native mobile automation framework for Android and iOS, designed to run locally and in CI (GitHub Actions).

---

## Quick Start

```bash
# 1. Install dependencies
npm install

# 2. Install Appium drivers
npx appium driver install uiautomator2   # Android
npx appium driver install xcuitest       # iOS

# 3. Copy & configure environment
cp config/env/.env.dev config/env/.env.local
# Edit config/env/.env.local with your device/app details

# 4. Start Appium server
npm run appium:start

# 5. Start emulator / simulator
npm run emulator:start:android        # Android
npm run simulator:start:ios           # iOS

# 6. Run tests
npm run test:android:smoke
npm run test:ios:smoke
```

---

## Project Structure

```
├── .github/workflows/
│   └── mobile-e2e.yml          # CI/CD pipeline
├── config/
│   ├── wdio.base.conf.ts        # Shared WDIO config
│   ├── wdio.android.conf.ts     # Android capabilities
│   ├── wdio.ios.conf.ts         # iOS capabilities
│   ├── wdio.android.parallel.conf.ts
│   └── env/
│       ├── .env.dev             # Dev environment
│       ├── .env.staging         # Staging environment
│       └── env.config.ts        # Typed config loader
├── screens/                     # Page Object Model
│   ├── base.screen.ts           # Base class (waits, interactions)
│   ├── login.screen.ts
│   ├── home.screen.ts
│   ├── onboarding.screen.ts
│   └── signup.screen.ts
├── tests/
│   └── specs/
│       ├── smoke/               # PR-gating test suite
│       │   ├── login.spec.ts
│       │   └── onboarding.spec.ts
│       └── regression/          # Nightly full suite
│           ├── logout.spec.ts
│           └── signup.spec.ts
├── utils/
│   ├── constants.ts             # Timeouts, retry counts
│   ├── gestures.ts              # Swipe / scroll / drag helpers
│   ├── helpers.ts               # Retry, platform, deep link, test data
│   ├── alert.handler.ts         # Native alert & permission handlers
│   ├── screenshot.ts            # Auto-capture on failure
│   └── testrail.ts              # TestRail API integration
├── scripts/
│   ├── start-android-emulator.sh
│   ├── stop-android-emulator.sh
│   ├── start-ios-simulator.sh
│   └── stop-ios-simulator.sh
├── reports/                     # Generated — gitignored except .gitkeep
│   ├── allure-results/
│   ├── allure-report/
│   ├── html/
│   ├── junit/
│   └── screenshots/
└── docs/
    ├── SETUP_GUIDE.md
    ├── PLAYBOOK.md
    └── HOW_TO_ADD_TEST.md
```

---

## Available Commands

| Command                           | Description                              |
| --------------------------------- | ---------------------------------------- |
| `npm run test:android`            | All Android tests                        |
| `npm run test:ios`                | All iOS tests                            |
| `npm run test:android:smoke`      | Android smoke suite (login + onboarding) |
| `npm run test:ios:smoke`          | iOS smoke suite                          |
| `npm run test:android:regression` | Android full regression                  |
| `npm run test:ios:regression`     | iOS full regression                      |
| `npm run test:android:parallel`   | Multi-emulator parallel run              |
| `npm run report:generate`         | Generate + open Allure HTML report       |
| `npm run appium:start`            | Start local Appium server                |
| `npm run emulator:start:android`  | Boot Android emulator                    |
| `npm run simulator:start:ios`     | Boot iOS simulator                       |

---

## Test Suite Structure

| Tag           | Trigger   | Scope                                    |
| ------------- | --------- | ---------------------------------------- |
| `@smoke`      | Every PR  | Critical happy paths — login, onboarding |
| `@regression` | Nightly   | All flows including edge cases           |
| `@critical`   | On demand | P0 tests only                            |

---

## Key Design Decisions

1. **Single stable test first** — The most common failure in mobile automation is scaling before stabilising. We start with 2 smoke tests passing 100% before adding more.
2. **Explicit waits everywhere** — Implicit wait is disabled (`implicit: 0`). Every interaction waits for the specific element state it needs.
3. **Accessibility IDs as primary locator** — `~accessibilityId` (`testID` on React Native) is the most stable locator across OS versions.
4. **Screen Object pattern** — Each screen is a class. Tests only call screen methods — never raw selectors.
5. **Test data isolation** — Each test generates its own data (`randomEmail()`) where possible. Shared accounts are read-only.

---

## Documentation

- [Setup Guide](docs/SETUP_GUIDE.md) — Install Node, Appium, Android SDK, Xcode
- [Execution Playbook](docs/PLAYBOOK.md) — Run, debug, rerun, interpret results
- [How to Add a Test](docs/HOW_TO_ADD_TEST.md) — Step-by-step test authoring guide

---

## Definition of Done

- [ ] Tests run on Android + iOS (emulator + real device)
- [ ] Runs locally and in CI (GitHub Actions)
- [ ] ≥5 critical E2E tests passing stably
- [ ] HTML + JUnit reports generated per run
- [ ] TestRail integration or case mapping documented
- [ ] Onboarding documentation complete
- [ ] Flaky test rate < 5% (guideline in Playbook)
