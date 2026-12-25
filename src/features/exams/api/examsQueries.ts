import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { apiCall } from "../../../services/api/apiCall";
import type { NormalizedApiError } from "../../../services/api/errorNormalizer";
import type { PaginatedResponse } from "../../../services/api/types";
import type { StudentExam, StudentExamCreateRequest } from "../types";
import { createExamApi, deleteExamApi, getExamsApi } from "./examsApi";

export const examsQueryKeys = { all: ["studentExams"] as const };

export const useExamsQuery = (options?: { enabled?: boolean }) =>
  useQuery<PaginatedResponse<StudentExam>, NormalizedApiError>({
    queryKey: examsQueryKeys.all,
    enabled: options?.enabled ?? true,
    queryFn: () => apiCall(() => getExamsApi()),
  });

export const useCreateExamMutation = () => {
  const queryClient = useQueryClient();
  return useMutation<StudentExam, NormalizedApiError, StudentExamCreateRequest>({
    mutationFn: (payload) => apiCall(() => createExamApi(payload)),
    onSuccess: () => void queryClient.invalidateQueries({ queryKey: examsQueryKeys.all }),
  });
};

export const useDeleteExamMutation = () => {
  const queryClient = useQueryClient();
  return useMutation<void, NormalizedApiError, number>({
    mutationFn: (id) => apiCall(() => deleteExamApi(id)),
    onSuccess: () => void queryClient.invalidateQueries({ queryKey: examsQueryKeys.all }),
  });
};
