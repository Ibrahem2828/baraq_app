import { apiRoutes } from "../../../config/apiRoutes";
import { apiClient } from "../../../services/api/apiClient";
import { unwrapEnvelope, unwrapPage } from "../../../services/api/responseNormalizer";
import type { PaginatedResponse } from "../../../services/api/types";
import type { Summary } from "../types";
export const getSummariesApi = async (params?: { page?: number; page_size?: number; source?: number; collection?: number }): Promise<PaginatedResponse<Summary>> => unwrapPage<Summary>((await apiClient.get<PaginatedResponse<Summary>>(apiRoutes.summaries.list, { params })).data);
export const getSummaryApi = async (id: number): Promise<Summary> => unwrapEnvelope((await apiClient.get<Summary>(apiRoutes.summaries.detail(id))).data);
