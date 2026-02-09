import { describe, it, expect } from 'vitest';
import { validatePriority, validateStatus, validateTitle, parseTaskId, parseTags } from '../../src/utils/validate';
import { DEFAULT_STATUSES } from '../../src/types/config';

describe('validate', () => {
  describe('validatePriority', () => {
    it('accepts valid priorities', () => {
      expect(validatePriority('p0')).toBe('p0');
      expect(validatePriority('p1')).toBe('p1');
      expect(validatePriority('p2')).toBe('p2');
      expect(validatePriority('p3')).toBe('p3');
    });

    it('rejects invalid priority', () => {
      expect(() => validatePriority('p4')).toThrow('Invalid priority');
      expect(() => validatePriority('high')).toThrow('Invalid priority');
    });
  });

  describe('validateStatus', () => {
    it('accepts valid statuses', () => {
      expect(validateStatus('todo', DEFAULT_STATUSES)).toBe('todo');
      expect(validateStatus('done', DEFAULT_STATUSES)).toBe('done');
    });

    it('rejects invalid status', () => {
      expect(() => validateStatus('invalid', DEFAULT_STATUSES)).toThrow('Invalid status');
    });
  });

  describe('validateTitle', () => {
    it('trims and returns valid titles', () => {
      expect(validateTitle('  Test  ')).toBe('Test');
    });

    it('rejects empty titles', () => {
      expect(() => validateTitle('')).toThrow('Invalid title');
      expect(() => validateTitle('   ')).toThrow('Invalid title');
    });
  });

  describe('parseTaskId', () => {
    it('parses numeric IDs', () => {
      expect(parseTaskId('1')).toBe(1);
      expect(parseTaskId('42')).toBe(42);
    });

    it('parses prefix-style IDs', () => {
      expect(parseTaskId('TSK-1')).toBe(1);
      expect(parseTaskId('PROJ-42')).toBe(42);
    });

    it('rejects invalid IDs', () => {
      expect(() => parseTaskId('abc')).toThrow('Invalid task ID');
      expect(() => parseTaskId('0')).toThrow('Invalid task ID');
      expect(() => parseTaskId('-1')).toThrow('Invalid task ID');
    });
  });

  describe('parseTags', () => {
    it('splits comma-separated tags', () => {
      expect(parseTags('a,b,c')).toEqual(['a', 'b', 'c']);
    });

    it('trims whitespace', () => {
      expect(parseTags(' a , b ')).toEqual(['a', 'b']);
    });

    it('filters empty entries', () => {
      expect(parseTags('a,,b')).toEqual(['a', 'b']);
    });
  });
});
