import { Injectable, signal, computed, inject } from '@angular/core';
import { httpResource } from '@angular/common/http';
import { Task } from '../../../core/models/task.model';
import { TaskStatus, TaskPriority } from '../../../core/models/enums';
import { ApiService } from '../../../core/services/api.service';

@Injectable({ providedIn: 'root' })
export class TaskStore {
  private api = inject(ApiService);

  // Private signals
  private tasksResource = httpResource<{ tasks: Task[] }>(() => '/api/tasks');
  private _searchQuery = signal<string>('');
  private _filterStatus = signal<TaskStatus | null>(null);
  private _filterPriority = signal<TaskPriority | null>(null);
  private _filterAssignee = signal<string | null>(null);

  // Custom loading and error states for mutations
  private _mutationLoading = signal(false);
  private _mutationError = signal<string | null>(null);

  // Public read-only signals
  readonly tasks = computed(() => this.tasksResource.value()?.tasks || []);
  readonly loading = computed(() => this.tasksResource.isLoading() || this._mutationLoading());
  readonly error = computed(() => {
    const err = this.tasksResource.error() || this._mutationError();
    return err instanceof Error ? err.message : typeof err === 'string' ? err : null;
  });
  readonly searchQuery = this._searchQuery.asReadonly();
  readonly filterStatus = this._filterStatus.asReadonly();
  readonly filterPriority = this._filterPriority.asReadonly();
  readonly filterAssignee = this._filterAssignee.asReadonly();

  // Computed derived signals
  readonly todo = computed(() => this.tasks().filter((t) => t.status === TaskStatus.Todo));

  readonly inProgress = computed(() =>
    this.tasks().filter((t) => t.status === TaskStatus.InProgress),
  );

  readonly done = computed(() => this.tasks().filter((t) => t.status === TaskStatus.Done));

  readonly total = computed(() => this.tasks().length);

  readonly completed = computed(
    () => this.tasks().filter((t) => t.status === TaskStatus.Done).length,
  );

  readonly overdue = computed(
    () =>
      this.tasks().filter(
        (t) => t.isOverdue && t.status !== TaskStatus.Done && new Date(t.dueDate) < new Date(),
      ).length,
  );

  readonly filtered = computed(() => {
    let result = this.tasks();

    // Apply search filter
    const query = this._searchQuery().toLowerCase();
    if (query) {
      result = result.filter(
        (t) => t.title.toLowerCase().includes(query) || t.description.toLowerCase().includes(query),
      );
    }

    // Apply status filter
    const status = this._filterStatus();
    if (status) {
      result = result.filter((t) => t.status === status);
    }

    // Apply priority filter
    const priority = this._filterPriority();
    if (priority) {
      result = result.filter((t) => t.priority === priority);
    }

    // Apply assignee filter
    const assignee = this._filterAssignee();
    if (assignee) {
      result = result.filter((t) => t.assignee.id === assignee);
    }

    return result;
  });

  readonly byStatus = computed(() => ({
    todo: this.todo(),
    inProgress: this.inProgress(),
    done: this.done(),
  }));

  readonly filteredByStatus = computed(() => {
    const list = this.filtered();
    return {
      todo: list.filter((t) => t.status === TaskStatus.Todo),
      inProgress: list.filter((t) => t.status === TaskStatus.InProgress),
      done: list.filter((t) => t.status === TaskStatus.Done),
    };
  });

  /**
   * Load all tasks from API
   */
  load(): void {
    this.tasksResource.reload();
  }

  /**
   * Create a new task
   */
  create(task: Omit<Task, 'id' | 'createdAt' | 'updatedAt'>): void {
    this._mutationLoading.set(true);
    this._mutationError.set(null);

    this.api.createTask(task).subscribe({
      next: (newTask) => {
        this.tasksResource.update((val) =>
          val ? { tasks: [newTask, ...val.tasks] } : { tasks: [newTask] },
        );
        this._mutationLoading.set(false);
      },
      error: (err) => {
        this._mutationError.set(err.message || 'Failed to create task');
        this._mutationLoading.set(false);
      },
    });
  }

  /**
   * Update an existing task with optimistic UI updates
   */
  update(id: string, updates: Partial<Task>): void {
    this._mutationLoading.set(true);
    this._mutationError.set(null);

    let rollbackTasks: Task[] | undefined;
    this.tasksResource.update((val) => {
      if (!val) return val;
      rollbackTasks = [...val.tasks];
      return { tasks: val.tasks.map((t) => (t.id === id ? ({ ...t, ...updates } as Task) : t)) };
    });

    this.api.updateTask(id, updates).subscribe({
      next: (updated) => {
        if (updated) {
          this.tasksResource.update((val) =>
            val ? { tasks: val.tasks.map((t) => (t.id === id ? updated : t)) } : val,
          );
        }
        this._mutationLoading.set(false);
      },
      error: (err) => {
        if (rollbackTasks) {
          this.tasksResource.update(() => ({ tasks: rollbackTasks! }));
        }
        this._mutationError.set(err.message || 'Failed to update task');
        this._mutationLoading.set(false);
      },
    });
  }

  /**
   * Move task to a different status (used for drag & drop)
   */
  move(task: Task, status: TaskStatus): void {
    if (task.status === status) return;
    this.update(task.id, { status });
  }

  /**
   * Delete a task
   */
  delete(id: string): void {
    this._mutationLoading.set(true);
    this._mutationError.set(null);

    this.api.deleteTask(id).subscribe({
      next: (success) => {
        if (success) {
          this.tasksResource.update((val) =>
            val ? { tasks: val.tasks.filter((t) => t.id !== id) } : val,
          );
        }
        this._mutationLoading.set(false);
      },
      error: (err) => {
        this._mutationError.set(err.message || 'Failed to delete task');
        this._mutationLoading.set(false);
      },
    });
  }

  /**
   * Set search query
   */
  setSearchQuery(query: string): void {
    this._searchQuery.set(query);
  }

  /**
   * Set status filter
   */
  setStatusFilter(status: TaskStatus | null): void {
    this._filterStatus.set(status);
  }

  /**
   * Set priority filter
   */
  setPriorityFilter(priority: TaskPriority | null): void {
    this._filterPriority.set(priority);
  }

  /**
   * Set assignee filter
   */
  setAssigneeFilter(assigneeId: string | null): void {
    this._filterAssignee.set(assigneeId);
  }

  /**
   * Clear all filters
   */
  clearFilters(): void {
    this._searchQuery.set('');
    this._filterStatus.set(null);
    this._filterPriority.set(null);
    this._filterAssignee.set(null);
  }
}
