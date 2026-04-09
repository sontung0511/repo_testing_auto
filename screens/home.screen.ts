/**
 * Home Screen Object
 *
 * Represents the main dashboard after successful login.
 *
 * TestRail mapping:
 *   TC-201: Home screen loads after login
 *   TC-202: Navigation tab bar is visible
 *   TC-203: User greeting/avatar displayed
 */

import BaseScreen from './base.screen';

const selectors = {
  screenTitle:      '~home-screen-title',
  welcomeMessage:   '~welcome-message',
  userAvatar:       '~user-avatar',
  // Bottom navigation
  homeTab:          '~home-tab',
  searchTab:        '~search-tab',
  profileTab:       '~profile-tab',
  notificationsTab: '~notifications-tab',
  // Quick actions
  primaryCTA:       '~primary-cta-button',
  // Logout (usually in profile menu)
  profileMenu:      '~profile-menu-button',
  logoutButton:     '~logout-button',
  // Notification badge
  notifBadge:       '~notification-badge',
} as const;

export class HomeScreen extends BaseScreen {
  protected get screenIdentifier(): string {
    return selectors.screenTitle;
  }

  // ─── Actions ───────────────────────────────────────────────────────────────

  async tapHomeTab(): Promise<void> {
    await this.tap(selectors.homeTab);
  }

  async tapSearchTab(): Promise<void> {
    await this.tap(selectors.searchTab);
  }

  async tapProfileTab(): Promise<void> {
    await this.tap(selectors.profileTab);
  }

  async tapNotificationsTab(): Promise<void> {
    await this.tap(selectors.notificationsTab);
  }

  async tapPrimaryCTA(): Promise<void> {
    await this.tap(selectors.primaryCTA);
  }

  async openProfileMenu(): Promise<void> {
    await this.tap(selectors.profileMenu);
  }

  async tapLogout(): Promise<void> {
    await this.openProfileMenu();
    await this.tap(selectors.logoutButton);
  }

  // ─── Assertions ────────────────────────────────────────────────────────────

  async getWelcomeMessage(): Promise<string> {
    return this.getText(selectors.welcomeMessage);
  }

  async isHomeTabActive(): Promise<boolean> {
    return this.isVisible(selectors.homeTab);
  }

  async isNavigationBarVisible(): Promise<boolean> {
    return (
      (await this.isVisible(selectors.homeTab)) &&
      (await this.isVisible(selectors.profileTab))
    );
  }

  async isNotificationBadgeVisible(): Promise<boolean> {
    return this.isVisible(selectors.notifBadge, 2000);
  }
}

export default new HomeScreen();
