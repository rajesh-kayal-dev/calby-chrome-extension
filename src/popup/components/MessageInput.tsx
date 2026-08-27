import React, { useState, useRef, useEffect } from "react";
import { Send, Loader2 } from "lucide-react";

interface MessageInputProps {
  onSendMessage: (text: string) => void;
  disabled?: boolean;
}

export const MessageInput: React.FC<MessageInputProps> = ({ onSendMessage, disabled }) => {
  const [text, setText] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!disabled) {
      inputRef.current?.focus();
    }
  }, [disabled]);

  const handleSubmit = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    const trimmed = text.trim();
    if (!trimmed || disabled) return;
    onSendMessage(trimmed);
    setText("");
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="p-3 bg-zinc-950 border-t border-zinc-900 flex items-center gap-2"
    >
      <div className="relative flex-1">
        <input
          ref={inputRef}
          type="text"
          value={text}
          disabled={disabled}
          onChange={(e) => setText(e.target.value)}
          placeholder="Ask Calby anything..."
          className="w-full bg-zinc-900 text-zinc-100 text-xs rounded-xl px-3.5 py-2.5 border border-zinc-800 focus:outline-none focus:border-lime-500/60 focus:ring-1 focus:ring-lime-500/30 placeholder-zinc-500 transition-all disabled:opacity-50"
        />
      </div>

      <button
        type="submit"
        disabled={disabled || !text.trim()}
        className="h-9 w-9 bg-lime-400 hover:bg-lime-300 disabled:bg-zinc-800 disabled:text-zinc-600 text-zinc-950 font-medium rounded-xl flex items-center justify-center transition-colors shrink-0 cursor-pointer disabled:cursor-not-allowed"
      >
        {disabled ? (
          <Loader2 className="h-4 w-4 animate-spin text-zinc-400" />
        ) : (
          <Send className="h-4 w-4" />
        )}
      </button>
    </form>
  );
};
