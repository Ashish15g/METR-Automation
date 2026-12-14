#!/usr/bin/env node
'use strict';

const { spawnSync } = require('node:child_process');
const { existsSync, mkdirSync, readFileSync, rmSync, cpSync, writeFileSync, readdirSync, statSync } = require('node:fs');
const path = require('node:path');
const os = require('node:os');
const dotenv = require('dotenv');
const allureCommand = require('allure-commandline');

const root = path.resolve(__dirname, '..');
dotenv.config({ path: path.join(root, '.env'), quiet: true });

async function main() {
  const [profileArg, ...rawArgs] = process.argv.slice(2);
  if (!profileArg) {
    console.error('Usage: node scripts/allure-runner.cjs <profile> [playwright test arguments]');
    process.exitCode = 2;
    return;
  }
  const profile = profileArg.toLowerCase();
  if (!/^[a-z0-9-]+$/.test(profile)) throw new Error('The report profile may contain only letters, numbers, and hyphens.');
  const testArgs = rawArgs[0] === '--' ? rawArgs.slice(1) : rawArgs;
  const resultsDir = projectPath(`allure-results/${profile}`);
  const historyDir = projectPath(`reports/allure-history/${profile}`);
  const reportDir = projectPath(`reports/allure-report/${profile}`);
  const htmlDir = projectPath(`reports/playwright-report/${profile}`);
  const jsonPath = projectPath(`reports/playwright-results/${profile}.json`);
  const startedAt = new Date();

  validatePrerequisites();
  rmSafe(resultsDir, 'allure-results');
  mkdirSync(resultsDir, { recursive: true });
  if (existsSync(historyDir)) cpSync(historyDir, path.join(resultsDir, 'history'), { recursive: true });
  mkdirSync(path.dirname(jsonPath), { recursive: true });

  const env = {
    ...process.env,
    ALLURE_RESULTS_DIR: path.relative(root, resultsDir),
    PLAYWRIGHT_HTML_REPORT_DIR: path.relative(root, htmlDir),
    PLAYWRIGHT_JSON_REPORT_PATH: path.relative(root, jsonPath),
    ALLURE_PROFILE: profile,
  };
  const playwrightCli = require.resolve('@playwright/test/cli');
  console.log(`Running Playwright profile: ${profile}`);
  console.log(`Fresh Allure results: ${path.relative(root, resultsDir)}`);
  const testRun = spawnSync(process.execPath, [playwrightCli, 'test', ...testArgs], {
    cwd: root,
    env,
    stdio: 'inherit',
  });
  const testExitCode = testRun.error ? 1 : (testRun.status ?? 1);
  if (testRun.error) console.error(`Playwright could not start: ${testRun.error.message}`);

  writeExecutor(resultsDir, profile, startedAt);
  const verifiedDefects = readVerifiedDefects();
  const summary = readPlaywrightSummary(jsonPath, profile, startedAt, testExitCode, verifiedDefects.length);
  writeSummary(summary);
  writeVerifiedDefectsReport(verifiedDefects);

  let reportExitCode = 1;
  if (hasAllureResults(resultsDir)) {
    reportExitCode = await runAllure(['generate', resultsDir, '--clean', '--output', reportDir]);
    if (reportExitCode === 0) {
      persistHistory(reportDir, historyDir);
      writeCurrentProfile(profile, reportDir, resultsDir);
      if (process.env.ALLURE_ARCHIVE === 'true') archiveReport(profile, reportDir);
      console.log(`Allure HTML report: ${path.relative(root, reportDir)}`);
    } else {
      console.error(`Allure report generation failed with exit code ${reportExitCode}. Raw results remain at ${path.relative(root, resultsDir)}.`);
    }
  } else {
    console.error(`No Allure result files were created at ${path.relative(root, resultsDir)}.`);
  }

  console.log(`Execution summary: ${path.relative(root, projectPath('reports/execution-summary.md'))}`);
  if (testExitCode !== 0) {
    console.error(`Playwright exited with ${testExitCode}; this original test exit code is preserved.`);
    process.exitCode = testExitCode;
  } else if (reportExitCode !== 0) {
    process.exitCode = reportExitCode;
  } else {
    process.exitCode = 0;
  }
}

function validatePrerequisites() {
  if (Number(process.versions.node.split('.')[0]) < 20) throw new Error('Playwright requires Node.js 20 or newer.');
  if (typeof allureCommand !== 'function') throw new Error('Local allure-commandline dependency is not installed. Run npm install.');
  const java = spawnSync('java', ['-version'], { stdio: 'ignore' });
  if (java.error) throw new Error('Java is required by the configured Allure Report 2 CLI. Install Java and make it available on PATH.');
}

