import { ChangeDetectionStrategy, Component, Input, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';

/**
 * Skeleton Component - Loading placeholder component
 * Displays a skeleton screen while content is loading
 */
@Component({
  selector: 'app-skeleton',
  imports: [CommonModule],
  templateUrl: './skeleton.component.html',
  styleUrl: './skeleton.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SkeletonComponent implements OnInit {
  @Input() type: 'card' | 'text' | 'line' = 'card';
  @Input() count = 1;
  @Input() height = '20px';
  @Input() width = '100%';

  items: unknown[] = [];

  ngOnInit(): void {
    this.items = Array.from({ length: this.count });
  }
}
