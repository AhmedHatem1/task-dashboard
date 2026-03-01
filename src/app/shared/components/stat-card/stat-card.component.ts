import { Component, Input, ChangeDetectionStrategy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatIconModule } from '@angular/material/icon';
import { MatCardModule } from '@angular/material/card';

/**
 * Stat Card Component - Displays statistics in a card format
 * Used to show metrics like total tasks, completed tasks, etc.
 */
@Component({
  standalone: true,
  selector: 'app-stat-card',
  templateUrl: './stat-card.component.html',
  styleUrl: './stat-card.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [CommonModule, MatIconModule, MatCardModule],
})
export class StatCardComponent {
  @Input() title!: string;
  @Input() value!: number;
  @Input() change!: string;
  @Input() changeLabel!: string;
  @Input() icon!: string;
  @Input() color = '#2563eb';
  @Input() changeType: 'positive' | 'negative' | 'neutral' = 'neutral';
  /** When 'solid', icon uses full color background with white icon (e.g. Completed, Overdue) */
  @Input() iconVariant: 'outline' | 'solid' = 'outline';
}
