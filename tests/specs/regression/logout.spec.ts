/**
 * Logout Spec — Regression Suite
 *
 * Verifies that an authenticated user can log out and is redirected
 * back to the login screen.
 *
 * TestRail IDs: TC-201, TC-202
 * Tags: @regression
 */

import LoginScreen  from '../../../screens/login.screen';
import HomeScreen   from '../../../screens/home.screen';
import { EnvConfig } from '../../../config/env/env.config';
import { AlertHandler } from '../../../utils/alert.handler';

describe('[Regression] Logout', () => {
  // ─── Setup: ensure user is logged in before each test ────────────────────

  beforeEach(async () => {
    await AlertHandler.allowPermissionIfPresent();
    // Login if not already on Home screen
    const onHome = await HomeScreen.isVisible('~home-screen-title', 3000);
    if (!onHome) {
      await LoginScreen.waitForScreenLoaded();
      await LoginScreen.login(
        EnvConfig.testData.userEmail,
        EnvConfig.testData.userPassword
      );
      await LoginScreen.waitForLoadingToComplete();
      await HomeScreen.waitForScreenLoaded();
    }
  });

  // ─── TC-201 ───────────────────────────────────────────────────────────────

  it('[TC-201] should log out and return to the login screen', async () => {
    await HomeScreen.tapLogout();

    // Handle "Are you sure?" confirm dialog if present
    await AlertHandler.acceptAlert();

    await LoginScreen.waitForScreenLoaded(15_000);
    expect(await LoginScreen.isVisible('~login-screen-title')).toBe(true);
  });

  // ─── TC-202 ───────────────────────────────────────────────────────────────

  it('[TC-202] should not be able to go back to Home after logout', async () => {
    await HomeScreen.tapLogout();
    await AlertHandler.acceptAlert();
    await LoginScreen.waitForScreenLoaded(15_000);

    // Press Android back button (no-op on iOS)
    if (driver.isAndroid) {
      await driver.back();
    }

    // Should still be on Login screen
    const stillOnLogin = await LoginScreen.isVisible('~login-screen-title', 3000);
    expect(stillOnLogin).toBe(true);
  });
});
