import React, { useState } from 'react';
import { Volume2, VolumeX, ShieldAlert, Cpu, Bell, Activity, Sparkles, Play, Flame, CheckCircle2, AlertTriangle } from 'lucide-react';
import { SYSTEM_AUDIBLE_ALERTS, playSoundEffect, SoundEffectType, getAudioContext } from '../utils/soundEffects';

interface AudibleAlertSystemPanelProps {
  soundEnabled: boolean;
  onToggleSound: () => void;
  onSimulateUnauthorizedAccess: () => void;
  onSimulateHighMemoryLoad: () => void;
  alertLogs: Array<{ id: string; timestamp: string; type: SoundEffectType; title: string; triggerReason: string }>;
}

export const AudibleAlertSystemPanel: React.FC<AudibleAlertSystemPanelProps> = ({
  soundEnabled,
  onToggleSound,
  onSimulateUnauthorizedAccess,
  onSimulateHighMemoryLoad,
  alertLogs,
}) => {
  const [testingId, setTestingId] = useState<string | null>(null);

  const handleTestSound = (type: SoundEffectType) => {
    setTestingId(type);
    // Ensure audio context is ready
    getAudioContext();
    playSoundEffect(type, true);
    setTimeout(() => setTestingId(null), 500);
  };

  return (
    <div className="space-y-4 font-mono">
      {/* Header Banner & Master Control */}
      <div className="bg-[#0a0a0f] border border-cyan-500/30 rounded-sm p-3.5 space-y-3 shadow-lg">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <Bell className="w-4 h-4 text-cyan-400 animate-pulse" />
            <h3 className="text-xs font-bold uppercase tracking-wider text-cyan-400">
              Web Audio API Synthesizer &amp; Audible Alert Engine
            </h3>
          </div>

          <button
            onClick={onToggleSound}
            className={`px-2.5 py-1 rounded text-[10px] font-bold flex items-center space-x-1.5 transition-all ${
              soundEnabled
                ? 'bg-cyan-950 text-cyan-300 border border-cyan-500/50 shadow-[0_0_10px_rgba(34,211,238,0.25)]'
                : 'bg-red-950 text-red-300 border border-red-500/40'
            }`}
          >
            {soundEnabled ? <Volume2 className="w-3 h-3 text-cyan-400" /> : <VolumeX className="w-3 h-3 text-red-400" />}
            <span>{soundEnabled ? 'Audio Alerts: ACTIVE' : 'Audio Alerts: MUTED'}</span>
          </button>
        </div>

        <p className="text-[11px] text-gray-400 font-sans leading-relaxed">
          The system uses pure mathematical oscillator synthesis (Web Audio API) to generate zero-latency, distinct audio cues for mission-critical events without external audio file loading.
        </p>
      </div>

      {/* Primary Alert Definitions & Test Bench */}
      <div className="space-y-2.5">
        <div className="flex items-center justify-between text-[11px] text-gray-400 px-1">
          <span className="font-bold uppercase tracking-wider text-cyan-400 flex items-center space-x-1">
            <Activity className="w-3 h-3" />
            <span>Configured System Alert Tones</span>
          </span>
          <span className="text-[10px] text-gray-500">Live Synthesis Engine</span>
        </div>

        {SYSTEM_AUDIBLE_ALERTS.map((alert) => {
          const isTesting = testingId === alert.id;
          const isUnauthorized = alert.id === 'unauthorized_access';
          const isHighMem = alert.id === 'high_memory_load';

          return (
            <div
              key={alert.id}
              className={`bg-[#0a0a0f] border rounded-sm p-3.5 space-y-2.5 transition-all ${
                alert.severity === 'CRITICAL'
                  ? 'border-red-500/30 hover:border-red-500/60 bg-red-950/10'
                  : alert.severity === 'WARNING'
                  ? 'border-amber-500/30 hover:border-amber-500/60 bg-amber-950/10'
                  : 'border-cyan-500/20 hover:border-cyan-500/50'
              }`}
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center space-x-2.5">
                  <div
                    className={`p-2 rounded-sm border ${
                      alert.severity === 'CRITICAL'
                        ? 'bg-red-950/80 text-red-400 border-red-500/50'
                        : alert.severity === 'WARNING'
                        ? 'bg-amber-950/80 text-amber-400 border-amber-500/50'
                        : 'bg-cyan-950/80 text-cyan-400 border-cyan-500/50'
                    }`}
                  >
                    {alert.severity === 'CRITICAL' ? (
                      <ShieldAlert className="w-4 h-4" />
                    ) : alert.severity === 'WARNING' ? (
                      <Cpu className="w-4 h-4" />
                    ) : (
                      <Sparkles className="w-4 h-4" />
                    )}
                  </div>
                  <div>
                    <div className="flex items-center space-x-2">
                      <h4 className="text-xs font-bold text-white">{alert.title}</h4>
                      <span
                        className={`text-[9px] px-1.5 py-0.2 rounded font-bold uppercase ${
                          alert.severity === 'CRITICAL'
                            ? 'bg-red-950 text-red-300 border border-red-500/40'
                            : alert.severity === 'WARNING'
                            ? 'bg-amber-950 text-amber-300 border border-amber-500/40'
                            : 'bg-cyan-950 text-cyan-300 border border-cyan-500/40'
                        }`}
                      >
                        {alert.severity}
                      </span>
                    </div>
                    <p className="text-[10px] text-gray-400 font-sans mt-0.5">{alert.description}</p>
                  </div>
                </div>

                {/* Test Sound Button */}
                <button
                  onClick={() => handleTestSound(alert.id)}
                  className={`px-2.5 py-1 rounded text-[10px] font-bold flex items-center space-x-1 transition-all shrink-0 ${
                    isTesting
                      ? 'bg-white text-black scale-105'
                      : 'bg-[#050508] border border-white/10 hover:border-cyan-400 text-cyan-300 hover:bg-cyan-950/40'
                  }`}
                  title="Play subtle notification tone via Web Audio API"
                >
                  <Play className="w-3 h-3 text-cyan-400" />
                  <span>{isTesting ? 'Playing...' : 'Test Sound'}</span>
                </button>
              </div>

              {/* Event Trigger Description & Simulator Buttons */}
              <div className="bg-[#050508] p-2 rounded-sm border border-white/5 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-[10px]">
                <div className="text-gray-400">
                  <span className="text-gray-500 font-bold">Trigger Rule: </span>
                  <span>{alert.triggerEvent}</span>
                </div>

                {/* Event Simulation Triggers */}
                {isUnauthorized && (
                  <button
                    onClick={onSimulateUnauthorizedAccess}
                    className="px-2 py-0.5 bg-red-950 hover:bg-red-900 border border-red-500/40 text-red-300 rounded text-[10px] flex items-center space-x-1 shrink-0 transition-all shadow-[0_0_8px_rgba(239,68,68,0.25)]"
                  >
                    <AlertTriangle className="w-3 h-3" />
                    <span>Simulate Breach Attempt</span>
                  </button>
                )}

                {isHighMem && (
                  <button
                    onClick={onSimulateHighMemoryLoad}
                    className="px-2 py-0.5 bg-amber-950 hover:bg-amber-900 border border-amber-500/40 text-amber-300 rounded text-[10px] flex items-center space-x-1 shrink-0 transition-all shadow-[0_0_8px_rgba(245,158,11,0.25)]"
                  >
                    <Flame className="w-3 h-3" />
                    <span>Simulate Memory Spike</span>
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Real-Time Session Audible Event History */}
      <div className="bg-[#0a0a0f] border border-white/10 rounded-sm p-3 space-y-2">
        <div className="flex items-center justify-between border-b border-white/5 pb-1.5">
          <span className="text-xs font-bold uppercase text-gray-300 flex items-center space-x-1.5">
            <Activity className="w-3.5 h-3.5 text-cyan-400" />
            <span>Audible Event Dispatch Stream</span>
          </span>
          <span className="text-[10px] text-gray-500 font-mono">
            {alertLogs.length} events logged
          </span>
        </div>

        {alertLogs.length === 0 ? (
          <p className="text-[10px] text-gray-500 py-3 text-center">
            No system audible alert events triggered yet in this session.
          </p>
        ) : (
          <div className="space-y-1.5 max-h-36 overflow-y-auto">
            {alertLogs.map((log) => (
              <div
                key={log.id}
                className="bg-[#050508] p-2 rounded border border-white/5 flex items-center justify-between text-[10px]"
              >
                <div className="flex items-center space-x-2">
                  <span className="text-cyan-400 font-bold">{log.title}</span>
                  <span className="text-gray-400 font-sans truncate max-w-[280px]">{log.triggerReason}</span>
                </div>
                <span className="text-gray-500 shrink-0">{log.timestamp}</span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
