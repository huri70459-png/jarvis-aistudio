import React, { useState, useEffect } from 'react';
import { Radio, Wifi, Activity, Zap, Mic, MicOff, RefreshCw, Volume2 } from 'lucide-react';
import { WebRtcTelemetry, JarvisSettings } from '../types';
import { webrtcAudioPipeline } from '../utils/webrtcAudioPipeline';
import { playSoundEffect } from '../utils/soundEffects';

interface WebRtcAudioPanelProps {
  settings?: JarvisSettings;
  soundEnabled?: boolean;
  onClose?: () => void;
}

export const WebRtcAudioPanel: React.FC<WebRtcAudioPanelProps> = ({
  settings,
  soundEnabled = true,
  onClose,
}) => {
  const [telemetry, setTelemetry] = useState<WebRtcTelemetry>(webrtcAudioPipeline.getTelemetry());

  useEffect(() => {
    const unsub = webrtcAudioPipeline.subscribe((t) => setTelemetry(t));
    return unsub;
  }, []);

  const handleToggleBargeIn = () => {
    const nextState = !telemetry.isBargeInActive;
    webrtcAudioPipeline.setBargeIn(nextState);
    playSoundEffect('click', soundEnabled);
  };

  const handleReconnect = () => {
    webrtcAudioPipeline.reconnect();
    playSoundEffect('confirm', soundEnabled);
  };

  return (
    <div className="bg-[#0a110a]/95 border border-cyan-500/30 rounded-xl p-5 shadow-2xl backdrop-blur-md relative overflow-hidden text-gray-200">
      {/* Ambient Glow */}
      <div className="absolute top-0 right-0 w-80 h-80 bg-cyan-500/5 rounded-full blur-3xl pointer-events-none" />

      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 border-b border-cyan-500/20 pb-4 mb-5 relative z-10">
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 rounded-lg bg-cyan-950/80 border border-cyan-500/40 flex items-center justify-center shadow-[0_0_15px_rgba(6,182,212,0.2)]">
            <Radio className="w-5 h-5 text-cyan-400 animate-pulse" />
          </div>
          <div>
            <div className="flex items-center space-x-2">
              <h2 className="text-base font-bold tracking-wider text-white font-mono uppercase">
                MVP 6: Full-Duplex WebRTC Streaming Audio
              </h2>
              <span className="px-2 py-0.5 rounded text-[10px] font-mono bg-cyan-950 border border-cyan-500/50 text-cyan-300">
                Sub-200ms
              </span>
            </div>
            <p className="text-xs text-gray-400 mt-0.5 font-mono">
              Continuous Bidirectional Opus Stream with Instant Barge-In Ducking
            </p>
          </div>
        </div>

        {/* Actions */}
        <div className="flex items-center space-x-2">
          <button
            onClick={handleToggleBargeIn}
            className={`px-3 py-1.5 rounded border text-xs font-mono flex items-center space-x-1.5 transition-all ${
              telemetry.isBargeInActive
                ? 'bg-amber-950/80 border-amber-500/60 text-amber-200 shadow-[0_0_10px_rgba(245,158,11,0.3)]'
                : 'bg-cyan-950/80 border-cyan-500/40 text-cyan-300 hover:bg-cyan-900'
            }`}
          >
            {telemetry.isBargeInActive ? <MicOff className="w-3.5 h-3.5" /> : <Mic className="w-3.5 h-3.5" />}
            <span>{telemetry.isBargeInActive ? 'Barge-In Active' : 'Simulate Barge-In'}</span>
          </button>

          <button
            onClick={handleReconnect}
            className="px-3 py-1.5 rounded bg-gray-900 hover:bg-gray-800 border border-white/10 text-gray-300 text-xs font-mono flex items-center space-x-1.5 transition-all"
            title="Reconnect WebRTC Peer"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span>Reconnect</span>
          </button>
        </div>
      </div>

      {/* Metrics Grid */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 relative z-10">
        <div className="bg-[#050805] border border-cyan-500/20 rounded-lg p-3">
          <div className="flex items-center justify-between text-gray-400 text-xs font-mono mb-1">
            <span>Peer State</span>
            <Wifi className="w-3.5 h-3.5 text-cyan-400" />
          </div>
          <div className="text-lg font-bold font-mono text-cyan-300">
            {telemetry.connectionState}
          </div>
          <div className="text-[10px] text-gray-500 font-mono mt-1">
            Peer ID: {telemetry.activePeerId}
          </div>
        </div>

        <div className="bg-[#050805] border border-emerald-500/20 rounded-lg p-3">
          <div className="flex items-center justify-between text-gray-400 text-xs font-mono mb-1">
            <span>Roundtrip Latency</span>
            <Activity className="w-3.5 h-3.5 text-emerald-400" />
          </div>
          <div className="flex items-baseline space-x-2">
            <span className="text-xl font-bold font-mono text-emerald-300">
              {telemetry.roundTripLatencyMs}ms
            </span>
            <span className="text-[10px] text-emerald-500 font-mono">Target &lt; 50ms</span>
          </div>
          <div className="text-[10px] text-gray-500 font-mono mt-1">
            Jitter: {telemetry.jitterMs}ms
          </div>
        </div>

        <div className="bg-[#050805] border border-indigo-500/20 rounded-lg p-3">
          <div className="flex items-center justify-between text-gray-400 text-xs font-mono mb-1">
            <span>Bitrate & Codec</span>
            <Zap className="w-3.5 h-3.5 text-indigo-400" />
          </div>
          <div className="text-xl font-bold font-mono text-indigo-300">
            {telemetry.bitrateKbps} kbps
          </div>
          <div className="text-[10px] text-gray-500 font-mono mt-1 truncate">
            {telemetry.codec}
          </div>
        </div>

        <div className="bg-[#050805] border border-amber-500/20 rounded-lg p-3">
          <div className="flex items-center justify-between text-gray-400 text-xs font-mono mb-1">
            <span>Packet Loss</span>
            <Volume2 className="w-3.5 h-3.5 text-amber-400" />
          </div>
          <div className="text-xl font-bold font-mono text-amber-300">
            {(telemetry.packetLossPercent * 100).toFixed(2)}%
          </div>
          <div className="text-[10px] text-gray-500 font-mono mt-1">
            Forward Error Correction On
          </div>
        </div>
      </div>
    </div>
  );
};
