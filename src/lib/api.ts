import { config } from "./config";
import { clearStoredSessionToken } from "./auth";
import type {
  UserProfile,
  AgentStreamEvent,
  ThreadMessage,
  AIProviderOption,
  UserAISettings,
  ConnectionStatusItem,
} from "../types/api";

export {
  fetchNotifications,
  markAsRead as markNotificationRead,
  markAllAsRead as markAllNotificationsRead,
  syncUnreadCount,
  updateBadge,
} from "./notifications";

async function handleApiErrorResponse(res: Response): Promise<never> {
  if (res.status === 401) {
    await clearStoredSessionToken();
    throw new Error("Session expired. Please reconnect to Calby.");
  }
  if (res.status === 403) {
    throw new Error("Access denied. You do not have permission for this action.");
  }
  if (res.status >= 500) {
    throw new Error("Calby backend is currently unavailable. Please try again later.");
  }
  const errorData = await res.json().catch(() => ({}));
  throw new Error(
    errorData.error || errorData.message || `Request failed with status ${res.status}`
  );
}

export async function fetchUserProfile(token: string): Promise<UserProfile> {
  let res: Response;
  try {
    res = await fetch(`${config.apiBaseUrl}/api/user/profile`, {
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
    });
  } catch (err: any) {
    throw new Error(
      err?.message === "Failed to fetch"
        ? "Unable to connect to Calby server. Please ensure Calby backend is running."
        : err?.message || "Network request failed"
    );
  }

  if (!res.ok) {
    await handleApiErrorResponse(res);
  }

  const data = await res.json().catch(() => ({}));
  if (!data.success) {
    throw new Error(data.error || "Failed to load user profile");
  }

  return data.user as UserProfile;
}

export async function loadThreadMessages(
  token: string,
  threadId: string
): Promise<ThreadMessage[]> {
  try {
    const res = await fetch(`${config.apiBaseUrl}/api/agent/threads/${threadId}`, {
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
    });
    if (!res.ok) return [];
    const data = await res.json();
    return data.messages || [];
  } catch {
    return [];
  }
}

export async function streamAgentMessage(
  token: string,
  input: {
    message: string;
    threadId: string;
  },
  onEvent: (event: AgentStreamEvent) => void,
  signal?: AbortSignal
): Promise<void> {
  let res: Response;
  try {
    res = await fetch(`${config.apiBaseUrl}/api/agent/chat`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
        Accept: "text/event-stream",
      },
      body: JSON.stringify({
        message: input.message,
        threadId: input.threadId,
      }),
      signal,
    });
  } catch (err: any) {
    if (err?.name === "AbortError") return;
    throw new Error(
      err?.message === "Failed to fetch"
        ? "Unable to connect to Calby backend."
        : err?.message || "Network error while sending message."
    );
  }

  if (!res.ok || !res.body) {
    await handleApiErrorResponse(res);
  }

  if (!res.body) {
    throw new Error("No response body received from server.");
  }

  const reader = res.body.getReader();
  const decoder = new TextDecoder();
  let buffer = "";

  while (true) {
    const { value, done } = await reader.read();
    if (done) break;

    buffer += decoder.decode(value, { stream: true });
    const blocks = buffer.split(/\n\n/);
    buffer = blocks.pop() ?? "";

    for (const block of blocks) {
      for (const line of block.split("\n")) {
        if (!line.startsWith("data:")) continue;
        const dataStr = line.slice(5).trim();
        if (dataStr) {
          try {
            const parsed = JSON.parse(dataStr) as AgentStreamEvent;
            onEvent(parsed);
          } catch {
            // ignore malformed SSE line
          }
        }
      }
    }
  }

  if (buffer.trim().startsWith("data:")) {
    const dataStr = buffer.trim().slice(5).trim();
    if (dataStr) {
      try {
        const parsed = JSON.parse(dataStr) as AgentStreamEvent;
        onEvent(parsed);
      } catch {
        // ignore
      }
    }
  }
}

/* ==========================================================================
   AI SETTINGS API
   ========================================================================== */

export async function fetchAIProviders(token: string): Promise<AIProviderOption[]> {
  try {
    const res = await fetch(`${config.apiBaseUrl}/api/llm/providers`, {
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
    });
    if (!res.ok) return [];
    const data = await res.json();
    return data.providers || [];
  } catch {
    return [];
  }
}

export async function fetchUserAISettings(token: string): Promise<UserAISettings | null> {
  try {
    const res = await fetch(`${config.apiBaseUrl}/api/llm/user-config`, {
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
    });
    if (!res.ok) return null;
    const data = await res.json();
    return (data.config || data.userConfig || null) as UserAISettings | null;
  } catch {
    return null;
  }
}

export async function updateUserAISettings(
  token: string,
  newConfig: { providerId: string; modelId: string }
): Promise<boolean> {
  try {
    const res = await fetch(`${config.apiBaseUrl}/api/llm/user-config`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(newConfig),
    });
    return res.ok;
  } catch {
    return false;
  }
}

/* ==========================================================================
   CONNECTIONS & INTEGRATIONS API
   ========================================================================== */

export async function fetchConnectionStatus(token: string): Promise<ConnectionStatusItem[]> {
  try {
    const res = await fetch(`${config.apiBaseUrl}/api/connections`, {
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
    });
    if (!res.ok) return [];
    const data = await res.json();
    return data.connections || [];
  } catch {
    return [];
  }
}
