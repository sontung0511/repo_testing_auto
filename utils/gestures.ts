/**
 * Gesture Utilities
 *
 * Cross-platform swipe, scroll, and drag helpers used by screen objects
 * and test specs. All coordinates are computed from viewport percentages
 * to remain device-resolution agnostic.
 */

export const Gestures = {
  // ─── Swipe ───────────────────────────────────────────────────────────────

  async swipeLeft(duration = 400): Promise<void> {
    const { width, height } = await driver.getWindowSize();
    await driver.action('pointer')
      .move({ duration: 0, x: Math.round(width * 0.8), y: Math.round(height * 0.5) })
      .down({ button: 0 })
      .move({ duration, x: Math.round(width * 0.2), y: Math.round(height * 0.5) })
      .up({ button: 0 })
      .perform();
  },

  async swipeRight(duration = 400): Promise<void> {
    const { width, height } = await driver.getWindowSize();
    await driver.action('pointer')
      .move({ duration: 0, x: Math.round(width * 0.2), y: Math.round(height * 0.5) })
      .down({ button: 0 })
      .move({ duration, x: Math.round(width * 0.8), y: Math.round(height * 0.5) })
      .up({ button: 0 })
      .perform();
  },

  async swipeUp(amount = 0.5, duration = 500): Promise<void> {
    const { width, height } = await driver.getWindowSize();
    const startY = Math.round(height * 0.7);
    const endY   = Math.round(height * (0.7 - amount));
    await driver.action('pointer')
      .move({ duration: 0, x: Math.round(width / 2), y: startY })
      .down({ button: 0 })
      .move({ duration, x: Math.round(width / 2), y: endY })
      .up({ button: 0 })
      .perform();
  },

  async swipeDown(amount = 0.5, duration = 500): Promise<void> {
    const { width, height } = await driver.getWindowSize();
    const startY = Math.round(height * 0.3);
    const endY   = Math.round(height * (0.3 + amount));
    await driver.action('pointer')
      .move({ duration: 0, x: Math.round(width / 2), y: startY })
      .down({ button: 0 })
      .move({ duration, x: Math.round(width / 2), y: endY })
      .up({ button: 0 })
      .perform();
  },

  // ─── Pull-to-refresh ─────────────────────────────────────────────────────

  async pullToRefresh(): Promise<void> {
    await Gestures.swipeDown(0.6, 600);
    await driver.pause(1500); // wait for refresh spinner to complete
  },

  // ─── Scroll to element ───────────────────────────────────────────────────

  /**
   * Scroll down until the element with the given selector is displayed.
   * Throws if element is not found within `maxScrolls` attempts.
   */
  async scrollDownToElement(selector: string, maxScrolls = 10): Promise<WebdriverIO.Element> {
    for (let i = 0; i < maxScrolls; i++) {
      try {
        const el = await $(selector);
        if (await el.isDisplayed()) return el;
      } catch { /* continue */ }
      await Gestures.swipeUp(0.3, 400);
    }
    throw new Error(`Element "${selector}" not found after ${maxScrolls} scroll(s)`);
  },

  /**
   * Scroll up until the element with the given selector is displayed.
   */
  async scrollUpToElement(selector: string, maxScrolls = 10): Promise<WebdriverIO.Element> {
    for (let i = 0; i < maxScrolls; i++) {
      try {
        const el = await $(selector);
        if (await el.isDisplayed()) return el;
      } catch { /* continue */ }
      await Gestures.swipeDown(0.3, 400);
    }
    throw new Error(`Element "${selector}" not found after ${maxScrolls} scroll(s)`);
  },

  // ─── Drag & Drop ─────────────────────────────────────────────────────────

  /**
   * Drag from one element to another.
   */
  async dragAndDrop(
    sourceSelector: string,
    targetSelector: string,
    duration = 1000
  ): Promise<void> {
    const source = await $(sourceSelector);
    const target = await $(targetSelector);
    const srcLoc  = await source.getLocation();
    const srcSize = await source.getSize();
    const tgtLoc  = await target.getLocation();
    const tgtSize = await target.getSize();

    await driver.action('pointer')
      .move({
        duration: 0,
        x: Math.round(srcLoc.x + srcSize.width / 2),
        y: Math.round(srcLoc.y + srcSize.height / 2),
      })
      .down({ button: 0 })
      .pause(500) // hold before drag
      .move({
        duration,
        x: Math.round(tgtLoc.x + tgtSize.width / 2),
        y: Math.round(tgtLoc.y + tgtSize.height / 2),
      })
      .up({ button: 0 })
      .perform();
  },

  // ─── Pinch / Zoom ────────────────────────────────────────────────────────

  async pinchToZoomOut(): Promise<void> {
    const { width, height } = await driver.getWindowSize();
    const cx = Math.round(width / 2);
    const cy = Math.round(height / 2);
    await driver.performActions([
      {
        type: 'pointer',
        id: 'finger1',
        parameters: { pointerType: 'touch' },
        actions: [
          { type: 'pointerMove', duration: 0, x: cx - 50, y: cy },
          { type: 'pointerDown', button: 0 },
          { type: 'pointerMove', duration: 600, x: cx - 20, y: cy },
          { type: 'pointerUp', button: 0 },
        ],
      },
      {
        type: 'pointer',
        id: 'finger2',
        parameters: { pointerType: 'touch' },
        actions: [
          { type: 'pointerMove', duration: 0, x: cx + 50, y: cy },
          { type: 'pointerDown', button: 0 },
          { type: 'pointerMove', duration: 600, x: cx + 20, y: cy },
          { type: 'pointerUp', button: 0 },
        ],
      },
    ]);
  },
};
