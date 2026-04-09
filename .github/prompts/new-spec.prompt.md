---
description: "Create a new E2E test spec file (smoke or regression) from a feature or user story description. Use when writing test cases for a new feature, flow, or requirement."
argument-hint: "Feature or flow to test, suite type (smoke/regression), and TestRail case IDs if known (e.g. 'Checkout flow, regression, TC-501 to TC-506')"
---

Write a complete Mocha test spec for this mobile E2E project.

## Task

Generate a new test spec file based on:
**$input**

## Steps to follow

1. Read [docs/HOW_TO_ADD_TEST.md](../docs/HOW_TO_ADD_TEST.md) for the authoring guide.
2. Read the relevant screen object(s) in `screens/` for available actions and assertions.
3. Read [tests/specs/smoke/login.spec.ts](../tests/specs/smoke/login.spec.ts) as a style reference.
4. Determine suite placement:
   - `tests/specs/smoke/` — critical happy path only, must be minimal and stable
   - `tests/specs/regression/` — full flows, edge cases, error states

## Spec rules

- One `describe` block per file; describe label format: `[Smoke] FeatureName` or `[Regression] FeatureName`
- Test title format: `[TC-NNN] should {action} when {condition}`
- All pre-conditions (login, navigation) go in `before` or `beforeEach`
- Each test must be independent — re-navigate to the start screen in `beforeEach`
- Use `EnvConfig.testData` for credentials (`import { EnvConfig } from '../../../config/env/env.config'`)
- Use `randomEmail()` / `randomString()` from `utils/helpers` for unique test data — never hardcode user data
- Use `AlertHandler.allowPermissionIfPresent()` in `before` for screens that trigger OS popups
- Call `waitForScreenLoaded()` before any interaction
- Assertions use `expect(...).toBe(true)` / `.toContain()` — no raw chai

## Output format

- File path: `tests/specs/<smoke|regression>/<feature>.spec.ts`
- Complete TypeScript file, compilable with zero errors
- Imports use `../../../` (3 levels up from spec file to root)
- Include JSDoc header with TestRail IDs and tags (`@smoke` or `@regression`)
- Cover: happy path first, then at least one negative/edge case for regression specs
