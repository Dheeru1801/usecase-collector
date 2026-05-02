import { HttpClient } from '@angular/common/http';
import { Injectable, PLATFORM_ID, computed, inject, signal } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { Observable, tap } from 'rxjs';

import {
  AuthSessionResponse,
  AuthUser,
  LoginPayload,
  SetPasswordPayload,
} from '../models/auth.model';

interface StoredSession {
  token: string;
  user: AuthUser;
}

@Injectable({
  providedIn: 'root',
})
export class AuthService {
  readonly session = signal<StoredSession | null>(null);
  readonly currentUser = computed(() => this.session()?.user ?? null);
  readonly token = computed(() => this.session()?.token ?? null);
  readonly isAuthenticated = computed(() => Boolean(this.session()?.token));

  private readonly http = inject(HttpClient);
  private readonly platformId = inject(PLATFORM_ID);
  private readonly storageKey = 'ai-usecase-portal-auth-session';

  constructor() {
    this.restoreSession();
  }

  login(payload: LoginPayload): Observable<AuthSessionResponse> {
    return this.http
      .post<AuthSessionResponse>('/api/auth/login', {
        uid: payload.uid.trim().toUpperCase(),
        password: payload.password,
      })
      .pipe(tap((session) => this.persistSession(session)));
  }

  setPassword(payload: SetPasswordPayload): Observable<AuthSessionResponse> {
    return this.http
      .post<AuthSessionResponse>('/api/auth/set-password', {
        uid: payload.uid.trim().toUpperCase(),
        password: payload.password,
      })
      .pipe(tap((session) => this.persistSession(session)));
  }

  logout(): Observable<unknown> {
    return this.http.post('/api/auth/logout', {}).pipe(
      tap({
        next: () => this.clearSession(),
        error: () => this.clearSession(),
      })
    );
  }

  clearSession(): void {
    this.session.set(null);

    if (isPlatformBrowser(this.platformId)) {
      localStorage.removeItem(this.storageKey);
    }
  }

  private persistSession(session: AuthSessionResponse): void {
    const normalizedSession: StoredSession = {
      token: session.token,
      user: {
        ...session.user,
        uid: session.user.uid.toUpperCase(),
      },
    };

    this.session.set(normalizedSession);

    if (isPlatformBrowser(this.platformId)) {
      localStorage.setItem(this.storageKey, JSON.stringify(normalizedSession));
    }
  }

  private restoreSession(): void {
    if (!isPlatformBrowser(this.platformId)) {
      return;
    }

    const serializedSession = localStorage.getItem(this.storageKey);

    if (!serializedSession) {
      return;
    }

    try {
      this.session.set(JSON.parse(serializedSession) as StoredSession);
    } catch {
      this.clearSession();
    }
  }
}
