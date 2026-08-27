import React from "react";
import { ExternalLink, Bell, MessageSquare, Settings, User } from "lucide-react";
import { config } from "../../lib/config";

export type TabType = "chat" | "notifications" | "settings" | "account";

interface HeaderProps {
  isAuthenticated: boolean;
  activeTab: TabType;
  onTabChange: (tab: TabType) => void;
  unreadNotificationsCount?: number;
  onOpenCalby?: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  isAuthenticated,
  activeTab,
  onTabChange,
  unreadNotificationsCount = 0,
  onOpenCalby,
}) => {
  const handleOpenCalby = () => {
    if (onOpenCalby) {
      onOpenCalby();
    } else {
      window.open(`${config.webUrl}/dashboard`, "_blank");
    }
  };

  const badgeText = unreadNotificationsCount > 9 ? "9+" : unreadNotificationsCount.toString();

  return (
    <header className="flex items-center justify-between px-3.5 py-2.5 border-b border-zinc-900 bg-zinc-950/90 backdrop-blur-md shrink-0 select-none">
      {/* Left: Brand & Tab Switcher */}
      <div className="flex items-center gap-2">
        <button
          onClick={() => onTabChange("chat")}
          className="flex items-center gap-2 group cursor-pointer focus:outline-none"
        >
          <img
            src="/icons/icon32.png"
            alt="Calby"
            className="h-6 w-6 object-contain rounded-md transition-transform group-hover:scale-105"
          />
          <span className="font-bold text-sm tracking-tight text-white flex items-center gap-1.5">
            Calby
            <span className="text-[9px] uppercase font-mono px-1.5 py-0.2 rounded bg-lime-400/10 text-lime-400 border border-lime-400/20">
              Mini
            </span>
          </span>
        </button>
      </div>

      {/* Center: Status Indicator */}
      <div className="hidden sm:flex items-center gap-1.5 text-xs text-zinc-400 bg-zinc-900/80 px-2.5 py-1 rounded-full border border-zinc-800/80">
        <span
          className={`h-2 w-2 rounded-full ${
            isAuthenticated
              ? "bg-lime-400 shadow-[0_0_8px_rgba(132,204,22,0.8)] animate-pulse"
              : "bg-amber-400"
          }`}
        />
        <span className="text-[11px] font-medium text-zinc-300">
          {isAuthenticated ? "Ready" : "Disconnected"}
        </span>
      </div>

      {/* Right Controls & Navigation */}
      <div className="flex items-center gap-1">
        {isAuthenticated && (
          <>
            {/* Chat Tab Button */}
            <button
              onClick={() => onTabChange("chat")}
              title="Chat Assistant"
              className={`p-1.5 rounded-lg transition-colors cursor-pointer ${
                activeTab === "chat"
                  ? "bg-zinc-800 text-lime-400 border border-white/10"
                  : "text-zinc-400 hover:text-white hover:bg-zinc-900"
              }`}
            >
              <MessageSquare className="h-4 w-4" />
            </button>

            {/* Notification Bell Button */}
            <button
              onClick={() => onTabChange("notifications")}
              title="Notifications"
              className={`relative p-1.5 rounded-lg transition-colors cursor-pointer ${
                activeTab === "notifications"
                  ? "bg-zinc-800 text-lime-400 border border-white/10"
                  : "text-zinc-400 hover:text-white hover:bg-zinc-900"
              }`}
            >
              <Bell className="h-4 w-4" />
              {unreadNotificationsCount > 0 && (
                <span className="absolute -top-0.5 -right-0.5 min-w-[15px] h-[15px] px-1 rounded-full bg-lime-400 text-zinc-950 font-bold text-[9px] flex items-center justify-center shadow-sm font-mono leading-none">
                  {badgeText}
                </span>
              )}
            </button>

            {/* Settings Button */}
            <button
              onClick={() => onTabChange("settings")}
              title="Extension Settings"
              className={`p-1.5 rounded-lg transition-colors cursor-pointer ${
                activeTab === "settings"
                  ? "bg-zinc-800 text-lime-400 border border-white/10"
                  : "text-zinc-400 hover:text-white hover:bg-zinc-900"
              }`}
            >
              <Settings className="h-4 w-4" />
            </button>

            {/* Account Button */}
            <button
              onClick={() => onTabChange("account")}
              title="Account Profile"
              className={`p-1.5 rounded-lg transition-colors cursor-pointer ${
                activeTab === "account"
                  ? "bg-zinc-800 text-lime-400 border border-white/10"
                  : "text-zinc-400 hover:text-white hover:bg-zinc-900"
              }`}
            >
              <User className="h-4 w-4" />
            </button>
          </>
        )}

        {/* Open Web App Link */}
        <button
          onClick={handleOpenCalby}
          title="Open Calby Web Workspace (↗)"
          className="p-1.5 text-zinc-400 hover:text-white hover:bg-zinc-900 rounded-lg transition-colors border border-transparent hover:border-zinc-800 cursor-pointer ml-1"
        >
          <ExternalLink className="h-4 w-4" />
        </button>
      </div>
    </header>
  );
};
