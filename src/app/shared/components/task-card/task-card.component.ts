import { ChangeDetectionStrategy, Component, Input, Output, EventEmitter } from '@angular/core';
import { TaskStatus, TaskPriority } from '../../../core/models/enums';
import { CommonModule } from '@angular/common';
import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatChipsModule } from '@angular/material/chips';
import { MatMenuModule } from '@angular/material/menu';
import { Task } from '../../../core/models/task.model';

/**
 * Task Card Component - Displays a task in card format
 * Presentational component that receives task data as input
 * Emits events for edit, delete, and status change actions
 */
@Component({
  selector: 'app-task-card',
  imports: [
    CommonModule,
    MatCardModule,
    MatIconModule,
    MatButtonModule,
    MatChipsModule,
    MatMenuModule,
  ],
  templateUrl: './task-card.component.html',
  styleUrl: './task-card.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TaskCardComponent {
  @Input() task!: Task;
  @Output() edit = new EventEmitter<Task>();
  @Output() delete = new EventEmitter<Task>();
  @Output() statusChange = new EventEmitter<{ task: Task; status: TaskStatus }>();

  onEdit(): void {
    this.edit.emit(this.task);
  }

  onDelete(): void {
    this.delete.emit(this.task);
  }

  onStatusChange(status: TaskStatus): void {
    this.statusChange.emit({ task: this.task, status });
  }

  getPriorityBgColor(): string {
    switch (this.task.priority) {
      case TaskPriority.High:
        return '#dc2626';
      case TaskPriority.Medium:
        return '#ea580c';
      case TaskPriority.Low:
        return '#16a34a';
      default:
        return '#6b7280';
    }
  }

  getDueStatusInfo(): { text: string; emoji: string; class: string } {
    if (this.task.status === TaskStatus.Done) {
      const completedDate = this.task.completedAt ? new Date(this.task.completedAt) : new Date();
      const today = new Date();
      const isToday =
        completedDate.getDate() === today.getDate() &&
        completedDate.getMonth() === today.getMonth() &&
        completedDate.getFullYear() === today.getFullYear();
      return {
        text: isToday ? 'Completed today' : `Completed ${this.formatRelativeDate(completedDate)}`,
        emoji: '✅',
        class: 'status-completed',
      };
    }
    const due = new Date(this.task.dueDate);
    const now = new Date();
    now.setHours(0, 0, 0, 0);
    due.setHours(0, 0, 0, 0);
    const diffDays = Math.ceil((due.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
    if (diffDays < 0) {
      return {
        text: `Overdue by ${Math.abs(diffDays)} day${Math.abs(diffDays) !== 1 ? 's' : ''}`,
        emoji: '⚠️',
        class: 'status-overdue',
      };
    }
    if (diffDays === 0) {
      return { text: 'Due today', emoji: '🔴', class: 'status-due' };
    }
    return {
      text: `Due in ${diffDays} day${diffDays !== 1 ? 's' : ''}`,
      emoji: '🕐',
      class: 'status-due',
    };
  }

  private formatRelativeDate(date: Date): string {
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));
    if (diffDays === 0) return 'today';
    if (diffDays === 1) return 'yesterday';
    if (diffDays < 7) return `${diffDays} days ago`;
    return date.toLocaleDateString();
  }

  getAssigneeInitials(): string {
    const name = this.task.assignee?.name ?? '';
    return name
      .split(' ')
      .map((n) => n[0])
      .join('')
      .toUpperCase()
      .slice(0, 2);
  }

  getCategory(): string {
    return this.task.tags?.length ? this.task.tags[0] : '';
  }

  getStatusIcon(): string {
    switch (this.task.status) {
      case TaskStatus.Todo:
        return 'radio_button_unchecked';
      case TaskStatus.InProgress:
        return 'schedule';
      case TaskStatus.Done:
        return 'check_circle';
      default:
        return 'help_outline';
    }
  }

  isOverdue(): boolean {
    return this.task.isOverdue ?? false;
  }
}
