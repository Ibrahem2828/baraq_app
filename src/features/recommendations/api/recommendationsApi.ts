import { apiRoutes } from "../../../config/apiRoutes";
import { apiClient } from "../../../services/api/apiClient";
import { unwrapEnvelope, unwrapPage } from "../../../services/api/responseNormalizer";
import type { PaginatedResponse } from "../../../services/api/types";
import type { Recommendation } from "../types";
export const getRecommendationsApi = async (params?: { page?: number; page_size?: number; subject?: number }): Promise<PaginatedResponse<Recommendation>> => unwrapPage<Recommendation>((await apiClient.get<PaginatedResponse<Recommendation>>(apiRoutes.recommendations.list, { params })).data);
export const getRecommendationApi = async (id: number): Promise<Recommendation> => unwrapEnvelope((await apiClient.get<Recommendation>(apiRoutes.recommendations.detail(id))).data);
export const markRecommendationReadApi = async (id: number): Promise<Recommendation> => unwrapEnvelope((await apiClient.post<Recommendation>(apiRoutes.recommendations.markRead(id))).data);
