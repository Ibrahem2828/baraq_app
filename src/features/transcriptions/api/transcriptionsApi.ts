import { apiRoutes } from "../../../config/apiRoutes";
import { apiClient } from "../../../services/api/apiClient";
import { unwrapEnvelope, unwrapPage } from "../../../services/api/responseNormalizer";
import type { PaginatedResponse } from "../../../services/api/types";
import type { Transcription } from "../types";
export const getTranscriptionsApi = async (params?: { page?: number; page_size?: number; source?: number }): Promise<PaginatedResponse<Transcription>> => unwrapPage<Transcription>((await apiClient.get<PaginatedResponse<Transcription>>(apiRoutes.transcriptions.list, { params })).data);
export const getTranscriptionApi = async (id: number): Promise<Transcription> => unwrapEnvelope((await apiClient.get<Transcription>(apiRoutes.transcriptions.detail(id))).data);
