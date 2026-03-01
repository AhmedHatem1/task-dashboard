import { TestBed } from '@angular/core/testing';
import { of, throwError } from 'rxjs';
import { AnalyticsStore } from './analytics.store';
import { ApiService } from '../../../core/services/api.service';

import { Task } from '../../../core/models/task.model';
import { TaskStatus, TaskPriority } from '../../../core/models/enums';

const tasks: Task[] = [
  {
    id: '1',
    status: TaskStatus.Todo,
    priority: TaskPriority.High,
    isOverdue: false,
    assignee: { id: 'u1', name: '', avatar: '', email: '' },
    title: '',
    description: '',
    dueDate: '',
    tags: [],
    createdAt: '',
    updatedAt: '',
  },
  {
    id: '2',
    status: TaskStatus.Done,
    priority: TaskPriority.Medium,
    isOverdue: false,
    assignee: { id: 'u1', name: '', avatar: '', email: '' },
    title: '',
    description: '',
    dueDate: '',
    tags: [],
    createdAt: '',
    updatedAt: '',
  },
  {
    id: '3',
    status: TaskStatus.InProgress,
    priority: TaskPriority.Low,
    isOverdue: false,
    assignee: { id: 'u2', name: '', avatar: '', email: '' },
    title: '',
    description: '',
    dueDate: '',
    tags: [],
    createdAt: '',
    updatedAt: '',
  },
];

describe('AnalyticsStore', () => {
  let store: AnalyticsStore;
  let apiSpy: Partial<Record<string, ReturnType<typeof vi.fn>>>;

  beforeEach(() => {
    apiSpy = { getTasks: vi.fn() };
    TestBed.configureTestingModule({
      providers: [AnalyticsStore, { provide: ApiService, useValue: apiSpy }],
    });

    store = TestBed.inject(AnalyticsStore);
  });

  it('should create with default state', () => {
    expect(store).toBeTruthy();
    expect(store.analytics()).toBeNull();
    expect(store.loading()).toBeFalsy();
  });

  it('loadAnalytics populates analytics value and charts', () => {
    (apiSpy['getTasks'] as ReturnType<typeof vi.fn>).mockReturnValue(of({ tasks }));

    store.loadAnalytics();

    const a = store.analytics();
    expect(a).toBeTruthy();
    expect(a?.totalTasks).toBe(3);
    expect(a?.completedTasks).toBe(1);
    expect(a?.inProgressTasks).toBe(1);

    // check chart data computed values
    const pChart = store.priorityChartData();
    expect(pChart.datasets[0].data).toEqual([1, 1, 1]);

    const sChart = store.statusChartData();
    expect(sChart.datasets[0].data).toEqual([1, 1, 1]);
  });

  it('loadAnalytics handles error', () => {
    (apiSpy['getTasks'] as ReturnType<typeof vi.fn>).mockReturnValue(
      throwError(() => new Error('err')),
    );

    store.loadAnalytics();
    expect(store.error()).toBeTruthy();
    expect(store.loading()).toBeFalsy();
  });
});
