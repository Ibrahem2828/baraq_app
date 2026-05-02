import { apiRoutes } from "../../../config/apiRoutes";
import { apiClient } from "../../../services/api/apiClient";
import { unwrapEnvelope } from "../../../services/api/responseNormalizer";
import type {
  LoginRequest,
  LoginResponse,
  RefreshResponse,
  RegisterRequest,
  RegisterResponse,
  StudentProfile,
  UserUpdateRequest,
  User,
} from "../types";

export const loginApi = async (payload: LoginRequest): Promise<LoginResponse> => {
  const response = await apiClient.post<LoginResponse>(apiRoutes.auth.login, payload);
  return unwrapEnvelope<LoginResponse>(response.data);
};

export const registerApi = async (payload: RegisterRequest): Promise<RegisterResponse> => {
  const response = await apiClient.post<RegisterResponse>(apiRoutes.auth.register, payload);
  return unwrapEnvelope<RegisterResponse>(response.data);
};

export const refreshTokenApi = async (refresh: string): Promise<RefreshResponse> => {
  const response = await apiClient.post<RefreshResponse>(apiRoutes.auth.refresh, { refresh });
  return unwrapEnvelope<RefreshResponse>(response.data);
};

export const getCurrentUserApi = async (): Promise<User> => {
  const response = await apiClient.get<User>(apiRoutes.users.me);
  return unwrapEnvelope<User>(response.data);
};

export const updateCurrentUserApi = async (payload: UserUpdateRequest): Promise<User> => {
  const response = await apiClient.patch<User>(apiRoutes.users.updateMe, payload);
  return unwrapEnvelope<User>(response.data);
};

export const getStudentProfileApi = async (): Promise<StudentProfile> => {
  const response = await apiClient.get<StudentProfile>(apiRoutes.students.profile);
  return unwrapEnvelope<StudentProfile>(response.data);
};
