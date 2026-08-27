import React from "react";
import { Sparkles, ExternalLink, ShieldCheck, RefreshCw } from "lucide-react";
import { config } from "../../lib/config";

interface AuthViewProps {
  onCheckAuth?: () => void;
  isChecking?: boolean;
}

export const AuthView: React.FC<AuthViewProps> = ({ onCheckAuth, isChecking }) => {
  const handleConnect = () => {
    window.open(`${config.webUrl}/extension-auth`, "_blank");
  };

  return (
    <div className="flex-1 flex flex-col items-center justify-between p-6 bg-zinc-950 text-center">
      <div className="flex-1 flex flex-col items-center justify-center space-y-5 my-auto">
        {/* Brand Icon Badge */}
        <div className="relative">
          <div className="h-16 w-16 rounded-2xl bg-zinc-900 border border-zinc-800 flex items-center justify-center shadow-xl">
            <img src="/icons/icon48.png" alt="Calby Logo" className="h-10 w-10 object-contain" />
          </div>
          <div className="absolute -bottom-1 -right-1 h-6 w-6 rounded-full bg-lime-400 text-zinc-950 flex items-center justify-center border-2 border-zinc-950">
            <Sparkles className="h-3 w-3" />
          </div>
        </div>

        {/* Text */}
        <div className="space-y-2 max-w-[280px]">
          <h2 className="text-base font-bold text-white tracking-tight">Connect to Calby</h2>
          <p className="text-xs text-zinc-400 leading-relaxed font-light">
            Sign in to Calby Web to enable quick capture for tasks, reminders, money, and calendar.
          </p>
        </div>

        {/* Action Button */}
        <div className="w-full space-y-2.5 pt-2">
          <button
            onClick={handleConnect}
            className="w-full py-2.5 px-4 bg-lime-400 hover:bg-lime-300 text-zinc-950 font-semibold text-xs rounded-xl transition-all shadow-md shadow-lime-500/10 flex items-center justify-center gap-2 cursor-pointer"
          >
            <span>Open Calby to Connect</span>
            <ExternalLink className="h-3.5 w-3.5" />
          </button>

          {onCheckAuth && (
            <button
              onClick={onCheckAuth}
              disabled={isChecking}
              className="w-full py-2 px-4 bg-zinc-900 hover:bg-zinc-850 text-zinc-300 text-xs rounded-xl border border-zinc-800 transition-colors flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-50"
            >
              <RefreshCw className={`h-3 w-3 ${isChecking ? "animate-spin" : ""}`} />
              <span>Check Connection</span>
            </button>
          )}
        </div>
      </div>

      {/* Security Footer */}
      <div className="pt-4 border-t border-zinc-900/80 w-full flex items-center justify-center gap-1.5 text-[11px] text-zinc-500 font-light">
        <ShieldCheck className="h-3.5 w-3.5 text-lime-400" />
        <span>Descope Authenticated & Encrypted</span>
      </div>
    </div>
  );
};
