import { apiRoutes } from "../../../config/apiRoutes";
import { apiClient } from "../../../services/api/apiClient";
import { unwrapEnvelope } from "../../../services/api/responseNormalizer";
import type { PaginatedResponse } from "../../../services/api/types";
import type {
  AttemptStatus,
  DifficultyLevel,
  GenerationType,
  QuestionType,
  QuizAttempt,
  QuizAttemptDetail,
  QuizAttemptStartResponse,
  QuizCreateRequest,
  QuizDetail,
  QuizListItem,
  QuizResult,
  QuizStatus,
  QuizType,
  StudentAnswer,
  SubmitAnswerRequest,
  SubmitQuizRequest,
} from "../types";

export type QuizzesParams = {
  page?: number;
  page_size?: number;
  search?: string;
  ordering?: string;
  subject?: number;
  quiz_type?: QuizType;
  difficulty_level?: DifficultyLevel;
  generation_type?: GenerationType;
  status?: QuizStatus;
};

export type QuizAttemptsParams = {
  page?: number;
  page_size?: number;
  ordering?: string;
  status?: AttemptStatus;
};

export type UpdateQuizPayload = Partial<QuizCreateRequest> & {
  status?: QuizStatus;
  question_types?: QuestionType[];
};

export const getQuizzesApi = async (
  params?: QuizzesParams,
): Promise<PaginatedResponse<QuizListItem>> => {
  const response = await apiClient.get<PaginatedResponse<QuizListItem>>(apiRoutes.quizzes.list, {
    params,
  });

  return unwrapEnvelope<PaginatedResponse<QuizListItem>>(response.data);
};

export const createQuizApi = async (payload: QuizCreateRequest): Promise<QuizDetail> => {
  const response = await apiClient.post<QuizDetail>(apiRoutes.quizzes.list, payload);

  return unwrapEnvelope<QuizDetail>(response.data);
};

export const getQuizDetailApi = async (id: number): Promise<QuizDetail> => {
  const response = await apiClient.get<QuizDetail>(apiRoutes.quizzes.detail(id));

  return unwrapEnvelope<QuizDetail>(response.data);
};

export const updateQuizApi = async (
  id: number,
  payload: UpdateQuizPayload,
): Promise<QuizDetail> => {
  const response = await apiClient.patch<QuizDetail>(apiRoutes.quizzes.detail(id), payload);

  return unwrapEnvelope<QuizDetail>(response.data);
};

export const deleteQuizApi = async (id: number): Promise<void> => {
  await apiClient.delete(apiRoutes.quizzes.detail(id));
};

export const startQuizAttemptApi = async (quizId: number): Promise<QuizAttemptStartResponse> => {
  const response = await apiClient.post<QuizAttemptStartResponse>(apiRoutes.quizzes.start(quizId));

  return unwrapEnvelope<QuizAttemptStartResponse>(response.data);
};

export const archiveQuizApi = async (id: number): Promise<QuizDetail> => {
  const response = await apiClient.post<QuizDetail>(apiRoutes.quizzes.archive(id));

  return unwrapEnvelope<QuizDetail>(response.data);
};

export const getQuizAttemptsApi = async (
  params?: QuizAttemptsParams,
): Promise<PaginatedResponse<QuizAttempt>> => {
  const response = await apiClient.get<PaginatedResponse<QuizAttempt>>(apiRoutes.quizAttempts.list, {
    params,
  });

  return unwrapEnvelope<PaginatedResponse<QuizAttempt>>(response.data);
};

export const getQuizAttemptDetailApi = async (id: number): Promise<QuizAttemptDetail> => {
  const response = await apiClient.get<QuizAttemptDetail>(apiRoutes.quizAttempts.detail(id));

  return unwrapEnvelope<QuizAttemptDetail>(response.data);
};

export const submitQuizAnswerApi = async (
  attemptId: number,
  payload: SubmitAnswerRequest,
): Promise<QuizAttemptDetail> => {
  const response = await apiClient.post<QuizAttemptDetail>(
    apiRoutes.quizAttempts.answer(attemptId),
    payload,
  );

  return unwrapEnvelope<QuizAttemptDetail>(response.data);
};

export const submitQuizApi = async (
  attemptId: number,
  payload: SubmitQuizRequest,
): Promise<QuizResult> => {
  const response = await apiClient.post<QuizResult>(apiRoutes.quizAttempts.submit(attemptId), payload);

  return unwrapEnvelope<QuizResult>(response.data);
};

export const getQuizResultApi = async (attemptId: number): Promise<QuizResult> => {
  const response = await apiClient.get<QuizResult>(apiRoutes.quizAttempts.result(attemptId));

  return unwrapEnvelope<QuizResult>(response.data);
};

export const abandonQuizAttemptApi = async (attemptId: number): Promise<QuizAttempt> => {
  const response = await apiClient.post<QuizAttempt>(apiRoutes.quizAttempts.abandon(attemptId));

  return unwrapEnvelope<QuizAttempt>(response.data);
};
