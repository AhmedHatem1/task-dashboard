import { Component, signal } from '@angular/core';
import { RouterOutlet } from '@angular/router';

/**
 * Root component for the Task Management Dashboard application
 *
 * **Architecture:**
 * - Standalone component that bootstraps the router
 * - Minimal component - only renders router outlet
 * - All state managed in feature stores and services
 *
 * **Change Detection:**
 * - Uses default strategy (required for router outlet)
 *
 * @component
 * @selector app-root
 */
@Component({
  selector: 'app-root',
  templateUrl: './app.component.html',
  styleUrl: './app.component.scss',
  imports: [RouterOutlet],
  standalone: true,
})
export class AppComponent {
  /** Application title */
  protected readonly title = signal('task-dashboard');
}
