import React, { useEffect, useRef } from "react";
import type { ChatMessage } from "../../types/api";
import { Sparkles, User, Loader2 } from "lucide-react";

interface ChatAreaProps {
  messages: ChatMessage[];
  isLoading?: boolean;
}

export const ChatArea: React.FC<ChatAreaProps> = ({ messages, isLoading }) => {
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isLoading]);

  if (messages.length === 0 && !isLoading) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center p-6 text-center text-zinc-500 space-y-3">
        <div className="h-12 w-12 rounded-2xl bg-zinc-900 border border-zinc-800 flex items-center justify-center text-lime-400 shadow-inner">
          <Sparkles className="h-6 w-6" />
        </div>
        <div>
          <p className="text-sm font-medium text-zinc-300">How can Calby help you?</p>
          <p className="text-xs text-zinc-500 mt-1 max-w-[260px] leading-relaxed">
            Type anything to capture pending money, reminders, tasks, or calendar queries instantly.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex-1 overflow-y-auto p-4 space-y-3.5 bg-zinc-950/60">
      {messages.map((msg) => {
        const isUser = msg.role === "user";
        return (
          <div
            key={msg.id}
            className={`flex items-start gap-2.5 ${isUser ? "flex-row-reverse" : "flex-row"}`}
          >
            {/* Avatar */}
            <div
              className={`h-7 w-7 rounded-lg flex items-center justify-center shrink-0 border ${
                isUser
                  ? "bg-zinc-900 border-zinc-800 text-zinc-300"
                  : "bg-lime-400/10 border-lime-400/30 text-lime-400"
              }`}
            >
              {isUser ? (
                <User className="h-3.5 w-3.5" />
              ) : (
                <img src="/icons/icon16.png" alt="Calby" className="h-4 w-4 object-contain" />
              )}
            </div>

            {/* Message Bubble */}
            <div
              className={`max-w-[85%] rounded-2xl px-3.5 py-2.5 text-xs leading-relaxed ${
                isUser
                  ? "bg-lime-400 text-zinc-950 font-medium rounded-tr-xs"
                  : "bg-zinc-900/90 text-zinc-200 border border-zinc-800/80 rounded-tl-xs shadow-sm"
              }`}
            >
              <div className="whitespace-pre-wrap break-words">{msg.content}</div>
              {msg.isStreaming && (
                <span className="inline-block h-2 w-2 ml-1.5 rounded-full bg-lime-400 animate-pulse" />
              )}
            </div>
          </div>
        );
      })}

      {isLoading && !messages.some((m) => m.isStreaming) && (
        <div className="flex items-start gap-2.5">
          <div className="h-7 w-7 rounded-lg bg-lime-400/10 border border-lime-400/30 text-lime-400 flex items-center justify-center shrink-0">
            <Loader2 className="h-3.5 w-3.5 animate-spin" />
          </div>
          <div className="bg-zinc-900/90 border border-zinc-800/80 rounded-2xl rounded-tl-xs px-3.5 py-2.5 text-xs text-zinc-400 flex items-center gap-2">
            <span>Thinking...</span>
          </div>
        </div>
      )}

      <div ref={bottomRef} />
    </div>
  );
};
