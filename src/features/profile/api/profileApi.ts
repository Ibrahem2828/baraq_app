import { apiRoutes } from "../../../config/apiRoutes";
import { apiClient } from "../../../services/api/apiClient";
import { unwrapEnvelope, type EnvelopeResponse } from "../../../services/api/responseNormalizer";
import type { EducationStage, StudentProfile, StudentProfileRequest } from "../types";

export const getEducationStagesApi = async (): Promise<EducationStage[]> => {
  const response = await apiClient.get<EducationStage[]>(apiRoutes.subjects.stages);
  return unwrapEnvelope<EducationStage[]>(response.data);
};

export const getStudentProfileApi = async (): Promise<StudentProfile> => {
  const response = await apiClient.get<StudentProfile>(apiRoutes.students.profile);
  return unwrapEnvelope<StudentProfile>(response.data);
};

function savedProfile(data: StudentProfile | EnvelopeResponse<StudentProfile>, payload: Partial<StudentProfileRequest>) {
  const profile = unwrapEnvelope<StudentProfile>(data);
  if (payload.independent_curriculum !== undefined && profile.independent_curriculum !== payload.independent_curriculum) {
    throw new Error("Profile curriculum was not confirmed");
  }
  return profile;
}

export const setupStudentProfileApi = async (
  payload: StudentProfileRequest,
): Promise<StudentProfile> => {
  const response = await apiClient.post<StudentProfile>(apiRoutes.students.setupProfile, payload);
  return savedProfile(response.data, payload);
};

export const updateStudentProfileApi = async (
  payload: Partial<StudentProfileRequest>,
): Promise<StudentProfile> => {
  const response = await apiClient.patch<StudentProfile>(apiRoutes.students.profile, payload);
  return savedProfile(response.data, payload);
};
