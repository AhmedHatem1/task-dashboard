import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, of } from 'rxjs';
import { delay } from 'rxjs/operators';
import { Task } from '../models/task.model';
import { User } from '../models/user.model';
import { ChangeType } from '../models/enums';

/**
 * Response interfaces for HTTP GET requests
 */
interface TasksJsonResponse {
  tasks: Task[];
}

interface UsersJsonResponse {
  users: User[];
}

interface StatsJsonResponse {
  statistics: Statistic[];
}

export interface Statistic {
  id: string;
  title: string;
  icon: string;
  value: number;
  change: string;
  changeLabel: string;
  changeType: ChangeType;
  color: string;
  iconVariant?: 'outline' | 'solid';
}

@Injectable({ providedIn: 'root' })
export class InMemoryDataService {
  private http = inject(HttpClient);
  private tasksData: Task[] = [];
  private usersData: User[] = [];
  private statisticsData: Statistic[] = [];
  private initialized = false;

  async initialize(): Promise<void> {
    if (this.initialized) return;

    try {
      const tasksRes = await this.http
        .get<TasksJsonResponse>('/data-fetching/tasks.json')
        .toPromise();
      const usersRes = await this.http
        .get<UsersJsonResponse>('/data-fetching/users.json')
        .toPromise();
      const statsRes = await this.http
        .get<StatsJsonResponse>('/data-fetching/statistics.json')
        .toPromise();

      this.tasksData = tasksRes?.tasks || [];
      this.usersData = usersRes?.users || [];
      this.statisticsData = statsRes?.statistics || [];
      this.initialized = true;
    } catch (error) {
      console.error('Failed to initialize in-memory data:', error);
    }
  }

  getTasks(): Observable<{ tasks: Task[] }> {
    return of({ tasks: this.tasksData }).pipe(delay(300));
  }

  getTaskById(id: string): Observable<Task | null> {
    const task = this.tasksData.find((t) => t.id === id);
    return of(task || null).pipe(delay(200));
  }

  createTask(task: Omit<Task, 'id' | 'createdAt' | 'updatedAt'>): Observable<Task> {
    const newTask: Task = {
      ...task,
      id: Date.now().toString(),
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    this.tasksData.push(newTask);
    return of(newTask).pipe(delay(300));
  }

  updateTask(id: string, updates: Partial<Task>): Observable<Task | null> {
    const task = this.tasksData.find((t) => t.id === id);
    if (!task) return of(null).pipe(delay(200));

    const updated = { ...task, ...updates, updatedAt: new Date().toISOString() };
    const index = this.tasksData.findIndex((t) => t.id === id);
    this.tasksData[index] = updated;
    return of(updated).pipe(delay(300));
  }

  deleteTask(id: string): Observable<boolean> {
    const index = this.tasksData.findIndex((t) => t.id === id);
    if (index === -1) return of(false).pipe(delay(200));

    this.tasksData.splice(index, 1);
    return of(true).pipe(delay(300));
  }

  getUsers(): Observable<{ users: User[] }> {
    return of({ users: this.usersData }).pipe(delay(300));
  }

  getStatistics(): Observable<{ statistics: Statistic[] }> {
    return of({ statistics: this.statisticsData }).pipe(delay(300));
  }

  searchTasks(query: string): Observable<Task[]> {
    const results = this.tasksData.filter(
      (task) =>
        task.title.toLowerCase().includes(query.toLowerCase()) ||
        task.description.toLowerCase().includes(query.toLowerCase()),
    );
    return of(results).pipe(delay(200));
  }

  filterTasks(status?: string, priority?: string, assigneeId?: string): Observable<Task[]> {
    let filtered = this.tasksData;

    if (status) {
      filtered = filtered.filter((t) => t.status === status);
    }
    if (priority) {
      filtered = filtered.filter((t) => t.priority === priority);
    }
    if (assigneeId) {
      filtered = filtered.filter((t) => t.assignee.id === assigneeId);
    }

    return of(filtered).pipe(delay(200));
  }
}
