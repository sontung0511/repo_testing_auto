/**
 * WebdriverIO Base Configuration
 * Shared settings for Android and iOS runs.
 * Platform-specific configs extend this via spread operator.
 */

import type { Options } from '@wdio/types';
import * as dotenv from 'dotenv';
import * as path from 'path';

// Load environment variables
const ENV = process.env.TEST_ENV || 'dev';
dotenv.config({ path: path.resolve(__dirname, `../config/env/.env.${ENV}`) });

export const baseConfig: Partial<Options.Testrunner> = {
  // ─── Runner ──────────────────────────────────────────────────────────────────
  runner: 'local',
  autoCompileOpts: {
    autoCompile: true,
    tsNodeOpts: {
      project: path.resolve(__dirname, '../tsconfig.json'),
      transpileOnly: true,
    },
  },

  // ─── Appium Server ───────────────────────────────────────────────────────────
  port: 4723,
  services: [
    [
      'appium',
      {
        args: {
          allowInsecure: ['chromedriver_autodownload'],
          relaxedSecurity: true,
        },
      },
    ],
  ],

  // ─── Test Files ──────────────────────────────────────────────────────────────
  specs: ['./tests/specs/**/*.spec.ts'],
  exclude: [],

  // ─── Suites ──────────────────────────────────────────────────────────────────
  suites: {
    smoke: ['./tests/specs/smoke/**/*.spec.ts'],
    regression: ['./tests/specs/regression/**/*.spec.ts'],
    critical: [
      './tests/specs/smoke/login.spec.ts',
      './tests/specs/smoke/onboarding.spec.ts',
    ],
  },

  // ─── Parallelism ─────────────────────────────────────────────────────────────
  maxInstances: 1,

  // ─── Framework ───────────────────────────────────────────────────────────────
  framework: 'mocha',
  mochaOpts: {
    ui: 'bdd',
    timeout: 60000,
    retries: 1,
  },

  // ─── Reporters ───────────────────────────────────────────────────────────────
  reporters: [
    'spec',
    [
      '@wdio/allure-reporter',
      {
        outputDir: './reports/allure-results',
        disableWebdriverStepsReporting: false,
        disableWebdriverScreenshotsReporting: false,
        useCucumberStepReporter: false,
      },
    ],
    [
      '@wdio/junit-reporter',
      {
        outputDir: './reports/junit',
        outputFileFormat: (options: { cid: string }) =>
          `results-${options.cid}.xml`,
      },
    ],
    [
      'wdio-html-nice-reporter',
      {
        outputDir: './reports/html',
        filename: 'report.html',
        reportTitle: 'Mobile E2E Test Report',
        linkScreenshots: true,
        showInBrowser: false,
        collapseTests: false,
        useOnAfterCommandForScreenshot: true,
      },
    ],
  ],

  // ─── Hooks ───────────────────────────────────────────────────────────────────
  before: async (_capabilities, _specs, browser) => {
    // Set implicit wait — rely on explicit waits in screen objects
    await browser.setTimeout({ implicit: 0, pageLoad: 30000, script: 30000 });
  },

  afterTest: async (test, _context, { error }) => {
    if (error) {
      const { takeScreenshot } = await import('../utils/screenshot');
      await takeScreenshot(`FAIL_${test.title.replace(/\s+/g, '_')}`);
    }
  },

  onComplete: async (_exitCode, _config, _capabilities, results) => {
    const pushToTestRail = process.env.TESTRAIL_PUSH === 'true';
    if (pushToTestRail) {
      const { TestRailReporter } = await import('../utils/testrail');
      const reporter = new TestRailReporter();
      await reporter.publishResults(results as any);
    }
  },
};
