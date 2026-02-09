import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import * as fs from 'fs';
import * as path from 'path';
import * as os from 'os';
import { readConfig, writeConfig, incrementCounter, getDefaults } from '../../src/core/config';

describe('config', () => {
  let tmpDir: string;

  beforeEach(() => {
    tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'tsk-test-'));
    fs.mkdirSync(path.join(tmpDir, '.tsk'), { recursive: true });
  });

  afterEach(() => {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  });

  it('writes and reads config', () => {
    const config = getDefaults();
    config.prefix = 'TEST';
    writeConfig(tmpDir, config);
    const loaded = readConfig(tmpDir);
    expect(loaded.prefix).toBe('TEST');
    expect(loaded.version).toBe(1);
  });

  it('throws on missing config', () => {
    const emptyDir = fs.mkdtempSync(path.join(os.tmpdir(), 'tsk-empty-'));
    fs.mkdirSync(path.join(emptyDir, '.tsk'));
    expect(() => readConfig(emptyDir)).toThrow('Config file not found');
    fs.rmSync(emptyDir, { recursive: true, force: true });
  });

  it('increments counter atomically', () => {
    const config = getDefaults();
    writeConfig(tmpDir, config);
    expect(incrementCounter(tmpDir)).toBe(1);
    expect(incrementCounter(tmpDir)).toBe(2);
    expect(incrementCounter(tmpDir)).toBe(3);
    const loaded = readConfig(tmpDir);
    expect(loaded.counter).toBe(3);
  });
});
