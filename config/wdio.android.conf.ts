/**
 * WebdriverIO Android Configuration
 * Extends base config with Android-specific Appium capabilities.
 */

import type { Options } from '@wdio/types';
import { baseConfig } from './wdio.base.conf';
import * as dotenv from 'dotenv';
import * as path from 'path';

const ENV = process.env.TEST_ENV || 'dev';
dotenv.config({ path: path.resolve(__dirname, `../config/env/.env.${ENV}`) });

// ─── Android Capabilities ───────────────────────────────────────────────────
// Using Record to support Appium W3C vendor-prefix capabilities (appium:*)
const androidCapabilities: WebdriverIO.Capabilities & Record<string, unknown> = {
  platformName: 'Android',
  'appium:automationName': 'UiAutomator2',
  'appium:deviceName': process.env.ANDROID_DEVICE_NAME || 'emulator-5554',
  'appium:platformVersion': process.env.ANDROID_PLATFORM_VERSION || '13.0',

  // App under test — use either appPackage/appActivity (for installed app)
  // or 'appium:app' with an absolute APK path for fresh install.
  'appium:appPackage': process.env.ANDROID_APP_PACKAGE || 'com.example.app',
  'appium:appActivity': process.env.ANDROID_APP_ACTIVITY || 'com.example.app.MainActivity',

  // Uncomment to install APK before test run:
  // 'appium:app': path.resolve(__dirname, '../build/app-debug.apk'),

  // ─── Stability settings ───────────────────────────────────────────────────
  'appium:newCommandTimeout': 300,
  'appium:autoGrantPermissions': true,
  'appium:fullReset': false,
  'appium:noReset': true,
  'appium:ignoreHiddenApiPolicyError': true,
  'appium:uiautomator2ServerLaunchTimeout': 60000,
  'appium:adbExecTimeout': 60000,
  'appium:skipServerInstallation': false,

  // ─── Locator / element wait ───────────────────────────────────────────────
  'appium:waitForIdleTimeout': 0,
  'appium:shouldTerminateApp': true,
};

export const config: Options.Testrunner = {
  ...baseConfig,

  // Override spec reporter label
  capabilities: [androidCapabilities],

  // Android-specific reporters title
  reporters: [
    ...(Array.isArray(baseConfig.reporters) ? baseConfig.reporters : []),
  ],
} as Options.Testrunner;
