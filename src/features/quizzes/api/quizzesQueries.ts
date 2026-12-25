import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { apiCall } from "../../../services/api/apiCall";
import type { NormalizedApiError } from "../../../services/api/errorNormalizer";
import type { PaginatedResponse } from "../../../services/api/types";
import type {
  QuizAttempt,
  QuizAttemptDetail,
  QuizAttemptStartResponse,
  QuizCreateRequest,
  QuizDetail,
  QuizListItem,
  QuizResult,
  SubmitAnswerRequest,
  SubmitQuizRequest,
} from "../types";
import {
  abandonQuizAttemptApi,
  archiveQuizApi,
  createQuizApi,
  deleteQuizApi,
  getQuizAttemptDetailApi,
  getQuizAttemptsApi,
  getQuizDetailApi,
  getQuizResultApi,
  getQuizzesApi,
  QuizzesParams,
  QuizAttemptsParams,
  startQuizAttemptApi,
  submitQuizAnswerApi,
  submitQuizApi,
} from "./quizzesApi";

type StartQuizVariables = {
  quizId: number;
};

type SubmitAnswerVariables = {
  attemptId: number;
  payload: SubmitAnswerRequest;
};

type SubmitQuizVariables = {
  attemptId: number;
  payload: SubmitQuizRequest;
};

export const quizzesQueryKeys = {
  quizzesBase: ["quizzes"] as const,
  quizzes: (filters?: QuizzesParams) => ["quizzes", filters ?? {}] as const,
  quiz: (id: number) => ["quiz", id] as const,
  quizAttempt: (id: number) => ["quizAttempt", id] as const,
  quizResult: (attemptId: number) => ["quizResult", attemptId] as const,
  quizAttempts: (filters?: QuizAttemptsParams) => ["quizAttempts", filters ?? {}] as const,
};

export const useQuizzesQuery = (filters?: QuizzesParams, options?: { enabled?: boolean }) =>
  useQuery<PaginatedResponse<QuizListItem>, NormalizedApiError>({
    queryKey: quizzesQueryKeys.quizzes(filters),
    enabled: options?.enabled ?? true,
    queryFn: () => apiCall(() => getQuizzesApi(filters)),
  });

export const useCreateQuizMutation = () => {
  const queryClient = useQueryClient();

  return useMutation<QuizDetail, NormalizedApiError, QuizCreateRequest>({
    mutationFn: (payload) => apiCall(() => createQuizApi(payload)),
    onSuccess: (quiz) => {
      queryClient.setQueryData(quizzesQueryKeys.quiz(quiz.id), quiz);
      void queryClient.invalidateQueries({ queryKey: quizzesQueryKeys.quizzesBase });
    },
  });
};

export const useQuizDetailQuery = (id: number) =>
  useQuery<QuizDetail, NormalizedApiError>({
    enabled: Number.isFinite(id) && id > 0,
    queryKey: quizzesQueryKeys.quiz(id),
    queryFn: () => apiCall(() => getQuizDetailApi(id)),
  });

export const useStartQuizAttemptMutation = () => {
  const queryClient = useQueryClient();

  return useMutation<QuizAttemptStartResponse, NormalizedApiError, StartQuizVariables>({
    mutationFn: ({ quizId }) => apiCall(() => startQuizAttemptApi(quizId)),
    onSuccess: (response, variables) => {
      // `response.quiz` is the quiz snapshot, not an attempt detail. Seeding the
      // attempt cache with it made the solve screen read `attempt.quiz.questions`
      // from the wrong object and crash. Starting may also return an attempt that
      // already holds saved answers, so the attempt is always fetched fresh.
      void queryClient.invalidateQueries({
        queryKey: quizzesQueryKeys.quizAttempt(response.attempt_id),
      });
      void queryClient.invalidateQueries({ queryKey: quizzesQueryKeys.quiz(variables.quizId) });
      void queryClient.invalidateQueries({ queryKey: ["quizAttempts"] });
    },
  });
};

export const useQuizAttemptsQuery = (filters?: QuizAttemptsParams, options?: { enabled?: boolean }) =>
  useQuery<PaginatedResponse<QuizAttempt>, NormalizedApiError>({
    queryKey: quizzesQueryKeys.quizAttempts(filters),
    enabled: options?.enabled ?? true,
    queryFn: () => apiCall(() => getQuizAttemptsApi(filters)),
  });

export const useQuizAttemptDetailQuery = (id: number) =>
  useQuery<QuizAttemptDetail, NormalizedApiError>({
    enabled: Number.isFinite(id) && id > 0,
    queryKey: quizzesQueryKeys.quizAttempt(id),
    queryFn: () => apiCall(() => getQuizAttemptDetailApi(id)),
  });

export const useSubmitQuizAnswerMutation = () => {
  const queryClient = useQueryClient();

  return useMutation<QuizAttemptDetail, NormalizedApiError, SubmitAnswerVariables>({
    mutationFn: ({ attemptId, payload }) => apiCall(() => submitQuizAnswerApi(attemptId, payload)),
    onSuccess: (attempt, variables) => {
      queryClient.setQueryData(quizzesQueryKeys.quizAttempt(variables.attemptId), attempt);
    },
  });
};

export const useSubmitQuizMutation = () => {
  const queryClient = useQueryClient();

  return useMutation<QuizResult, NormalizedApiError, SubmitQuizVariables>({
    mutationFn: ({ attemptId, payload }) => apiCall(() => submitQuizApi(attemptId, payload)),
    onSuccess: (result, variables) => {
      queryClient.setQueryData(quizzesQueryKeys.quizResult(variables.attemptId), result);
      void queryClient.invalidateQueries({ queryKey: quizzesQueryKeys.quizAttempt(variables.attemptId) });
      void queryClient.invalidateQueries({ queryKey: quizzesQueryKeys.quizResult(variables.attemptId) });
      void queryClient.invalidateQueries({ queryKey: quizzesQueryKeys.quizzesBase });
    },
  });
};

export const useQuizResultQuery = (attemptId: number) =>
  useQuery<QuizResult, NormalizedApiError>({
    enabled: Number.isFinite(attemptId) && attemptId > 0,
    queryKey: quizzesQueryKeys.quizResult(attemptId),
    queryFn: () => apiCall(() => getQuizResultApi(attemptId)),
  });

export const useAbandonQuizAttemptMutation = () => {
  const queryClient = useQueryClient();

  return useMutation<QuizAttempt, NormalizedApiError, number>({
    mutationFn: (attemptId) => apiCall(() => abandonQuizAttemptApi(attemptId)),
    onSuccess: (_, attemptId) => {
      void queryClient.invalidateQueries({ queryKey: quizzesQueryKeys.quizAttempt(attemptId) });
      void queryClient.invalidateQueries({ queryKey: ["quizAttempts"] });
    },
  });
};

export const useArchiveQuizMutation = () => {
  const queryClient = useQueryClient();

  return useMutation<QuizDetail, NormalizedApiError, number>({
    mutationFn: (quizId) => apiCall(() => archiveQuizApi(quizId)),
    onSuccess: (quiz) => {
      queryClient.setQueryData(quizzesQueryKeys.quiz(quiz.id), quiz);
      void queryClient.invalidateQueries({ queryKey: quizzesQueryKeys.quizzesBase });
    },
  });
};

export const useDeleteQuizMutation = () => {
  const queryClient = useQueryClient();

  return useMutation<void, NormalizedApiError, number>({
    mutationFn: (quizId) => apiCall(() => deleteQuizApi(quizId)),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: quizzesQueryKeys.quizzesBase });
    },
  });
};
