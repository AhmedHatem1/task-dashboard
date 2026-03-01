import { Component, ChangeDetectionStrategy, inject } from '@angular/core';
import { RouterOutlet, RouterLink, RouterLinkActive } from '@angular/router';
import { MatSidenavModule } from '@angular/material/sidenav';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatListModule } from '@angular/material/list';
import { MatDialog } from '@angular/material/dialog';
import { CommonModule } from '@angular/common';
import { SearchInputComponent } from '../../shared/components/search-input/search-input.component';
import { TaskStore } from '../tasks/state/task.store';
import { CreateTaskDialogComponent } from '../tasks/components/create-task/create-task.dialog.component';

/**
 * Layout Component
 * Main layout wrapper with sidebar navigation and global search
 *
 * **Architecture:**
 * - Container component that wraps all feature pages
 * - Manages sidebar navigation and search state
 * - Delegates task creation to TaskStore via dialogs
 *
 * **Change Detection:**
 * - OnPush strategy for optimal re-rendering performance
 *
 * @component
 * @selector app-layout
 */
@Component({
  standalone: true,
  selector: 'app-layout',
  imports: [
    CommonModule,
    RouterOutlet,
    RouterLink,
    RouterLinkActive,
    MatSidenavModule,
    MatIconModule,
    MatButtonModule,
    MatListModule,
    SearchInputComponent,
  ],
  templateUrl: './layout.component.html',
  styleUrl: './layout.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class LayoutComponent {
  private taskStore = inject(TaskStore);
  private dialog = inject(MatDialog);

  onSearch(query: string): void {
    this.taskStore.setSearchQuery(query);
  }

  onCreateTask(): void {
    this.dialog.open(CreateTaskDialogComponent, {
      width: '560px',
      panelClass: 'create-task-dialog',
      disableClose: false,
    });
  }
}
