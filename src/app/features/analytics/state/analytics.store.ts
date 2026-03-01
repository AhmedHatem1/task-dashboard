import { Injectable, signal, computed, inject } from '@angular/core';
import { ApiService } from '../../../core/services/api.service';
import { ChartData } from 'chart.js';
import { Task } from '../../../core/models/task.model';
import { TaskStatus, TaskPriority } from '../../../core/models/enums';

export interface Analytics {
  totalTasks: number;
  completedTasks: number;
  inProgressTasks: number;
  overdueTasks: number;
  avgTasksPerAssignee: number;
  completionRate: number;
}

@Injectable({ providedIn: 'root' })
export class AnalyticsStore {
  private api = inject(ApiService);

  private _loading = signal(false);
  private _error = signal<string | null>(null);
  private _tasks = signal<Task[]>([]);
  private _analytics = signal<Analytics | null>(null);

  readonly loading = this._loading.asReadonly();
  readonly error = this._error.asReadonly();
  readonly analytics = this._analytics.asReadonly();

  readonly priorityChartData = computed(() => {
    const tasks = this._tasks();
    const high = tasks.filter((t) => t.priority === TaskPriority.High).length;
    const medium = tasks.filter((t) => t.priority === TaskPriority.Medium).length;
    const low = tasks.filter((t) => t.priority === TaskPriority.Low).length;

    return {
      labels: ['High', 'Medium', 'Low'],
      datasets: [
        {
          label: 'Tasks',
          data: [high, medium, low],
          backgroundColor: ['#ef4444', '#f59e0b', '#3b82f6'],
          borderSkipped: false,
        },
      ],
    } as ChartData<'bar'>;
  });

  readonly statusChartData = computed(() => {
    const tasks = this._tasks();
    const todo = tasks.filter((t) => t.status === TaskStatus.Todo).length;
    const inProgress = tasks.filter((t) => t.status === TaskStatus.InProgress).length;
    const done = tasks.filter((t) => t.status === TaskStatus.Done).length;

    return {
      labels: ['To Do', 'In Progress', 'Done'],
      datasets: [
        {
          label: 'Tasks',
          data: [todo, inProgress, done],
          backgroundColor: ['#dbeafe', '#fed7aa', '#dcfce7'],
          borderColor: ['#0369a1', '#92400e', '#166534'],
          borderWidth: 2,
        },
      ],
    } as ChartData<'doughnut'>;
  });

  loadAnalytics(): void {
    this._loading.set(true);
    this._error.set(null);

    this.api.getTasks().subscribe({
      next: (res) => {
        this._tasks.set(res.tasks);
        this.calculateAnalytics(res.tasks);
        this._loading.set(false);
      },
      error: (err) => {
        this._error.set(err.message || 'Failed to load analytics');
        this._loading.set(false);
      },
    });
  }

  private calculateAnalytics(tasks: Task[]): void {
    const total = tasks.length;
    const completed = tasks.filter((t) => t.status === TaskStatus.Done).length;
    const inProgress = tasks.filter((t) => t.status === TaskStatus.InProgress).length;
    const overdue = tasks.filter((t) => t.isOverdue && t.status !== TaskStatus.Done).length;

    const assignees = new Set(tasks.map((t) => t.assignee.id)).size;

    this._analytics.set({
      totalTasks: total,
      completedTasks: completed,
      inProgressTasks: inProgress,
      overdueTasks: overdue,
      avgTasksPerAssignee: assignees > 0 ? total / assignees : 0,
      completionRate: total > 0 ? (completed / total) * 100 : 0,
    });
  }
}
