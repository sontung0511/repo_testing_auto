/**
 * Base Screen (Page Object)
 *
 * All screen objects extend this class to inherit shared wait/interaction
 * helpers. Explicit waits are used throughout — never rely on implicit wait.
 */

import { DEFAULT_TIMEOUT, SHORT_TIMEOUT, LONG_TIMEOUT } from '../utils/constants';

export default class BaseScreen {
  // ─── Core Waits ────────────────────────────────────────────────────────────

  /**
   * Wait for an element to be displayed (visible on screen).
   * Throws a descriptive error if the timeout is exceeded.
   */
  async waitForDisplayed(
    selector: string,
    timeout: number = DEFAULT_TIMEOUT,
    message?: string
  ): Promise<WebdriverIO.Element> {
    const el = await $(selector);
    await el.waitForDisplayed({
      timeout,
      timeoutMsg: message ?? `Element "${selector}" was not displayed within ${timeout}ms`,
    });
    return el;
  }

  /**
   * Wait for an element to exist in the DOM/hierarchy (not necessarily visible).
   */
  async waitForExist(
    selector: string,
    timeout: number = DEFAULT_TIMEOUT,
    message?: string
  ): Promise<WebdriverIO.Element> {
    const el = await $(selector);
    await el.waitForExist({
      timeout,
      timeoutMsg: message ?? `Element "${selector}" did not exist within ${timeout}ms`,
    });
    return el;
  }

  /**
   * Wait until an element is enabled (interactive).
   */
  async waitForEnabled(
    selector: string,
    timeout: number = DEFAULT_TIMEOUT
  ): Promise<WebdriverIO.Element> {
    const el = await $(selector);
    await el.waitForEnabled({
      timeout,
      timeoutMsg: `Element "${selector}" was not enabled within ${timeout}ms`,
    });
    return el;
  }

  /**
   * Wait until an element disappears from the screen.
   */
  async waitForHidden(
    selector: string,
    timeout: number = DEFAULT_TIMEOUT
  ): Promise<void> {
    const el = await $(selector);
    await el.waitForDisplayed({
      timeout,
      reverse: true,
      timeoutMsg: `Element "${selector}" was still visible after ${timeout}ms`,
    });
  }

  // ─── Interactions ──────────────────────────────────────────────────────────

  /**
   * Safe tap/click: waits for the element to be displayed and enabled first.
   */
  async tap(selector: string, timeout: number = DEFAULT_TIMEOUT): Promise<void> {
    const el = await this.waitForDisplayed(selector, timeout);
    await el.waitForEnabled({ timeout, timeoutMsg: `"${selector}" not enabled for tap` });
    await el.click();
  }

  /**
   * Clear field then type text. Uses setValue for Appium compatibility.
   */
  async typeText(selector: string, text: string, timeout: number = DEFAULT_TIMEOUT): Promise<void> {
    const el = await this.waitForDisplayed(selector, timeout);
    await el.clearValue();
    await el.setValue(text);
    // Dismiss keyboard on iOS
    await this.hideKeyboard();
  }

  /**
   * Get trimmed text content of an element.
   */
  async getText(selector: string, timeout: number = DEFAULT_TIMEOUT): Promise<string> {
    const el = await this.waitForDisplayed(selector, timeout);
    return (await el.getText()).trim();
  }

  /**
   * Check if an element is currently displayed without throwing on absence.
   */
  async isVisible(selector: string, timeout: number = SHORT_TIMEOUT): Promise<boolean> {
    try {
      const el = await $(selector);
      return await el.isDisplayed();
    } catch {
      return false;
    }
  }

  /**
   * Check if an element exists (in DOM/hierarchy) without asserting.
   */
  async isExisting(selector: string): Promise<boolean> {
    try {
      const el = await $(selector);
      return await el.isExisting();
    } catch {
      return false;
    }
  }

  // ─── Keyboard ──────────────────────────────────────────────────────────────

  async hideKeyboard(): Promise<void> {
    try {
      const isShown = await driver.isKeyboardShown();
      if (isShown) {
        await driver.hideKeyboard();
      }
    } catch {
      // Keyboard not present — no-op
    }
  }

  // ─── Screen verification ──────────────────────────────────────────────────

  /**
   * Assert that this screen's unique identifier element is displayed.
   * Override `screenIdentifier` in each subclass.
   */
  async waitForScreenLoaded(timeout: number = DEFAULT_TIMEOUT): Promise<void> {
    if (!this.screenIdentifier) {
      throw new Error(`${this.constructor.name}: screenIdentifier is not defined`);
    }
    await this.waitForDisplayed(this.screenIdentifier, timeout,
      `${this.constructor.name} did not load within ${timeout}ms`);
  }

  /** Unique element selector that confirms this screen is active. Override in subclass. */
  protected get screenIdentifier(): string {
    return '';
  }

  // ─── Scroll ───────────────────────────────────────────────────────────────

  /**
   * Scroll down one viewport height.
   */
  async scrollDown(amount = 0.5): Promise<void> {
    const { width, height } = await driver.getWindowSize();
    await driver.action('pointer')
      .move({ duration: 0, x: Math.round(width / 2), y: Math.round(height * 0.7) })
      .down({ button: 0 })
      .move({ duration: 500, x: Math.round(width / 2), y: Math.round(height * (0.7 - amount)) })
      .up({ button: 0 })
      .perform();
  }

  /**
   * Scroll up one viewport height.
   */
  async scrollUp(amount = 0.5): Promise<void> {
    const { width, height } = await driver.getWindowSize();
    await driver.action('pointer')
      .move({ duration: 0, x: Math.round(width / 2), y: Math.round(height * 0.3) })
      .down({ button: 0 })
      .move({ duration: 500, x: Math.round(width / 2), y: Math.round(height * (0.3 + amount)) })
      .up({ button: 0 })
      .perform();
  }

  /**
   * Scroll until the given selector is visible (max `maxScrolls` attempts).
   */
  async scrollToElement(selector: string, maxScrolls = 8): Promise<WebdriverIO.Element> {
    for (let i = 0; i < maxScrolls; i++) {
      if (await this.isVisible(selector, 1000)) {
        return $(selector);
      }
      await this.scrollDown(0.3);
    }
    throw new Error(`Could not find element "${selector}" after ${maxScrolls} scrolls`);
  }

  // ─── Long press ───────────────────────────────────────────────────────────

  async longPress(selector: string, duration = 2000): Promise<void> {
    const el = await this.waitForDisplayed(selector);
    const { x, y } = await el.getLocation();
    const { width, height } = await el.getSize();
    await driver.action('pointer')
      .move({ duration: 0, x: x + width / 2, y: y + height / 2 })
      .down({ button: 0 })
      .pause(duration)
      .up({ button: 0 })
      .perform();
  }
}
