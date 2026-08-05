export type SupportTicketStatus = "open" | "waiting_user" | "closed" | string;
export type SupportTicketPriority = "low" | "normal" | "high" | "urgent" | string;
export type SupportTicketListItem = { id: number; subject: string; category: string; priority: SupportTicketPriority; status: SupportTicketStatus; message_count: number; created_at: string; updated_at: string };
export type SupportMessage = { id: number; sender: number; sender_name: string; body: string; is_internal: boolean; created_at: string };
export type SupportTicketDetail = Omit<SupportTicketListItem, "message_count"> & { metadata: Record<string, string | number | boolean | null>; messages: SupportMessage[]; resolved_at: string | null };
export type CreateSupportTicketPayload = { subject: string; category: string; priority?: SupportTicketPriority; message: string; metadata?: Record<string, string | number | boolean | null> };
export type CreateSupportMessagePayload = { body: string };
