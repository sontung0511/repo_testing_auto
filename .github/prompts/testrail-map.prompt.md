---
description: "Generate TestRail test case mapping or a full TestRail case table from a spec file or feature description. Use when creating TestRail cases for a new feature or synchronising existing specs."
argument-hint: "Feature name or paste the spec file content to map (e.g. 'Checkout flow spec' or paste tests/specs/regression/checkout.spec.ts)"
---

Generate a TestRail test case mapping from the provided input.

## Input

**$input** (spec file content, feature description, or currently open file)

## Task

Produce two outputs:

### 1. TestRail Case Table

A markdown table ready to copy into a TestRail suite or Wiki page:

| TC ID  | Title           | Suite              | Priority                       | Steps (summary) | Expected Result |
| ------ | --------------- | ------------------ | ------------------------------ | --------------- | --------------- |
| TC-NNN | should … when … | Smoke / Regression | Critical / High / Medium / Low | 1. …<br>2. …    | …               |

**Rules:**

- Derive TC IDs sequentially from the highest existing ID found in the codebase (search `[TC-` in `tests/specs/`)
- Map each `it()` block to one row
- `Suite` = `Smoke` if file is in `tests/specs/smoke/`, else `Regression`
- `Priority` = `Critical` for smoke tests, `High` for regression happy path, `Medium` for edge cases, `Low` for purely cosmetic checks

### 2. Updated spec titles

For each `it()` that is missing a `[TC-NNN]` tag, show the corrected title:

```
Before: it('should show error for invalid email', ...)
After:  it('[TC-403] should show error for invalid email', ...)
```

If all tests already have TC IDs, confirm and list them.

## Notes

- Never reuse an existing TC ID — scan the whole `tests/specs/` directory first
- Use the format `[TC-NNN]` (bracket-prefixed) which the `TestRailReporter` in `utils/testrail.ts` auto-parses
