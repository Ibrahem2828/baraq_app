export type SubscriptionPlan = {
  id: number;
  code: string;
  name: string;
  description: string;
  price: string;
  currency: string;
  billing_interval: string;
  features: Record<string, boolean | string | number>;
  limits: Record<string, number | string | null>;
  sort_order: number;
};

export type UserSubscription = {
  id: number;
  plan_name: string;
  plan_code: string;
  status: "active" | "trialing" | "canceled" | "expired" | string;
  started_at: string | null;
  current_period_start: string | null;
  current_period_end: string | null;
  trial_ends_at: string | null;
  canceled_at: string | null;
  auto_renew: boolean;
};

export type SubscriptionUsage = {
  id: number;
  period_start: string;
  period_end: string;
  sources_uploaded: number;
  collections_created: number;
  ai_requests_used: number;
  khota_requests: number;
  fahes_requests: number;
  rasheed_requests: number;
  kholasa_requests: number;
  sada_requests: number;
  storage_used_bytes: number;
};

export type MySubscription = {
  plan: SubscriptionPlan;
  subscription: UserSubscription;
  /** Whether the stored status and timestamps currently grant plan benefits. */
  has_entitlement: boolean;
  usage: SubscriptionUsage;
  limits: Record<string, number | string | null>;
  features: Record<string, boolean | string | number>;
  remaining: Record<string, number | string | null>;
};
