import { ChangeDetectionStrategy, Component, OnInit, inject, signal } from '@angular/core';
import { TaskStatus, TaskPriority } from '../../../../core/models/enums';
import { CommonModule } from '@angular/common';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { MatMenuModule } from '@angular/material/menu';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatSelectModule } from '@angular/material/select';
import { TaskStore } from '../../state/task.store';
import {
  ConfirmDialogComponent,
  ConfirmDialogData,
} from '../../../../shared/components/confirm-dialog/confirm-dialog.component';
import { TaskCardComponent } from '../../../../shared/components/task-card/task-card.component';
import { SkeletonComponent } from '../../../../shared/components/skeleton/skeleton.component';
import { Task } from '../../../../core/models/task.model';
import { CreateTaskDialogComponent } from '../../components/create-task/create-task.dialog.component';
import { CdkDragDrop, DragDropModule } from '@angular/cdk/drag-drop';

/**
 * Tasks Page Component
 * Displays all tasks in a board view with filtering and search
 *
 * **Architecture:**
 * - Container component that provides task filtering UI
 * - Delegates task state management to TaskStore
 * - Orchestrates CRUD dialogs (create, edit, delete)
 * - Implements drag-and-drop for status updates
 *
 * **Filtering:**
 * - Real-time filtering by search query, status, priority, assignee
 * - All filters applied via TaskStore computed signals
 * - No manual filtering logic in component
 *
 * **Change Detection:**
 * - OnPush strategy for performance
 * - Only re-renders when signals change
 *
 * **Performance:**
 * - Signals-based reactivity (no subscriptions needed)
 * - TrackBy function on *ngFor loops
 * - Lazy-loaded via router
 *
 * @component
 * @selector app-tasks
 */
@Component({
  selector: 'app-tasks',
  imports: [
    CommonModule,
    MatButtonModule,
    MatIconModule,
    MatDialogModule,
    MatMenuModule,
    MatFormFieldModule,
    MatSelectModule,
    DragDropModule,
    TaskCardComponent,
    SkeletonComponent,
  ],
  templateUrl: './tasks.component.html',
  styleUrl: './tasks.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TasksComponent implements OnInit {
  private dialog = inject(MatDialog);
  private store = inject(TaskStore);

  readonly tasks = this.store.filtered;
  readonly loading = this.store.loading;
  readonly byStatus = this.store.filteredByStatus;

  readonly statusFilter = signal<TaskStatus | null>(null);
  readonly priorityFilter = signal<TaskPriority | null>(null);

  readonly priorities: TaskPriority[] = [TaskPriority.High, TaskPriority.Medium, TaskPriority.Low];

  selectedStatusIndex = 0;

  ngOnInit(): void {
    this.store.load();
  }

  onCreateTask(): void {
    this.dialog.open(CreateTaskDialogComponent, {
      width: '560px',
      panelClass: 'create-task-dialog',
      disableClose: false,
    });
  }

  onEditTask(task: Task): void {
    this.dialog.open(CreateTaskDialogComponent, {
      width: '560px',
      panelClass: 'create-task-dialog',
      data: task,
      disableClose: false,
    });
  }

  onDeleteTask(task: Task): void {
    const dialogRef = this.dialog.open(ConfirmDialogComponent, {
      width: '400px',
      data: {
        title: 'Delete Task',
        message: `Are you sure you want to delete "${task.title}"? This action cannot be undone.`,
        confirmText: 'Delete',
        cancelText: 'Cancel',
        isDangerous: true,
      } as ConfirmDialogData,
    });

    dialogRef.afterClosed().subscribe((result) => {
      if (result) {
        this.store.delete(task.id);
      }
    });
  }

  onStatusChange(event: { task: Task; status: TaskStatus }): void {
    this.store.update(event.task.id, {
      status: event.status,
    });
  }

  onStatusFilterChange(status: TaskStatus | null): void {
    this.statusFilter.set(status);
    this.store.setStatusFilter(status);
  }

  onPriorityFilterChange(priority: TaskPriority | null): void {
    this.priorityFilter.set(priority);
    this.store.setPriorityFilter(priority);
  }

  /** called when the status tab changes */
  onTabChange(index: number): void {
    // index 0 is 'All', subsequent correlate to statuses array
    const map: (TaskStatus | null)[] = [
      null,
      TaskStatus.Todo,
      TaskStatus.InProgress,
      TaskStatus.Done,
    ];
    this.selectedStatusIndex = index;
    this.onStatusFilterChange(map[index] || null);
  }

  onTaskDrop(event: CdkDragDrop<Task[]>): void {
    if (event.previousContainer !== event.container) {
      const task = event.item.data as Task;
      const newStatus = event.container.id as TaskStatus;
      this.store.move(task, newStatus);
    }
  }
}
