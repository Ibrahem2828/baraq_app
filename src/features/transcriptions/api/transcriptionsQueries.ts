import { useQuery } from "@tanstack/react-query";
import { normalizeApiError, type NormalizedApiError } from "../../../services/api/errorNormalizer";
import type { PaginatedResponse } from "../../../services/api/types";
import type { Transcription } from "../types";
import { getTranscriptionApi, getTranscriptionsApi } from "./transcriptionsApi";
export const transcriptionQueryKeys = { all: ["transcriptions"] as const, list: () => ["transcriptions", "list"] as const, detail: (id: number) => ["transcriptions", "detail", id] as const };
const request = async <T>(callback: () => Promise<T>): Promise<T> => { try { return await callback(); } catch (error) { throw normalizeApiError(error); } };
export const useTranscriptionsQuery = () => useQuery<PaginatedResponse<Transcription>, NormalizedApiError>({ queryKey: transcriptionQueryKeys.list(), queryFn: () => request(() => getTranscriptionsApi({ page_size: 30 })) });
export const useTranscriptionQuery = (id: number) => useQuery<Transcription, NormalizedApiError>({ enabled: id > 0, queryKey: transcriptionQueryKeys.detail(id), queryFn: () => request(() => getTranscriptionApi(id)) });
