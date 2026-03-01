/**
 * HTTP Error Interceptor
 * Centralized error handling for all HTTP requests
 * Transforms errors into consistent format and logs them
 */

import { Injectable, inject } from '@angular/core';
import {
  HttpEvent,
  HttpInterceptor,
  HttpHandler,
  HttpRequest,
  HttpErrorResponse,
} from '@angular/common/http';
import { Observable, throwError } from 'rxjs';
import { catchError } from 'rxjs/operators';
import { LoggerService } from '../services/logger.service';

/**
 * Custom error object with consistent structure
 */
export interface AppError {
  statusCode: number;
  message: string;
  timestamp: Date;
  details?: unknown;
}

@Injectable()
export class HttpErrorInterceptor implements HttpInterceptor {
  private logger = inject(LoggerService);

  intercept(req: HttpRequest<unknown>, next: HttpHandler): Observable<HttpEvent<unknown>> {
    return next.handle(req).pipe(
      catchError((error: HttpErrorResponse | unknown) => {
        const appError = this.transformError(error);
        this.logger.error('HTTP Error:', appError);
        return throwError(() => appError);
      }),
    );
  }

  /**
   * Transform HTTP error to standardized AppError format
   */
  private transformError(error: HttpErrorResponse | unknown): AppError {
    if (error instanceof HttpErrorResponse) {
      return {
        statusCode: error.status,
        message: this.getErrorMessage(error),
        timestamp: new Date(),
        details: error.error ?? error.message,
      };
    }

    if (error instanceof Error) {
      return {
        statusCode: 0,
        message: error.message || 'Unknown error occurred',
        timestamp: new Date(),
        details: error.stack,
      };
    }

    return {
      statusCode: 0,
      message: 'An unexpected error occurred',
      timestamp: new Date(),
      details: error,
    };
  }

  /**
   * Extract user-friendly error message based on HTTP status
   */
  private getErrorMessage(error: HttpErrorResponse): string {
    // Backend-provided error message
    if (error.error?.message) {
      return error.error.message;
    }

    // Status-based messages
    switch (error.status) {
      case 400:
        return 'Invalid request. Please check your input.';
      case 401:
        return 'Unauthorized. Please log in again.';
      case 403:
        return 'Forbidden. You do not have permission to access this resource.';
      case 404:
        return 'Resource not found.';
      case 409:
        return 'Conflict. Resource already exists.';
      case 422:
        return 'Validation error. Please check your input.';
      case 500:
        return 'Server error. Please try again later.';
      case 503:
        return 'Service unavailable. Please try again later.';
      default:
        return error.statusText || 'Network error. Please check your connection.';
    }
  }
}
