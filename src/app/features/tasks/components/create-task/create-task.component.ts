import { ChangeDetectionStrategy, Component } from '@angular/core';

/**
 * Placeholder component - actual implementation is in create-task.dialog.ts
 */
@Component({
  selector: 'app-create-task',
  imports: [],
  templateUrl: './create-task.component.html',
  styleUrl: './create-task.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CreateTaskComponent {}
