import React from "react";
import type { NotificationItem } from "../../types/api";
import { Bell, Calendar, CheckSquare, IndianRupee, Clock, CheckCheck, ExternalLink } from "lucide-react";
import { config } from "../../lib/config";

interface NotificationsViewProps {
  notifications: NotificationItem[];
  onMarkRead: (id: string) => void;
  onMarkAllRead: () => void;
  onRefresh: () => void;
  isLoading?: boolean;
}

export const NotificationsView: React.FC<NotificationsViewProps> = ({
  notifications,
  onMarkRead,
  onMarkAllRead,
  onRefresh,
  isLoading = false,
}) => {
  const getIcon = (type: NotificationItem["type"]) => {
    switch (type) {
      case "calendar":
        return <Calendar className="h-4 w-4 text-blue-400 shrink-0" />;
      case "task":
        return <CheckSquare className="h-4 w-4 text-emerald-400 shrink-0" />;
      case "money":
        return <IndianRupee className="h-4 w-4 text-amber-400 shrink-0" />;
      case "reminder":
        return <Clock className="h-4 w-4 text-lime-400 shrink-0" />;
      default:
        return <Bell className="h-4 w-4 text-lime-400 shrink-0" />;
    }
  };

  const handleOpenNotificationTarget = (item: NotificationItem) => {
    onMarkRead(item.id);
    let targetTab = "assistant";
    if (item.type === "calendar") targetTab = "calendar";
    if (item.type === "task") targetTab = "tasks";
    if (item.type === "money") targetTab = "money";
    if (item.type === "reminder") targetTab = "reminders";

    const url = item.actionUrl || `${config.webUrl}/dashboard?tab=${targetTab}`;
    window.open(url, "_blank");
  };

  const unreadCount = notifications.filter((n) => !n.isRead).length;

  return (
    <div className="flex-1 flex flex-col bg-zinc-950 text-zinc-300 p-4 overflow-y-auto">
      {/* Header Bar */}
      <div className="flex items-center justify-between pb-3 mb-3 border-b border-zinc-900">
        <div className="flex items-center gap-2">
          <Bell className="h-4 w-4 text-lime-400" />
          <h2 className="text-sm font-semibold text-white">Notification Center</h2>
          {unreadCount > 0 && (
            <span className="text-[10px] bg-lime-400/10 text-lime-400 border border-lime-400/20 px-2 py-0.5 rounded-full font-mono">
              {unreadCount} unread
            </span>
          )}
        </div>

        {unreadCount > 0 && (
          <button
            onClick={onMarkAllRead}
            className="text-xs text-zinc-400 hover:text-lime-400 transition-colors flex items-center gap-1 cursor-pointer"
          >
            <CheckCheck className="h-3.5 w-3.5" />
            <span>Mark all read</span>
          </button>
        )}
      </div>

      {/* Loading state */}
      {isLoading && (
        <div className="py-8 text-center text-xs text-zinc-500 font-mono">
          Syncing notifications...
        </div>
      )}

      {/* Empty State */}
      {!isLoading && notifications.length === 0 && (
        <div className="flex-1 flex flex-col items-center justify-center text-center py-12 px-4 space-y-3">
          <div className="h-12 w-12 rounded-2xl bg-zinc-900 border border-zinc-800 flex items-center justify-center text-zinc-500">
            <CheckCheck className="h-6 w-6 text-lime-400" />
          </div>
          <div>
            <h3 className="text-sm font-medium text-white">You're all caught up.</h3>
            <p className="text-xs text-zinc-500 font-light mt-1">
              No unread reminders, calendar events, or task updates right now.
            </p>
          </div>
        </div>
      )}

      {/* Notifications List */}
      {!isLoading && notifications.length > 0 && (
        <div className="space-y-2.5">
          {notifications.map((item) => (
            <div
              key={item.id}
              onClick={() => handleOpenNotificationTarget(item)}
              className={`p-3 rounded-2xl border transition-all cursor-pointer group flex items-start gap-3 ${
                item.isRead
                  ? "bg-zinc-900/40 border-zinc-900 text-zinc-400 hover:border-zinc-800"
                  : "bg-zinc-900/90 border-zinc-800 text-zinc-200 hover:border-lime-400/40 shadow-sm"
              }`}
            >
              <div className="mt-0.5">{getIcon(item.type)}</div>

              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between gap-2">
                  <h4 className="text-xs font-semibold text-white truncate group-hover:text-lime-400 transition-colors">
                    {item.title}
                  </h4>
                  {!item.isRead && (
                    <span className="h-2 w-2 rounded-full bg-lime-400 shrink-0" />
                  )}
                </div>

                <p className="text-xs text-zinc-400 font-light mt-0.5 line-clamp-2 leading-relaxed">
                  {item.message}
                </p>

                <div className="flex items-center justify-between mt-2 pt-1 border-t border-zinc-800/40 text-[10px] text-zinc-500">
                  <span>{new Date(item.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                  <span className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity text-lime-400">
                    <span>Open in Calby</span>
                    <ExternalLink className="h-3 w-3" />
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
