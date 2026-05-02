import { apiRoutes } from "../../../config/apiRoutes";
import { apiClient } from "../../../services/api/apiClient";
import { unwrapEnvelope } from "../../../services/api/responseNormalizer";
import type {
  PaginatedResponse,
  Subject,
  UserSubject,
  UserSubjectCreateRequest,
  UserSubjectCreateResponse,
} from "../types";

type SubjectsParams = {
  page?: number;
  page_size?: number;
  education_stage?: number;
  grade_level?: string;
  is_active?: boolean;
};

type UserSubjectsParams = {
  page?: number;
  page_size?: number;
};

export const getSubjectsApi = async (
  params?: SubjectsParams,
): Promise<PaginatedResponse<Subject>> => {
  const response = await apiClient.get<PaginatedResponse<Subject>>(apiRoutes.subjects.subjects, {
    params,
  });
  return unwrapEnvelope<PaginatedResponse<Subject>>(response.data);
};

export const getUserSubjectsApi = async (
  params?: UserSubjectsParams,
): Promise<PaginatedResponse<UserSubject>> => {
  const response = await apiClient.get<PaginatedResponse<UserSubject>>(
    apiRoutes.subjects.userSubjects,
    {
      params,
    },
  );
  return unwrapEnvelope<PaginatedResponse<UserSubject>>(response.data);
};

export const attachUserSubjectApi = async (
  subjectId: number,
): Promise<UserSubjectCreateResponse> => {
  const payload: UserSubjectCreateRequest = {
    subject: subjectId,
  };
  const response = await apiClient.post<UserSubjectCreateResponse>(
    apiRoutes.subjects.userSubjects,
    payload,
  );
  return unwrapEnvelope<UserSubjectCreateResponse>(response.data);
};

export const deleteUserSubjectApi = async (userSubjectId: number): Promise<void> => {
  await apiClient.delete(apiRoutes.subjects.userSubjectDetail(userSubjectId));
};
