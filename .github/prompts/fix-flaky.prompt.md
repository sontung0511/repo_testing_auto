---
description: "Analyze and fix a flaky test. Use when a test passes and fails intermittently without any code changes, or when investigating timing/race condition issues."
argument-hint: "Paste the flaky test code or describe the failure pattern (e.g. 'TC-302 onboarding swipe fails ~30% of runs with timeout on ~onboarding-next-button')"
---

Diagnose and fix the flaky test below following this project's stability guidelines.

## Input

**$input** (or the currently selected/open test file)

## Diagnosis checklist

Work through each cause in order:

| #   | Root cause                     | Signal                                                                                                     |
| --- | ------------------------------ | ---------------------------------------------------------------------------------------------------------- |
| 1   | **Missing explicit wait**      | `driver.pause()` used instead of `waitForDisplayed` / `waitForEnabled`                                     |
| 2   | **Wrong wait type**            | `waitForExist` used but element is never visible; or `waitForDisplayed` used but element may be off-screen |
| 3   | **Animation not settled**      | Tap immediately after navigation or modal open                                                             |
| 4   | **Shared/colliding test data** | Two tests use same email/username in parallel or sequential runs                                           |
| 5   | **Missing `beforeEach` reset** | Test depends on state left by a previous test                                                              |
| 6   | **Locator too fragile**        | `xpath` or `id=` that changes across builds; should be `~accessibilityId`                                  |
| 7   | **Race condition on network**  | Element appears before API response; need `waitUntil` on data presence                                     |
| 8   | **Alert popup not handled**    | OS permission dialog appears sporadically; needs `AlertHandler.allowPermissionIfPresent()`                 |

## Fix rules

- Read [utils/constants.ts](../utils/constants.ts) for the correct timeout constants — never use magic numbers
- Read [screens/base.screen.ts](../screens/base.screen.ts) for the full wait helper API
- Prefer fixing the wait strategy over increasing the timeout
- If a `driver.pause()` is kept, add a comment: `// wait for X animation to complete (~Nms measured)`
- If test data is the cause, use `randomEmail()` / `randomString()` from [utils/helpers.ts](../utils/helpers.ts)
- If a `beforeEach` reset is needed, show the navigation back to the start screen

## Output

1. **Root cause diagnosis** — one sentence per issue found
2. **Fixed code** — the corrected spec or screen method
3. **Explanation** — what changed and why it makes the test stable
