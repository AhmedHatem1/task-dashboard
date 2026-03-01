import { Injectable } from '@angular/core';

/**
 * Logger Service
 * Centralized logging for the application
 */
@Injectable({
  providedIn: 'root',
})
export class LoggerService {
  error(message: string, data?: unknown): void {
    console.error(message, data);
  }

  warn(message: string, data?: unknown): void {
    console.warn(message, data);
  }

  info(message: string, data?: unknown): void {
    console.log(message, data);
  }

  debug(message: string, data?: unknown): void {
    console.log('[DEBUG]', message, data);
  }
}
