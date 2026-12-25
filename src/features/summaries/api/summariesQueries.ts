import { useQuery } from "@tanstack/react-query";
import { apiCall } from "../../../services/api/apiCall";
import type { NormalizedApiError } from "../../../services/api/errorNormalizer";
import type { PaginatedResponse } from "../../../services/api/types";
import type { Summary } from "../types";
import { useAuthStore } from "../../../store/authStore";
import { getSessionGeneration } from "../../../services/auth/sessionCleanup";
import { positive } from "../../conversation/content";
import { getSummariesApi, getSummaryApi } from "./summariesApi";
export const summaryQueryKeys = { all: ["summaries"] as const, list: () => ["summaries", "list"] as const, detail: (id: number) => ["summaries", "detail", id] as const };
export const useSummariesQuery = () => {
  const user = useAuthStore(s => s.isAuthenticated ? s.user?.id : undefined);
  return useQuery<PaginatedResponse<Summary>, NormalizedApiError>({
    enabled: Boolean(user),
    queryKey: [...summaryQueryKeys.list(), user, getSessionGeneration()],
    queryFn: () => apiCall(() => getSummariesApi({ page_size: 30 })),
  });
};
export const useSummaryQuery = (id: number) => {
  const user = useAuthStore(s => s.isAuthenticated ? s.user?.id : undefined);
  return useQuery<Summary, NormalizedApiError>({
    enabled: !!user && !!positive(id),
    queryKey: [...summaryQueryKeys.detail(id), user, getSessionGeneration()],
    queryFn: () => apiCall(() => getSummaryApi(id)),
    refetchOnMount: "always",
  });
};
