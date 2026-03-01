import {
  ChangeDetectionStrategy,
  Component,
  OnInit,
  inject,
  signal,
  computed,
} from '@angular/core';
import { TaskStatus, TaskPriority } from '../../../../core/models/enums';
import { CommonModule } from '@angular/common';
import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatSelectModule } from '@angular/material/select';
import { MatTabsModule } from '@angular/material/tabs';
import { MatMenuModule } from '@angular/material/menu';
import { BaseChartDirective } from 'ng2-charts';
import { ChartConfiguration, ChartOptions } from 'chart.js';
import { StatCardComponent } from '../../../../shared/components/stat-card/stat-card.component';
import { SkeletonComponent } from '../../../../shared/components/skeleton/skeleton.component';
import { TaskCardComponent } from '../../../../shared/components/task-card/task-card.component';
import { DashboardStore } from '../../state/dashboard.store';
import { TaskStore } from '../../../tasks/state/task.store';
import { Task } from '../../../../core/models/task.model';
import {
  ConfirmDialogComponent,
  ConfirmDialogData,
} from '../../../../shared/components/confirm-dialog/confirm-dialog.component';
import { CreateTaskDialogComponent } from '../../../tasks/components/create-task/create-task.dialog.component';
import { CdkDragDrop, DragDropModule } from '@angular/cdk/drag-drop';

/**
 * Dashboard Page Component
 * Displays overview statistics and kanban task board
 *
 * **Architecture:**
 * - Container component that orchestrates dashboard view
 * - Uses DashboardStore for statistics and TaskStore for tasks
 * - Implements drag-and-drop task movement between statuses
 * - Emits dialog actions for task CRUD operations
 *
 * **Signals & Reactivity:**
 * - Uses Angular Signals for fine-grained reactivity
 * - Computed values derive from store signals
 * - No manual subscription management (computed automatically)
 *
 * **Change Detection:**
 * - OnPush strategy to prevent unnecessary re-renders
 * - Only re-renders when input properties change or signals update
 *
 * **Performance:**
 * - Uses trackBy on *ngFor loops
 * - Lazy-loads feature modules
 *
 * @component
 * @selector app-dashboard
 */
@Component({
  selector: 'app-dashboard',
  imports: [
    CommonModule,
    MatCardModule,
    MatIconModule,
    MatButtonModule,
    MatFormFieldModule,
    MatSelectModule,
    MatTabsModule,
    MatMenuModule,
    MatDialogModule,
    BaseChartDirective,
    StatCardComponent,
    SkeletonComponent,
    TaskCardComponent,
    DragDropModule,
  ],
  templateUrl: './dashboard.component.html',
  styleUrl: './dashboard.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DashboardComponent implements OnInit {
  private dashboardStore = inject(DashboardStore);
  private taskStore = inject(TaskStore);
  private dialog = inject(MatDialog);

  readonly statistics = this.dashboardStore.statistics;
  readonly recentTasks = this.dashboardStore.recentTasks;
  readonly loading = this.dashboardStore.loading;
  readonly taskLoading = this.taskStore.loading;
  readonly byStatus = this.taskStore.filteredByStatus;

  readonly chartData = computed<ChartConfiguration<'doughnut'>['data']>(() => {
    const statusData = this.byStatus();
    return {
      labels: ['To Do', 'In Progress', 'Done'],
      datasets: [
        {
          data: [statusData.todo.length, statusData.inProgress.length, statusData.done.length],
          backgroundColor: ['#e5e7eb', '#3b82f6', '#10b981'],
          borderWidth: 1,
        },
      ],
    };
  });

  readonly chartOptions: ChartOptions<'doughnut'> = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: 'bottom',
      },
    },
  };

  readonly selectedStatusIndex = signal(0);
  readonly priorityFilter = signal<TaskPriority | null>(null);
  readonly priorities: readonly TaskPriority[] = [
    TaskPriority.High,
    TaskPriority.Medium,
    TaskPriority.Low,
  ];

  ngOnInit(): void {
    this.dashboardStore.loadDashboard();
    this.taskStore.load();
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
        this.taskStore.delete(task.id);
      }
    });
  }

  onStatusChange(event: { task: Task; status: string }): void {
    this.taskStore.update(event.task.id, {
      status: event.status as Task['status'],
    });
  }

  onTabChange(index: number): void {
    const map: (TaskStatus | null)[] = [
      null,
      TaskStatus.Todo,
      TaskStatus.InProgress,
      TaskStatus.Done,
    ];
    this.selectedStatusIndex.set(index);
    this.taskStore.setStatusFilter(map[index] || null);
  }

  onPriorityFilterChange(priority: TaskPriority | null): void {
    this.priorityFilter.set(priority);
    this.taskStore.setPriorityFilter(priority);
  }

  onTaskDrop(event: CdkDragDrop<Task[]>): void {
    if (event.previousContainer !== event.container) {
      const task = event.item.data as Task;
      const newStatus = event.container.id as Task['status'];
      this.taskStore.move(task, newStatus);
    }
  }
}
