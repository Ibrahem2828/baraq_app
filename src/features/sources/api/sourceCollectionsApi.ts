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

export const getSourceCollections = async (params?: { project?: string; search?: string; page?: number }): Promise<PaginatedResponse<StudentSourceCollection>> => {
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

// One request shape for every dedicated "use with <character>" endpoint; only the route differs.
const postCollectionUse = async (route: string): Promise<CollectionUseResponse> => {
  const response = await apiClient.post<CollectionUseResponse>(route);

  return unwrapEnvelope<CollectionUseResponse>(response.data);
};

export const requestCollectionWithKhota = (id: SourceId): Promise<CollectionUseResponse> =>
  postCollectionUse(apiRoutes.studentSourceCollections.useWithKhota(id));

export const requestCollectionWithFahes = (id: SourceId): Promise<CollectionUseResponse> =>
  postCollectionUse(apiRoutes.studentSourceCollections.useWithFahes(id));

export const requestCollectionWithRasheed = (id: SourceId): Promise<CollectionUseResponse> =>
  postCollectionUse(apiRoutes.studentSourceCollections.useWithRasheed(id));

export const requestCollectionWithKholasa = (id: SourceId): Promise<CollectionUseResponse> =>
  postCollectionUse(apiRoutes.studentSourceCollections.useWithKholasa(id));

export const requestCollectionWithSada = (id: SourceId): Promise<CollectionUseResponse> =>
  postCollectionUse(apiRoutes.studentSourceCollections.useWithSada(id));
