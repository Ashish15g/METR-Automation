#!/usr/bin/env node
'use strict';

const { existsSync, mkdirSync, readFileSync, rmSync, cpSync, readdirSync, statSync } = require('node:fs');
const path = require('node:path');
const allureCommand = require('allure-commandline');
const root = path.resolve(__dirname, '..');

async function main() {
  const command = (process.argv[2] ?? '').toLowerCase();
  if (!['clean', 'generate', 'open', 'serve', 'archive'].includes(command)) {
    throw new Error('Usage: node scripts/allure-cli.cjs <clean|generate|open|serve|archive>');
  }
  if (command === 'clean') return cleanResults();

  const current = readCurrentProfile();
  const profile = current.profile;
  const resultsDir = safeProjectPath(current.resultsDir ?? `allure-results/${profile}`);
  const reportDir = safeProjectPath(current.reportDir ?? `reports/allure-report/${profile}`);
  const historyDir = safeProjectPath(`reports/allure-history/${profile}`);

  if (command === 'archive') return archiveReport(profile, reportDir);
  if (command === 'open') {
    if (!existsSync(reportDir)) {
      const result = await generate(resultsDir, reportDir, historyDir);
      if (result !== 0) process.exitCode = result;
    }
    return runAllure(['open', reportDir]);
  }
  if (command === 'serve') return runAllure(['serve', resultsDir]);
  const exitCode = await generate(resultsDir, reportDir, historyDir);
  if (exitCode !== 0) process.exitCode = exitCode;
}

function readCurrentProfile() {
  const stateFile = safeProjectPath('reports/.allure-current-profile.json');
  if (!existsSync(stateFile)) return { profile: 'regression' };
  const state = JSON.parse(readFileSync(stateFile, 'utf8'));
  if (!/^[a-z0-9-]+$/.test(state.profile ?? '')) throw new Error('Invalid saved Allure profile.');
  return state;
}

async function generate(resultsDir, reportDir, historyDir) {
  if (!existsSync(resultsDir)) throw new Error(`Allure results were not found: ${path.relative(root, resultsDir)}. Run a test suite first.`);
  const exitCode = await runAllure(['generate', resultsDir, '--clean', '--output', reportDir]);
  if (exitCode === 0) {
    const newHistory = path.join(reportDir, 'history');
    if (existsSync(newHistory)) {
      if (existsSync(historyDir)) rmSafe(historyDir, 'reports/allure-history');
      mkdirSync(path.dirname(historyDir), { recursive: true });
      cpSync(newHistory, historyDir, { recursive: true });
    }
    console.log(`Allure report generated: ${path.relative(root, reportDir)}`);
  }
  return exitCode;
}

function cleanResults() {
  const resultsRoot = safeProjectPath('allure-results');
  if (existsSync(resultsRoot)) {
    for (const entry of readdirSync(resultsRoot)) rmSafe(path.join(resultsRoot, entry), 'allure-results');
  }
  console.log('Removed raw Allure results. Per-profile history, reports, and archives were preserved.');
}

function archiveReport(profile, reportDir) {
  if (!existsSync(reportDir)) throw new Error(`Generated Allure report not found: ${path.relative(root, reportDir)}. Run allure:generate first.`);
  const archivesRoot = safeProjectPath(`reports/archives/allure/${profile}`);
  const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
  const target = path.join(archivesRoot, timestamp);
  mkdirSync(archivesRoot, { recursive: true });
  cpSync(reportDir, target, { recursive: true });
  const retention = Math.max(1, Number.parseInt(process.env.ALLURE_ARCHIVE_RETENTION ?? '10', 10) || 10);
  const archives = readdirSync(archivesRoot)
    .map((name) => ({ name, path: path.join(archivesRoot, name) }))
    .filter((item) => statSync(item.path).isDirectory())
    .sort((a, b) => b.name.localeCompare(a.name));
  for (const stale of archives.slice(retention)) rmSafe(stale.path, archivesRoot);
  console.log(`Allure archive created: ${path.relative(root, target)}`);
}

function safeProjectPath(relativePath) {
  const resolved = path.resolve(root, relativePath);
  const relative = path.relative(root, resolved);
  if (relative.startsWith('..') || path.isAbsolute(relative)) throw new Error(`Path must stay inside the project: ${relativePath}`);
  return resolved;
}

function rmSafe(target, allowedParent) {
  const resolvedTarget = path.resolve(target);
  const resolvedParent = path.resolve(root, allowedParent);
  const relative = path.relative(resolvedParent, resolvedTarget);
  if (!relative || relative.startsWith('..') || path.isAbsolute(relative)) throw new Error(`Refusing to remove an unsafe path: ${resolvedTarget}`);
  rmSync(resolvedTarget, { recursive: true, force: true });
}

function runAllure(args) {
  return new Promise((resolve) => {
    const child = allureCommand(args);
    child.once('error', (error) => {
      console.error(`Allure command failed: ${error.message}`);
      resolve(1);
    });
    child.once('close', (code) => resolve(code ?? 1));
  });
}

main().catch((error) => {
  console.error(error.stack ?? error.message);
  process.exitCode = 1;
});
