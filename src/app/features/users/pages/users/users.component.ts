import { ChangeDetectionStrategy, Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatCardModule } from '@angular/material/card';
import { MatGridListModule } from '@angular/material/grid-list';
import { MatChipsModule } from '@angular/material/chips';
import { MatIconModule } from '@angular/material/icon';
import { ApiService } from '../../../../core/services/api.service';
import { SkeletonComponent } from '../../../../shared/components/skeleton/skeleton.component';
import { signal } from '@angular/core';
import { User } from '../../../../core/models/user.model';
import { Task } from '../../../../core/models/task.model';

/**
 * Users/Team Management Page
 * Displays all team members and their task assignments
 */
@Component({
  selector: 'app-users',
  imports: [
    CommonModule,
    MatCardModule,
    MatGridListModule,
    MatChipsModule,
    MatIconModule,
    SkeletonComponent,
  ],
  templateUrl: './users.component.html',
  styleUrl: './users.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class UsersComponent implements OnInit {
  private api = inject(ApiService);

  readonly users = signal<User[]>([]);
  readonly loading = signal(false);
  readonly error = signal<string | null>(null);
  readonly userStats = signal<Map<string, number>>(new Map());

  ngOnInit(): void {
    this.loadUsers();
  }

  private loadUsers(): void {
    this.loading.set(true);
    this.error.set(null);

    this.api.getUsers().subscribe({
      next: (res) => {
        this.users.set(res.users);
        this.loadUserStats();
        this.loading.set(false);
      },
      error: (err: { message?: string }) => {
        this.error.set(err.message || 'Failed to load users');
        this.loading.set(false);
      },
    });
  }

  private loadUserStats(): void {
    this.api.getTasks().subscribe({
      next: (res) => {
        const stats = new Map<string, number>();
        res.tasks.forEach((task: Task) => {
          const userId = task.assignee.id;
          stats.set(userId, (stats.get(userId) || 0) + 1);
        });
        this.userStats.set(stats);
      },
      error: () => {
        // Silently fail Stats calculation
      },
    });
  }

  getUserTaskCount(userId: string): number {
    return this.userStats().get(userId) || 0;
  }
}
