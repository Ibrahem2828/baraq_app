import { apiRoutes } from "../../../config/apiRoutes";
import { apiClient } from "../../../services/api/apiClient";
import { unwrapEnvelope, unwrapPage } from "../../../services/api/responseNormalizer";
import type { PaginatedResponse } from "../../../services/api/types";
import type {
  ProcessStudentSourceResponse,
  SourceCapabilities,
  SourceId,
  SourceStatus,
  SourceType,
  StudentSource,
  StudentSourceDetail,
  UpdateStudentSourcePayload,
  UploadStudentSourcePayload,
  UseWithCharacterRequest,
  UseWithCharacterResponse,
} from "../types";

export type StudentSourcesParams = {
  page?: number;
  page_size?: number;
  search?: string;
  source_type?: SourceType;
  status?: SourceStatus;
  subject?: number | string;
  collection?: SourceId;
  ordering?: "created_at" | "-created_at" | "updated_at" | "-updated_at" | "file_size" | "-file_size";
};

export const getStudentSources = async (
  params?: StudentSourcesParams,
): Promise<PaginatedResponse<StudentSource>> => {
  const response = await apiClient.get<PaginatedResponse<StudentSource>>(apiRoutes.studentSources.list, { params });

  return unwrapPage<StudentSource>(response.data);
};

export const getStudentSource = async (id: SourceId): Promise<StudentSourceDetail> => {
  const response = await apiClient.get<StudentSourceDetail>(apiRoutes.studentSources.detail(id));

  return unwrapEnvelope<StudentSourceDetail>(response.data);
};

export type UploadStudentSourceOptions = {
  /** Fraction of the request body sent so far, from 0 to 1. Only called when the total size is known. */
  onProgress?: (fraction: number) => void;
  /** Aborts the upload; the resulting error is a cancellation, not a failure to report. */
  signal?: AbortSignal;
};

export const uploadStudentSource = async (
  payload: UploadStudentSourcePayload,
  options: UploadStudentSourceOptions = {},
): Promise<StudentSourceDetail> => {
  const formData = new FormData();

  formData.append("title", payload.title);

  if (payload.description?.trim()) {
    formData.append("description", payload.description.trim());
  }

  if (payload.subject !== undefined && payload.subject !== null && String(payload.subject).length > 0) {
    formData.append("subject", String(payload.subject));
  }

  if (payload.project) {
    formData.append("project", payload.project);
  }

  if (payload.collection !== undefined && payload.collection !== null && String(payload.collection).length > 0) {
    formData.append("collection", String(payload.collection));
  }

  formData.append("file", payload.file as unknown as Blob);

  // The shared client defaults to "application/json". axios turns a FormData body into JSON when it sees
  // that header, so the file would never be sent. Declare multipart explicitly; the native networking layer
  // appends the boundary.
  const response = await apiClient.post<StudentSourceDetail>(apiRoutes.studentSources.list, formData, {
    headers: { "Content-Type": "multipart/form-data" },
    signal: options.signal,
    // Uploads can exceed the default 20 s request timeout on a slow mobile connection.
    timeout: 0,
    onUploadProgress: options.onProgress
      ? (event) => {
          if (event.total && event.total > 0) {
            options.onProgress?.(Math.min(1, event.loaded / event.total));
          }
        }
      : undefined,
  });

  return unwrapEnvelope<StudentSourceDetail>(response.data);
};

export const updateStudentSource = async (
  id: SourceId,
  payload: UpdateStudentSourcePayload,
): Promise<StudentSourceDetail> => {
  const response = await apiClient.patch<StudentSourceDetail>(apiRoutes.studentSources.detail(id), payload);

  return unwrapEnvelope<StudentSourceDetail>(response.data);
};

export const deleteStudentSource = async (id: SourceId): Promise<void> => {
  await apiClient.delete(apiRoutes.studentSources.detail(id));
};

export const processStudentSource = async (
  id: SourceId,
): Promise<ProcessStudentSourceResponse> => {
  const response = await apiClient.post<ProcessStudentSourceResponse>(apiRoutes.studentSources.process(id));

  return unwrapEnvelope<ProcessStudentSourceResponse>(response.data);
};

export const getStudentSourceCapabilities = async (
  id: SourceId,
): Promise<SourceCapabilities> => {
  const response = await apiClient.get<SourceCapabilities>(apiRoutes.studentSources.capabilities(id));

  return unwrapEnvelope<SourceCapabilities>(response.data);
};

export const requestSourceWithCharacter = async (
  id: SourceId,
  payload: UseWithCharacterRequest,
): Promise<UseWithCharacterResponse> => {
  const response = await apiClient.post<UseWithCharacterResponse>(
    apiRoutes.studentSources.useWithCharacter(id),
    payload,
  );

  return unwrapEnvelope<UseWithCharacterResponse>(response.data);
};

export const requestSourceWithKhota = async (id: SourceId): Promise<UseWithCharacterResponse> => {
  const response = await apiClient.post<UseWithCharacterResponse>(apiRoutes.studentSources.useWithKhota(id));

  return unwrapEnvelope<UseWithCharacterResponse>(response.data);
};

export const requestSourceWithFahes = async (id: SourceId): Promise<UseWithCharacterResponse> => {
  const response = await apiClient.post<UseWithCharacterResponse>(apiRoutes.studentSources.useWithFahes(id));

  return unwrapEnvelope<UseWithCharacterResponse>(response.data);
};

export const requestSourceWithRasheed = async (id: SourceId): Promise<UseWithCharacterResponse> => {
  const response = await apiClient.post<UseWithCharacterResponse>(apiRoutes.studentSources.useWithRasheed(id));

  return unwrapEnvelope<UseWithCharacterResponse>(response.data);
};

export const requestSourceWithKholasa = async (id: SourceId): Promise<UseWithCharacterResponse> => {
  const response = await apiClient.post<UseWithCharacterResponse>(apiRoutes.studentSources.useWithKholasa(id));

  return unwrapEnvelope<UseWithCharacterResponse>(response.data);
};

export const requestSourceWithSada = async (id: SourceId): Promise<UseWithCharacterResponse> => {
  const response = await apiClient.post<UseWithCharacterResponse>(apiRoutes.studentSources.useWithSada(id));

  return unwrapEnvelope<UseWithCharacterResponse>(response.data);
};
