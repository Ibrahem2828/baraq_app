import { useQuery } from "@tanstack/react-query";
import { normalizeApiError, type NormalizedApiError } from "../../../services/api/errorNormalizer";
import { getMySubscriptionApi, getSubscriptionPlansApi } from "./subscriptionsApi";
import type { MySubscription, SubscriptionPlan } from "../types";

export const subscriptionQueryKeys = { all: ["subscriptions"] as const, me: () => ["subscriptions", "me"] as const, plans: () => ["subscriptions", "plans"] as const };
const request = async <T>(callback: () => Promise<T>): Promise<T> => { try { return await callback(); } catch (error) { throw normalizeApiError(error); } };

export const useMySubscriptionQuery = () => useQuery<MySubscription, NormalizedApiError>({ queryKey: subscriptionQueryKeys.me(), queryFn: () => request(getMySubscriptionApi), staleTime: 60_000 });
export const useSubscriptionPlansQuery = () => useQuery<SubscriptionPlan[], NormalizedApiError>({ queryKey: subscriptionQueryKeys.plans(), queryFn: () => request(getSubscriptionPlansApi), staleTime: 5 * 60_000 });
