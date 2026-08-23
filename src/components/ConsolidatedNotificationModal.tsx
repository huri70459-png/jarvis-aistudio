import React, { useState, useEffect } from 'react';
import {
  Bell,
  Volume2,
  VolumeX,
  ShieldAlert,
  Cpu,
  Activity,
  Trash2,
  CheckCircle2,
  AlertTriangle,
  Flame,
  Filter,
  CheckCheck,
  Zap,
  Sliders,
  Layers,
  X
} from 'lucide-react';
import {
  consolidatedNotificationEngine,
  ConsolidatedAlert,
  NotificationDigest,
  AlertCategory,
  AlertSeverity
} from '../utils/consolidatedNotificationEngine';
import { playSoundEffect } from '../utils/soundEffects';

interface ConsolidatedNotificationModalProps {
  isOpen: boolean;
  onClose: () => void;
  soundEnabled: boolean;
  onExecuteCommand?: (cmd: string) => void;
}

export const ConsolidatedNotificationModal: React.FC<ConsolidatedNotificationModalProps> = ({
  isOpen,
  onClose,
  soundEnabled,
  onExecuteCommand
}) => {
  const [digest, setDigest] = useState<NotificationDigest>(
    consolidatedNotificationEngine.getDigest()
  );
  const [selectedCategory, setSelectedCategory] = useState<AlertCategory | 'ALL'>('ALL');
  const [selectedSeverity, setSelectedSeverity] = useState<AlertSeverity | 'ALL'>('ALL');

  useEffect(() => {
    const unsub = consolidatedNotificationEngine.subscribe(newDigest => {
      setDigest(newDigest);
    });
    return unsub;
  }, []);

  if (!isOpen) return null;

  const handleMarkAllRead = () => {
    consolidatedNotificationEngine.markAllAsRead();
    playSoundEffect('click', soundEnabled);
  };

  const handleClearAll = () => {
    consolidatedNotificationEngine.clearAll();
    playSoundEffect('deny', soundEnabled);
  };

  const handleToggleQuietMode = () => {
    const nextMode = !digest.isQuietModeActive;
    consolidatedNotificationEngine.setQuietMode(nextMode);
    playSoundEffect(nextMode ? 'click' : 'confirm', soundEnabled);
  };

  const filteredAlerts = digest.recentAlerts.filter(a => {
    if (selectedCategory !== 'ALL' && a.category !== selectedCategory) return false;
    if (selectedSeverity !== 'ALL' && a.severity !== selectedSeverity) return false;
    return true;
  });

  const getSeverityBadge = (sev: AlertSeverity) => {
    switch (sev) {
      case 'CRITICAL':
        return (
          <span className="px-1.5 py-0.5 rounded bg-red-950 text-red-300 border border-red-500/50 text-[9px] font-bold">
            CRITICAL
          </span>
        );
      case 'WARNING':
        return (
          <span className="px-1.5 py-0.5 rounded bg-amber-950 text-amber-300 border border-amber-500/50 text-[9px] font-bold">
            WARNING
          </span>
        );
      case 'SUCCESS':
        return (
          <span className="px-1.5 py-0.5 rounded bg-emerald-950 text-emerald-300 border border-emerald-500/50 text-[9px] font-bold">
            SUCCESS
          </span>
        );
      default:
        return (
          <span className="px-1.5 py-0.5 rounded bg-cyan-950 text-cyan-300 border border-cyan-500/50 text-[9px] font-bold">
            INFO
          </span>
        );
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-in fade-in duration-200 font-mono">
      <div
        className="w-full max-w-3xl bg-[#0a0a0f] border border-cyan-500/40 rounded-lg shadow-[0_0_50px_rgba(6,182,212,0.25)] overflow-hidden flex flex-col max-h-[85vh]"
        onClick={e => e.stopPropagation()}
      >
        {/* Header */}
        <div className="p-4 border-b border-cyan-500/30 bg-black/40 flex items-center justify-between">
          <div className="flex items-center space-x-2.5">
            <div className="p-1.5 rounded bg-cyan-950/80 border border-cyan-500/50 text-cyan-400">
              <Bell className="w-5 h-5 animate-pulse" />
            </div>
            <div>
              <h2 className="text-sm font-bold uppercase tracking-wider text-cyan-300 flex items-center space-x-2">
                <span>Consolidated Notification Center</span>
                {digest.unreadCount > 0 && (
                  <span className="px-1.5 py-0.2 rounded-full bg-cyan-500 text-black text-[10px] font-bold">
                    {digest.unreadCount} Unread
                  </span>
                )}
              </h2>
              <p className="text-[11px] text-gray-400 font-sans mt-0.5">
                Aggregated system telemetry alerts with time-windowed deduplication and quiet-mode gating.
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 rounded border border-white/10 text-gray-400 hover:text-white hover:border-white/30"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Action Controls & Quiet Mode Switch */}
        <div className="p-3 border-b border-white/10 bg-black/20 flex flex-wrap items-center justify-between gap-2 text-xs">
          <div className="flex items-center space-x-2">
            <button
              onClick={handleToggleQuietMode}
              className={`px-2.5 py-1 rounded text-[10px] font-bold flex items-center space-x-1.5 border transition-all ${
                digest.isQuietModeActive
                  ? 'bg-amber-950 text-amber-300 border-amber-500/50 shadow-sm'
                  : 'bg-black/40 text-gray-300 border-white/10 hover:border-cyan-500/30'
              }`}
              title="Suppresses non-critical popups during voice sessions"
            >
              {digest.isQuietModeActive ? (
                <VolumeX className="w-3 h-3 text-amber-400" />
              ) : (
                <Volume2 className="w-3 h-3 text-cyan-400" />
              )}
              <span>{digest.isQuietModeActive ? 'Voice Quiet Mode: ACTIVE' : 'Voice Quiet Mode: OFF'}</span>
            </button>
          </div>

          <div className="flex items-center space-x-2">
            {digest.totalAlerts > 0 && (
              <>
                <button
                  onClick={handleMarkAllRead}
                  className="px-2 py-1 rounded bg-black/40 border border-white/10 text-[10px] text-gray-300 hover:text-white flex items-center space-x-1"
                >
                  <CheckCheck className="w-3 h-3" />
                  <span>Mark All Read</span>
                </button>
                <button
                  onClick={handleClearAll}
                  className="px-2 py-1 rounded bg-red-950/40 border border-red-500/30 text-[10px] text-red-300 hover:bg-red-900/50 flex items-center space-x-1"
                >
                  <Trash2 className="w-3 h-3" />
                  <span>Clear All</span>
                </button>
              </>
            )}
          </div>
        </div>

        {/* Filter Bar */}
        <div className="px-4 py-2 border-b border-white/5 bg-black/30 flex flex-wrap gap-2 text-[10px]">
          <span className="text-gray-500 self-center uppercase font-bold">Category:</span>
          {(['ALL', 'SECURITY', 'RESOURCE_PERF', 'SUBAGENTS', 'SYSTEM_KERNEL', 'STORAGE'] as const).map(
            cat => (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`px-2 py-0.5 rounded border transition-all ${
                  selectedCategory === cat
                    ? 'bg-cyan-950 text-cyan-300 border-cyan-500/50 font-bold'
                    : 'bg-black/30 text-gray-400 border-white/10 hover:text-gray-200'
                }`}
              >
                {cat}
              </button>
            )
          )}
        </div>

        {/* Alerts List */}
        <div className="overflow-y-auto divide-y divide-white/5 p-2 space-y-1.5 flex-1 max-h-[50vh]">
          {filteredAlerts.length === 0 ? (
            <div className="p-12 text-center text-gray-500 text-xs flex flex-col items-center space-y-2">
              <CheckCircle2 className="w-8 h-8 text-cyan-500/40 animate-pulse" />
              <span>All systems clear. No consolidated alerts in queue.</span>
            </div>
          ) : (
            filteredAlerts.map(alert => (
              <div
                key={alert.id}
                className={`p-3 rounded border transition-all space-y-1.5 ${
                  alert.severity === 'CRITICAL'
                    ? 'bg-red-950/20 border-red-500/40'
                    : alert.severity === 'WARNING'
                    ? 'bg-amber-950/20 border-amber-500/40'
                    : 'bg-black/40 border-white/10 hover:border-cyan-500/30'
                } ${!alert.isRead ? 'border-l-2 border-l-cyan-400' : ''}`}
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-2">
                    {getSeverityBadge(alert.severity)}
                    <span className="text-xs font-bold text-gray-200">{alert.title}</span>
                    {alert.occurrences > 1 && (
                      <span className="px-1.5 py-0.2 rounded-full bg-cyan-950 text-cyan-300 border border-cyan-500/50 text-[9px] font-bold">
                        {alert.occurrences}x digest
                      </span>
                    )}
                  </div>

                  <div className="flex items-center space-x-2 text-[10px] text-gray-400">
                    <span>{alert.timestamp}</span>
                    <button
                      onClick={() => consolidatedNotificationEngine.deleteAlert(alert.id)}
                      className="text-gray-500 hover:text-red-400 p-0.5"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </div>
                </div>

                <p className="text-[11px] text-gray-300 font-sans leading-relaxed">{alert.message}</p>

                <div className="flex items-center justify-between text-[10px] text-gray-500 pt-1">
                  <span>Trigger: {alert.triggerReason}</span>
                  {alert.actionCommand && (
                    <button
                      onClick={() => {
                        if (onExecuteCommand) onExecuteCommand(alert.actionCommand!);
                        onClose();
                      }}
                      className="text-cyan-400 hover:text-cyan-300 underline font-mono"
                    >
                      Execute Action →
                    </button>
                  )}
                </div>
              </div>
            ))
          )}
        </div>

        {/* Footer */}
        <div className="p-3 border-t border-white/10 bg-black/40 text-[10px] text-gray-400 flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <span>Total: {digest.totalAlerts}</span>
            <span>•</span>
            <span className="text-red-400">Critical: {digest.criticalCount}</span>
            <span>•</span>
            <span className="text-amber-400">Warning: {digest.warningCount}</span>
          </div>
          <span className="text-cyan-400/70">Consolidated Notification Center</span>
        </div>
      </div>
    </div>
  );
};
