/**
 * Onboarding Screen Object
 *
 * Covers the multi-step onboarding carousel shown to new users.
 *
 * TestRail mapping:
 *   TC-301: Onboarding screen shows on first launch
 *   TC-302: Can swipe through all slides
 *   TC-303: Skip button skips to login/home
 *   TC-304: Get Started navigates to signup
 */

import BaseScreen from './base.screen';

const selectors = {
  // Slide indicators
  slideIndicator:   '~onboarding-indicator',
  currentSlide:     '~onboarding-current-slide',
  // Navigation
  nextButton:       '~onboarding-next-button',
  skipButton:       '~onboarding-skip-button',
  getStartedButton: '~onboarding-get-started-button',
  // Slide content
  slideTitle:       '~onboarding-slide-title',
  slideDescription: '~onboarding-slide-description',
  slideImage:       '~onboarding-slide-image',
  // Container for swipe gestures
  slideContainer:   '~onboarding-slide-container',
} as const;

export class OnboardingScreen extends BaseScreen {
  protected get screenIdentifier(): string {
    return selectors.slideContainer;
  }

  // ─── Actions ───────────────────────────────────────────────────────────────

  async tapNext(): Promise<void> {
    await this.tap(selectors.nextButton);
  }

  async tapSkip(): Promise<void> {
    await this.tap(selectors.skipButton);
  }

  async tapGetStarted(): Promise<void> {
    await this.tap(selectors.getStartedButton);
  }

  /**
   * Swipe left to advance to the next slide (mimics user gesture).
   */
  async swipeToNextSlide(): Promise<void> {
    const { width, height } = await driver.getWindowSize();
    await driver.action('pointer')
      .move({ duration: 0, x: Math.round(width * 0.8), y: Math.round(height * 0.5) })
      .down({ button: 0 })
      .move({ duration: 400, x: Math.round(width * 0.2), y: Math.round(height * 0.5) })
      .up({ button: 0 })
      .perform();
    await driver.pause(300); // allow slide animation to complete
  }

  /**
   * Swipe right to go back to the previous slide.
   */
  async swipeToPreviousSlide(): Promise<void> {
    const { width, height } = await driver.getWindowSize();
    await driver.action('pointer')
      .move({ duration: 0, x: Math.round(width * 0.2), y: Math.round(height * 0.5) })
      .down({ button: 0 })
      .move({ duration: 400, x: Math.round(width * 0.8), y: Math.round(height * 0.5) })
      .up({ button: 0 })
      .perform();
    await driver.pause(300);
  }

  /**
   * Navigate through all slides using the Next button, then tap Get Started.
   */
  async completeOnboarding(totalSlides: number): Promise<void> {
    await this.waitForScreenLoaded();
    for (let i = 0; i < totalSlides - 1; i++) {
      await this.tapNext();
      await driver.pause(300);
    }
    await this.tapGetStarted();
  }

  // ─── Assertions ────────────────────────────────────────────────────────────

  async getCurrentSlideTitle(): Promise<string> {
    return this.getText(selectors.slideTitle);
  }

  async isSkipButtonVisible(): Promise<boolean> {
    return this.isVisible(selectors.skipButton, 2000);
  }

  async isGetStartedVisible(): Promise<boolean> {
    return this.isVisible(selectors.getStartedButton, 3000);
  }
}

export default new OnboardingScreen();
