/**
 * Shared enums for the application. Using enums instead of magic strings
 * gives us type safety everywhere and prevents typos.
 */

/** Possible task statuses. */
export enum TaskStatus {
  Todo = 'todo',
  InProgress = 'in_progress',
  Done = 'done',
}

/** Priority levels for a task. */
export enum TaskPriority {
  Low = 'low',
  Medium = 'medium',
  High = 'high',
}

/** Types of change for statistics cards. */
export enum ChangeType {
  Positive = 'positive',
  Negative = 'negative',
  Neutral = 'neutral',
}
