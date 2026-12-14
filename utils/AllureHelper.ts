import * as allure from 'allure-js-commons';
import { ContentType, Severity } from 'allure-js-commons';
import type { TestInfo } from '@playwright/test';
import caseCatalog from '../test-data/allure-test-cases.json';

export type AllureSeverity = 'blocker' | 'critical' | 'normal' | 'minor' | 'trivial';
export type TestPriority = 'P0' | 'P1' | 'P2' | 'P3';

type CaseMetadata = {
  module: string;
  story: string;
  severity: AllureSeverity;
  priority: TestPriority;
  tags: string[];
  description: string;
  preconditions: string;
  expected: string;
};

const catalog = caseCatalog as Record<string, CaseMetadata>;
const severityValues: Record<AllureSeverity, Severity> = {
  blocker: Severity.BLOCKER,
  critical: Severity.CRITICAL,
  normal: Severity.NORMAL,
  minor: Severity.MINOR,
  trivial: Severity.TRIVIAL,
};

export class AllureHelper {
  static async applyTestMetadata(testInfo: TestInfo): Promise<void> {
    const testCaseId = testInfo.title.match(/\b[A-Z]{2,6}-\d{3}\b/)?.[0];
    if (!testCaseId) {
      throw new Error(`Test title must include a unique case ID, for example TREE-001: ${testInfo.title}`);
    }

    const metadata = catalog[testCaseId];
    if (!metadata) {
      throw new Error(`No Allure catalog entry exists for test case ${testCaseId}.`);
    }

    await allure.epic('MET-R');
    await allure.feature(metadata.module);
    await allure.story(metadata.story);
    await allure.testCaseId(testCaseId);
    await allure.severity(severityValues[metadata.severity]);
    await allure.owner(process.env.ALLURE_OWNER ?? 'MET-R QA Automation');
    await allure.label('priority', metadata.priority);
    await allure.label('testCaseId', testCaseId);
    await allure.tags(...metadata.tags);
    await allure.description(
      `**Preconditions:** ${metadata.preconditions}\n\n**Test:** ${metadata.description}\n\n**Expected result:** ${metadata.expected}`,
    );
    await this.addTestManagementLink(testCaseId);
  }

  static async addParameter(name: string, value: string, sensitive = false): Promise<void> {
    await allure.parameter(name, sensitive ? '[REDACTED]' : redactText(value), sensitive ? { mode: 'masked' } : {});
  }

  static async attachText(name: string, value: string): Promise<void> {
    await allure.attachment(name, redactText(value), ContentType.TEXT);
  }

  static async attachJson(name: string, value: unknown): Promise<void> {
    await allure.attachment(name, JSON.stringify(sanitize(value), null, 2), ContentType.JSON);
  }

  static async attachScreenshot(name: string, image: Buffer | Uint8Array): Promise<void> {
    await allure.attachment(name, image, ContentType.PNG);
  }

  static async attachExpectedActual(expected: unknown, actual: unknown): Promise<void> {
    await this.attachJson('Expected versus actual', { expected, actual });
  }

  static async attachValidationResults(name: string, results: unknown): Promise<void> {
    await this.attachJson(name, results);
  }

  static async attachConversionValidationResults(results: unknown): Promise<void> {
    await this.attachJson('DOCX to DITA validation', results);
  }

  static async attachApiSummary(exchange: {
    method: string;
    url: string;
    status?: number;
    responseSummary?: unknown;
  }): Promise<void> {
    await this.attachJson('Sanitized API exchange summary', {
      method: exchange.method,
      url: safeUrl(exchange.url),
      status: exchange.status,
      responseSummary: exchange.responseSummary,
    });
  }

  static async addIssueLink(issueId: string): Promise<void> {
    const issueUrl = expandLinkTemplate(process.env.ALLURE_ISSUE_URL_TEMPLATE, issueId);
    if (issueUrl) await allure.issue(issueUrl, issueId);
  }

  static async addTestManagementLink(testCaseId: string): Promise<void> {
    const tmsUrl = expandLinkTemplate(process.env.ALLURE_TMS_URL_TEMPLATE, testCaseId);
    if (tmsUrl) await allure.tms(tmsUrl, testCaseId);
  }
}

export function redactText(value: string): string {
  return value
    .replace(/[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/gi, '[redacted-email]')
    .replace(/\b(?:gh[pousr]_[A-Za-z0-9_]{20,}|github_pat_[A-Za-z0-9_]{20,})\b/g, '[redacted-token]')
    .replace(/(authorization\s*[:=]\s*bearer\s+)[^\s"']+/gi, '$1[redacted]')
    .replace(/((?:token|secret|password|cookie|code|state)=)[^&\s]+/gi, '$1[redacted]');
}

export function safeUrl(rawUrl: string): string {
  try {
    const url = new URL(rawUrl);
    url.search = '';
    url.hash = '';
    return redactText(url.toString());
  } catch {
    return '[unparseable-url]';
  }
}

function sanitize(value: unknown, key = ''): unknown {
  if (/(password|token|secret|authorization|cookie|credential|email)/i.test(key)) return '[REDACTED]';
  if (typeof value === 'string') return redactText(value);
  if (Array.isArray(value)) return value.map((item) => sanitize(item));
  if (value && typeof value === 'object') {
    return Object.fromEntries(Object.entries(value).map(([childKey, childValue]) => [childKey, sanitize(childValue, childKey)]));
  }
  return value;
}

function expandLinkTemplate(template: string | undefined, id: string): string | undefined {
  if (!template) return undefined;
  const expanded = template.replaceAll('{id}', encodeURIComponent(id)).replaceAll('%s', encodeURIComponent(id));
  try {
    return new URL(expanded).toString();
  } catch {
    return undefined;
  }
}
