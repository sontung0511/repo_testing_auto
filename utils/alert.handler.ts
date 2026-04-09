/**
 * Alert & Permission Popup Handler
 *
 * Native alert dialogs and OS-level permission popups require special handling
 * on both Android and iOS. This utility wraps them into reliable, race-condition-
 * safe helpers.
 */

import { SHORT_TIMEOUT } from './constants';

export const AlertHandler = {
  // ─── Native Alerts ──────────────────────────────────────────────────────

  /**
   * Accept the currently active native alert (OK / Allow).
   * No-op when no alert is present to avoid breaking test flow.
   */
  async acceptAlert(): Promise<void> {
    try {
      await driver.waitUntil(
        async () => {
          try {
            await driver.getAlertText();
            return true;
          } catch {
            return false;
          }
        },
        { timeout: SHORT_TIMEOUT, interval: 500, timeoutMsg: 'No alert appeared' }
      );
      await driver.acceptAlert();
    } catch {
      // No alert present — safe to continue
    }
  },

  /**
   * Dismiss the currently active native alert (Cancel / Deny).
   */
  async dismissAlert(): Promise<void> {
    try {
      await driver.waitUntil(
        async () => {
          try {
            await driver.getAlertText();
            return true;
          } catch {
            return false;
          }
        },
        { timeout: SHORT_TIMEOUT, interval: 500, timeoutMsg: 'No alert appeared' }
      );
      await driver.dismissAlert();
    } catch {
      // No alert present — safe to continue
    }
  },

  /**
   * Get text of the currently displayed alert, or null if none.
   */
  async getAlertText(): Promise<string | null> {
    try {
      return await driver.getAlertText();
    } catch {
      return null;
    }
  },

  // ─── OS Permission Popups ────────────────────────────────────────────────

  /**
   * Handle iOS/Android permission dialogs (camera, location, notifications, etc.)
   * by tapping the "Allow" or "While Using" button if present.
   */
  async allowPermissionIfPresent(): Promise<void> {
    const isAndroid = driver.isAndroid;
    const isIOS     = driver.isIOS;

    if (isAndroid) {
      await AlertHandler._handleAndroidPermission();
    } else if (isIOS) {
      await AlertHandler._handleIOSPermission();
    }
  },

  async denyPermissionIfPresent(): Promise<void> {
    const isAndroid = driver.isAndroid;
    const isIOS     = driver.isIOS;

    if (isAndroid) {
      await AlertHandler._handleAndroidPermissionDeny();
    } else if (isIOS) {
      await AlertHandler._handleIOSPermissionDeny();
    }
  },

  // ─── Android internals ──────────────────────────────────────────────────

  async _handleAndroidPermission(): Promise<void> {
    const allowSelectors = [
      'id=com.android.permissioncontroller:id/permission_allow_button',
      'id=com.android.permissioncontroller:id/permission_allow_foreground_only_button',
      '//android.widget.Button[@text="Allow"]',
      '//android.widget.Button[@text="ALLOW"]',
      '//android.widget.Button[@text="While using the app"]',
    ];
    for (const sel of allowSelectors) {
      try {
        const el = await $(sel);
        if (await el.isDisplayed()) {
          await el.click();
          return;
        }
      } catch { /* selector not found */ }
    }
  },

  async _handleAndroidPermissionDeny(): Promise<void> {
    const denySelectors = [
      'id=com.android.permissioncontroller:id/permission_deny_button',
      '//android.widget.Button[@text="Deny"]',
      '//android.widget.Button[@text="DENY"]',
      '//android.widget.Button[@text="Don\'t allow"]',
    ];
    for (const sel of denySelectors) {
      try {
        const el = await $(sel);
        if (await el.isDisplayed()) {
          await el.click();
          return;
        }
      } catch { /* selector not found */ }
    }
  },

  // ─── iOS internals ──────────────────────────────────────────────────────

  async _handleIOSPermission(): Promise<void> {
    // Try native alert first
    try {
      const text = await driver.getAlertText();
      if (text) {
        await driver.acceptAlert();
        return;
      }
    } catch { /* no system alert */ }

    const allowSelectors = [
      '~Allow',
      '~Allow While Using App',
      '~OK',
    ];
    for (const sel of allowSelectors) {
      try {
        const el = await $(sel);
        if (await el.isDisplayed()) {
          await el.click();
          return;
        }
      } catch { /* selector not found */ }
    }
  },

  async _handleIOSPermissionDeny(): Promise<void> {
    try {
      const text = await driver.getAlertText();
      if (text) {
        await driver.dismissAlert();
        return;
      }
    } catch { /* no system alert */ }

    const denySelectors = ["~Don't Allow", '~Deny', '~Cancel'];
    for (const sel of denySelectors) {
      try {
        const el = await $(sel);
        if (await el.isDisplayed()) {
          await el.click();
          return;
        }
      } catch { /* selector not found */ }
    }
  },
};
