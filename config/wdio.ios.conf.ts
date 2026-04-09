/**
 * WebdriverIO iOS Configuration
 * Extends base config with iOS-specific Appium capabilities.
 */

import type { Options } from '@wdio/types';
import { baseConfig } from './wdio.base.conf';
import * as dotenv from 'dotenv';
import * as path from 'path';

const ENV = process.env.TEST_ENV || 'dev';
dotenv.config({ path: path.resolve(__dirname, `../config/env/.env.${ENV}`) });

// ─── iOS Capabilities ────────────────────────────────────────────────────────
// Using Record to support Appium W3C vendor-prefix capabilities (appium:*)
const iosCapabilities: WebdriverIO.Capabilities & Record<string, unknown> = {
  platformName: 'iOS',
  'appium:automationName': 'XCUITest',
  'appium:deviceName': process.env.IOS_DEVICE_NAME || 'iPhone 15',
  'appium:platformVersion': process.env.IOS_PLATFORM_VERSION || '17.0',
  'appium:udid': process.env.IOS_UDID || 'auto',

  // App under test — use bundleId for installed apps or 'appium:app' for .app/.ipa
  'appium:bundleId': process.env.IOS_BUNDLE_ID || 'com.example.app',

  // Uncomment for simulator build install:
  // 'appium:app': path.resolve(__dirname, '../build/MyApp.app'),

  // ─── Xcode / signing ────────────────────────────────────────────────────────
  'appium:xcodeOrgId': process.env.XCODE_ORG_ID,
  'appium:xcodeSigningId': process.env.XCODE_SIGNING_ID || 'iPhone Developer',

  // ─── Stability settings ──────────────────────────────────────────────────────
  'appium:newCommandTimeout': 300,
  'appium:autoAcceptAlerts': false,   // handled manually via utils/alert.handler
  'appium:fullReset': false,
  'appium:noReset': true,
  'appium:wdaLaunchTimeout': 120000,
  'appium:wdaConnectionTimeout': 120000,
  'appium:commandTimeouts': {
    default: 60000,
    findElement: 10000,
    findElements: 10000,
  },
  'appium:shouldTerminateApp': true,
  'appium:resetOnSessionStartOnly': true,
  'appium:usePrebuiltWDA': process.env.CI === 'true',
};

export const config: Options.Testrunner = {
  ...baseConfig,

  capabilities: [iosCapabilities],
} as Options.Testrunner;
