/**
 * General Helpers
 *
 * Miscellaneous utilities: retry logic, platform detection, deep links,
 * app state management, and random test-data generators.
 */

import { MAX_RETRIES, ANIMATION_PAUSE } from './constants';

// ─── Retry ─────────────────────────────────────────────────────────────────

/**
 * Retry an async action up to `retries` times with a delay between attempts.
 * Use sparingly — prefer fixing root causes over broad retries.
 */
export async function retry<T>(
  action: () => Promise<T>,
  retries: number = MAX_RETRIES,
  delayMs = 1000
): Promise<T> {
  let lastError: unknown;
  for (let attempt = 1; attempt <= retries; attempt++) {
    try {
      return await action();
    } catch (err) {
      lastError = err;
      if (attempt < retries) {
        console.warn(`Attempt ${attempt}/${retries} failed. Retrying in ${delayMs}ms…`);
        await driver.pause(delayMs);
      }
    }
  }
  throw lastError;
}

// ─── Platform ──────────────────────────────────────────────────────────────

export function isAndroid(): boolean {
  return driver.isAndroid;
}

export function isIOS(): boolean {
  return driver.isIOS;
}

export function getPlatform(): 'android' | 'ios' {
  return driver.isAndroid ? 'android' : 'ios';
}

// ─── App State ─────────────────────────────────────────────────────────────

// Appium-specific commands are not typed in WebdriverIO's type definitions.
// We use `driver.execute('mobile: ...')` which is the recommended approach
// for Appium 2 and properly handles cross-driver compatibility.
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const appiumDriver = driver as any;

/**
 * Restart the app without resetting app state
 * (equivalent to backgrounding and reopening).
 */
export async function restartApp(): Promise<void> {
  await appiumDriver.reloadSession();
  await driver.pause(ANIMATION_PAUSE);
}

/**
 * Close and reopen the app (terminates the process).
 */
export async function closeAndReopenApp(): Promise<void> {
  const caps = driver.capabilities as Record<string, string>;
  if (isAndroid()) {
    const pkg = caps['appium:appPackage'] ?? caps.appPackage;
    await driver.execute('mobile: terminateApp', { appId: pkg });
    await driver.pause(500);
    await driver.execute('mobile: activateApp', { appId: pkg });
    await driver.pause(1000);
  } else {
    const bundleId = caps['appium:bundleId'] ?? caps.bundleId;
    await driver.execute('mobile: terminateApp', { bundleId });
    await driver.pause(500);
    await driver.execute('mobile: activateApp', { bundleId });
    await driver.pause(1000);
  }
}

/**
 * Send the app to the background for a defined duration.
 */
export async function backgroundApp(seconds = 3): Promise<void> {
  await appiumDriver.background(seconds);
}

// ─── Deep Link ─────────────────────────────────────────────────────────────

/**
 * Open a deep link URL in the app.
 * Android: uses adb shell am start
 * iOS: uses deepLink capability
 */
export async function openDeepLink(url: string): Promise<void> {
  if (isAndroid()) {
    const caps = driver.capabilities as Record<string, string>;
    const pkg  = caps['appium:appPackage'] ?? caps.appPackage;
    await driver.execute('mobile: deepLink', { url, package: pkg });
  } else {
    await driver.execute('mobile: deepLink', { url, bundleId: (driver.capabilities as any).bundleId });
  }
  await driver.pause(ANIMATION_PAUSE);
}

// ─── Test Data Generators ──────────────────────────────────────────────────

export function randomEmail(prefix = 'test'): string {
  const ts = Date.now();
  return `${prefix}_${ts}@mailinator.com`;
}

export function randomString(length = 8): string {
  const chars = 'abcdefghijklmnopqrstuvwxyz0123456789';
  return Array.from({ length }, () => chars[Math.floor(Math.random() * chars.length)]).join('');
}

export function randomPhone(): string {
  const num = Math.floor(Math.random() * 9_000_000_000) + 1_000_000_000;
  return `+1${num}`;
}

// ─── Waiting ───────────────────────────────────────────────────────────────

/**
 * Wait until a condition function returns true.
 */
export async function waitUntil(
  condition: () => Promise<boolean>,
  timeout = 15_000,
  message = 'Condition not met within timeout'
): Promise<void> {
  await driver.waitUntil(condition, { timeout, interval: 500, timeoutMsg: message });
}
