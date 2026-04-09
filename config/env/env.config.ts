/**
 * Environment configuration loader.
 * Provides typed access to all env variables used across the framework.
 */

import * as dotenv from 'dotenv';
import * as path from 'path';

const ENV = process.env.TEST_ENV || 'dev';
dotenv.config({ path: path.resolve(__dirname, `.env.${ENV}`) });

function required(key: string): string {
  const value = process.env[key];
  if (!value) {
    throw new Error(`Required environment variable "${key}" is not set. Check config/env/.env.${ENV}`);
  }
  return value;
}

function optional(key: string, fallback: string): string {
  return process.env[key] ?? fallback;
}

export const EnvConfig = {
  env: ENV as 'dev' | 'staging',
  baseUrl: optional('BASE_URL', 'https://dev-api.example.com'),

  android: {
    deviceName: optional('ANDROID_DEVICE_NAME', 'emulator-5554'),
    platformVersion: optional('ANDROID_PLATFORM_VERSION', '13.0'),
    appPackage: optional('ANDROID_APP_PACKAGE', 'com.example.app'),
    appActivity: optional('ANDROID_APP_ACTIVITY', 'com.example.app.MainActivity'),
  },

  ios: {
    deviceName: optional('IOS_DEVICE_NAME', 'iPhone 15'),
    platformVersion: optional('IOS_PLATFORM_VERSION', '17.0'),
    udid: optional('IOS_UDID', 'auto'),
    bundleId: optional('IOS_BUNDLE_ID', 'com.example.app'),
    xcodeOrgId: optional('XCODE_ORG_ID', ''),
    xcodeSigningId: optional('XCODE_SIGNING_ID', 'iPhone Developer'),
  },

  testData: {
    userEmail: optional('TEST_USER_EMAIL', 'user@example.com'),
    userPassword: optional('TEST_USER_PASSWORD', 'password'),
    userPhone: optional('TEST_USER_PHONE', '+84900000001'),
  },

  testRail: {
    push: optional('TESTRAIL_PUSH', 'false') === 'true',
    host: optional('TESTRAIL_HOST', ''),
    user: optional('TESTRAIL_USER', ''),
    apiKey: optional('TESTRAIL_API_KEY', ''),
    projectId: parseInt(optional('TESTRAIL_PROJECT_ID', '1'), 10),
    suiteId: parseInt(optional('TESTRAIL_SUITE_ID', '1'), 10),
  },
} as const;
