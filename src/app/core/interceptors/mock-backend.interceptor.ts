import { HttpInterceptorFn, HttpResponse } from '@angular/common/http';
import { inject } from '@angular/core';
import { of, throwError } from 'rxjs';
import { delay, mergeMap } from 'rxjs/operators';
import { Task } from '../models/task.model';
import { InMemoryDataService } from '../services/in-memory-data.service';

/**
 * Mock Backend Interceptor
 * Intercepts calls to /api/* and routes them to InMemoryDataService
 */
export const mockBackendInterceptor: HttpInterceptorFn = (req, next) => {
  const inMemoryData = inject(InMemoryDataService);

  if (!req.url.startsWith('/api/')) {
    return next(req);
  }

  return of(null).pipe(
    delay(300), // Simulate network delay
    mergeMap(() => {
      // 1. Tasks
      if (req.url === '/api/tasks' && req.method === 'GET') {
        return inMemoryData
          .getTasks()
          .pipe(mergeMap((data) => of(new HttpResponse({ status: 200, body: data }))));
      }

      if (req.url === '/api/tasks' && req.method === 'POST') {
        return inMemoryData
          .createTask(req.body as Omit<Task, 'id' | 'createdAt' | 'updatedAt'>)
          .pipe(mergeMap((data) => of(new HttpResponse({ status: 201, body: data }))));
      }

      if (req.url.match(/\/api\/tasks\/([a-zA-Z0-9-]+)/) && req.method === 'GET') {
        const id = req.url.split('/').pop()!;
        return inMemoryData.getTaskById(id).pipe(
          mergeMap((data) => {
            if (data) return of(new HttpResponse({ status: 200, body: data }));
            return throwError(() => ({ status: 404, message: 'Task not found' }));
          }),
        );
      }

      if (
        req.url.match(/\/api\/tasks\/([a-zA-Z0-9-]+)/) &&
        (req.method === 'PUT' || req.method === 'PATCH')
      ) {
        const id = req.url.split('/').pop()!;
        return inMemoryData.updateTask(id, req.body as Partial<Task>).pipe(
          mergeMap((data) => {
            if (data) return of(new HttpResponse({ status: 200, body: data }));
            return throwError(() => ({ status: 404, message: 'Task not found' }));
          }),
        );
      }

      if (req.url.match(/\/api\/tasks\/([a-zA-Z0-9-]+)/) && req.method === 'DELETE') {
        const id = req.url.split('/').pop()!;
        return inMemoryData.deleteTask(id).pipe(
          mergeMap((success) => {
            if (success) return of(new HttpResponse({ status: 200, body: { success: true } }));
            return throwError(() => ({ status: 404, message: 'Task not found' }));
          }),
        );
      }

      // 2. Statistics
      if (req.url === '/api/statistics' && req.method === 'GET') {
        return inMemoryData
          .getStatistics()
          .pipe(mergeMap((data) => of(new HttpResponse({ status: 200, body: data }))));
      }

      // 3. Users
      if (req.url === '/api/users' && req.method === 'GET') {
        return inMemoryData
          .getUsers()
          .pipe(mergeMap((data) => of(new HttpResponse({ status: 200, body: data }))));
      }

      return throwError(() => ({ status: 404, message: 'Not found' }));
    }),
  );
};
