import { describe, it, expect } from 'vitest';
import { toYaml, fromYaml, cleanForYaml } from '../../src/storage/yaml-utils';

describe('yaml-utils', () => {
  describe('toYaml / fromYaml roundtrip', () => {
    it('handles simple objects', () => {
      const data = { name: 'test', count: 42 };
      const yaml = toYaml(data);
      expect(fromYaml(yaml)).toEqual(data);
    });

    it('handles arrays', () => {
      const data = [1, 2, 3];
      const yaml = toYaml(data);
      expect(fromYaml(yaml)).toEqual(data);
    });

    it('handles nested objects', () => {
      const data = { task: { id: 1, tags: ['a', 'b'] } };
      const yaml = toYaml(data);
      expect(fromYaml(yaml)).toEqual(data);
    });
  });

  describe('cleanForYaml', () => {
    it('removes null values', () => {
      const result = cleanForYaml({ a: 1, b: null, c: 'x' } as any);
      expect(result).toEqual({ a: 1, c: 'x' });
    });

    it('removes undefined values', () => {
      const result = cleanForYaml({ a: 1, b: undefined, c: 'x' });
      expect(result).toEqual({ a: 1, c: 'x' });
    });

    it('keeps falsy but valid values', () => {
      const result = cleanForYaml({ a: 0, b: '', c: false } as any);
      expect(result).toEqual({ a: 0, b: '', c: false });
    });
  });
});
