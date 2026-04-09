/**
 * Screenshot Utility
 *
 * Captures and saves screenshots to reports/screenshots/.
 * Called automatically by the afterTest hook on failure,
 * and available for manual capture in test steps.
 */

import * as fs from 'fs';
import * as path from 'path';

const SCREENSHOTS_DIR = path.resolve(process.cwd(), 'reports', 'screenshots');

function ensureDir(dir: string): void {
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
}

/**
 * Capture a screenshot and save it with a timestamp-based filename.
 * @param name  — human-readable label, e.g. "FAIL_login_with_wrong_password"
 * @returns     — absolute path to the saved PNG file
 */
export async function takeScreenshot(name: string): Promise<string> {
  ensureDir(SCREENSHOTS_DIR);

  const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
  const safeName  = name.replace(/[^a-zA-Z0-9_\-]/g, '_');
  const filename  = `${safeName}_${timestamp}.png`;
  const filePath  = path.join(SCREENSHOTS_DIR, filename);

  await driver.saveScreenshot(filePath);
  console.log(`Screenshot saved: ${filePath}`);
  return filePath;
}

/**
 * Attach a screenshot to the Allure report for the current test step.
 * Requires @wdio/allure-reporter.
 */
export async function attachScreenshotToReport(name: string): Promise<void> {
  const filePath = await takeScreenshot(name);
  try {
    const allure = await import('@wdio/allure-reporter');
    allure.default.addAttachment(name, fs.readFileSync(filePath), 'image/png');
  } catch {
    // allure-reporter not installed — screenshot still written to disk
  }
}
