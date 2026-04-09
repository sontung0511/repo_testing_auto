---
description: "Create a new Screen Object (Page Object) for a mobile screen. Use when adding a new screen, page, or view to the automation framework."
argument-hint: "Screen name and its key UI elements / actions (e.g. 'CartScreen — item list, delete button, checkout button, empty state')"
---

Create a new screen object for this mobile project following the established Page Object Model.

## Task

Generate a complete TypeScript screen object file in `screens/` based on:
**$input** (or the element/screen context currently selected in the editor)

## Rules to follow

1. Read [screens/base.screen.ts](../screens/base.screen.ts) to understand the base class API before writing anything.
2. Read one existing screen (e.g. [screens/login.screen.ts](../screens/login.screen.ts)) as a style reference.
3. Apply the locator priority: `~accessibilityId` first, `id=` second, `-ios predicate`/`-android uiautomator` third, `xpath` only as last resort.
4. All selectors go in a `const selectors = { ... } as const` block at the top of the file.
5. Every method is action-oriented (`tapCheckout`, `enterEmail`, not `clickButton`).
6. Assertion helpers (`isEmptyStateVisible`, `getErrorMessage`) belong in the screen, not in specs.
7. Define `protected get screenIdentifier()` returning the selector for the unique page anchor.
8. Export a singleton at the bottom: `export default new ScreenClassName()`.
9. Add a JSDoc comment block at the top with TestRail mapping section listing the TC IDs this screen's tests will cover (use placeholder TC-NNN if not yet known).

## Output format

- File path: `screens/<feature>.screen.ts`
- A complete, compilable TypeScript file — no `// TODO` stubs
- Follow the exact style (indentation, comments) of [screens/login.screen.ts](../screens/login.screen.ts)
