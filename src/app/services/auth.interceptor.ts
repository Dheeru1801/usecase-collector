import { HttpInterceptorFn } from '@angular/common/http';

export const authInterceptor: HttpInterceptorFn = (request, next) => {
  let token: string | null = null;

  if (typeof localStorage !== 'undefined') {
    try {
      token = JSON.parse(localStorage.getItem('ai-usecase-portal-auth-session') ?? 'null')?.token ?? null;
    } catch {
      token = null;
    }
  }

  if (!token || request.url.includes('/api/auth/login') || request.url.includes('/api/auth/set-password')) {
    return next(request);
  }

  return next(
    request.clone({
      setHeaders: {
        Authorization: `Bearer ${token}`,
      },
    })
  );
};