function projectPath(relativePath) {
  const resolved = path.resolve(root, relativePath);
  const relative = path.relative(root, resolved);
  if (relative.startsWith('..') || path.isAbsolute(relative)) throw new Error(`Report path must stay inside the project: ${relativePath}`);
  return resolved;
}

function rmSafe(target, allowedParent) {
  const resolved = path.resolve(target);
  const parent = projectPath(allowedParent);
  const relative = path.relative(parent, resolved);
  if (!relative || relative.startsWith('..') || path.isAbsolute(relative)) {
    throw new Error(`Refusing to clean an unsafe results path: ${resolved}`);
  }
  if (existsSync(resolved)) rmSync(resolved, { recursive: true, force: true });
}

function writeExecutor(resultsDir, profile, startedAt) {
  const packageLock = JSON.parse(readFileSync(path.join(root, 'package-lock.json'), 'utf8'));
  const executor = {
    name: process.env.CI ? (process.env.CI_PROVIDER ?? 'CI') : 'Local',
    type: process.env.CI_PROVIDER ?? (process.env.GITHUB_ACTIONS ? 'github' : 'local'),
    buildName: process.env.BUILD_NAME ?? `MET-R ${profile}`,
    buildOrder: numericBuildOrder(),
    buildUrl: process.env.BUILD_URL ?? process.env.GITHUB_RUN_URL,
    reportName: `MET-R ${profile} — ${startedAt.toISOString()}`,
    reportUrl: process.env.REPORT_URL,
    allureVersion: packageLock.packages?.['node_modules/allure-playwright']?.version ?? 'unknown',
  };
  for (const key of Object.keys(executor)) if (executor[key] === undefined) delete executor[key];
  writeFileSync(path.join(resultsDir, 'executor.json'), JSON.stringify(executor, null, 2));
}

function numericBuildOrder() {
  const raw = process.env.BUILD_NUMBER ?? process.env.BUILD_BUILDNUMBER ?? process.env.GITHUB_RUN_NUMBER;
  const parsed = Number.parseInt(raw ?? '', 10);
  return Number.isFinite(parsed) ? parsed : undefined;
}

async function runAllure(args) {
  return await new Promise((resolve) => {
    let child;
    try {
      child = allureCommand(args);
    } catch (error) {
      console.error(`Unable to start Allure: ${error.message}`);
      resolve(1);
      return;
    }
    child.once('error', (error) => {
      console.error(`Allure command failed: ${error.message}`);
      resolve(1);
    });
    child.once('close', (code) => resolve(code ?? 1));
  });
}

function hasAllureResults(resultsDir) {
  return existsSync(resultsDir) && readdirSync(resultsDir).some((file) => file.endsWith('-result.json'));
}

function persistHistory(reportDir, historyDir) {
  const generatedHistory = path.join(reportDir, 'history');
  if (!existsSync(generatedHistory)) return;
  if (existsSync(historyDir)) rmSafe(historyDir, 'reports/allure-history');
  mkdirSync(path.dirname(historyDir), { recursive: true });
  cpSync(generatedHistory, historyDir, { recursive: true });
}

function writeCurrentProfile(profile, reportDir, resultsDir) {
  const statePath = projectPath('reports/.allure-current-profile.json');
  writeFileSync(statePath, JSON.stringify({ profile, reportDir: path.relative(root, reportDir), resultsDir: path.relative(root, resultsDir) }, null, 2));
}

function archiveReport(profile, reportDir) {
  if (!existsSync(reportDir)) return;
  const destinationRoot = projectPath(`reports/archives/allure/${profile}`);
  const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
  const destination = path.join(destinationRoot, timestamp);
  mkdirSync(destinationRoot, { recursive: true });
  cpSync(reportDir, destination, { recursive: true });
  const keep = Math.max(1, Number.parseInt(process.env.ALLURE_ARCHIVE_RETENTION ?? '10', 10) || 10);
  const archives = readdirSync(destinationRoot)
    .map((name) => ({ name, path: path.join(destinationRoot, name) }))
    .filter((entry) => statSync(entry.path).isDirectory())
    .sort((a, b) => b.name.localeCompare(a.name));
  for (const stale of archives.slice(keep)) rmSafe(stale.path, destinationRoot);
  console.log(`Archived Allure report: ${path.relative(root, destination)}`);
}

