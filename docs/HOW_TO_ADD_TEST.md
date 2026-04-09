# How to Add a New Test

Step-by-step guide for adding a new automated test to the framework.

---

## 1. Decide Which Suite

| Suite        | When to use                                 |
| ------------ | ------------------------------------------- |
| `smoke`      | Critical happy path — must pass on every PR |
| `regression` | Extended coverage — runs nightly            |

---

## 2. Create or Update a Screen Object

If the feature lives on a new screen, create a screen object in `screens/`:

```bash
# Create: screens/cart.screen.ts
```

```ts
// screens/cart.screen.ts
import BaseScreen from "./base.screen";

const selectors = {
  screenTitle: "~cart-screen-title", // <- use testID/accessibilityId
  itemList: "~cart-item-list",
  checkoutButton: "~cart-checkout-button",
  emptyStateText: "~cart-empty-message",
} as const;

export class CartScreen extends BaseScreen {
  protected get screenIdentifier(): string {
    return selectors.screenTitle;
  }

  async tapCheckout(): Promise<void> {
    await this.tap(selectors.checkoutButton);
  }

  async isEmptyStateVisible(): Promise<boolean> {
    return this.isVisible(selectors.emptyStateText, 3000);
  }
}

export default new CartScreen();
```

**Rules:**

- All selectors in a `const selectors` object at the top
- Prefer `~accessibilityId` first (set `testID` in the app code with your dev team)
- Methods are action-oriented: `tapCheckout()`, not `clickButton()`
- Keep assertions (`isEmptyStateVisible`) in the screen object, not in specs

---

## 3. Write the Test Spec

Create a spec file in the appropriate suite folder:

```bash
# Smoke: tests/specs/smoke/cart.spec.ts
# Regression: tests/specs/regression/cart.spec.ts
```

```ts
// tests/specs/smoke/cart.spec.ts

/**
 * Cart Screen — Smoke Suite
 * TestRail IDs: TC-501, TC-502
 * Tags: @smoke
 */

import CartScreen from "../../screens/cart.screen";
import LoginScreen from "../../screens/login.screen";
import HomeScreen from "../../screens/home.screen";
import { EnvConfig } from "../../config/env/env.config";
import { AlertHandler } from "../../utils/alert.handler";

describe("[Smoke] Cart", () => {
  before(async () => {
    // Handle permission popup on first run
    await AlertHandler.allowPermissionIfPresent();

    // Pre-condition: user must be logged in
    await LoginScreen.waitForScreenLoaded();
    await LoginScreen.login(
      EnvConfig.testData.userEmail,
      EnvConfig.testData.userPassword,
    );
    await HomeScreen.waitForScreenLoaded();
  });

  it("[TC-501] should display empty cart state", async () => {
    // Navigate to cart (adjust to your app's navigation)
    await HomeScreen.tapSearchTab(); // or however you reach cart

    await CartScreen.waitForScreenLoaded();
    const isEmpty = await CartScreen.isEmptyStateVisible();
    expect(isEmpty).toBe(true);
  });

  it("[TC-502] should navigate to checkout from cart", async () => {
    await CartScreen.waitForScreenLoaded();
    await CartScreen.tapCheckout();
    // Assert next screen loaded...
  });
});
```

**Rules:**

- One `describe` block per spec file
- Test title format: `[TC-NNN] should {action} when {condition}`
- Use `before` / `beforeEach` for test pre-conditions (login, navigation)
- Each test must be independent: clean up or re-navigate in `beforeEach`
- Use `EnvConfig.testData` for credentials — never hardcode

---

## 4. Map to TestRail

Add the TestRail case ID as `[TC-NNN]` at the start of the `it()` title. The `TestRailReporter` will automatically pick this up and push results.

If a TestRail case does not exist yet, create it first in TestRail and use the assigned ID.

---

## 5. Verify Locally

```bash
# Run only the new spec
npx wdio config/wdio.android.conf.ts \
  --spec tests/specs/smoke/cart.spec.ts

# Run just one test case by title
npx wdio config/wdio.android.conf.ts \
  --spec tests/specs/smoke/cart.spec.ts \
  --mochaOpts.grep "TC-501"
```

Checklist before merging:

- [ ] Test passes locally on Android
- [ ] Test passes locally on iOS (if applicable)
- [ ] No hardcoded waits (`driver.pause`) without a comment explaining why
- [ ] Selectors use `~accessibilityId` where possible
- [ ] Test data uses `randomEmail()` or `EnvConfig.testData`, not hardcoded values
- [ ] TestRail case ID embedded in test title

---

## 6. Add to CI Smoke Suite (if critical)

The smoke suite picks up all specs under `tests/specs/smoke/` automatically. No configuration change needed.

To exclude a test from a specific suite, use tags via grep in the CI workflow or mark the spec as `xit()` (pending).

---

## Quick Reference — BaseScreen Methods

| Method                           | Description                                      |
| -------------------------------- | ------------------------------------------------ |
| `waitForDisplayed(sel, timeout)` | Wait for element to be visible                   |
| `waitForExist(sel, timeout)`     | Wait for element in DOM, not necessarily visible |
| `waitForEnabled(sel, timeout)`   | Wait for element to be interactive               |
| `waitForHidden(sel, timeout)`    | Wait for element to disappear                    |
| `tap(sel)`                       | Wait for element + click                         |
| `typeText(sel, text)`            | Clear field + enter text + hide keyboard         |
| `getText(sel)`                   | Get trimmed element text                         |
| `isVisible(sel, timeout)`        | Non-throwing visibility check                    |
| `scrollDown() / scrollUp()`      | Scroll the viewport                              |
| `scrollToElement(sel)`           | Scroll until element is visible                  |
| `longPress(sel, duration)`       | Long-press gesture                               |
| `waitForScreenLoaded()`          | Wait for `screenIdentifier` element              |

---

## Quick Reference — Utils

```ts
import { Gestures } from "../utils/gestures"; // swipe, drag
import { AlertHandler } from "../utils/alert.handler"; // OS popups
import { takeScreenshot } from "../utils/screenshot"; // manual screenshot
import { retry, randomEmail, isAndroid } from "../utils/helpers";
```
