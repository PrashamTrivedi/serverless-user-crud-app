export interface User {
  userId: string;
  email: string;
  firstName?: string;
  lastName?: string;
  createdAt: string;
  updatedAt: string;
}

export interface Team {
  userId: string;
  teamId: string;
  teamName: string;
  sport: string;
  league?: string;
  createdAt: string;
  updatedAt: string;
}

export interface AuthTokens {
  idToken: string;
  refreshToken: string;
  accessToken: string;
}

export interface AuthState {
  isAuthenticated: boolean;
  user: User | null;
  tokens: AuthTokens | null;
  loading: boolean;
}

export interface ApiResponse<T = any> {
  success: boolean;
  data?: T;
  error?: string;
}