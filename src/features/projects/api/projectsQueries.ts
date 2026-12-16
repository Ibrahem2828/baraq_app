import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { normalizeApiError, NormalizedApiError } from "../../../services/api/errorNormalizer";
import type { PaginatedResponse } from "../../../services/api/types";
import type { CreateProjectRequest, Project, ProjectActivity, ProjectId, UpdateProjectRequest } from "../types";
import { ensureProjectForSubject, EnsureProjectInput, EnsureProjectResult } from "./ensureProject";
import {
  archiveProjectApi,
  createProjectApi,
  deleteProjectApi,
  getProjectActivityApi,
  getProjectApi,
  getProjectsApi,
  ProjectsParams,
  restoreProjectApi,
  updateProjectApi,
} from "./projectsApi";

type UpdateProjectVariables = { id: ProjectId; payload: UpdateProjectRequest };

const normalizeMutation = async <T>(callback: () => Promise<T>): Promise<T> => {
  try {
    return await callback();
  } catch (error) {
    throw normalizeApiError(error);
  }
};

export const projectsQueryKeys = {
  all: ["projects"] as const,
  lists: () => [...projectsQueryKeys.all, "list"] as const,
  list: (filters?: ProjectsParams) => [...projectsQueryKeys.lists(), filters ?? {}] as const,
  detail: (id: ProjectId) => [...projectsQueryKeys.all, "detail", id] as const,
  activity: (id: ProjectId) => [...projectsQueryKeys.all, "activity", id] as const,
};

const invalidateProject = async (queryClient: ReturnType<typeof useQueryClient>, id: ProjectId) => {
  await Promise.all([
    queryClient.invalidateQueries({ queryKey: projectsQueryKeys.lists() }),
    queryClient.invalidateQueries({ queryKey: projectsQueryKeys.detail(id) }),
  ]);
};

/** Finds or creates the project a folder or upload must belong to (F-51). */
export const useEnsureProjectMutation = () => {
  const queryClient = useQueryClient();

  return useMutation<EnsureProjectResult, NormalizedApiError, EnsureProjectInput>({
    mutationFn: (input) => normalizeMutation(() => ensureProjectForSubject(input)),
    onSuccess: ({ created }) => {
      if (created) {
        void queryClient.invalidateQueries({ queryKey: projectsQueryKeys.lists() });
      }
    },
  });
};

export const useProjectsQuery = (filters?: ProjectsParams) =>
  useQuery<PaginatedResponse<Project>, NormalizedApiError>({
    queryKey: projectsQueryKeys.list(filters),
    queryFn: () => normalizeMutation(() => getProjectsApi(filters)),
  });

export const useProjectQuery = (id: ProjectId | undefined) =>
  useQuery<Project, NormalizedApiError>({
    enabled: Boolean(id),
    queryKey: projectsQueryKeys.detail(id ?? ""),
    queryFn: () => normalizeMutation(() => getProjectApi(id ?? "")),
  });

export const useProjectActivityQuery = (id: ProjectId | undefined) =>
  useQuery<PaginatedResponse<ProjectActivity> | ProjectActivity[], NormalizedApiError>({
    enabled: Boolean(id),
    queryKey: projectsQueryKeys.activity(id ?? ""),
    queryFn: () => normalizeMutation(() => getProjectActivityApi(id ?? "")),
  });

export const useCreateProjectMutation = () => {
  const queryClient = useQueryClient();

  return useMutation<Project, NormalizedApiError, CreateProjectRequest>({
    mutationFn: (payload) => normalizeMutation(() => createProjectApi(payload)),
    onSuccess: (project) => {
      queryClient.setQueryData(projectsQueryKeys.detail(project.public_id), project);
      void queryClient.invalidateQueries({ queryKey: projectsQueryKeys.lists() });
    },
  });
};

export const useUpdateProjectMutation = () => {
  const queryClient = useQueryClient();

  return useMutation<Project, NormalizedApiError, UpdateProjectVariables>({
    mutationFn: ({ id, payload }) => normalizeMutation(() => updateProjectApi(id, payload)),
    onSuccess: async (project, variables) => {
      queryClient.setQueryData(projectsQueryKeys.detail(project.public_id), project);
      await invalidateProject(queryClient, variables.id);
    },
  });
};

export const useDeleteProjectMutation = () => {
  const queryClient = useQueryClient();

  return useMutation<void, NormalizedApiError, ProjectId>({
    mutationFn: (id) => normalizeMutation(() => deleteProjectApi(id)),
    onSuccess: async (_, id) => {
      await invalidateProject(queryClient, id);
    },
  });
};

export const useArchiveProjectMutation = () => {
  const queryClient = useQueryClient();

  return useMutation<Project, NormalizedApiError, ProjectId>({
    mutationFn: (id) => normalizeMutation(() => archiveProjectApi(id)),
    onSuccess: async (project) => {
      queryClient.setQueryData(projectsQueryKeys.detail(project.public_id), project);
      await invalidateProject(queryClient, project.public_id);
    },
  });
};

export const useRestoreProjectMutation = () => {
  const queryClient = useQueryClient();

  return useMutation<Project, NormalizedApiError, ProjectId>({
    mutationFn: (id) => normalizeMutation(() => restoreProjectApi(id)),
    onSuccess: async (project) => {
      queryClient.setQueryData(projectsQueryKeys.detail(project.public_id), project);
      await invalidateProject(queryClient, project.public_id);
    },
  });
};