function readPlaywrightSummary(jsonPath, profile, startedAt, testExitCode, verifiedDefectCount) {
  let report;
  try {
    report = JSON.parse(readFileSync(jsonPath, 'utf8'));
  } catch {
    report = { suites: [], stats: {} };
  }
  const catalog = JSON.parse(readFileSync(path.join(root, 'test-data/allure-test-cases.json'), 'utf8'));
  const tests = [];
  walkSuites(report.suites ?? [], tests, catalog);
  const count = (statuses) => tests.filter((test) => statuses.includes(test.status)).length;
  const passed = count(['passed']);
  const failed = count(['failed', 'unexpected']);
  const broken = count(['timedOut', 'interrupted', 'broken']);
  const skipped = count(['skipped']);
  const blocked = tests.filter((test) => test.status === 'skipped' && test.tags.includes('blocked')).length;
  const environmentFailures = tests.filter((test) => test.failureClass === 'environment').length;
  const automationFailures = tests.filter((test) => test.failureClass === 'automation').length;
  const untriagedFailures = tests.filter((test) => test.failureClass === 'untriaged').length;
  const executed = tests.length - skipped;
  const modules = {};
  const browsers = {};
  const severities = {};
  for (const test of tests) {
    const moduleStats = modules[test.module] ?? (modules[test.module] = emptyStatusCounts());
    moduleStats[test.status] = (moduleStats[test.status] ?? 0) + 1;
    browsers[test.browser] = browsers[test.browser] ?? emptyStatusCounts();
    browsers[test.browser][test.status] = (browsers[test.browser][test.status] ?? 0) + 1;
    const severity = test.severity ?? 'unassigned';
    severities[severity] = severities[severity] ?? emptyStatusCounts();
    severities[severity][test.status] = (severities[severity][test.status] ?? 0) + 1;
  }
  const durationMs = Number(report.stats?.duration ?? 0);
  return {
    profile,
    startedAt: startedAt.toISOString(),
    completedAt: new Date().toISOString(),
    durationMs,
    total: tests.length,
    executed,
    passed,
    failed,
    broken,
    skipped,
    blocked,
    flaky: count(['flaky']),
    passPercentage: executed ? roundPercent((passed / executed) * 100) : 0,
    failurePercentage: executed ? roundPercent(((failed + broken) / executed) * 100) : 0,
    playwrightExitCode: testExitCode,
    modules,
    browsers,
    severities,
    verifiedApplicationDefects: verifiedDefectCount,
    automationFailures,
    environmentFailures,
    untriagedFailures,
    failureClassification: 'Failures require manual triage; no failure is automatically reported as a verified defect.',
    tests: tests.map(({ id, title, module, story, status, browser, severity, priority, error }) => ({
      id, title, module, story, status, browser, severity, priority, ...(error ? { error } : {}),
    })),
  };
}

function walkSuites(suites, output, catalog) {
  for (const suite of suites) {
    const file = suite.file ?? suite.title ?? '';
    const module = moduleFromPath(file);
    for (const spec of suite.specs ?? []) {
      for (const test of spec.tests ?? []) {
        const finalResult = test.results?.[test.results.length - 1];
        const rawStatus = test.status ?? finalResult?.status ?? 'unknown';
        const status = normalizeStatus(rawStatus, finalResult);
        const title = spec.title ?? test.title ?? 'Untitled test';
        const id = title.match(/\b[A-Z]{2,6}-\d{3}\b/)?.[0] ?? 'UNASSIGNED';
        const metadata = catalog[id] ?? {};
        output.push({
          id,
          title,
          module: metadata.module ?? module,
          story: metadata.story ?? 'Unclassified',
          status,
          browser: /chromium/i.test(test.projectName ?? '') || test.projectName === 'setup' ? 'chromium' : (test.projectName ?? 'unknown'),
          severity: metadata.severity,
          priority: metadata.priority,
          tags: metadata.tags ?? [],
          error: finalResult?.error?.message ? redact(String(finalResult.error.message)) : undefined,
          failureClass: classifyFailure(finalResult?.error?.message),
        });
      }
    }
    walkSuites(suite.suites ?? [], output, catalog);
  }
}

function normalizeStatus(status, finalResult) {
  if (status === 'expected') return 'passed';
  if (status === 'unexpected') return finalResult?.status === 'timedOut' ? 'timedOut' : 'failed';
  if (status === 'flaky') return 'flaky';
  if (status === 'skipped') return 'skipped';
  return status;
}

function classifyFailure(message) {
  if (!message) return undefined;
  if (/ERR_NETWORK|net::ERR_|ECONNREFUSED|ENOTFOUND|ETIMEDOUT|ERR_CONNECTION/i.test(message)) return 'environment';
  if (/strict mode violation|locator.*(not found|resolved)|Timeout .* exceeded|timed out|TypeError|ReferenceError|SyntaxError/i.test(message)) return 'automation';
  return 'untriaged';
}

function moduleFromPath(value) {
  if (/DocMigration/i.test(value)) return 'DocMigration';
  if (/DocManager/i.test(value)) return 'DocManager';
  if (/integration/i.test(value)) return 'Integration';
  if (/security|auth/i.test(value)) return 'Security and authentication';
  if (/smoke/i.test(value)) return 'Smoke';
  return 'Framework';
}

function emptyStatusCounts() {
  return { passed: 0, failed: 0, broken: 0, skipped: 0, flaky: 0 };
}

