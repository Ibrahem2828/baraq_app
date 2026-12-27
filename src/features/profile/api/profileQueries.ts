import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { apiCall } from "../../../services/api/apiCall";
import type { NormalizedApiError } from "../../../services/api/errorNormalizer";
import { getSessionGeneration } from "../../../services/auth/sessionCleanup";
import { useAuthStore } from "../../../store/authStore";
import type { User, UserUpdateRequest } from "../../auth/types";
import type { EducationStage, StudentProfile, StudentProfileRequest } from "../types";
import {
  getEducationStagesApi,
  getStudentProfileApi,
  setupStudentProfileApi,
  updateStudentProfileApi,
} from "./profileApi";
import { patchCurrentUserApi } from "./userProfileApi";

export const profileQueryKeys = {
  educationStages: ["educationStages"] as const,
  studentProfile: ["studentProfile"] as const,
  currentUser: ["currentUser"] as const,
};

export const useEducationStagesQuery = () =>
  useQuery<EducationStage[], NormalizedApiError>({
    queryKey: profileQueryKeys.educationStages,
    queryFn: () => apiCall(getEducationStagesApi),
  });

export const useStudentProfileQuery = () =>
  useQuery<StudentProfile, NormalizedApiError>({
    queryKey: profileQueryKeys.studentProfile,
    queryFn: () => apiCall(getStudentProfileApi),
  });

export const useSetupStudentProfileMutation = () => {
  const queryClient = useQueryClient();
  const setStudentProfile = useAuthStore((state) => state.setStudentProfile);

  return useMutation<StudentProfile, NormalizedApiError, StudentProfileRequest, number>({
    onMutate: () => getSessionGeneration(),
    mutationFn: (payload) => apiCall(() => setupStudentProfileApi(payload)),
    onSuccess: (profile, _payload, generation) => {
      if (generation !== getSessionGeneration()) return;
      setStudentProfile(profile);
      queryClient.setQueryData(profileQueryKeys.studentProfile, profile);
      void queryClient.invalidateQueries({ queryKey: profileQueryKeys.studentProfile });
    },
  });
};

export const useUpdateStudentProfileMutation = () => {
  const queryClient = useQueryClient();
  const setStudentProfile = useAuthStore((state) => state.setStudentProfile);

  return useMutation<StudentProfile, NormalizedApiError, Partial<StudentProfileRequest>>({
    mutationFn: (payload) => apiCall(() => updateStudentProfileApi(payload)),
    onSuccess: (profile) => {
      setStudentProfile(profile);
      queryClient.setQueryData(profileQueryKeys.studentProfile, profile);
      void queryClient.invalidateQueries({ queryKey: profileQueryKeys.studentProfile });
    },
  });
};

export const useUpdateCurrentUserMutation = () => {
  const queryClient = useQueryClient();
  const setUser = useAuthStore((state) => state.setUser);

  return useMutation<User, NormalizedApiError, UserUpdateRequest>({
    mutationFn: (payload) => apiCall(() => patchCurrentUserApi(payload)),
    onSuccess: (user) => {
      setUser(user);
      queryClient.setQueryData(profileQueryKeys.currentUser, user);
    },
  });
};
