export interface UserProfile {
  id: string;
  authUserId: string;
  email: string | null;
  name: string;
  accountType: string;
  sessionStatus: "Authenticated Session" | "Session Expired" | "Not Authenticated";
}

export interface AgentStreamEvent {
  type: "started" | "progress" | "token" | "completed" | "error";
  message?: string;
  token?: string;
}

export interface ChatMessage {
  id: string;
  role: "user" | "assistant" | "system";
  content: string;
  timestamp?: number;
  isStreaming?: boolean;
}

export interface ThreadSummary {
  id: string;
  title: string;
  isPinned?: boolean;
  updatedAt: string;
}

export interface ThreadMessage {
  id: string;
  role: "user" | "assistant" | "system";
  content: string;
}

export interface NotificationItem {
  id: string;
  type: "reminder" | "calendar" | "task" | "money" | "system";
  title: string;
  message: string;
  isRead: boolean;
  createdAt: string;
  actionUrl?: string;
}

export interface AIProviderOption {
  id: string;
  name: string;
  isAvailable: boolean;
  defaultModel: string;
  models: { id: string; name: string }[];
}

export interface UserAISettings {
  providerId: string;
  modelId: string;
  hasCustomApiKey: boolean;
  isConfigured: boolean;
}

export interface ConnectionStatusItem {
  provider: "google_calendar" | "gmail" | "telegram" | "whatsapp";
  isConnected: boolean;
  accountEmail?: string;
  connectedAt?: string;
}