function roundPercent(value) {
  return Math.round(value * 100) / 100;
}

function redact(value) {
  return value
    .replace(/[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/gi, '[redacted-email]')
    .replace(/(authorization\s*[:=]\s*bearer\s+)[^\s"']+/gi, '$1[redacted]')
    .replace(/((?:token|secret|password|cookie)=)[^&\s]+/gi, '$1[redacted]');
}

function writeSummary(summary) {
  const jsonPath = projectPath('reports/execution-summary.json');
  const markdownPath = projectPath('reports/execution-summary.md');
  const profileDirectory = projectPath(`reports/execution-summaries/${summary.profile}`);
  const profileJsonPath = path.join(profileDirectory, 'execution-summary.json');
  const profileMarkdownPath = path.join(profileDirectory, 'execution-summary.md');
  mkdirSync(path.dirname(jsonPath), { recursive: true });
  mkdirSync(profileDirectory, { recursive: true });
  writeFileSync(jsonPath, JSON.stringify(summary, null, 2));
  const moduleLines = Object.entries(summary.modules).map(([module, counts]) => `| ${module} | ${counts.passed ?? 0} | ${counts.failed ?? 0} | ${counts.skipped ?? 0} |`);
  const content = [
    '# Playwright execution summary',
    '',
    `- Profile: ${summary.profile}`,
    `- Started: ${summary.startedAt}`,
    `- Completed: ${summary.completedAt}`,
    `- Duration: ${(summary.durationMs / 1000).toFixed(2)} seconds`,
    `- Total: ${summary.total}; executed: ${summary.executed}; passed: ${summary.passed}; failed: ${summary.failed}; broken: ${summary.broken}; skipped: ${summary.skipped}; blocked: ${summary.blocked}; flaky: ${summary.flaky}`,
    `- Pass rate: ${summary.passPercentage}%; failure rate: ${summary.failurePercentage}%`,
    `- Verified application defects: ${summary.verifiedApplicationDefects}`,
    `- Failure triage candidates: automation ${summary.automationFailures}; environment ${summary.environmentFailures}; untriaged ${summary.untriagedFailures}`,
    `- Playwright exit code: ${summary.playwrightExitCode}`,
    '',
    '## Module results',
    '',
    '| Module | Passed | Failed | Skipped |',
    '|---|---:|---:|---:|',
    ...(moduleLines.length ? moduleLines : ['| No test results available | 0 | 0 | 0 |']),
    '',
    'Failures are not automatically classified as application defects. Review each failure and its Allure evidence before reporting a defect.',
    '',
  ].join('\n');
  writeFileSync(markdownPath, content);
  writeFileSync(profileJsonPath, JSON.stringify(summary, null, 2));
  writeFileSync(profileMarkdownPath, content);
}

function readVerifiedDefects() {
  const defectFile = projectPath('reports/bugs/verified-defects.json');
  if (!existsSync(defectFile)) return [];
  const defects = JSON.parse(readFileSync(defectFile, 'utf8'));
  if (!Array.isArray(defects)) throw new Error('reports/bugs/verified-defects.json must contain a JSON array.');
  const required = ['bugId', 'testCaseId', 'module', 'title', 'severity', 'priority', 'preconditions', 'steps', 'expected', 'actual', 'evidence', 'reproducibility', 'recommendedFix', 'status'];
  for (const defect of defects) {
    const missing = required.filter((key) => defect[key] === undefined || defect[key] === null || defect[key] === '');
    if (missing.length) throw new Error(`Verified defect ${defect.bugId ?? '(unknown)'} is missing fields: ${missing.join(', ')}`);
  }
  return defects;
}

function writeVerifiedDefectsReport(defects) {
  const lines = ['# Verified functional defects', ''];
  if (defects.length === 0) {
    lines.push('No verified functional defects are recorded. Playwright failures are not automatically classified as application defects.');
  } else {
    for (const defect of defects) {
      lines.push(`## ${defect.bugId} — ${defect.title}`, '');
      lines.push(`- Test case: ${defect.testCaseId}`, `- Module: ${defect.module}`, `- Severity / priority: ${defect.severity} / ${defect.priority}`, `- Preconditions: ${defect.preconditions}`, `- Steps: ${Array.isArray(defect.steps) ? defect.steps.join('; ') : defect.steps}`, `- Expected: ${defect.expected}`, `- Actual: ${defect.actual}`, `- Evidence: ${defect.evidence}`, `- Reproducibility: ${defect.reproducibility}`, `- Recommended fix: ${defect.recommendedFix}`, `- Status: ${defect.status}`, '');
    }
  }
  writeFileSync(projectPath('reports/bugs/verified-defects.md'), `${lines.join('\n')}\n`);
}

main().catch((error) => {
  console.error(error.stack ?? error.message);
  process.exitCode = 1;
});
