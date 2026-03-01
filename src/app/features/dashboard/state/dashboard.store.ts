import { Injectable, computed, inject } from '@angular/core';
import { httpResource } from '@angular/common/http';
import { ApiService } from '../../../core/services/api.service';
import { Statistic } from '../../../core/services/in-memory-data.service';
import { Task } from '../../../core/models/task.model';

/**
 * Dashboard Store
 * Manages dashboard state including statistics and recent tasks
 * Uses Angular's httpResource for automatic caching and reload
 */
@Injectable({ providedIn: 'root' })
export class DashboardStore {
  private api = inject(ApiService);

  // Signals using HTTPResource for automatic state management
  private statsResource = httpResource<{ statistics: Statistic[] }>(
    (): string => '/api/statistics',
  );
  private tasksResource = httpResource<{ tasks: Task[] }>((): string => '/api/tasks');

  /** Read-only statistics data from remote */
  readonly statistics = computed<Statistic[]>(() => this.statsResource.value()?.statistics || []);

  /** Loading state for any resource */
  readonly loading = computed<boolean>(
    () => this.statsResource.isLoading() || this.tasksResource.isLoading(),
  );

  /** Error message if any resource failed to load */
  readonly error = computed<string | null>(() => {
    const err = this.statsResource.error() || this.tasksResource.error();
    return err instanceof Error ? err.message : typeof err === 'string' ? err : null;
  });

  /** Get the 5 most recently updated tasks */
  readonly recentTasks = computed<Task[]>(() => {
    const tasks = this.tasksResource.value()?.tasks || [];
    return [...tasks]
      .sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime())
      .slice(0, 5);
  });

  /** Calculate overall task completion rate (0-100) */
  readonly completionRate = computed<number>(() => {
    const stats = this.statistics();
    const total = stats.find((s) => s.id === 'stat-1')?.value || 0;
    const completed = stats.find((s) => s.id === 'stat-2')?.value || 0;
    return total > 0 ? Math.round((completed / total) * 100) : 0;
  });

  /**
   * Load dashboard data (statistics and recent tasks)
   * Triggers reload of all resources
   */
  loadDashboard(): void {
    this.statsResource.reload();
    this.tasksResource.reload();
  }
}
