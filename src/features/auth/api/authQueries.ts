import { useMutation } from "@tanstack/react-query";

import { normalizeApiError, NormalizedApiError } from "../../../services/api/errorNormalizer";
import { loginApi, registerApi } from "./authApi";
import type { LoginRequest, LoginResponse, RegisterRequest, RegisterResponse } from "../types";

const normalizeMutationError = (error: unknown): NormalizedApiError => normalizeApiError(error);

export const useLoginMutation = () =>
  useMutation<LoginResponse, NormalizedApiError, LoginRequest>({
    mutationFn: async (payload) => {
      try {
        return await loginApi(payload);
      } catch (error) {
        throw normalizeMutationError(error);
      }
    },
  });

export const useRegisterMutation = () =>
  useMutation<RegisterResponse, NormalizedApiError, RegisterRequest>({
    mutationFn: async (payload) => {
      try {
        return await registerApi(payload);
      } catch (error) {
        throw normalizeMutationError(error);
      }
    },
  });
