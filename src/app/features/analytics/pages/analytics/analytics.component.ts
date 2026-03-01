import { ChangeDetectionStrategy, Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatCardModule } from '@angular/material/card';
import { MatGridListModule } from '@angular/material/grid-list';
import { AnalyticsStore } from '../../state/analytics.store';
import { SkeletonComponent } from '../../../../shared/components/skeleton/skeleton.component';

/**
 * Analytics Page Component
 * Displays task analytics with charts and metrics
 */
@Component({
  selector: 'app-analytics',
  imports: [CommonModule, MatCardModule, MatGridListModule, SkeletonComponent],
  templateUrl: './analytics.component.html',
  styleUrl: './analytics.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AnalyticsComponent implements OnInit {
  private store = inject(AnalyticsStore);

  readonly loading = this.store.loading;
  readonly analytics = this.store.analytics;

  ngOnInit(): void {
    this.store.loadAnalytics();
  }
}
