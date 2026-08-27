import { config } from "./config";
import { getStoredSessionToken, clearStoredSessionToken } from "./auth";
import type { NotificationItem } from "../types/api";

export async function fetchNotifications(
  token: string
): Promise<{ notifications: NotificationItem[]; unreadCount: number }> {
  try {
    const res = await fetch(`${config.apiBaseUrl}/api/notifications`, {
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
    });

    if (res.status === 401) {
      await clearStoredSessionToken();
      updateBadge(0);
      return { notifications: [], unreadCount: 0 };
    }

    if (!res.ok) return { notifications: [], unreadCount: 0 };

    const data = await res.json();
    const rawItems = data.notifications || data.data || [];
    const items: NotificationItem[] = rawItems.map((n: any) => ({
      id: n.id,
      type: n.type || "reminder",
      title: n.title,
      message: n.message,
      isRead: Boolean(n.read ?? n.isRead ?? false),
      createdAt: n.createdAt,
      actionUrl: n.metadata?.actionUrl || n.actionUrl,
    }));

    const unreadCount =
      data.unreadCount !== undefined ? data.unreadCount : items.filter((n) => !n.isRead).length;

    return { notifications: items, unreadCount };
  } catch {
    return { notifications: [], unreadCount: 0 };
  }
}

export async function markAsRead(token: string, id: string): Promise<boolean> {
  try {
    const res = await fetch(`${config.apiBaseUrl}/api/notifications/${id}/read`, {
      method: "PATCH",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
    });
    if (res.ok) return true;

    const fallback = await fetch(`${config.apiBaseUrl}/api/notifications/mark-read`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ id }),
    });
    return fallback.ok;
  } catch {
    return false;
  }
}

export async function markAllAsRead(token: string): Promise<boolean> {
  try {
    const res = await fetch(`${config.apiBaseUrl}/api/notifications/read-all`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
    });
    if (res.ok) return true;

    const fallback = await fetch(`${config.apiBaseUrl}/api/notifications/mark-all-read`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
    });
    return fallback.ok;
  } catch {
    return false;
  }
}

export function updateBadge(count: number): void {
  if (typeof chrome === "undefined" || !chrome.action) return;

  if (!count || count <= 0) {
    chrome.action.setBadgeText({ text: "" });
  } else {
    let text = count.toString();
    if (count > 99) text = "99+";
    chrome.action.setBadgeText({ text });
    chrome.action.setBadgeBackgroundColor({ color: "#84cc16" }); // Calby Lime Accent
  }
}

export async function syncUnreadCount(providedToken?: string): Promise<number> {
  const token = providedToken || (await getStoredSessionToken());
  if (!token) {
    updateBadge(0);
    return 0;
  }

  const { unreadCount } = await fetchNotifications(token);
  updateBadge(unreadCount);
  return unreadCount;
}
