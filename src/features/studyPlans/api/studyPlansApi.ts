import { apiRoutes } from "../../../config/apiRoutes";
import { apiClient } from "../../../services/api/apiClient";
import { unwrapEnvelope } from "../../../services/api/responseNormalizer";
import type { PaginatedResponse } from "../../../services/api/types";
import type {
  DifficultyLevel,
  GenerationType,
  StudyPlanCreateRequest,
  StudyPlanDetail,
  StudyPlanListItem,
  StudyPlanStatus,
  StudyPlanUpdateRequest,
  StudyTask,
  StudyTaskStatusResponse,
  StudyTaskUpdateRequest,
  TodayPlan,
  WeekPlan,
} from "../types";

export type StudyPlansParams = {
  page?: number;
  page_size?: number;
  status?: StudyPlanStatus;
  subject?: number;
  difficulty_level?: DifficultyLevel;
  generation_type?: GenerationType;
  search?: string;
  ordering?: string;
};

export type StudyPlanTasksParams = {
  page?: number;
  page_size?: number;
};

export const getStudyPlansApi = async (
  params?: StudyPlansParams,
): Promise<PaginatedResponse<StudyPlanListItem>> => {
  const response = await apiClient.get<PaginatedResponse<StudyPlanListItem>>(
    apiRoutes.studyPlans.list,
    { params },
  );

  return unwrapEnvelope<PaginatedResponse<StudyPlanListItem>>(response.data);
};

export const createStudyPlanApi = async (
  payload: StudyPlanCreateRequest,
): Promise<StudyPlanDetail> => {
  const response = await apiClient.post<StudyPlanDetail>(apiRoutes.studyPlans.list, payload);

  return unwrapEnvelope<StudyPlanDetail>(response.data);
};

export const getStudyPlanDetailApi = async (id: number): Promise<StudyPlanDetail> => {
  const response = await apiClient.get<StudyPlanDetail>(apiRoutes.studyPlans.detail(id));

  return unwrapEnvelope<StudyPlanDetail>(response.data);
};

export const updateStudyPlanApi = async (
  id: number,
  payload: StudyPlanUpdateRequest,
): Promise<StudyPlanDetail> => {
  const response = await apiClient.patch<StudyPlanDetail>(apiRoutes.studyPlans.detail(id), payload);

  return unwrapEnvelope<StudyPlanDetail>(response.data);
};

export const deleteStudyPlanApi = async (id: number): Promise<void> => {
  await apiClient.delete(apiRoutes.studyPlans.detail(id));
};

export const getStudyPlanTasksApi = async (
  id: number,
  params?: StudyPlanTasksParams,
): Promise<PaginatedResponse<StudyTask>> => {
  const response = await apiClient.get<PaginatedResponse<StudyTask>>(
    apiRoutes.studyPlans.tasks(id),
    { params },
  );

  return unwrapEnvelope<PaginatedResponse<StudyTask>>(response.data);
};

export const getTodayPlanApi = async (): Promise<TodayPlan> => {
  const response = await apiClient.get<TodayPlan>(apiRoutes.studyPlans.today);

  return unwrapEnvelope<TodayPlan>(response.data);
};

export const getWeekPlanApi = async (startDate?: string): Promise<WeekPlan> => {
  const response = await apiClient.get<WeekPlan>(apiRoutes.studyPlans.week, {
    params: startDate ? { start_date: startDate } : undefined,
  });

  return unwrapEnvelope<WeekPlan>(response.data);
};

export const getStudyTaskDetailApi = async (id: number): Promise<StudyTask> => {
  const response = await apiClient.get<StudyTask>(apiRoutes.studyTasks.detail(id));

  return unwrapEnvelope<StudyTask>(response.data);
};

export const completeStudyTaskApi = async (id: number): Promise<StudyTaskStatusResponse> => {
  const response = await apiClient.post<StudyTaskStatusResponse>(apiRoutes.studyTasks.complete(id));

  return unwrapEnvelope<StudyTaskStatusResponse>(response.data);
};

export const skipStudyTaskApi = async (id: number): Promise<StudyTaskStatusResponse> => {
  const response = await apiClient.post<StudyTaskStatusResponse>(apiRoutes.studyTasks.skip(id));

  return unwrapEnvelope<StudyTaskStatusResponse>(response.data);
};

export const reopenStudyTaskApi = async (id: number): Promise<StudyTaskStatusResponse> => {
  const response = await apiClient.post<StudyTaskStatusResponse>(apiRoutes.studyTasks.reopen(id));

  return unwrapEnvelope<StudyTaskStatusResponse>(response.data);
};

export const updateStudyTaskApi = async (
  id: number,
  payload: Partial<StudyTaskUpdateRequest>,
): Promise<StudyTask> => {
  const response = await apiClient.patch<StudyTask>(apiRoutes.studyTasks.detail(id), payload);

  return unwrapEnvelope<StudyTask>(response.data);
};
