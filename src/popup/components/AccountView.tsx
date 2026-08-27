import React from "react";
import type { UserProfile } from "../../types/api";
import { config } from "../../lib/config";
import { clearStoredSessionToken } from "../../lib/auth";
import { ExternalLink, LogOut, Settings, User, ShieldCheck } from "lucide-react";

interface AccountViewProps {
  profile: UserProfile;
  onLogout: () => void;
  onNavigateSettings: () => void;
}

export const AccountView: React.FC<AccountViewProps> = ({
  profile,
  onLogout,
  onNavigateSettings, }) => {
  const handleLogout = async () => {
    await clearStoredSessionToken();
    if (typeof chrome !== "undefined" && chrome.runtime?.sendMessage) {
      chrome.runtime.sendMessage({ type: "CALBY_CLEAR_SESSION" });
    }
    onLogout();
  };

  const getInitials = (name: string) => {
    return name
      .split(" ")
      .map((part) => part[0])
      .join("")
      .toUpperCase()
      .slice(0, 2);
  };

  return (
    <div className="flex-1 flex flex-col bg-zinc-950 text-zinc-300 p-4 space-y-5 overflow-y-auto">
      {/* User Profile Card */}
      <div className="rounded-2xl p-4 border border-zinc-900 bg-zinc-900/60 flex items-center gap-3.5">
        <div className="h-12 w-12 rounded-2xl bg-gradient-to-br from-lime-300 to-lime-500 text-zinc-950 font-bold text-lg flex items-center justify-center shrink-0 shadow-md">
          {getInitials(profile.name || "User")}
        </div>

        <div className="flex-1 min-w-0">
          <h3 className="text-sm font-semibold text-white truncate">{profile.name}</h3>
          <p className="text-xs text-zinc-400 font-light truncate">{profile.email || "Authenticated User"}</p>
          <div className="mt-1.5 inline-flex items-center gap-1 text-[10px] uppercase font-mono px-2 py-0.5 rounded bg-lime-400/10 text-lime-400 border border-lime-400/20">
            <span>{profile.accountType || "Personal Account"}</span>
          </div>
        </div>
      </div>

      {/* Action Buttons */}
      <div className="space-y-2.5">
        <a
          href={`${config.webUrl}/dashboard`}
          target="_blank"
          rel="noopener noreferrer"
          className="w-full p-3 rounded-xl bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 text-white font-medium text-xs transition-colors flex items-center justify-between group"
        >
          <div className="flex items-center gap-2.5">
            <ExternalLink className="h-4 w-4 text-lime-400" />
            <span>Open Calby Workspace</span>
          </div>
          <span className="text-[10px] font-mono text-zinc-500 group-hover:text-zinc-300">↗</span>
        </a>

        <button
          onClick={onNavigateSettings}
          className="w-full p-3 rounded-xl bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 text-white font-medium text-xs transition-colors flex items-center justify-between group cursor-pointer"
        >
          <div className="flex items-center gap-2.5">
            <Settings className="h-4 w-4 text-lime-400" />
            <span>Extension Settings</span>
          </div>
          <span className="text-[10px] font-mono text-zinc-500 group-hover:text-zinc-300">⚙️</span>
        </button>

        <button
          onClick={handleLogout}
          className="w-full p-3 rounded-xl bg-red-500/10 hover:bg-red-500/20 border border-red-500/20 text-red-400 font-medium text-xs transition-colors flex items-center justify-between cursor-pointer"
        >
          <div className="flex items-center gap-2.5">
            <LogOut className="h-4 w-4" />
            <span>Log Out of Extension</span>
          </div>
        </button>
      </div>

      {/* Footer Security Tag */}
      <div className="pt-4 border-t border-zinc-900 flex items-center justify-center gap-1.5 text-xs text-zinc-500 font-light">
        <ShieldCheck className="h-4 w-4 text-lime-400" />
        <span>Descope Authenticated & Encrypted</span>
      </div>
    </div>
  );
};
