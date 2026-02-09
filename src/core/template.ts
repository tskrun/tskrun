import { ProjectConfig, TemplateDef } from '../types/config.js';
import { TaskCreateInput, Priority } from '../types/task.js';
import { TskError } from '../types/errors.js';

export function resolveTemplate(
  templateName: string,
  config: ProjectConfig,
): TemplateDef {
  const tpl = config.templates.find(t => t.name === templateName);
  if (!tpl) {
    throw new TskError(`Template "${templateName}" not found`);
  }
  return tpl;
}

export function applyTemplate(
  input: TaskCreateInput,
  template: TemplateDef,
): TaskCreateInput {
  return {
    ...input,
    title: input.title || template.title || input.title,
    priority: input.priority || (template.priority as Priority) || undefined,
    tags: input.tags?.length ? input.tags : template.tags,
    status: input.status || template.status,
  };
}
