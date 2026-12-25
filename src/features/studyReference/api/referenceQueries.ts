import { useQuery } from "@tanstack/react-query";

import { normalizeApiError, NormalizedApiError } from "../../../services/api/errorNormalizer";
import type { HealthFaculty } from "../../profile/types";
import type { HealthReference } from "../types";
import { getHealthReferenceApi } from "./referenceApi";

export const useHealthReferenceQuery = (faculty: HealthFaculty | undefined) =>
  useQuery<HealthReference, NormalizedApiError>({
    queryKey: ["healthReference", faculty],
    enabled: Boolean(faculty),
    staleTime: 60 * 60 * 1000,
    queryFn: async () => {
      try {
        return await getHealthReferenceApi(faculty as HealthFaculty);
      } catch (error) {
        throw normalizeApiError(error);
      }
    },
  });
