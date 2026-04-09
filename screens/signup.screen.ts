/**
 * Signup Screen Object
 *
 * TestRail mapping:
 *   TC-401: Signup screen loads from onboarding
 *   TC-402: Successful registration
 *   TC-403: Validation errors shown for invalid input
 *   TC-404: Duplicate email shows error
 */

import BaseScreen from './base.screen';

const selectors = {
  screenTitle:        '~signup-screen-title',
  nameInput:          '~signup-name-input',
  emailInput:         '~signup-email-input',
  phoneInput:         '~signup-phone-input',
  passwordInput:      '~signup-password-input',
  confirmPasswordInput: '~signup-confirm-password-input',
  termsCheckbox:      '~signup-terms-checkbox',
  submitButton:       '~signup-submit-button',
  loginLink:          '~signup-login-link',
  // Validation messages
  nameError:          '~signup-name-error',
  emailError:         '~signup-email-error',
  passwordError:      '~signup-password-error',
  generalError:       '~signup-general-error',
  // Loading
  loadingIndicator:   '~signup-loading',
} as const;

export class SignupScreen extends BaseScreen {
  protected get screenIdentifier(): string {
    return selectors.screenTitle;
  }

  // ─── Actions ───────────────────────────────────────────────────────────────

  async enterName(name: string): Promise<void> {
    await this.typeText(selectors.nameInput, name);
  }

  async enterEmail(email: string): Promise<void> {
    await this.typeText(selectors.emailInput, email);
  }

  async enterPhone(phone: string): Promise<void> {
    await this.typeText(selectors.phoneInput, phone);
  }

  async enterPassword(password: string): Promise<void> {
    await this.typeText(selectors.passwordInput, password);
  }

  async enterConfirmPassword(password: string): Promise<void> {
    await this.typeText(selectors.confirmPasswordInput, password);
  }

  async acceptTerms(): Promise<void> {
    const checkbox = await $(selectors.termsCheckbox);
    const checked = await checkbox.getAttribute('checked');
    if (checked !== 'true') {
      await this.tap(selectors.termsCheckbox);
    }
  }

  async tapSubmit(): Promise<void> {
    await this.tap(selectors.submitButton);
  }

  async tapLoginLink(): Promise<void> {
    await this.tap(selectors.loginLink);
  }

  /**
   * Full registration flow helper.
   */
  async register(data: {
    name: string;
    email: string;
    phone?: string;
    password: string;
  }): Promise<void> {
    await this.waitForScreenLoaded();
    await this.enterName(data.name);
    await this.enterEmail(data.email);
    if (data.phone) await this.enterPhone(data.phone);
    await this.enterPassword(data.password);
    await this.enterConfirmPassword(data.password);
    await this.acceptTerms();
    await this.tapSubmit();
  }

  // ─── Assertions ────────────────────────────────────────────────────────────

  async getEmailError(): Promise<string> {
    return this.getText(selectors.emailError, 5000);
  }

  async getPasswordError(): Promise<string> {
    return this.getText(selectors.passwordError, 5000);
  }

  async getGeneralError(): Promise<string> {
    return this.getText(selectors.generalError, 5000);
  }

  async isSubmitButtonEnabled(): Promise<boolean> {
    const el = await $(selectors.submitButton);
    return el.isEnabled();
  }

  async waitForLoadingToComplete(timeout = 15000): Promise<void> {
    await this.waitForHidden(selectors.loadingIndicator, timeout);
  }
}

export default new SignupScreen();
