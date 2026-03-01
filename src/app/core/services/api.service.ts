import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, catchError, retry, throwError } from 'rxjs';
import { Task } from '../models/task.model';
import { InMemoryDataService, Statistic } from './in-memory-data.service';
import { User } from './../models/user.model';

/**
 * API Service for handling all HTTP requests
 * Uses in-memory data service for mock API, but can be switched to real backend
 */
@Injectable({
  providedIn: 'root',
})
export class ApiService {
  private http = inject(HttpClient);
  private inMemoryData = inject(InMemoryDataService);

  /**
   * Retrieves all tasks from the API
   */
  getTasks(): Observable<{ tasks: Task[] }> {
    return this.inMemoryData.getTasks().pipe(
      retry(2),
      catchError((error) => this.handleError(error)),
    );
  }

  /**
   * Retrieves a specific task by ID
   */
  getTaskById(id: string): Observable<Task | null> {
    return this.inMemoryData.getTaskById(id).pipe(
      retry(2),
      catchError((error) => this.handleError(error)),
    );
  }

  /**
   * Creates a new task
   */
  createTask(task: Omit<Task, 'id' | 'createdAt' | 'updatedAt'>): Observable<Task> {
    return this.inMemoryData.createTask(task).pipe(catchError((error) => this.handleError(error)));
  }

  /**
   * Updates an existing task
   */
  updateTask(id: string, updates: Partial<Task>): Observable<Task | null> {
    return this.inMemoryData
      .updateTask(id, updates)
      .pipe(catchError((error) => this.handleError(error)));
  }

  /**
   * Deletes a task
   */
  deleteTask(id: string): Observable<boolean> {
    return this.inMemoryData.deleteTask(id).pipe(catchError((error) => this.handleError(error)));
  }

  /**
   * Retrieves all users
   */
  getUsers(): Observable<{ users: User[] }> {
    return this.inMemoryData.getUsers().pipe(
      retry(2),
      catchError((error) => this.handleError(error)),
    );
  }

  /**
   * Retrieves dashboard statistics
   */
  getStatistics(): Observable<{ statistics: Statistic[] }> {
    return this.inMemoryData.getStatistics().pipe(
      retry(2),
      catchError((error) => this.handleError(error)),
    );
  }

  /**
   * Searches tasks by query string
   */
  searchTasks(query: string): Observable<Task[]> {
    return this.inMemoryData
      .searchTasks(query)
      .pipe(catchError((error) => this.handleError(error)));
  }

  /**
   * Filters tasks by status, priority, and assignee
   */
  filterTasks(status?: string, priority?: string, assigneeId?: string): Observable<Task[]> {
    return this.inMemoryData
      .filterTasks(status, priority, assigneeId)
      .pipe(catchError((error) => this.handleError(error)));
  }

  /**
   * Initializes the in-memory data service
   */
  async initialize(): Promise<void> {
    await this.inMemoryData.initialize();
  }

  private handleError(error: unknown): Observable<never> {
    console.error('API Error:', error);
    let status = 500;
    let message = 'An error occurred';

    if (error instanceof Error) {
      message = error.message;
    } else if (error && typeof error === 'object' && 'status' in error) {
      status = (error as { status: number }).status;
    }

    return throwError(() => ({
      status,
      message,
    }));
  }
}
