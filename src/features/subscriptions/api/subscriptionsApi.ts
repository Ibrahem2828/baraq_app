import { apiRoutes } from "../../../config/apiRoutes";
import { apiClient } from "../../../services/api/apiClient";
import { unwrapEnvelope } from "../../../services/api/responseNormalizer";
import type { MySubscription, SubscriptionPlan } from "../types";

export const getMySubscriptionApi = async (): Promise<MySubscription> => {
  const response = await apiClient.get<MySubscription>(apiRoutes.subscriptions.me);
  return unwrapEnvelope<MySubscription>(response.data);
};

export const getSubscriptionPlansApi = async (): Promise<SubscriptionPlan[]> => {
  const response = await apiClient.get<SubscriptionPlan[] | { results: SubscriptionPlan[] }>(apiRoutes.subscriptions.plans);
  const data = unwrapEnvelope<SubscriptionPlan[] | { results: SubscriptionPlan[] }>(response.data);
  return Array.isArray(data) ? data : data.results;
};
