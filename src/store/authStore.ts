import { create } from "zustand";

import type { StudentProfile, User } from "../features/auth/types";
import type { StoredTokens } from "../services/api/tokenStorage";

type SessionPayload = StoredTokens & {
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
  setTokens: (tokens: StoredTokens) => void;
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
  setTokens: ({ accessToken, refreshToken }) =>
    set((state) => ({
      accessToken,
      refreshToken,
      isAuthenticated: Boolean(state.user),
    })),
  setAccessToken: (accessToken) =>
    set((state) => ({
      accessToken,
      isAuthenticated: Boolean(state.user),
    })),
  setUser: (user) =>
    set({
      user,
      isAuthenticated: true,
    }),
  setStudentProfile: (studentProfile) =>
    set({ studentProfile }),
  setIsSessionRestoring: (isSessionRestoring) =>
    set({ isSessionRestoring }),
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