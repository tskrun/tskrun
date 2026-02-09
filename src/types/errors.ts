export class TskError extends Error {
  constructor(message: string, public exitCode: number = 1) {
    super(message);
    this.name = 'TskError';
  }
}

export class TaskNotFoundError extends TskError {
  constructor(id: number | string) {
    super(`Task ${id} not found`, 2);
    this.name = 'TaskNotFoundError';
  }
}

export class InvalidFieldError extends TskError {
  constructor(field: string, value: string, allowed?: string[]) {
    const msg = allowed
      ? `Invalid ${field}: "${value}". Allowed: ${allowed.join(', ')}`
      : `Invalid ${field}: "${value}"`;
    super(msg, 3);
    this.name = 'InvalidFieldError';
  }
}

export class ConfigError extends TskError {
  constructor(message: string) {
    super(message, 4);
    this.name = 'ConfigError';
  }
}

export class ProjectNotFoundError extends TskError {
  constructor() {
    super('Not a tsk project (no .tsk/ directory found). Run "tsk init" first.', 4);
    this.name = 'ProjectNotFoundError';
  }
}
