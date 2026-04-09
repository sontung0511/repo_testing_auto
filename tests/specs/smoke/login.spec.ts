/**
 * Login Spec — Smoke Suite
 *
 * Critical path: user can open the app and log in with valid credentials.
 *
 * TestRail IDs: TC-101, TC-102, TC-103
 * Tags: @smoke @critical
 */

import LoginScreen  from '../../../screens/login.screen';
import HomeScreen   from '../../../screens/home.screen';
import { EnvConfig } from '../../../config/env/env.config';
import { AlertHandler } from '../../../utils/alert.handler';
import { takeScreenshot } from '../../../utils/screenshot';

describe('[Smoke] Login', () => {
  // ─── Setup ────────────────────────────────────────────────────────────────

  before(async () => {
    // Handle any permission popup that may appear on first launch
    await AlertHandler.allowPermissionIfPresent();
  });

  // ─── TC-101 ───────────────────────────────────────────────────────────────

  it('[TC-101] should display the login screen on app launch', async () => {
    await LoginScreen.waitForScreenLoaded();
    expect(await LoginScreen.isVisible('~login-screen-title')).toBe(true);
  });

  // ─── TC-102 ───────────────────────────────────────────────────────────────

  it('[TC-102] should log in successfully with valid credentials', async () => {
    await LoginScreen.waitForScreenLoaded();

    await LoginScreen.login(
      EnvConfig.testData.userEmail,
      EnvConfig.testData.userPassword
    );

    await LoginScreen.waitForLoadingToComplete();

    // Assert we landed on Home screen
    await HomeScreen.waitForScreenLoaded();
    const isNavVisible = await HomeScreen.isNavigationBarVisible();
    expect(isNavVisible).toBe(true);
  });

  // ─── TC-103 ───────────────────────────────────────────────────────────────

  it('[TC-103] should show an error message with wrong password', async () => {
    // Ensure we are on login screen (re-launch or navigate back)
    await LoginScreen.waitForScreenLoaded();

    await LoginScreen.login(EnvConfig.testData.userEmail, 'WrongPass!999');
    await LoginScreen.waitForLoadingToComplete(8000);

    const isError = await LoginScreen.isErrorMessageDisplayed();
    expect(isError).toBe(true);

    const errorText = await LoginScreen.getErrorMessage();
    expect(errorText.toLowerCase()).toContain('invalid');
  });

  // ─── TC-104 ───────────────────────────────────────────────────────────────

  it('[TC-104] login button should be visible and tappable', async () => {
    await LoginScreen.waitForScreenLoaded();
    const enabled = await LoginScreen.isLoginButtonEnabled();
    expect(enabled).toBe(true);
  });
});
