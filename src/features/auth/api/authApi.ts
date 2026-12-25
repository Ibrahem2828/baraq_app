import { apiRoutes } from "../../../config/apiRoutes";
import { apiClient } from "../../../services/api/apiClient";
import { unwrapEnvelope } from "../../../services/api/responseNormalizer";
import type { AuthMessageResponse, ChangePasswordRequest, LoginRequest, LoginResponse, PasswordResetConfirmRequest, PasswordResetRequest, RefreshResponse, RegisterRequest, RegisterResponse, ResendEmailOTPRequest, ResendEmailOTPResponse, StudentProfile, User, UserUpdateRequest, VerifyEmailOTPRequest } from "../types";

export const loginApi = async (payload: LoginRequest): Promise<LoginResponse> => unwrapEnvelope((await apiClient.post<LoginResponse>(apiRoutes.auth.login, payload)).data);
export const registerApi = async (payload: RegisterRequest): Promise<RegisterResponse> => unwrapEnvelope((await apiClient.post<RegisterResponse>(apiRoutes.auth.register, payload)).data);
export const verifyEmailOTPApi = async (payload: VerifyEmailOTPRequest): Promise<LoginResponse> => unwrapEnvelope((await apiClient.post<LoginResponse>(apiRoutes.auth.verifyEmail, payload)).data);
export const resendEmailOTPApi = async (payload: ResendEmailOTPRequest): Promise<ResendEmailOTPResponse> => unwrapEnvelope((await apiClient.post<ResendEmailOTPResponse>(apiRoutes.auth.resendOtp, payload)).data);
export const refreshTokenApi = async (refresh: string): Promise<RefreshResponse> => unwrapEnvelope((await apiClient.post<RefreshResponse>(apiRoutes.auth.refresh, { refresh })).data);
export const logoutApi = async (refresh: string): Promise<void> => { await apiClient.post(apiRoutes.auth.logout, { refresh }, { skipAuthRefresh: true }); };
export const getCurrentUserApi = async (): Promise<User> => unwrapEnvelope((await apiClient.get<User>(apiRoutes.users.me)).data);
export const updateCurrentUserApi = async (payload: UserUpdateRequest): Promise<User> => unwrapEnvelope((await apiClient.patch<User>(apiRoutes.users.updateMe, payload)).data);
export const getStudentProfileApi = async (): Promise<StudentProfile> => unwrapEnvelope((await apiClient.get<StudentProfile>(apiRoutes.students.profile)).data);
export const requestPasswordResetApi = async (payload: PasswordResetRequest): Promise<AuthMessageResponse> => unwrapEnvelope((await apiClient.post<AuthMessageResponse>(apiRoutes.auth.passwordReset, payload, { skipAuthRefresh: true })).data);
export const confirmPasswordResetApi = async (payload: PasswordResetConfirmRequest): Promise<AuthMessageResponse> => unwrapEnvelope((await apiClient.post<AuthMessageResponse>(apiRoutes.auth.passwordResetConfirm, payload, { skipAuthRefresh: true })).data);
export const changePasswordApi = async (payload: ChangePasswordRequest): Promise<AuthMessageResponse> => unwrapEnvelope((await apiClient.post<AuthMessageResponse>(apiRoutes.auth.changePassword, payload)).data);
