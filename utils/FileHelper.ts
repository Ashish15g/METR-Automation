import { access, readFile } from 'node:fs/promises';
import path from 'node:path';

export function testDataPath(...parts: string[]): string {
  return path.resolve(__dirname, '..', 'test-data', ...parts);
}

export async function readTestFile(...parts: string[]): Promise<Buffer> {
  return readFile(testDataPath(...parts));
}

export async function testFileExists(...parts: string[]): Promise<boolean> {
  try {
    await access(testDataPath(...parts));
    return true;
  } catch {
    return false;
  }
}
