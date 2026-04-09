/**
 * WebdriverIO Android Parallel Configuration
 * Runs tests across multiple Android emulators/devices simultaneously.
 */

import type { Options } from '@wdio/types';
import { baseConfig } from './wdio.base.conf';

export const config: Options.Testrunner = {
  ...baseConfig,

  maxInstances: 3,

  capabilities: [
    {
      platformName: 'Android',
      'appium:automationName': 'UiAutomator2',
      'appium:deviceName': 'emulator-5554',
      'appium:platformVersion': '13.0',
      'appium:appPackage': process.env.ANDROID_APP_PACKAGE || 'com.example.app',
      'appium:appActivity': process.env.ANDROID_APP_ACTIVITY || 'com.example.app.MainActivity',
      'appium:newCommandTimeout': 300,
      'appium:autoGrantPermissions': true,
    },
    {
      platformName: 'Android',
      'appium:automationName': 'UiAutomator2',
      'appium:deviceName': 'emulator-5556',
      'appium:platformVersion': '12.0',
      'appium:appPackage': process.env.ANDROID_APP_PACKAGE || 'com.example.app',
      'appium:appActivity': process.env.ANDROID_APP_ACTIVITY || 'com.example.app.MainActivity',
      'appium:newCommandTimeout': 300,
      'appium:autoGrantPermissions': true,
    },
  ],
} as Options.Testrunner;
