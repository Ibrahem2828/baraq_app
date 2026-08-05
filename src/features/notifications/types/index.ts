export type NotificationCategory = string;
export type AppNotification = {
  id: number;
  category: NotificationCategory;
  title: string;
  body: string;
  data: Record<string, string | number | boolean | null>;
  action_url: string | null;
  read_at: string | null;
  is_read: boolean;
  created_at: string;
};
export type NotificationUnreadCount = { count: number };
export type MarkAllReadResponse = { updated: number };
