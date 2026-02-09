import { toYaml } from '../../storage/yaml-utils.js';

export function formatYaml(data: unknown): string {
  return toYaml(data);
}
