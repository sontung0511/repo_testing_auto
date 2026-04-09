/**
 * TestRail Integration
 *
 * Pushes test results to TestRail after each run.
 * Activated when TESTRAIL_PUSH=true in the env config.
 *
 * TestRail result status codes:
 *   1 = Passed
 *   2 = Blocked
 *   3 = Untested
 *   4 = Retest
 *   5 = Failed
 *
 * Mapping convention:
 *   Embed the TestRail case ID in the test title as [TC-NNN].
 *   Example: it('[TC-102] should login with valid credentials', ...)
 */

import axios, { AxiosInstance } from 'axios';
import { EnvConfig } from '../config/env/env.config';

interface TestResult {
  case_id: number;
  status_id: 1 | 5;
  comment: string;
  elapsed?: string;
}

interface RunnerResults {
  passed: number;
  failed: number;
  specs?: Array<{
    title?: string;
    fullTitle?: string;
    duration?: number;
    error?: { message?: string };
  }>;
}

export class TestRailReporter {
  private client: AxiosInstance;
  private projectId: number;
  private suiteId: number;

  constructor() {
    const { host, user, apiKey, projectId, suiteId } = EnvConfig.testRail;
    this.projectId = projectId;
    this.suiteId   = suiteId;

    this.client = axios.create({
      baseURL: `${host}/index.php?/api/v2`,
      auth: { username: user, password: apiKey },
      headers: { 'Content-Type': 'application/json' },
      timeout: 30_000,
    });
  }

  // ─── Public API ──────────────────────────────────────────────────────────

  /**
   * Parse test results and push to TestRail.
   * Called from the onComplete hook in wdio.base.conf.ts.
   */
  async publishResults(runnerResults: RunnerResults): Promise<void> {
    try {
      const runId = await this.createTestRun();
      console.log(`[TestRail] Created run #${runId}`);

      const results = this.buildResults(runnerResults);
      if (results.length === 0) {
        console.log('[TestRail] No mapped test cases found. Skipping upload.');
        return;
      }

      await this.addResults(runId, results);
      console.log(`[TestRail] Uploaded ${results.length} result(s) to run #${runId}`);

      await this.closeRun(runId);
      console.log(`[TestRail] Run #${runId} closed.`);
    } catch (err) {
      // Never let TestRail failure break the CI job
      console.error('[TestRail] Failed to publish results:', (err as Error).message);
    }
  }

  // ─── Private helpers ─────────────────────────────────────────────────────

  private async createTestRun(): Promise<number> {
    const timestamp = new Date().toISOString().slice(0, 16).replace('T', ' ');
    const platform  = process.env.PLATFORM ?? 'All';
    const env       = EnvConfig.env;

    const response = await this.client.post(`/add_run/${this.projectId}`, {
      suite_id:    this.suiteId,
      name:        `[E2E] ${platform} — ${env} — ${timestamp}`,
      description: `Automated run triggered by CI/CD pipeline`,
      include_all: false,
      case_ids:    [], // populated dynamically based on mapped specs
    });

    return response.data.id as number;
  }

  private buildResults(runnerResults: RunnerResults): TestResult[] {
    const results: TestResult[] = [];
    const specs = runnerResults.specs ?? [];

    for (const spec of specs) {
      const title = spec.fullTitle ?? spec.title ?? '';
      const caseId = this.extractCaseId(title);
      if (!caseId) continue;

      const passed = !spec.error;
      results.push({
        case_id:   caseId,
        status_id: passed ? 1 : 5,
        comment:   passed
          ? 'Automated test passed.'
          : `Test failed: ${spec.error?.message ?? 'Unknown error'}`,
        elapsed:   spec.duration
          ? `${Math.ceil(spec.duration / 1000)}s`
          : undefined,
      });
    }
    return results;
  }

  /**
   * Extract TestRail case ID from test title.
   * Matches: [TC-123] or TC-123 or C123
   */
  private extractCaseId(title: string): number | null {
    const match =
      title.match(/\[TC-(\d+)\]/i) ??
      title.match(/\bTC-(\d+)\b/i)  ??
      title.match(/\bC(\d+)\b/);
    return match ? parseInt(match[1], 10) : null;
  }

  private async addResults(runId: number, results: TestResult[]): Promise<void> {
    await this.client.post(`/add_results_for_cases/${runId}`, { results });
  }

  private async closeRun(runId: number): Promise<void> {
    await this.client.post(`/close_run/${runId}`);
  }
}
