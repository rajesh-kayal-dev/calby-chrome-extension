import React, { useEffect, useState } from "react";
import type { AIProviderOption, UserAISettings, ConnectionStatusItem } from "../../types/api";
import {
  fetchAIProviders,
  fetchUserAISettings,
  updateUserAISettings,
  fetchConnectionStatus,
} from "../../lib/api";
import { config } from "../../lib/config";
import { Cpu, Calendar, CheckCircle2, ExternalLink, Save, Loader2, Sparkles } from "lucide-react";

interface SettingsViewProps {
  sessionToken: string;
}

export const SettingsView: React.FC<SettingsViewProps> = ({ sessionToken }) => {
  const [providers, setProviders] = useState<AIProviderOption[]>([]);
  const [selectedProvider, setSelectedProvider] = useState<string>("");
  const [selectedModel, setSelectedModel] = useState<string>("");
  const [connections, setConnections] = useState<ConnectionStatusItem[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [isSaving, setIsSaving] = useState<boolean>(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  useEffect(() => {
    let mounted = true;
    const loadSettings = async () => {
      setIsLoading(true);
      try {
        const [provList, userConfig, connList] = await Promise.all([
          fetchAIProviders(sessionToken),
          fetchUserAISettings(sessionToken),
          fetchConnectionStatus(sessionToken),
        ]);

        if (!mounted) return;

        setProviders(provList);
        setConnections(connList);

        if (userConfig?.providerId) {
          setSelectedProvider(userConfig.providerId);
          setSelectedModel(userConfig.modelId);
        } else if (provList.length > 0) {
          setSelectedProvider(provList[0].id);
          setSelectedModel(provList[0].defaultModel || provList[0].models[0]?.id || "");
        }
      } catch (err) {
        console.warn("Failed to load settings:", err);
      } finally {
        if (mounted) setIsLoading(false);
      }
    };

    loadSettings();
    return () => {
      mounted = false;
    };
  }, [sessionToken]);

  const activeProviderObj = providers.find((p) => p.id === selectedProvider);
  const availableModels = activeProviderObj?.models || [];

  const handleProviderChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const provId = e.target.value;
    setSelectedProvider(provId);
    const newProvObj = providers.find((p) => p.id === provId);
    if (newProvObj) {
      setSelectedModel(newProvObj.defaultModel || newProvObj.models[0]?.id || "");
    }
  };

  const handleSaveAISettings = async () => {
    if (!selectedProvider || !selectedModel) return;
    setIsSaving(true);
    setStatusMessage(null);
    try {
      const success = await updateUserAISettings(sessionToken, {
        providerId: selectedProvider,
        modelId: selectedModel,
      });
      if (success) {
        setStatusMessage("AI configuration saved successfully!");
      } else {
        setStatusMessage("Failed to update AI settings.");
      }
    } catch {
      setStatusMessage("Error saving settings.");
    } finally {
      setIsSaving(false);
      setTimeout(() => setStatusMessage(null), 3500);
    }
  };

  const googleCalConn = connections.find((c) => c.provider === "google_calendar");
  const isCalendarConnected = googleCalConn?.isConnected ?? false;

  const handleConnectCalendar = () => {
    window.open(`${config.webUrl}/dashboard?tab=integrations`, "_blank");
  };

  if (isLoading) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center bg-zinc-950 text-zinc-400 space-y-3 p-6">
        <Loader2 className="h-5 w-5 text-lime-400 animate-spin" />
        <span className="text-xs font-mono">Loading settings...</span>
      </div>
    );
  }

  return (
    <div className="flex-1 flex flex-col bg-zinc-950 text-zinc-300 p-4 space-y-5 overflow-y-auto">
      {/* AI Provider & Model Section */}
      <div className="rounded-2xl p-4 border border-zinc-900 bg-zinc-900/60 space-y-4">
        <div className="flex items-center gap-2 text-xs font-semibold text-white uppercase tracking-wider">
          <Cpu className="h-4 w-4 text-lime-400" />
          <span>AI Intelligence Provider</span>
        </div>

        {providers.length === 0 ? (
          <div className="p-3 rounded-xl bg-zinc-950 border border-zinc-800 text-xs text-zinc-400">
            <p>Use your preferred AI provider in Calby web settings.</p>
            <button
              onClick={() => window.open(`${config.webUrl}/dashboard?tab=settings`, "_blank")}
              className="mt-2 text-lime-400 hover:underline text-xs flex items-center gap-1"
            >
              <span>Open full settings</span>
              <ExternalLink className="h-3 w-3" />
            </button>
          </div>
        ) : (
          <div className="space-y-3">
            {/* Provider Dropdown */}
            <div>
              <label className="block text-[11px] text-zinc-400 uppercase font-mono mb-1">
                Provider
              </label>
              <select
                value={selectedProvider}
                onChange={handleProviderChange}
                className="w-full bg-zinc-950 text-white text-xs font-medium py-2 px-3 rounded-xl border border-zinc-800 focus:outline-none focus:border-lime-400"
              >
                {providers.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name} {p.isAvailable ? "" : "(Not configured)"}
                  </option>
                ))}
              </select>
            </div>

            {/* Model Dropdown */}
            <div>
              <label className="block text-[11px] text-zinc-400 uppercase font-mono mb-1">
                Model
              </label>
              <select
                value={selectedModel}
                onChange={(e) => setSelectedModel(e.target.value)}
                className="w-full bg-zinc-950 text-white text-xs font-medium py-2 px-3 rounded-xl border border-zinc-800 focus:outline-none focus:border-lime-400"
              >
                {availableModels.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.name || m.id}
                  </option>
                ))}
              </select>
            </div>

            {/* Save Action */}
            <div className="pt-1 flex items-center justify-between">
              <button
                onClick={handleSaveAISettings}
                disabled={isSaving}
                className="py-2 px-4 rounded-xl bg-lime-400 hover:bg-lime-300 text-zinc-950 font-semibold text-xs transition-all shadow-md flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
              >
                {isSaving ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : (
                  <Save className="h-3.5 w-3.5" />
                )}
                <span>Save Selection</span>
              </button>

              {statusMessage && (
                <span className="text-[11px] text-lime-400 font-mono animate-fade-in">
                  {statusMessage}
                </span>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Connected Services (Google Calendar) Section */}
      <div className="rounded-2xl p-4 border border-zinc-900 bg-zinc-900/60 space-y-3">
        <div className="flex items-center gap-2 text-xs font-semibold text-white uppercase tracking-wider">
          <Calendar className="h-4 w-4 text-lime-400" />
          <span>Google Calendar Integration</span>
        </div>

        {isCalendarConnected ? (
          <div className="p-3 rounded-xl bg-zinc-950 border border-lime-500/20 flex items-center justify-between text-xs">
            <div className="flex items-center gap-2 text-lime-400 font-medium">
              <CheckCircle2 className="h-4 w-4 shrink-0" />
              <span>Connected to Google Calendar</span>
            </div>
            <button
              onClick={handleConnectCalendar}
              className="text-[11px] text-zinc-400 hover:text-white border border-zinc-800 px-2.5 py-1 rounded-lg hover:border-zinc-700 transition-colors"
            >
              Manage
            </button>
          </div>
        ) : (
          <div className="p-3.5 rounded-xl bg-zinc-950 border border-zinc-800 space-y-2.5 text-xs">
            <p className="text-zinc-400 leading-relaxed font-light">
              Connect your calendar to let Calby check availability, schedule meetings, and manage your events.
            </p>
            <button
              onClick={handleConnectCalendar}
              className="w-full py-2 px-3 rounded-xl bg-lime-400/10 hover:bg-lime-400/20 border border-lime-400/30 text-lime-400 font-semibold text-xs transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <Sparkles className="h-3.5 w-3.5" />
              <span>Connect Calendar</span>
            </button>
          </div>
        )}
      </div>

      {/* Link to Full Web Settings */}
      <div className="pt-2 text-center">
        <a
          href={`${config.webUrl}/dashboard?tab=settings`}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1.5 text-xs text-zinc-400 hover:text-lime-400 transition-colors font-medium"
        >
          <span>Open full Calby settings →</span>
        </a>
      </div>
    </div>
  );
};
