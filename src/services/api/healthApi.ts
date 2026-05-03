import axios from "axios";

import { apiRoutes } from "../../config/apiRoutes";
import { apiClient } from "./apiClient";
import { unwrapEnvelope } from "./responseNormalizer";

export type ApiHealthCheckResult = {
  endpoint: string;
  status: number;
  data: unknown;
};

const getStatus = (error: unknown): number | undefined =>
  axios.isAxiosError(error) ? error.response?.status : undefined;

const getEndpoint = async (endpoint: string): Promise<ApiHealthCheckResult> => {
  const response = await apiClient.get<unknown>(endpoint);

  return {
    endpoint,
    status: response.status,
    data: unwrapEnvelope<unknown>(response.data),
  };
};

export const checkEducationStagesApi = async (): Promise<ApiHealthCheckResult> =>
  getEndpoint(apiRoutes.education.stages);

export const healthCheckApi = async (): Promise<ApiHealthCheckResult> => {
  try {
    return await getEndpoint(apiRoutes.health);
  } catch (error) {
    if (getStatus(error) === 404) {
      return checkEducationStagesApi();
    }

    throw error;
  }
};
