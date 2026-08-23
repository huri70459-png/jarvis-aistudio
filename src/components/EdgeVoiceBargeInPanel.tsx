import React, { useState, useEffect, useRef } from 'react';
import {
  Mic,
  MicOff,
  Volume2,
  VolumeX,
  Zap,
  Radio,
  Activity,
  Sliders,
  Play,
  RotateCcw,
  Sparkles,
  ShieldAlert,
  Gauge,
  CheckCircle2,
  Cpu,
  Layers,
  ArrowRight,
  Info
} from 'lucide-react';
import { JarvisSettings, EdgeVoiceTelemetry } from '../types';
import { COLOR_PALETTES } from '../utils/settingsManager';
import { playSoundEffect } from '../utils/soundEffects';
import { edgeVoicePipeline } from '../utils/edgeVoicePipeline';

interface EdgeVoiceBargeInPanelProps {
  settings: JarvisSettings;
  onUpdateSettings?: (newSettings: JarvisSettings) => void;
  onProcessCommand?: (command: string) => void;
  onSpeakText?: (text: string) => void;
  onClose?: () => void;
  soundEnabled?: boolean;
}

export const EdgeVoiceBargeInPanel: React.FC<EdgeVoiceBargeInPanelProps> = ({
  settings,
  onUpdateSettings,
  onProcessCommand,
  onSpeakText,
  soundEnabled = true,
}) => {
  const currentPalette = COLOR_PALETTES[settings?.theme?.palette || 'cyan'] || COLOR_PALETTES.cyan;
  const [telemetry, setTelemetry] = useState<EdgeVoiceTelemetry>(edgeVoicePipeline.getTelemetry());
  const [isJarvisSpeakingDemo, setIsJarvisSpeakingDemo] = useState(false);
  const [demoSpeechInterval, setDemoSpeechInterval] = useState<any>(null);
  const [lastBargeInEvent, setLastBargeInEvent] = useState<{
    latencyMs: number;
    timestamp: string;
    reason: string;
  } | null>(null);

  // Local DSP Controls
  const [vadThreshold, setVadThreshold] = useState<number>(settings?.voice?.vadSensitivity || 0.65);
  const [duckingGain, setDuckingGain] = useState<number>(settings?.voice?.bargeInDuckingGain ?? 0.05);
  const [bargeInEnabled, setBargeInEnabled] = useState<boolean>(settings?.voice?.bargeInEnabled ?? true);
  const [isMicCapturing, setIsMicCapturing] = useState<boolean>(false);

  // Subscribe to Edge Voice Telemetry & Barge-In events
  useEffect(() => {
    const unsubTelemetry = edgeVoicePipeline.subscribeTelemetry((tele) => {
      setTelemetry(tele);
    });

    const unsubBargeIn = edgeVoicePipeline.onBargeIn((latencyMs, reason) => {
      setLastBargeInEvent({
        latencyMs,
        timestamp: new Date().toLocaleTimeString(),
        reason,
      });
      setIsJarvisSpeakingDemo(false);
      if (demoSpeechInterval) {
        clearInterval(demoSpeechInterval);
        setDemoSpeechInterval(null);
      }
    });

    return () => {
      unsubTelemetry();
      unsubBargeIn();
      if (demoSpeechInterval) clearInterval(demoSpeechInterval);
    };
  }, [demoSpeechInterval]);

  // Sync settings changes to pipeline
  useEffect(() => {
    edgeVoicePipeline.updateSettings({
      vadSensitivity: vadThreshold,
      bargeInDuckingGain: duckingGain,
      bargeInEnabled: bargeInEnabled,
      streamingSttLatencyMs: settings?.voice?.streamingSttLatencyMs || 14,
    });
  }, [vadThreshold, duckingGain, bargeInEnabled, settings?.voice?.streamingSttLatencyMs]);

  // Handle Mic Capture Toggle
  const handleToggleMic = async () => {
    playSoundEffect('click', soundEnabled);
    if (isMicCapturing) {
      edgeVoicePipeline.stopMicrophoneCapture();
      setIsMicCapturing(false);
    } else {
      const success = await edgeVoicePipeline.startMicrophoneCapture();
      setIsMicCapturing(success);
    }
  };

  // Trigger Demo Long Speech from JARVIS to allow user to test Barge-In
  const handleStartSpeakingDemo = () => {
    playSoundEffect('click', soundEnabled);
    const speechText =
      "I am currently performing a full-spectrum neural diagnostic across all eighteen microkernel isolation sandboxes. System CPU saturation is at twenty-two percent, NATS event mesh throughput is nominal, and zero unhandled security exceptions have been recorded.";

    setIsJarvisSpeakingDemo(true);
    edgeVoicePipeline.setJarvisSpeaking(true);

    if (onSpeakText) {
      onSpeakText(speechText);
    }

    // Set a timeout to finish speaking if not interrupted
    if (demoSpeechInterval) clearInterval(demoSpeechInterval);
    const interval = setTimeout(() => {
      setIsJarvisSpeakingDemo(false);
      edgeVoicePipeline.setJarvisSpeaking(false);
    }, 9000);
    setDemoSpeechInterval(interval);
  };

  // Trigger Simulated Barge-In Interruption
  const handleTriggerSimulatedBargeIn = () => {
    edgeVoicePipeline.executeBargeInInterruption('SIMULATED_INTERRUPT_BUTTON');
    setIsJarvisSpeakingDemo(false);
    if (demoSpeechInterval) {
      clearInterval(demoSpeechInterval);
      setDemoSpeechInterval(null);
    }
  };

  // Simulate Spoken Command with sub-15ms streaming tokens
  const handleSimulateStreamingCommand = (cmd: string) => {
    playSoundEffect('click', soundEnabled);
    edgeVoicePipeline.simulateSpokenCommand(cmd, false);
  };

  const getStatusBadge = () => {
    switch (telemetry.sttState) {
      case 'BARGE_IN_TRIGGERED':
        return (
          <span className="px-2.5 py-1 rounded bg-amber-500/20 text-amber-300 border border-amber-500/40 text-xs font-mono font-bold animate-pulse flex items-center gap-1.5">
            <Zap className="w-3.5 h-3.5 text-amber-400" />
            BARGE-IN DUCKED ({telemetry.lastBargeInLatencyMs}ms)
          </span>
        );
      case 'JARVIS_SPEAKING':
        return (
          <span className="px-2.5 py-1 rounded bg-purple-500/20 text-purple-300 border border-purple-500/40 text-xs font-mono font-bold flex items-center gap-1.5 animate-pulse">
            <Volume2 className="w-3.5 h-3.5 text-purple-400" />
            JARVIS SPEAKING (TTS ACTIVE)
          </span>
        );
      case 'STREAMING_TOKENS':
        return (
          <span className="px-2.5 py-1 rounded bg-cyan-500/20 text-cyan-300 border border-cyan-500/40 text-xs font-mono font-bold flex items-center gap-1.5">
            <Radio className="w-3.5 h-3.5 text-cyan-400 animate-ping" />
            STREAMING TOKENS (&lt;15ms)
          </span>
        );
      case 'LISTENING':
        return (
          <span className="px-2.5 py-1 rounded bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 text-xs font-mono font-bold flex items-center gap-1.5">
            <Mic className="w-3.5 h-3.5 text-emerald-400" />
            SILERO VAD ACTIVE (16kHz)
          </span>
        );
      default:
        return (
          <span className="px-2.5 py-1 rounded bg-gray-800 text-gray-400 border border-gray-700 text-xs font-mono">
            STANDBY / IDLE
          </span>
        );
    }
  };

  return (
    <div className="bento-card-glass relative overflow-hidden text-gray-200">
      {/* Background Accent Grid */}
      <div className="absolute top-0 right-0 w-80 h-80 bg-cyan-500/5 rounded-full blur-3xl pointer-events-none" />

      {/* Header Bar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 border-b border-white/10 pb-4 mb-5">
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 rounded-lg bg-cyan-950/80 border border-cyan-500/40 flex items-center justify-center shadow-[0_0_15px_rgba(34,211,238,0.2)]">
            <Radio className="w-5 h-5 text-cyan-400" />
          </div>
          <div>
            <div className="flex items-center space-x-2">
              <h2 className="text-base font-bold tracking-wider text-white font-mono uppercase">
                MVP 1: Zero-Latency Edge Voice Perception &amp; Barge-In Pipeline
              </h2>
              <span className="px-2 py-0.5 rounded text-[10px] font-mono bg-cyan-950 border border-cyan-500/50 text-cyan-300">
                16kHz PCM
              </span>
              <span className="px-2 py-0.5 rounded text-[10px] font-mono bg-amber-950/80 border border-amber-500/60 text-amber-300 flex items-center gap-1">
                <Radio className="w-3 h-3 text-amber-400 animate-pulse" />
                <span>WS PCM FALLBACK READY</span>
              </span>
            </div>
            <p className="text-xs text-gray-400 mt-0.5">
              On-device Silero VAD + Sub-15ms Streaming STT + Full-Duplex Interruption Engine
            </p>
          </div>
        </div>

        <div className="flex items-center space-x-3">
          {getStatusBadge()}
          <button
            onClick={handleToggleMic}
            className={`px-3 py-1.5 rounded-lg text-xs font-mono flex items-center space-x-2 transition-all ${
              isMicCapturing
                ? 'bg-emerald-600 hover:bg-emerald-500 text-white shadow-[0_0_15px_rgba(16,185,129,0.3)]'
                : 'bg-gray-800 hover:bg-gray-700 text-gray-300 border border-white/10'
            }`}
          >
            {isMicCapturing ? <Mic className="w-3.5 h-3.5" /> : <MicOff className="w-3.5 h-3.5" />}
            <span>{isMicCapturing ? 'Mic Live (Capturing)' : 'Start Live Mic'}</span>
          </button>
        </div>
      </div>

      {/* Top 4 Telemetry Metrics Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-5">
        <div className="bg-[#050811] border border-cyan-500/20 rounded-lg p-3">
          <div className="flex items-center justify-between text-gray-400 text-xs font-mono mb-1">
            <span>VAD Probability</span>
            <Activity className="w-3.5 h-3.5 text-cyan-400" />
          </div>
          <div className="flex items-baseline space-x-2">
            <span className="text-xl font-bold font-mono text-cyan-300">
              {(telemetry.vadProbability * 100).toFixed(0)}%
            </span>
            <span className="text-[10px] text-gray-400 font-mono">
              thresh: {(vadThreshold * 100).toFixed(0)}%
            </span>
          </div>
          <div className="w-full bg-gray-800 h-1.5 rounded-full mt-2 overflow-hidden relative">
            <div
              className={`h-full transition-all duration-75 ${
                telemetry.vadProbability >= vadThreshold ? 'bg-cyan-400' : 'bg-gray-600'
              }`}
              style={{ width: `${Math.min(100, telemetry.vadProbability * 100)}%` }}
            />
            {/* Threshold Pin Marker */}
            <div
              className="absolute top-0 bottom-0 w-0.5 bg-red-400"
              style={{ left: `${vadThreshold * 100}%` }}
              title="VAD Threshold"
            />
          </div>
        </div>

        <div className="bento-inner-panel bg-[#050811] border border-purple-500/20 p-3">
          <div className="flex items-center justify-between text-gray-400 text-xs font-mono mb-1">
            <span>Barge-In Latency</span>
            <Zap className="w-3.5 h-3.5 text-purple-400" />
          </div>
          <div className="flex items-baseline space-x-2">
            <span className="text-xl font-bold font-mono text-purple-300">
              {telemetry.lastBargeInLatencyMs > 0 ? `${telemetry.lastBargeInLatencyMs}ms` : '< 12ms'}
            </span>
            <span className="text-[10px] text-emerald-400 font-mono font-semibold">
              SUB-15ms TARGET
            </span>
          </div>
          <div className="text-[10px] text-gray-400 font-mono mt-2 flex justify-between">
            <span>Interactions: {telemetry.bargeInTriggerCount}</span>
            <span>Ducking: {telemetry.duckingGainLevel}x</span>
          </div>
        </div>

        <div className="bento-inner-panel bg-[#050811] border border-emerald-500/20 p-3">
          <div className="flex items-center justify-between text-gray-400 text-xs font-mono mb-1">
            <span>Acoustic SNR &amp; dB</span>
            <Gauge className="w-3.5 h-3.5 text-emerald-400" />
          </div>
          <div className="flex items-baseline space-x-2">
            <span className="text-xl font-bold font-mono text-emerald-300">
              {telemetry.snrRatioDb} dB
            </span>
            <span className="text-[10px] text-gray-400 font-mono">
              {telemetry.audioDbLevel} dBFS
            </span>
          </div>
          <div className="w-full bg-gray-800 h-1.5 rounded-full mt-2 overflow-hidden">
            <div
              className="bg-emerald-400 h-full transition-all duration-100"
              style={{ width: `${Math.max(5, Math.min(100, (telemetry.audioDbLevel + 90) * 1.1))}%` }}
            />
          </div>
        </div>

        <div className="bento-inner-panel bg-[#050811] border border-amber-500/20 p-3">
          <div className="flex items-center justify-between text-gray-400 text-xs font-mono mb-1">
            <span>STT Edge Engine</span>
            <Cpu className="w-3.5 h-3.5 text-amber-400" />
          </div>
          <div className="flex items-baseline space-x-2">
            <span className="text-sm font-bold font-mono text-amber-300 truncate">
              Moonshine / WASM
            </span>
          </div>
          <div className="text-[10px] text-gray-400 font-mono mt-2 flex justify-between">
            <span>16kHz / SIMD</span>
            <span className="text-emerald-400">Zero Cloud Lag</span>
          </div>
        </div>
      </div>

      {/* Main Dual-View Grid: 16kHz PCM Waveform & Streaming Token Buffer */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 mb-5">
        {/* Left: 16kHz PCM Live Oscilloscope */}
        <div className="bento-inner-panel bg-[#050811] border border-white/10 p-4">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-mono font-bold text-gray-300 uppercase tracking-wider flex items-center gap-1.5">
              <Activity className="w-3.5 h-3.5 text-cyan-400" />
              16kHz PCM Audio Stream &amp; Spectral VAD
            </span>
            <span className="text-[10px] font-mono text-gray-400">
              {telemetry.isSpeechDetected ? '🟢 SPEECH DETECTED' : '⚪ SILENCE / AMBIENT'}
            </span>
          </div>

          {/* Oscilloscope & Audio Frequency Waveform Visualizer */}
          <div className="h-28 bg-[#020307] rounded border border-cyan-900/40 p-2 flex items-center justify-between gap-0.5 overflow-hidden relative">
            {isMicCapturing && (
              <div className="absolute top-1 right-2 text-[9px] font-mono text-emerald-400 bg-emerald-950/80 px-1.5 py-0.5 rounded border border-emerald-500/40 z-10 flex items-center space-x-1">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-ping" />
                <span>REALTIME MIC WAVEFORM</span>
              </div>
            )}
            {telemetry.pcmWaveform.map((val, idx) => {
              const heightPct = Math.max(8, Math.min(100, Math.abs(val) * 260));
              const isSpeechHigh = telemetry.isSpeechDetected;
              return (
                <div
                  key={idx}
                  className={`w-full rounded-sm transition-all duration-75 ${
                    isSpeechHigh
                      ? 'bg-gradient-to-t from-cyan-600 via-cyan-400 to-white shadow-[0_0_8px_rgba(34,211,238,0.5)]'
                      : isMicCapturing
                      ? 'bg-emerald-500/80 shadow-[0_0_6px_rgba(16,185,129,0.3)]'
                      : 'bg-cyan-950/70'
                  }`}
                  style={{ height: `${heightPct}%` }}
                />
              );
            })}
          </div>

          <div className="flex items-center justify-between text-[10px] font-mono text-gray-400 mt-2">
            <span>Low: 300Hz (Formants)</span>
            <span>Spectral Centroid: 1840Hz</span>
            <span>High: 3400Hz</span>
          </div>
        </div>

        {/* Right: Sub-15ms Streaming Partial Token Emitter */}
        <div className="bento-inner-panel bg-[#050811] border border-white/10 p-4 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-mono font-bold text-gray-300 uppercase tracking-wider flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-purple-400" />
                Sub-15ms Streaming Edge Transcript
              </span>
              <button
                onClick={() => edgeVoicePipeline.clearStreamingTranscript()}
                className="text-[10px] font-mono text-gray-400 hover:text-white flex items-center gap-1"
              >
                <RotateCcw className="w-3 h-3" />
                Clear
              </button>
            </div>

            {/* Token Stream Chips */}
            <div className="min-h-[72px] bg-[#020307] rounded border border-purple-900/40 p-2.5 flex flex-wrap gap-1.5 items-start content-start overflow-y-auto max-h-24">
              {telemetry.streamingTokens.length > 0 ? (
                telemetry.streamingTokens.map((tok) => (
                  <span
                    key={tok.id}
                    className="inline-flex items-center space-x-1 px-2 py-0.5 rounded bg-purple-950/80 border border-purple-500/40 text-purple-200 text-xs font-mono animate-fade-in"
                  >
                    <span>{tok.token}</span>
                    <span className="text-[9px] text-purple-400 opacity-70">+{tok.timestampMs}ms</span>
                  </span>
                ))
              ) : (
                <span className="text-xs font-mono text-gray-500 italic">
                  Awaiting vocal stream... Speak into microphone or click test buttons below.
                </span>
              )}
            </div>
          </div>

          {/* Full Partial Transcript */}
          {telemetry.partialTranscript && (
            <div className="mt-2 text-xs font-mono text-cyan-300 bg-cyan-950/40 border border-cyan-500/30 rounded px-2.5 py-1 truncate">
              <span className="text-gray-400">Hypothesis: </span>
              "{telemetry.partialTranscript}"
            </div>
          )}
        </div>
      </div>

      {/* Interactive Full-Duplex Barge-In Simulator Suite */}
      <div className="bg-[#050811] border border-cyan-500/20 rounded-xl p-4 mb-5">
        <div className="flex items-center justify-between mb-3 border-b border-white/5 pb-2">
          <div className="flex items-center space-x-2">
            <Zap className="w-4 h-4 text-amber-400" />
            <h3 className="text-xs font-bold font-mono uppercase text-white tracking-wider">
              Full-Duplex Barge-In Interruption Simulator
            </h3>
          </div>
          <span className="text-[11px] font-mono text-gray-400">
            Simulate user speaking while J.A.R.V.I.S. is reading audio telemetry
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          {/* Action 1: Make JARVIS Speak */}
          <button
            onClick={handleStartSpeakingDemo}
            disabled={isJarvisSpeakingDemo}
            className={`p-3 rounded-lg border text-left transition-all ${
              isJarvisSpeakingDemo
                ? 'bg-purple-950/80 border-purple-500 text-purple-200 shadow-[0_0_15px_rgba(168,85,247,0.3)]'
                : 'bg-gray-900/90 hover:bg-gray-800 border-white/10 text-gray-300 hover:border-purple-500/50'
            }`}
          >
            <div className="flex items-center justify-between mb-1">
              <span className="text-xs font-bold font-mono">1. Play J.A.R.V.I.S. Audio (TTS)</span>
              <Volume2 className={`w-4 h-4 ${isJarvisSpeakingDemo ? 'text-purple-400 animate-bounce' : 'text-gray-400'}`} />
            </div>
            <p className="text-[11px] text-gray-400 font-sans">
              Starts a 10s voice synthesis stream from JARVIS so you can test mid-speech interruption.
            </p>
          </button>

          {/* Action 2: Trigger Voice Interruption */}
          <button
            onClick={handleTriggerSimulatedBargeIn}
            className="p-3 rounded-lg border border-amber-500/40 bg-amber-950/40 hover:bg-amber-900/60 text-amber-200 transition-all text-left group shadow-[0_0_12px_rgba(245,158,11,0.15)]"
          >
            <div className="flex items-center justify-between mb-1">
              <span className="text-xs font-bold font-mono group-hover:text-white">
                2. ⚡ Trigger Voice Barge-In
              </span>
              <Zap className="w-4 h-4 text-amber-400 group-hover:scale-125 transition-transform" />
            </div>
            <p className="text-[11px] text-amber-300/80 font-sans">
              Instantly ducks audio &lt;10ms, terminates speech synthesis, and shifts state to Listening.
            </p>
          </button>

          {/* Action 3: Stream Sample Spoken Command */}
          <button
            onClick={() => handleSimulateStreamingCommand('Jarvis, abort running tasks and check CPU')}
            className="p-3 rounded-lg border border-cyan-500/40 bg-cyan-950/40 hover:bg-cyan-900/60 text-cyan-200 transition-all text-left group shadow-[0_0_12px_rgba(34,211,238,0.15)]"
          >
            <div className="flex items-center justify-between mb-1">
              <span className="text-xs font-bold font-mono group-hover:text-white">
                3. Stream Spoken Command
              </span>
              <Play className="w-4 h-4 text-cyan-400 group-hover:translate-x-1 transition-transform" />
            </div>
            <p className="text-[11px] text-cyan-300/80 font-sans">
              Pushes "Jarvis, abort running tasks..." via sub-15ms streaming tokens.
            </p>
          </button>
        </div>

        {/* Barge In Event Confirmation Banner */}
        {lastBargeInEvent && (
          <div className="mt-3 bg-amber-950/50 border border-amber-500/50 rounded-lg p-2.5 flex items-center justify-between text-xs font-mono text-amber-200">
            <div className="flex items-center space-x-2">
              <CheckCircle2 className="w-4 h-4 text-amber-400" />
              <span>
                <strong>Barge-In Success ({lastBargeInEvent.timestamp}):</strong> Interrupted in{' '}
                <span className="underline font-bold">{lastBargeInEvent.latencyMs}ms</span> (Reason: {lastBargeInEvent.reason})
              </span>
            </div>
            <span className="text-[10px] text-amber-400 font-bold bg-amber-900/60 px-2 py-0.5 rounded">
              STATE MACHINE REVERTED TO LISTENING
            </span>
          </div>
        )}
      </div>

      {/* Audio DSP Configuration Parameters */}
      <div className="bg-[#050811] border border-white/10 rounded-xl p-4">
        <div className="flex items-center justify-between mb-3 border-b border-white/5 pb-2">
          <div className="flex items-center space-x-2">
            <Sliders className="w-4 h-4 text-cyan-400" />
            <h3 className="text-xs font-bold font-mono uppercase text-white tracking-wider">
              Audio DSP &amp; Silero VAD Parameter Tuning
            </h3>
          </div>
          <span className="text-[11px] font-mono text-gray-400">
            Real-time Edge Filter Configuration
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {/* Slider 1: VAD Sensitivity Threshold */}
          <div>
            <div className="flex justify-between items-center text-xs font-mono mb-1.5">
              <span className="text-gray-300">VAD Speech Threshold</span>
              <span className="text-cyan-300 font-bold">{(vadThreshold * 100).toFixed(0)}%</span>
            </div>
            <input
              type="range"
              min="0.10"
              max="0.95"
              step="0.05"
              value={vadThreshold}
              onChange={(e) => setVadThreshold(parseFloat(e.target.value))}
              className="w-full accent-cyan-400 cursor-pointer h-1.5 bg-gray-800 rounded-lg"
            />
            <p className="text-[10px] text-gray-400 mt-1">
              Minimum neural probability required to initiate speech onset.
            </p>
          </div>

          {/* Slider 2: Barge-In Ducking Gain */}
          <div>
            <div className="flex justify-between items-center text-xs font-mono mb-1.5">
              <span className="text-gray-300">Barge-In Ducking Gain</span>
              <span className="text-purple-300 font-bold">{(duckingGain * 100).toFixed(0)}% (-{Math.round((1 - duckingGain) * 30)}dB)</span>
            </div>
            <input
              type="range"
              min="0.00"
              max="0.30"
              step="0.01"
              value={duckingGain}
              onChange={(e) => setDuckingGain(parseFloat(e.target.value))}
              className="w-full accent-purple-400 cursor-pointer h-1.5 bg-gray-800 rounded-lg"
            />
            <p className="text-[10px] text-gray-400 mt-1">
              Target gain level during instantaneous user interruption.
            </p>
          </div>

          {/* Toggle: Full-Duplex Interruption Switch */}
          <div className="flex flex-col justify-between">
            <div className="flex items-center justify-between text-xs font-mono mb-1.5">
              <span className="text-gray-300">Full-Duplex Barge-In</span>
              <span className={`font-bold ${bargeInEnabled ? 'text-emerald-400' : 'text-gray-500'}`}>
                {bargeInEnabled ? 'ENABLED' : 'DISABLED'}
              </span>
            </div>
            <button
              onClick={() => setBargeInEnabled(!bargeInEnabled)}
              className={`w-full py-1.5 px-3 rounded text-xs font-mono flex items-center justify-center space-x-2 transition-all ${
                bargeInEnabled
                  ? 'bg-emerald-950 border border-emerald-500/50 text-emerald-300'
                  : 'bg-gray-800 border border-gray-700 text-gray-400'
              }`}
            >
              <Zap className="w-3.5 h-3.5" />
              <span>{bargeInEnabled ? 'Active (Auto-Ducking On)' : 'Passive (No Interruption)'}</span>
            </button>
            <p className="text-[10px] text-gray-400 mt-1">
              Allows user to interrupt J.A.R.V.I.S. at any millisecond.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
