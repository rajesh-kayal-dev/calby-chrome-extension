import React from "react";
import { AlertCircle, RefreshCw, LogIn } from "lucide-react";
import { config } from "../../lib/config";

interface ErrorViewProps {
  message: string;
  isSessionExpired?: boolean;
  onRetry: () => void;
}

export const ErrorView: React.FC<ErrorViewProps> = ({
  message,
  isSessionExpired,
  onRetry,
}) => {
  const handleReconnect = () => {
    window.open(`${config.webUrl}/extension-auth`, "_blank");
  };

  return (
    <div className="flex-1 flex flex-col items-center justify-center p-6 bg-zinc-950 text-center space-y-4">
      <div className="h-12 w-12 rounded-2xl bg-rose-500/10 border border-rose-500/20 text-rose-400 flex items-center justify-center">
        <AlertCircle className="h-6 w-6" />
      </div>

      <div className="space-y-1 max-w-[280px]">
        <h3 className="text-sm font-semibold text-white">
          {isSessionExpired ? "Session Expired" : "Connection Issue"}
        </h3>
        <p className="text-xs text-zinc-400 leading-relaxed font-light">{message}</p>
      </div>

      <div className="flex items-center gap-2 pt-2 w-full max-w-[240px]">
        {isSessionExpired ? (
          <button
            onClick={handleReconnect}
            className="w-full py-2 px-3 bg-lime-400 hover:bg-lime-300 text-zinc-950 font-semibold text-xs rounded-xl transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
          >
            <LogIn className="h-3.5 w-3.5" />
            <span>Reconnect Calby</span>
          </button>
        ) : (
          <button
            onClick={onRetry}
            className="w-full py-2 px-3 bg-zinc-900 hover:bg-zinc-800 text-zinc-200 font-medium text-xs rounded-xl border border-zinc-800 transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            <span>Try Again</span>
          </button>
        )}
      </div>
    </div>
  );
};
