import React from "react";
import { Clock, Wallet, Calendar, DollarSign } from "lucide-react";

interface QuickActionsProps {
  onSelectAction: (text: string) => void;
  disabled?: boolean;
}

export const QuickActions: React.FC<QuickActionsProps> = ({ onSelectAction, disabled }) => {
  const actions = [
    {
      label: "What is pending?",
      icon: Wallet,
      query: "What's pending across my ledger and tasks?",
    },
    {
      label: "Add a reminder",
      icon: Clock,
      query: "Remind me tomorrow at 9 AM to ",
    },
    {
      label: "What's on my calendar?",
      icon: Calendar,
      query: "What's on my calendar today?",
    },
    {
      label: "Add pending money",
      icon: DollarSign,
      query: "Rahul owes me 200 for books.",
    },
  ];

  return (
    <div className="px-3 py-2 border-b border-zinc-900/60 bg-zinc-950/40">
      <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar py-1">
        {actions.map((act, i) => {
          const Icon = act.icon;
          return (
            <button
              key={i}
              disabled={disabled}
              onClick={() => onSelectAction(act.query)}
              className="shrink-0 flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-medium bg-zinc-900/90 text-zinc-300 border border-zinc-800/80 hover:border-lime-500/40 hover:text-lime-400 hover:bg-zinc-850 transition-all cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <Icon className="h-3 w-3 text-lime-400" />
              <span>{act.label}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
};
