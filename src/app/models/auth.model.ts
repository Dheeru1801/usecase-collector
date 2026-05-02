export interface AuthUser {
  uid: string;
  hasPassword: boolean;
  lastLoginAt: string | null;
}

export interface AuthSessionResponse {
  token: string;
  user: AuthUser;
}

export interface LoginPayload {
  uid: string;
  password: string;
}

export interface SetPasswordPayload {
  uid: string;
  password: string;
}
