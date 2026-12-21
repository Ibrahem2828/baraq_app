import { apiRoutes } from "../../../config/apiRoutes";
import { apiClient } from "../../../services/api/apiClient";
import { unwrapEnvelope, unwrapPage } from "../../../services/api/responseNormalizer";
import type { PaginatedResponse } from "../../../services/api/types";
import type { CreateSupportMessagePayload, CreateSupportTicketPayload, SupportTicketDetail, SupportTicketListItem } from "../types";

export type SupportTicketsParams = { page?: number; page_size?: number; status?: string; search?: string; ordering?: string };
export const getSupportTicketsApi = async (params?: SupportTicketsParams): Promise<PaginatedResponse<SupportTicketListItem>> => { const response = await apiClient.get<PaginatedResponse<SupportTicketListItem>>(apiRoutes.support.tickets, { params }); return unwrapPage<SupportTicketListItem>(response.data); };
export const getSupportTicketApi = async (id: number): Promise<SupportTicketDetail> => { const response = await apiClient.get<SupportTicketDetail>(apiRoutes.support.ticket(id)); return unwrapEnvelope(response.data); };
export const createSupportTicketApi = async (payload: CreateSupportTicketPayload): Promise<SupportTicketDetail> => { const response = await apiClient.post<SupportTicketDetail>(apiRoutes.support.tickets, payload); return unwrapEnvelope(response.data); };
export const addSupportMessageApi = async (ticketId: number, payload: CreateSupportMessagePayload): Promise<SupportTicketDetail> => { const response = await apiClient.post<SupportTicketDetail>(apiRoutes.support.ticketMessages(ticketId), payload); return unwrapEnvelope(response.data); };
export const closeSupportTicketApi = async (ticketId: number): Promise<SupportTicketDetail> => { const response = await apiClient.post<SupportTicketDetail>(apiRoutes.support.closeTicket(ticketId)); return unwrapEnvelope(response.data); };
