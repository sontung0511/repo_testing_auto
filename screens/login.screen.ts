/**
 * Login Screen Object
 *
 * Locators use accessibility id (testID) as the primary strategy.
 * XPath is used only as a fallback.
 *
 * TestRail mapping:
 *   TC-101: Verify login screen loads
 *   TC-102: Successful login with valid credentials
 *   TC-103: Login fails with wrong password
 */

import BaseScreen from './base.screen';

// Selectors — prefer ~accessibilityId, then id:, then xpath as last resort
const selectors = {
  emailInput:       '~email-input',
  passwordInput:    '~password-input',
  loginButton:      '~login-button',
  forgotPassword:   '~forgot-password-link',
  errorMessage:     '~login-error-message',
  signupLink:       '~signup-link',
  screenTitle:      '~login-screen-title',
  // Social login
  googleLoginBtn:   '~google-login-button',
  appleLoginBtn:    '~apple-login-button',
  // Loading state
  loadingIndicator: '~loading-indicator',
} as const;

export class LoginScreen extends BaseScreen {
  protected get screenIdentifier(): string {
    return selectors.screenTitle;
  }

  // ─── Actions ───────────────────────────────────────────────────────────────

  async enterEmail(email: string): Promise<void> {
    await this.typeText(selectors.emailInput, email);
  }

  async enterPassword(password: string): Promise<void> {
    await this.typeText(selectors.passwordInput, password);
  }

  async tapLoginButton(): Promise<void> {
    await this.tap(selectors.loginButton);
  }

  async tapForgotPassword(): Promise<void> {
    await this.tap(selectors.forgotPassword);
  }

  async tapSignupLink(): Promise<void> {
    await this.tap(selectors.signupLink);
  }

  async tapGoogleLogin(): Promise<void> {
    await this.tap(selectors.googleLoginBtn);
  }

  /**
   * Full login flow helper: enter credentials and submit.
   */
  async login(email: string, password: string): Promise<void> {
    await this.waitForScreenLoaded();
    await this.enterEmail(email);
    await this.enterPassword(password);
    await this.tapLoginButton();
  }

  // ─── Assertions ────────────────────────────────────────────────────────────

  async getErrorMessage(): Promise<string> {
    return this.getText(selectors.errorMessage, 5000);
  }

  async isErrorMessageDisplayed(): Promise<boolean> {
    return this.isVisible(selectors.errorMessage, 3000);
  }

  async waitForLoadingToComplete(timeout = 10000): Promise<void> {
    await this.waitForHidden(selectors.loadingIndicator, timeout);
  }

  async isLoginButtonEnabled(): Promise<boolean> {
    const el = await $(selectors.loginButton);
    return el.isEnabled();
  }
}

export default new LoginScreen();
