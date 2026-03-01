import { TestBed } from '@angular/core/testing';
import { of, throwError } from 'rxjs';

import { ApiService } from './api.service';
import { InMemoryDataService } from './in-memory-data.service';
import { Task } from '../models/task.model';

// use Vitest globals

describe('ApiService', () => {
  let service: ApiService;
  let dataSpy: Partial<Record<string, ReturnType<typeof vi.fn>>>;

  beforeEach(() => {
    dataSpy = {
      getTasks: vi.fn(),
      getTaskById: vi.fn(),
      createTask: vi.fn(),
      updateTask: vi.fn(),
      deleteTask: vi.fn(),
      getUsers: vi.fn(),
      getStatistics: vi.fn(),
      searchTasks: vi.fn(),
      filterTasks: vi.fn(),
      initialize: vi.fn(),
    };

    TestBed.configureTestingModule({
      providers: [{ provide: InMemoryDataService, useValue: dataSpy }],
    });
    service = TestBed.inject(ApiService);
  });
  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('getTasks should forward to data service', async () => {
    const mock = { tasks: [] };
    (dataSpy['getTasks'] as ReturnType<typeof vi.fn>).mockReturnValue(of(mock));
    const res = await service.getTasks().toPromise();
    expect(res).toEqual(mock);
    expect(dataSpy['getTasks']).toHaveBeenCalled();
  });

  it('errors from data service are caught', async () => {
    (dataSpy['getTasks'] as ReturnType<typeof vi.fn>).mockReturnValue(
      throwError(() => new Error('fail')),
    );
    await service
      .getTasks()
      .toPromise()
      .catch((err: Error) => {
        expect(err.message).toContain('fail');
      });
  });

  // Can add additional simple smoke tests for wrappers
  it('create/update/delete/search/filter call underlying methods', () => {
    (dataSpy['createTask'] as ReturnType<typeof vi.fn>).mockReturnValue(of({} as Task));
    service.createTask({} as Omit<Task, 'id' | 'createdAt' | 'updatedAt'>).subscribe();
    expect(dataSpy['createTask']).toHaveBeenCalled();

    (dataSpy['updateTask'] as ReturnType<typeof vi.fn>).mockReturnValue(of(null));
    service.updateTask('1', {}).subscribe();
    expect(dataSpy['updateTask']).toHaveBeenCalledWith('1', {});

    (dataSpy['deleteTask'] as ReturnType<typeof vi.fn>).mockReturnValue(of(true));
    service.deleteTask('1').subscribe();
    expect(dataSpy['deleteTask']).toHaveBeenCalledWith('1');

    (dataSpy['searchTasks'] as ReturnType<typeof vi.fn>).mockReturnValue(of([]));
    service.searchTasks('q').subscribe();
    expect(dataSpy['searchTasks']).toHaveBeenCalledWith('q');
  });
});
