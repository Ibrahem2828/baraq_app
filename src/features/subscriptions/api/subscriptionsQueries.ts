import { useQuery } from "@tanstack/react-query";
import { apiCall } from "../../../services/api/apiCall";
import type { NormalizedApiError } from "../../../services/api/errorNormalizer";
import { getMySubscriptionApi, getSubscriptionPlansApi } from "./subscriptionsApi";
import type { MySubscription, SubscriptionPlan } from "../types";

export const subscriptionQueryKeys = { all: ["subscriptions"] as const, me: () => ["subscriptions", "me"] as const, plans: () => ["subscriptions", "plans"] as const };

export const useMySubscriptionQuery = () => useQuery<MySubscription, NormalizedApiError>({ queryKey: subscriptionQueryKeys.me(), queryFn: () => apiCall(getMySubscriptionApi), staleTime: 60_000 });
export const useSubscriptionPlansQuery = () => useQuery<SubscriptionPlan[], NormalizedApiError>({ queryKey: subscriptionQueryKeys.plans(), queryFn: () => apiCall(getSubscriptionPlansApi), staleTime: 5 * 60_000 });
