export interface StatusDef {
  name: string;
  label: string;
  done?: boolean;
}

export interface TemplateDef {
  name: string;
  title?: string;
  priority?: string;
  tags?: string[];
  status?: string;
}

export interface ProjectConfig {
  version: number;
  prefix: string;
  counter: number;
  storage: 'multi-file' | 'single-file';
  statuses: StatusDef[];
  default_status: string;
  templates: TemplateDef[];
}

export const DEFAULT_STATUSES: StatusDef[] = [
  { name: 'todo', label: 'To Do' },
  { name: 'in_progress', label: 'In Progress' },
  { name: 'review', label: 'Review' },
  { name: 'done', label: 'Done', done: true },
];

export const DEFAULT_CONFIG: ProjectConfig = {
  version: 1,
  prefix: 'TSK',
  counter: 0,
  storage: 'multi-file',
  statuses: DEFAULT_STATUSES,
  default_status: 'todo',
  templates: [],
};
