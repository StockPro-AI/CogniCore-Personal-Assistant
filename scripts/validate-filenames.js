#!/usr/bin/env node

import { execFileSync } from 'node:child_process';
import path from 'node:path';

const RESERVED_WINDOWS_NAMES = new Set([
  'CON',
  'PRN',
  'AUX',
  'NUL',
  'CLOCK$',
  'COM1',
  'COM2',
  'COM3',
  'COM4',
  'COM5',
  'COM6',
  'COM7',
  'COM8',
  'COM9',
  'LPT1',
  'LPT2',
  'LPT3',
  'LPT4',
  'LPT5',
  'LPT6',
  'LPT7',
  'LPT8',
  'LPT9',
]);

const INVALID_CHARACTER_PATTERN = /[:*?"<>|]/;

function getTrackedFiles() {
  const output = execFileSync('git', ['ls-files', '-z'], {
    encoding: 'utf8',
    stdio: ['ignore', 'pipe', 'pipe'],
  });

  return output
    .split('\u0000')
    .map((entry) => entry.trim())
    .filter(Boolean);
}

function isReservedWindowsName(segment) {
  const baseName = segment.split('.')[0].toUpperCase();
  return RESERVED_WINDOWS_NAMES.has(baseName);
}

function validateSegment(segment) {
  const reasons = [];

  if (INVALID_CHARACTER_PATTERN.test(segment)) {
    reasons.push('contains one of : * ? " < > |');
  }

  if (segment.endsWith('.') || segment.endsWith(' ')) {
    reasons.push('has trailing dot or space');
  }

  if (isReservedWindowsName(segment)) {
    reasons.push('uses reserved Windows name');
  }

  return reasons;
}

function validateFilePath(filePath) {
  const segments = filePath.split(path.posix.sep);
  const issues = [];

  for (const segment of segments) {
    const reasons = validateSegment(segment);
    for (const reason of reasons) {
      issues.push(`${segment}: ${reason}`);
    }
  }

  return issues;
}

function main() {
  const files = getTrackedFiles();
  const violations = [];

  for (const file of files) {
    const issues = validateFilePath(file);
    if (issues.length > 0) {
      violations.push({ file, issues });
    }
  }

  if (violations.length === 0) {
    console.log('✅ Filename validation passed. No Windows-incompatible paths found.');
    return;
  }

  console.error('❌ Filename validation failed. Fix the following paths:');
  for (const violation of violations) {
    console.error(`\n- ${violation.file}`);
    for (const issue of violation.issues) {
      console.error(`  • ${issue}`);
    }
  }

  process.exitCode = 1;
}

main();
