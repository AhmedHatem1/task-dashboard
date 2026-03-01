import { HttpInterceptorFn } from '@angular/common/http';
import { Observable } from 'rxjs';
import { shareReplay } from 'rxjs';
import { HttpEvent } from '@angular/common/http';

const cache = new Map<string, Observable<HttpEvent<unknown>>>();

/**
 * HTTP Cache Interceptor
 * Caches GET requests to improve performance
 * Cache is cleared on any mutation requests (POST, PUT, DELETE)
 */
export const cacheInterceptor: HttpInterceptorFn = (req, next) => {
  if (req.method !== 'GET') {
    // Clear cache on mutations
    cache.clear();
    return next(req);
  }

  const cachedResponse = cache.get(req.url);
  if (cachedResponse) {
    return cachedResponse;
  }

  const stream$ = next(req).pipe(shareReplay(1));
  cache.set(req.url, stream$);
  return stream$;
};
