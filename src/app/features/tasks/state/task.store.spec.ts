import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { TaskStore } from './task.store';

describe('TaskStore', () => {
  let store: TaskStore;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [TaskStore, provideHttpClient(), provideHttpClientTesting()],
    });

    store = TestBed.inject(TaskStore);
  });

  it('should create', () => {
    expect(store).toBeTruthy();
  });
});
