import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { normalizeApiError, NormalizedApiError } from "../../../services/api/errorNormalizer";
import type { PaginatedResponse } from "../../../services/api/types";
import type { StudentExam, StudentExamCreateRequest } from "../types";
import { createExamApi, deleteExamApi, getExamsApi } from "./examsApi";

export const examsQueryKeys = { all: ["studentExams"] as const };

export const useExamsQuery = (options?: { enabled?: boolean }) =>
  useQuery<PaginatedResponse<StudentExam>, NormalizedApiError>({
    queryKey: examsQueryKeys.all,
    enabled: options?.enabled ?? true,
    queryFn: async () => {
      try {
        return await getExamsApi();
      } catch (error) {
        throw normalizeApiError(error);
      }
    },
  });

export const useCreateExamMutation = () => {
  const queryClient = useQueryClient();
  return useMutation<StudentExam, NormalizedApiError, StudentExamCreateRequest>({
    mutationFn: async (payload) => {
      try {
        return await createExamApi(payload);
      } catch (error) {
        throw normalizeApiError(error);
      }
    },
    onSuccess: () => void queryClient.invalidateQueries({ queryKey: examsQueryKeys.all }),
  });
};

export const useDeleteExamMutation = () => {
  const queryClient = useQueryClient();
  return useMutation<void, NormalizedApiError, number>({
    mutationFn: async (id) => {
      try {
        await deleteExamApi(id);
      } catch (error) {
        throw normalizeApiError(error);
      }
    },
    onSuccess: () => void queryClient.invalidateQueries({ queryKey: examsQueryKeys.all }),
  });
};
