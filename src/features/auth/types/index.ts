export type Role = 'ADMIN' | 'SELLER' | 'BUYER';

export interface User {
  id: string;
  name: string;
  email: string;
  phone: string | null;
  avatarUrl?: string | null;
  role: Role;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface RegisterRequest {
  name: string;
  email: string;
  password: string;
  phone?: string;
  role?: Role;
}

export interface AuthResponse {
  user: User;
  accessToken: string;
}
