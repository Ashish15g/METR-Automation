import { readFile } from 'node:fs/promises';
import { type Page, type TestInfo } from '@playwright/test';
import { testDataPath } from './FileHelper';
import managerData from '../test-data/docmanager-data.json';

export async function readJsonTestData<T>(fileName: string): Promise<T> {
  const content = await readFile(testDataPath(fileName), 'utf8');
  return JSON.parse(content) as T;
}

export async function openConfiguredTestBranch(page: Page, testInfo: TestInfo): Promise<void> {
  const repository = process.env.TEST_REPOSITORY ?? managerData.repository;
  const branch = process.env.TEST_BRANCH ?? managerData.branch;
  if (!repository || !branch) {
    testInfo.skip(true, 'Configure TEST_REPOSITORY and TEST_BRANCH for authenticated repository checks.');
  }
  await page.goto(`/doc-manager/${encodeURIComponent(repository)}/tree?branch=${encodeURIComponent(branch)}`);
}
