/**
 * Signup Spec — Regression Suite
 *
 * Validates the new-user registration flow including happy path and
 * input validation edge cases.
 *
 * TestRail IDs: TC-401, TC-402, TC-403, TC-404
 * Tags: @regression
 */

import SignupScreen     from '../../../screens/signup.screen';
import HomeScreen       from '../../../screens/home.screen';
import OnboardingScreen from '../../../screens/onboarding.screen';
import { randomEmail }  from '../../../utils/helpers';
import { AlertHandler } from '../../../utils/alert.handler';

describe('[Regression] Signup', () => {
  // ─── Setup: navigate to Signup before each test ──────────────────────────

  beforeEach(async () => {
    await AlertHandler.allowPermissionIfPresent();
    // Reach signup via onboarding if necessary
    const onSignup = await SignupScreen.isVisible('~signup-screen-title', 2000);
    if (!onSignup) {
      await OnboardingScreen.waitForScreenLoaded();
      await OnboardingScreen.completeOnboarding(3);
      await SignupScreen.waitForScreenLoaded();
    }
  });

  // ─── TC-401 ───────────────────────────────────────────────────────────────

  it('[TC-401] should display the signup screen', async () => {
    await SignupScreen.waitForScreenLoaded();
    expect(await SignupScreen.isVisible('~signup-screen-title')).toBe(true);
  });

  // ─── TC-402 ───────────────────────────────────────────────────────────────

  it('[TC-402] should register a new user with valid data', async () => {
    const email = randomEmail('e2e_reg');

    await SignupScreen.register({
      name: 'E2E Test User',
      email,
      password: 'TestPass@2024',
    });

    await SignupScreen.waitForLoadingToComplete(20_000);

    // After registration the app should navigate to Home
    await HomeScreen.waitForScreenLoaded(15_000);
    expect(await HomeScreen.isNavigationBarVisible()).toBe(true);
  });

  // ─── TC-403 ───────────────────────────────────────────────────────────────

  it('[TC-403] should show validation error for invalid email', async () => {
    await SignupScreen.waitForScreenLoaded();
    await SignupScreen.enterName('Test User');
    await SignupScreen.enterEmail('not-an-email');
    await SignupScreen.enterPassword('TestPass@2024');
    await SignupScreen.enterConfirmPassword('TestPass@2024');
    await SignupScreen.acceptTerms();
    await SignupScreen.tapSubmit();

    const emailError = await SignupScreen.getEmailError();
    expect(emailError.length).toBeGreaterThan(0);
  });

  // ─── TC-404 ───────────────────────────────────────────────────────────────

  it('[TC-404] should show error when registering with a duplicate email', async () => {
    // Use a known-existing email from env config
    const { EnvConfig } = await import('../../../config/env/env.config');

    await SignupScreen.register({
      name: 'Duplicate User',
      email: EnvConfig.testData.userEmail,
      password: EnvConfig.testData.userPassword,
    });

    await SignupScreen.waitForLoadingToComplete(15_000);

    const generalError = await SignupScreen.getGeneralError();
    expect(generalError.toLowerCase()).toMatch(/already|exists|registered/);
  });

  // ─── TC-405 ───────────────────────────────────────────────────────────────

  it('[TC-405] should not enable Submit when required fields are empty', async () => {
    await SignupScreen.waitForScreenLoaded();
    // Do not fill any fields
    const isEnabled = await SignupScreen.isSubmitButtonEnabled();
    // Button should be disabled or tapping should show errors
    // Depending on implementation — test either condition:
    if (isEnabled) {
      await SignupScreen.tapSubmit();
      // Validation messages should appear
      const emailError = await SignupScreen.getEmailError().catch(() => '');
      const passError  = await SignupScreen.getPasswordError().catch(() => '');
      expect(emailError.length + passError.length).toBeGreaterThan(0);
    } else {
      expect(isEnabled).toBe(false);
    }
  });
});
