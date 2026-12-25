import { apiRoutes } from "../../../config/apiRoutes";
import { apiClient } from "../../../services/api/apiClient";
import { unwrapEnvelope } from "../../../services/api/responseNormalizer";
import type { Faculty } from "../../profile/types";
import type { HealthReference } from "../types";

export const getHealthReferenceApi = async (faculty: Exclude<Faculty, "">): Promise<HealthReference> => {
  const response = await apiClient.get<HealthReference>(apiRoutes.students.healthReference, {
    params: { faculty },
  });
  const data = unwrapEnvelope<HealthReference>(response.data);
  return {
    disclaimer: data.disclaimer,
    terms: Array.isArray(data.terms) ? data.terms : [],
    drug_classes: Array.isArray(data.drug_classes) ? data.drug_classes : [],
  };
};
