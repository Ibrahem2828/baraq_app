import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { normalizeApiError, NormalizedApiError } from "../../../services/api/errorNormalizer";
import type {
  PaginatedResponse,
  Subject,
  UserSubject,
  UserSubjectCreateResponse,
} from "../types";
import {
  attachUserSubjectApi,
  deleteUserSubjectApi,
  getSubjectsApi,
  getUserSubjectsApi,
} from "./subjectsApi";

type SubjectsFilters = {
  page?: number;
  page_size?: number;
  education_stage?: number;
  grade_level?: string;
  is_active?: boolean;
};

type UserSubjectsFilters = {
  page?: number;
  page_size?: number;
};

export const subjectsQueryKeys = {
  subjects: (filters?: SubjectsFilters) => ["subjects", filters ?? {}] as const,
  userSubjects: ["userSubjects"] as const,
};

export const useSubjectsQuery = (filters?: SubjectsFilters) =>
  useQuery<PaginatedResponse<Subject>, NormalizedApiError>({
    queryKey: subjectsQueryKeys.subjects(filters),
    queryFn: async () => {
      try {
        return await getSubjectsApi(filters);
      } catch (error) {
        throw normalizeApiError(error);
      }
    },
  });

export const useUserSubjectsQuery = (filters?: UserSubjectsFilters) =>
  useQuery<PaginatedResponse<UserSubject>, NormalizedApiError>({
    queryKey: subjectsQueryKeys.userSubjects,
    queryFn: async () => {
      try {
        return await getUserSubjectsApi(filters);
      } catch (error) {
        throw normalizeApiError(error);
      }
    },
  });

export const useAttachUserSubjectMutation = () => {
  const queryClient = useQueryClient();

  return useMutation<UserSubjectCreateResponse, NormalizedApiError, number>({
    mutationFn: async (subjectId) => {
      try {
        return await attachUserSubjectApi(subjectId);
      } catch (error) {
        throw normalizeApiError(error);
      }
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: subjectsQueryKeys.userSubjects });
    },
  });
};

export const useDeleteUserSubjectMutation = () => {
  const queryClient = useQueryClient();

  return useMutation<void, NormalizedApiError, number>({
    mutationFn: async (userSubjectId) => {
      try {
        await deleteUserSubjectApi(userSubjectId);
      } catch (error) {
        throw normalizeApiError(error);
      }
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: subjectsQueryKeys.userSubjects });
    },
  });
};
