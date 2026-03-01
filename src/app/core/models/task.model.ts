import { TaskPriority, TaskStatus } from './enums';
import { User } from './user.model';

export interface Task {
  id: string;
  title: string;
  description: string;
  status: TaskStatus;
  priority: TaskPriority;
  dueDate: string;
  isOverdue?: boolean;
  completedAt?: string;
  assignee: User;
  tags: string[];
  createdAt: string;
  updatedAt: string;
}
