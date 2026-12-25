import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { apiCall } from "../../../services/api/apiCall";
import type { NormalizedApiError } from "../../../services/api/errorNormalizer";
import type { PaginatedResponse } from "../../../services/api/types";
import type { CreateSupportMessagePayload, CreateSupportTicketPayload, SupportTicketDetail, SupportTicketListItem } from "../types";
import { addSupportMessageApi, closeSupportTicketApi, createSupportTicketApi, getSupportTicketApi, getSupportTicketsApi, type SupportTicketsParams } from "./supportApi";

export const supportQueryKeys = { all: ["support"] as const, tickets: (params?: SupportTicketsParams) => ["support", "tickets", params ?? {}] as const, ticket: (id: number) => ["support", "ticket", id] as const };
export const useSupportTicketsQuery = (params?: SupportTicketsParams) => useQuery<PaginatedResponse<SupportTicketListItem>, NormalizedApiError>({ queryKey: supportQueryKeys.tickets(params), queryFn: () => apiCall(() => getSupportTicketsApi(params)) });
export const useSupportTicketQuery = (id: number) => useQuery<SupportTicketDetail, NormalizedApiError>({ enabled: id > 0, queryKey: supportQueryKeys.ticket(id), queryFn: () => apiCall(() => getSupportTicketApi(id)) });
export const useCreateSupportTicketMutation = () => { const queryClient = useQueryClient(); return useMutation<SupportTicketDetail, NormalizedApiError, CreateSupportTicketPayload>({ mutationFn: (payload) => apiCall(() => createSupportTicketApi(payload)), onSuccess: (ticket) => { queryClient.setQueryData(supportQueryKeys.ticket(ticket.id), ticket); void queryClient.invalidateQueries({ queryKey: supportQueryKeys.all }); } }); };
export const useAddSupportMessageMutation = () => { const queryClient = useQueryClient(); return useMutation<SupportTicketDetail, NormalizedApiError, { ticketId: number; payload: CreateSupportMessagePayload }>({ mutationFn: ({ ticketId, payload }) => apiCall(() => addSupportMessageApi(ticketId, payload)), onSuccess: (ticket) => { queryClient.setQueryData(supportQueryKeys.ticket(ticket.id), ticket); void queryClient.invalidateQueries({ queryKey: supportQueryKeys.all }); } }); };
export const useCloseSupportTicketMutation = () => { const queryClient = useQueryClient(); return useMutation<SupportTicketDetail, NormalizedApiError, number>({ mutationFn: (id) => apiCall(() => closeSupportTicketApi(id)), onSuccess: (ticket) => { queryClient.setQueryData(supportQueryKeys.ticket(ticket.id), ticket); void queryClient.invalidateQueries({ queryKey: supportQueryKeys.all }); } }); };
