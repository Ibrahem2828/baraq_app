import { create } from "zustand";

import type { StudentProfile, User } from "../features/auth/types";

type SessionPayload = {
  accessToken: string;
  refreshToken: string;
  user: User;
};

type AuthState = {
  user: User | null;
  studentProfile: StudentProfile | null;
  accessToken: string | null;
  refreshToken: string | null;
  isAuthenticated: boolean;
  isSessionRestoring: boolean;
  setSession: (payload: SessionPayload) => void;
  setAccessToken: (accessToken: string) => void;
  setUser: (user: User) => void;
  setStudentProfile: (profile: StudentProfile | null) => void;
  setIsSessionRestoring: (value: boolean) => void;
  clearAuth: () => void;
};

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  studentProfile: null,
  accessToken: null,
  refreshToken: null,
  isAuthenticated: false,
  isSessionRestoring: false,
  setSession: ({ accessToken, refreshToken, user }) =>
    set({
      user,
      accessToken,
      refreshToken,
      isAuthenticated: true,
    }),
  setAccessToken: (accessToken) =>
    set({
      accessToken,
      isAuthenticated: true,
    }),
  setUser: (user) =>
    set({
      user,
      isAuthenticated: true,
    }),
  setStudentProfile: (studentProfile) =>
    set({
      studentProfile,
    }),
  setIsSessionRestoring: (isSessionRestoring) =>
    set({
      isSessionRestoring,
    }),
  clearAuth: () =>
    set({
      user: null,
      studentProfile: null,
      accessToken: null,
      refreshToken: null,
      isAuthenticated: false,
      isSessionRestoring: false,
    }),
}));
