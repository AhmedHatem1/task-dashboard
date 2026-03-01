import { ChangeDetectionStrategy, Component, EventEmitter, Input, Output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MatInputModule } from '@angular/material/input';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { debounceTime, distinctUntilChanged, Subject } from 'rxjs';

/**
 * Search Input Component - Search field for filtering tasks
 * Emits search query with debounce to prevent excessive API calls
 */
@Component({
  selector: 'app-search-input',
  imports: [
    CommonModule,
    FormsModule,
    MatInputModule,
    MatFormFieldModule,
    MatIconModule,
    MatButtonModule,
  ],
  templateUrl: './search-input.component.html',
  styleUrl: './search-input.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SearchInputComponent {
  @Input() placeholder = 'Search tasks...';
  @Input() searchQuery = '';
  @Output() queryChange = new EventEmitter<string>();
  @Output() searchEvent = new EventEmitter<string>();

  private searchSubject = new Subject<string>();

  constructor() {
    this.searchSubject.pipe(debounceTime(300), distinctUntilChanged()).subscribe((query) => {
      this.searchEvent.emit(query);
    });
  }

  onSearchInput(event: Event): void {
    const target = event.target as HTMLInputElement;
    const query = target.value;
    this.queryChange.emit(query);
    this.searchSubject.next(query);
  }

  onClear(): void {
    this.queryChange.emit('');
    this.searchEvent.emit('');
  }
}
