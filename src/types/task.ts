export type Priority = 'p0' | 'p1' | 'p2' | 'p3';

export interface ActivityEntry {
  timestamp: string;
  action: string;
  by: string;
  detail?: string;
}

export interface Task {
  id: number;
  title: string;
  status: string;
  priority: Priority;
  tags: string[];
  parent?: number;
  created: string;
  updated: string;
  by: string;
  activity: ActivityEntry[];
  archived?: boolean;
}

export interface TaskCreateInput {
  title: string;
  priority?: Priority;
  tags?: string[];
  parent?: number;
  by?: string;
  status?: string;
  template?: string;
}

export interface TaskUpdateInput {
  title?: string;
  priority?: Priority;
  tags?: string[];
  parent?: number;
  status?: string;
  by?: string;
}
