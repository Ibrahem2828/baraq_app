import { useQuery } from "@tanstack/react-query";
import { apiCall } from "../../../services/api/apiCall";
import type { NormalizedApiError } from "../../../services/api/errorNormalizer";
import type { PaginatedResponse } from "../../../services/api/types";
import type { Transcription } from "../types";
import { getTranscriptionApi, getTranscriptionsApi } from "./transcriptionsApi";
export const transcriptionQueryKeys = { all: ["transcriptions"] as const, list: () => ["transcriptions", "list"] as const, detail: (id: number) => ["transcriptions", "detail", id] as const };
export const useTranscriptionsQuery = () => useQuery<PaginatedResponse<Transcription>, NormalizedApiError>({ queryKey: transcriptionQueryKeys.list(), queryFn: () => apiCall(() => getTranscriptionsApi({ page_size: 30 })) });
export const useTranscriptionQuery = (id: number) => useQuery<Transcription, NormalizedApiError>({ enabled: id > 0, queryKey: transcriptionQueryKeys.detail(id), queryFn: () => apiCall(() => getTranscriptionApi(id)) });
