import YAML from 'yaml';

export function toYaml(data: unknown): string {
  return YAML.stringify(data, {
    lineWidth: 0,
    nullStr: '',
    sortMapEntries: false,
  });
}

export function fromYaml<T>(text: string): T {
  return YAML.parse(text) as T;
}

/** Remove undefined and null values from an object before serialization */
export function cleanForYaml<T extends Record<string, unknown>>(obj: T): Partial<T> {
  const cleaned: Record<string, unknown> = {};
  for (const [key, value] of Object.entries(obj)) {
    if (value !== undefined && value !== null) {
      cleaned[key] = value;
    }
  }
  return cleaned as Partial<T>;
}
