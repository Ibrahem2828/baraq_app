import { useQuery } from "@tanstack/react-query";
import { normalizeApiError, type NormalizedApiError } from "../../../services/api/errorNormalizer";
import type { PaginatedResponse } from "../../../services/api/types";
import type { Summary } from "../types";
import { getSummariesApi, getSummaryApi } from "./summariesApi";
export const summaryQueryKeys = { all: ["summaries"] as const, list: () => ["summaries", "list"] as const, detail: (id: number) => ["summaries", "detail", id] as const };
const request = async <T>(callback: () => Promise<T>): Promise<T> => { try { return await callback(); } catch (error) { throw normalizeApiError(error); } };
export const useSummariesQuery = () => useQuery<PaginatedResponse<Summary>, NormalizedApiError>({ queryKey: summaryQueryKeys.list(), queryFn: () => request(() => getSummariesApi({ page_size: 30 })) });
export const useSummaryQuery = (id: number) => useQuery<Summary, NormalizedApiError>({ enabled: id > 0, queryKey: summaryQueryKeys.detail(id), queryFn: () => request(() => getSummaryApi(id)) });
