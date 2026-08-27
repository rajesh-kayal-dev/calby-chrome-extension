import React, { useEffect, useState, useCallback } from "react";
import type { ChatMessage, UserProfile, NotificationItem } from "../types/api";
import { Header, type TabType } from "./components/Header";
import { QuickActions } from "./components/QuickActions";
import { ChatArea } from "./components/ChatArea";
import { MessageInput } from "./components/MessageInput";
import { AuthView } from "./components/AuthView";
import { ErrorView } from "./components/ErrorView";
import { NotificationsView } from "./components/NotificationsView";
import { SettingsView } from "./components/SettingsView";
import { AccountView } from "./components/AccountView";
import {
  getStoredSessionToken,
  clearStoredSessionToken,
  getOrGenerateThreadId,
} from "../lib/auth";
import {
  fetchUserProfile,
  streamAgentMessage,
  loadThreadMessages,
  fetchNotifications,
  markNotificationRead,
  markAllNotificationsRead,
} from "../lib/api";
import { formatHumanReadableError, type FormattedError } from "../lib/error-utils";
import { Loader2 } from "lucide-react";

export const App: React.FC = () => {
  const [activeTab, setActiveTab] = useState<TabType>("chat");
  const [sessionToken, setSessionToken] = useState<string | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [threadId, setThreadId] = useState<string>("");
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [unreadNotificationsCount, setUnreadNotificationsCount] = useState<number>(0);
  const [isLoadingAuth, setIsLoadingAuth] = useState<boolean>(true);
  const [isSending, setIsSending] = useState<boolean>(false);
  const [formattedError, setFormattedError] = useState<FormattedError | null>(null);

  // Load Notifications & sync badge with Chrome extension toolbar
  const syncNotifications = useCallback(async (token: string) => {
    try {
      const { notifications: list, unreadCount } = await fetchNotifications(token);
      setNotifications(list);
      setUnreadNotificationsCount(unreadCount);

      if (typeof chrome !== "undefined" && chrome.runtime?.sendMessage) {
        chrome.runtime.sendMessage({ type: "CALBY_UPDATE_BADGE", count: unreadCount });
      }
    } catch {
      // ignore
    }
  }, []);

  // Initialize session and thread
  const initSession = useCallback(async () => {
    setIsLoadingAuth(true);
    setFormattedError(null);

    try {
      const activeThreadId = await getOrGenerateThreadId();
      setThreadId(activeThreadId);

      const token = await getStoredSessionToken();
      if (!token) {
        setSessionToken(null);
        setProfile(null);
        setIsLoadingAuth(false);
        return;
      }

      setSessionToken(token);

      // Verify token with backend
      const user = await fetchUserProfile(token);
      setProfile(user);

      // Sync notifications
      syncNotifications(token);

      // Load existing thread history if available
      const history = await loadThreadMessages(token, activeThreadId);
      if (history.length > 0) {
        setMessages(
          history.map((m) => ({
            id: m.id,
            role: m.role,
            content: m.content,
          }))
        );
      }
    } catch (err: any) {
      if (err?.message?.includes("Session expired") || err?.message?.includes("401")) {
        await clearStoredSessionToken();
        setSessionToken(null);
        setProfile(null);
        setFormattedError(formatHumanReadableError("Session expired. Please reconnect to Calby."));
      } else {
        setFormattedError(formatHumanReadableError(err));
      }
    } finally {
      setIsLoadingAuth(false);
    }
  }, [syncNotifications]);

  useEffect(() => {
    initSession();

    // Listen for storage changes to handle live token handoff
    if (typeof chrome !== "undefined" && chrome.storage?.onChanged) {
      const handleStorageChange = (
        changes: { [key: string]: chrome.storage.StorageChange },
        namespace: string
      ) => {
        if (namespace === "local" && changes.calby_session_token) {
          initSession();
        }
      };

      chrome.storage.onChanged.addListener(handleStorageChange);
      return () => {
        chrome.storage.onChanged.removeListener(handleStorageChange);
      };
    }
  }, [initSession]);

  const handleMarkNotificationRead = async (id: string) => {
    if (!sessionToken) return;
    setNotifications((prev) =>
      prev.map((n) => (n.id === id ? { ...n, isRead: true } : n))
    );
    const newCount = Math.max(0, unreadNotificationsCount - 1);
    setUnreadNotificationsCount(newCount);
    if (typeof chrome !== "undefined" && chrome.runtime?.sendMessage) {
      chrome.runtime.sendMessage({ type: "CALBY_UPDATE_BADGE", count: newCount });
    }
    await markNotificationRead(sessionToken, id);
    syncNotifications(sessionToken);
  };

  const handleMarkAllNotificationsRead = async () => {
    if (!sessionToken) return;
    setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
    setUnreadNotificationsCount(0);
    if (typeof chrome !== "undefined" && chrome.runtime?.sendMessage) {
      chrome.runtime.sendMessage({ type: "CALBY_UPDATE_BADGE", count: 0 });
    }
    await markAllNotificationsRead(sessionToken);
    syncNotifications(sessionToken);
  };

  // Rule: When user opens Notification Center tab with unread items, auto-mark viewed items read and clear badge
  useEffect(() => {
    if (activeTab === "notifications" && sessionToken && unreadNotificationsCount > 0) {
      handleMarkAllNotificationsRead();
    }
  }, [activeTab, sessionToken]);

  const handleSendMessage = async (text: string) => {
    if (!sessionToken || isSending || !text.trim()) return;

    setFormattedError(null);
    const userMsgId = crypto.randomUUID();
    const userMsg: ChatMessage = {
      id: userMsgId,
      role: "user",
      content: text,
      timestamp: Date.now(),
    };

    const assistantMsgId = crypto.randomUUID();
    const assistantMsg: ChatMessage = {
      id: assistantMsgId,
      role: "assistant",
      content: "",
      isStreaming: true,
      timestamp: Date.now(),
    };

    setMessages((prev) => [...prev, userMsg, assistantMsg]);
    setIsSending(true);

    try {
      let accumulatedText = "";
      await streamAgentMessage(
        sessionToken,
        {
          message: text,
          threadId,
        },
        (event) => {
          if (event.type === "token" && event.token) {
            accumulatedText += event.token;
            setMessages((prev) =>
              prev.map((msg) =>
                msg.id === assistantMsgId ? { ...msg, content: accumulatedText } : msg
              )
            );
          } else if (event.type === "completed" || event.type === "error") {
            if (event.type === "error" && event.message) {
              accumulatedText = accumulatedText || event.message;
            }
            setMessages((prev) =>
              prev.map((msg) =>
                msg.id === assistantMsgId
                  ? { ...msg, content: accumulatedText, isStreaming: false }
                  : msg
              )
            );
          }
        }
      );

      // Refresh notification badge after message completion
      syncNotifications(sessionToken);

      // Ensure streaming flag is cleared on completion
      setMessages((prev) =>
        prev.map((msg) =>
          msg.id === assistantMsgId ? { ...msg, isStreaming: false } : msg
        )
      );
    } catch (err: any) {
      if (err?.message?.includes("Session expired")) {
        await clearStoredSessionToken();
        setSessionToken(null);
        setFormattedError(formatHumanReadableError("Session expired. Please reconnect to Calby."));
      } else {
        setFormattedError(formatHumanReadableError(err));
      }
      setMessages((prev) => prev.filter((m) => m.id !== assistantMsgId));
    } finally {
      setIsSending(false);
    }
  };

  const handleLogout = () => {
    setSessionToken(null);
    setProfile(null);
    setMessages([]);
    setActiveTab("chat");
  };

  if (isLoadingAuth) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center bg-zinc-950 text-zinc-400 space-y-3 p-6 select-none">
        <Loader2 className="h-6 w-6 text-lime-400 animate-spin" />
        <span className="text-xs font-medium">Initializing Calby...</span>
      </div>
    );
  }

  if (formattedError) {
    return (
      <div className="flex-1 flex flex-col bg-zinc-950 h-full">
        <Header
          isAuthenticated={false}
          activeTab={activeTab}
          onTabChange={setActiveTab}
        />
        <ErrorView
          message={formattedError.message}
          isSessionExpired={formattedError.rawCode === "UNAUTHORIZED"}
          onRetry={initSession}
        />
      </div>
    );
  }

  if (!sessionToken || !profile) {
    return (
      <div className="flex-1 flex flex-col bg-zinc-950 h-full">
        <Header
          isAuthenticated={false}
          activeTab={activeTab}
          onTabChange={setActiveTab}
        />
        <AuthView onCheckAuth={initSession} isChecking={isLoadingAuth} />
      </div>
    );
  }

  return (
    <div className="flex-1 flex flex-col bg-zinc-950 h-full overflow-hidden">
      <Header
        isAuthenticated={true}
        activeTab={activeTab}
        onTabChange={setActiveTab}
        unreadNotificationsCount={unreadNotificationsCount}
      />

      {activeTab === "chat" && (
        <>
          <QuickActions onSelectAction={handleSendMessage} disabled={isSending} />
          <ChatArea messages={messages} isLoading={isSending} />
          <MessageInput onSendMessage={handleSendMessage} disabled={isSending} />
        </>
      )}

      {activeTab === "notifications" && (
        <NotificationsView
          notifications={notifications}
          onMarkRead={handleMarkNotificationRead}
          onMarkAllRead={handleMarkAllNotificationsRead}
          onRefresh={() => syncNotifications(sessionToken)}
        />
      )}

      {activeTab === "settings" && (
        <SettingsView sessionToken={sessionToken} />
      )}

      {activeTab === "account" && (
        <AccountView
          profile={profile}
          onLogout={handleLogout}
          onNavigateSettings={() => setActiveTab("settings")}
        />
      )}
    </div>
  );
};
