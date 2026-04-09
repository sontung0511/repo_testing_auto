---
description: "Review a test spec or screen object for quality, stability, and convention compliance. Use when you want a code review before merging, or to audit an existing test file."
argument-hint: "File path or paste the code to review (e.g. 'tests/specs/smoke/login.spec.ts')"
---

Review the following mobile E2E test code for quality issues, convention violations, and stability risks.

## Code to review

**$input** (or the currently open file in the editor)

## Review checklist

Go through every item and report findings grouped by severity.

### 🔴 Critical (must fix before merge)

- [ ] Hardcoded credentials — should use `EnvConfig.testData`
- [ ] Implicit wait (`driver.setTimeout({ implicit: N })`) used anywhere
- [ ] Raw `driver.pause()` without an explanatory comment
- [ ] Tests are not independent (one test depends on state from another)
- [ ] `xpath` used when an `~accessibilityId` could work
- [ ] Credentials, tokens, or PII hardcoded anywhere in the file
- [ ] No `waitForScreenLoaded()` before first interaction

### 🟡 Warning (should fix, could cause flakiness)

- [ ] `waitForExist` used where `waitForDisplayed` is more appropriate
- [ ] Assertions in spec file instead of screen object
- [ ] Timeout value is a magic number (use `DEFAULT_TIMEOUT`, `SHORT_TIMEOUT`, `LONG_TIMEOUT`)
- [ ] `before` used for state that should be in `beforeEach` (shared mutable state)
- [ ] Test data not unique — could collide in parallel runs
- [ ] Missing `AlertHandler.allowPermissionIfPresent()` on a screen that triggers OS popups

### 🔵 Convention (team standards)

- [ ] Test title does not follow `[TC-NNN] should {action} when {condition}` format
- [ ] Screen method name is not action-oriented (e.g. `clickLogin` instead of `tapLogin`)
- [ ] `selectors` not declared as `const selectors = { ... } as const` in screen object
- [ ] No singleton export at bottom of screen object
- [ ] Import paths not using relative `../../../` pattern
- [ ] No TestRail case ID embedded in `it()` title

## Output format

For each issue found:

```
[SEVERITY] Line N — {issue description}
Fix: {one-line fix suggestion}
```

End with a summary: **N critical, N warnings, N conventions** and an overall `PASS` / `NEEDS WORK` verdict.
