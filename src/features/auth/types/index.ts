export type UserRole = "student" | "admin" | "support" | "super_admin";

export type User = {
  id: number;
  email: string;
  full_name: string;
  phone_number?: string | null;
  role: UserRole;
  created_at?: string;
  updated_at?: string;
};

export type LoginRequest = {
  email: string;
  password: string;
};

export type LoginResponse = {
  access: string;
  refresh: string;
  user: User;
};

export type RegisterRequest = {
  email: string;
  full_name: string;
  phone_number?: string;
  password: string;
  password_confirm: string;
};

export type RegisterResponse = {
  id: number;
  email: string;
  full_name: string;
  phone_number?: string | null;
};

export type UserUpdateRequest = {
  full_name?: string;
  phone_number?: string | null;
};

export type RefreshRequest = {
  refresh: string;
};

export type RefreshResponse = {
  access: string;
};

export type { StudentProfile } from "../../profile/types";

export type AuthTokens = {
  accessToken: string;
  refreshToken: string;
};
