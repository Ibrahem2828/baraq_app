import { apiRoutes } from "../../../config/apiRoutes";
import { apiClient } from "../../../services/api/apiClient";
import { unwrapEnvelope } from "../../../services/api/responseNormalizer";
import type { PaginatedResponse } from "../../../services/api/types";
import type {
  CreateProjectRequest,
  Project,
  ProjectActivity,
  ProjectId,
  UpdateProjectRequest,
} from "../types";

export type ProjectsParams = {
  page?: number;
  page_size?: number;
  status?: "active" | "archived";
  search?: string;
  ordering?: string;
};

export const getProjectsApi = async (
  params?: ProjectsParams,
): Promise<PaginatedResponse<Project>> => {
  const response = await apiClient.get<PaginatedResponse<Project>>(apiRoutes.projects.list, { params });

  return unwrapEnvelope<PaginatedResponse<Project>>(response.data);
};

export const createProjectApi = async (payload: CreateProjectRequest): Promise<Project> => {
  const response = await apiClient.post<Project>(apiRoutes.projects.list, payload);

  return unwrapEnvelope<Project>(response.data);
};

export const getProjectApi = async (id: ProjectId): Promise<Project> => {
  const response = await apiClient.get<Project>(apiRoutes.projects.detail(id));

  return unwrapEnvelope<Project>(response.data);
};

export const updateProjectApi = async (
  id: ProjectId,
  payload: UpdateProjectRequest,
): Promise<Project> => {
  const response = await apiClient.patch<Project>(apiRoutes.projects.detail(id), payload);

  return unwrapEnvelope<Project>(response.data);
};

export const deleteProjectApi = async (id: ProjectId): Promise<void> => {
  await apiClient.delete(apiRoutes.projects.detail(id));
};

export const archiveProjectApi = async (id: ProjectId): Promise<Project> => {
  const response = await apiClient.post<Project>(apiRoutes.projects.archive(id));

  return unwrapEnvelope<Project>(response.data);
};

export const restoreProjectApi = async (id: ProjectId): Promise<Project> => {
  const response = await apiClient.post<Project>(apiRoutes.projects.restore(id));

  return unwrapEnvelope<Project>(response.data);
};

export const getProjectActivityApi = async (
  id: ProjectId,
): Promise<PaginatedResponse<ProjectActivity> | ProjectActivity[]> => {
  const response = await apiClient.get<PaginatedResponse<ProjectActivity> | ProjectActivity[]>(
    apiRoutes.projects.activity(id),
  );

  return unwrapEnvelope<PaginatedResponse<ProjectActivity> | ProjectActivity[]>(response.data);
};
