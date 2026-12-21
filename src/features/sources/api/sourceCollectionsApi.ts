import { apiRoutes } from "../../../config/apiRoutes";
import { apiClient } from "../../../services/api/apiClient";
import { unwrapEnvelope, unwrapPage } from "../../../services/api/responseNormalizer";
import type { PaginatedResponse } from "../../../services/api/types";
import type {
  CollectionUseResponse,
  CreateCollectionRequest,
  SourceCapabilities,
  SourceId,
  StudentSource,
  StudentSourceCollection,
  StudentSourceCollectionDetail,
  UpdateCollectionRequest,
  UseWithCharacterRequest,
} from "../types";

export const getSourceCollections = async (params?: { search?: string; page?: number }): Promise<PaginatedResponse<StudentSourceCollection>> => {
  const response = await apiClient.get<PaginatedResponse<StudentSourceCollection>>(
    apiRoutes.studentSourceCollections.list,
    { params },
  );

  return unwrapPage<StudentSourceCollection>(response.data);
};

export const createSourceCollection = async (
  payload: CreateCollectionRequest,
): Promise<StudentSourceCollectionDetail> => {
  const response = await apiClient.post<StudentSourceCollectionDetail>(
    apiRoutes.studentSourceCollections.list,
    payload,
  );

  return unwrapEnvelope<StudentSourceCollectionDetail>(response.data);
};

export const getSourceCollection = async (id: SourceId): Promise<StudentSourceCollectionDetail> => {
  const response = await apiClient.get<StudentSourceCollectionDetail>(
    apiRoutes.studentSourceCollections.detail(id),
  );

  return unwrapEnvelope<StudentSourceCollectionDetail>(response.data);
};

export const updateSourceCollection = async (
  id: SourceId,
  payload: UpdateCollectionRequest,
): Promise<StudentSourceCollectionDetail> => {
  const response = await apiClient.patch<StudentSourceCollectionDetail>(
    apiRoutes.studentSourceCollections.detail(id),
    payload,
  );

  return unwrapEnvelope<StudentSourceCollectionDetail>(response.data);
};

export const deleteSourceCollection = async (id: SourceId): Promise<void> => {
  await apiClient.delete(apiRoutes.studentSourceCollections.detail(id));
};

export const getSourceCollectionSources = async (
  id: SourceId,
): Promise<PaginatedResponse<StudentSource> | StudentSource[]> => {
  const response = await apiClient.get<PaginatedResponse<StudentSource> | StudentSource[]>(
    apiRoutes.studentSourceCollections.sources(id),
  );

  return unwrapPage<StudentSource>(response.data);
};

export const getSourceCollectionCapabilities = async (
  id: SourceId,
): Promise<SourceCapabilities> => {
  const response = await apiClient.get<SourceCapabilities>(
    apiRoutes.studentSourceCollections.capabilities(id),
  );

  return unwrapEnvelope<SourceCapabilities>(response.data);
};

export const requestCollectionWithCharacter = async (
  id: SourceId,
  payload: UseWithCharacterRequest,
): Promise<CollectionUseResponse> => {
  const response = await apiClient.post<CollectionUseResponse>(
    apiRoutes.studentSourceCollections.useWithCharacter(id),
    payload,
  );

  return unwrapEnvelope<CollectionUseResponse>(response.data);
};

export const requestCollectionWithKhota = async (id: SourceId): Promise<CollectionUseResponse> => {
  const response = await apiClient.post<CollectionUseResponse>(
    apiRoutes.studentSourceCollections.useWithKhota(id),
  );

  return unwrapEnvelope<CollectionUseResponse>(response.data);
};

export const requestCollectionWithFahes = async (id: SourceId): Promise<CollectionUseResponse> => {
  const response = await apiClient.post<CollectionUseResponse>(
    apiRoutes.studentSourceCollections.useWithFahes(id),
  );

  return unwrapEnvelope<CollectionUseResponse>(response.data);
};

export const requestCollectionWithRasheed = async (id: SourceId): Promise<CollectionUseResponse> => {
  const response = await apiClient.post<CollectionUseResponse>(
    apiRoutes.studentSourceCollections.useWithRasheed(id),
  );

  return unwrapEnvelope<CollectionUseResponse>(response.data);
};

export const requestCollectionWithKholasa = async (id: SourceId): Promise<CollectionUseResponse> => {
  const response = await apiClient.post<CollectionUseResponse>(
    apiRoutes.studentSourceCollections.useWithKholasa(id),
  );

  return unwrapEnvelope<CollectionUseResponse>(response.data);
};

export const requestCollectionWithSada = async (id: SourceId): Promise<CollectionUseResponse> => {
  const response = await apiClient.post<CollectionUseResponse>(
    apiRoutes.studentSourceCollections.useWithSada(id),
  );

  return unwrapEnvelope<CollectionUseResponse>(response.data);
};
