import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { normalizeApiError, NormalizedApiError } from "../../../services/api/errorNormalizer";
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
    queryFn: async () => {
      try {
        return await getEducationStagesApi();
      } catch (error) {
        throw normalizeApiError(error);
      }
    },
  });

export const useStudentProfileQuery = () =>
  useQuery<StudentProfile, NormalizedApiError>({
    queryKey: profileQueryKeys.studentProfile,
    queryFn: async () => {
      try {
        return await getStudentProfileApi();
      } catch (error) {
        throw normalizeApiError(error);
      }
    },
  });

export const useSetupStudentProfileMutation = () => {
  const queryClient = useQueryClient();
  const setStudentProfile = useAuthStore((state) => state.setStudentProfile);

  return useMutation<StudentProfile, NormalizedApiError, StudentProfileRequest, number>({
    onMutate: () => getSessionGeneration(),
    mutationFn: async (payload) => {
      try {
        return await setupStudentProfileApi(payload);
      } catch (error) {
        throw normalizeApiError(error);
      }
    },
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
    mutationFn: async (payload) => {
      try {
        return await updateStudentProfileApi(payload);
      } catch (error) {
        throw normalizeApiError(error);
      }
    },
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
    mutationFn: async (payload) => {
      try {
        return await patchCurrentUserApi(payload);
      } catch (error) {
        throw normalizeApiError(error);
      }
    },
    onSuccess: (user) => {
      setUser(user);
      queryClient.setQueryData(profileQueryKeys.currentUser, user);
    },
  });
};
