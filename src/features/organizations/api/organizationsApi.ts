import { apiRoutes } from "../../../config/apiRoutes";
import { apiClient } from "../../../services/api/apiClient";
import { unwrapEnvelope } from "../../../services/api/responseNormalizer";

export type JoinPreview = { organization: { name: string; organization_type: string }; classroom: { name: string } | null };
export type JoinRequest = { public_id: string; status: "pending" | "approved" | "rejected" | "cancelled" };
export type Memberships = {
  organizations: { organization: { name: string }; status: string }[];
  classes: { classroom: { name: string }; organization: { name: string }; status: string }[];
  join_requests: { public_id: string; organization: { name: string }; classroom: { name: string } | null; status: string }[];
};

export const previewJoin = async (code: string): Promise<JoinPreview> =>
  unwrapEnvelope((await apiClient.post<JoinPreview>(apiRoutes.organizations.joinPreview, { code })).data);
export const confirmJoin = async (code: string): Promise<JoinRequest> =>
  unwrapEnvelope((await apiClient.post<JoinRequest>(apiRoutes.organizations.joinConfirm, { code })).data);
export const getMemberships = async (): Promise<Memberships> =>
  unwrapEnvelope((await apiClient.get<Memberships>(apiRoutes.organizations.memberships)).data);
