import { apiRoutes } from "../../../config/apiRoutes";
import { apiClient } from "../../../services/api/apiClient";
import { unwrapEnvelope, unwrapPage } from "../../../services/api/responseNormalizer";
import type { PaginatedResponse } from "../../../services/api/types";
import type { StudentExam, StudentExamCreateRequest } from "../types";

export const getExamsApi = async (): Promise<PaginatedResponse<StudentExam>> => {
  const response = await apiClient.get<unknown>(apiRoutes.students.exams, { params: { page_size: 100 } });
  return unwrapPage<StudentExam>(response.data);
};

export const createExamApi = async (payload: StudentExamCreateRequest): Promise<StudentExam> => {
  const response = await apiClient.post<StudentExam>(apiRoutes.students.exams, payload);
  return unwrapEnvelope<StudentExam>(response.data);
};

export const deleteExamApi = async (id: number): Promise<void> => {
  await apiClient.delete(apiRoutes.students.examDetail(id));
};
