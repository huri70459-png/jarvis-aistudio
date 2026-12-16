import React, { useState, useRef, useEffect } from 'react';
import { SystemStats, JarvisSettings } from '../types';
import { Cpu, HardDrive, Activity, ShieldCheck, Volume2, VolumeX, AlertTriangle, FileText, Terminal, Radio, Settings, Sparkles, Zap, Scan, Network, Database, Code2, Sliders, Brain, Users, Keyboard, BookOpen, ChevronDown, Eye, Layers, Shield, Wand2, Search, Bell, Columns, Home } from 'lucide-react';
import { playSoundEffect } from '../utils/soundEffects';
import { COLOR_PALETTES } from '../utils/settingsManager';

interface HeaderNavProps {
  activeView: 'HUD' | 'BLUEPRINT' | 'STRATEGY';
  setActiveView: (view: 'HUD' | 'BLUEPRINT' | 'STRATEGY') => void;
  stats: SystemStats;
  isMuted: boolean;
  setIsMuted: (muted: boolean) => void;
  soundEnabled: boolean;
  setSoundEnabled: (enabled: boolean) => void;
  isEmergencyHalt: boolean;
  onTriggerEmergencyHalt: () => void;
  onOpenSettings: () => void;
  settings: JarvisSettings;
  showEdgeVoicePanel?: boolean;
  onToggleEdgeVoicePanel?: () => void;
  showFoveatedAxPanel?: boolean;
  onToggleFoveatedAxPanel?: () => void;
  showDualLoopPanel?: boolean;
  onToggleDualLoopPanel?: () => void;
  showPersistentMemoryPanel?: boolean;
  onTogglePersistentMemoryPanel?: () => void;
  showGuardianConsensusPanel?: boolean;
  onToggleGuardianConsensusPanel?: () => void;
  showWebRtcAudioPanel?: boolean;
  onToggleWebRtcAudioPanel?: () => void;
  showArtifactCanvasPanel?: boolean;
  onToggleArtifactCanvasPanel?: () => void;
  showEqAcousticPanel?: boolean;
  onToggleEqAcousticPanel?: () => void;
  showWebGpuSlmPanel?: boolean;
  onToggleWebGpuSlmPanel?: () => void;
  showPredictiveIntentPanel?: boolean;
  onTogglePredictiveIntentPanel?: () => void;
  showAgentSwarmPanel?: boolean;
  onToggleAgentSwarmPanel?: () => void;
  showOsActuatorPanel?: boolean;
  onToggleOsActuatorPanel?: () => void;
  showEnterpriseGraphPanel?: boolean;
  onToggleEnterpriseGraphPanel?: () => void;
  showCronBrokerPanel?: boolean;
  onToggleCronBrokerPanel?: () => void;
  showZeroTrustIdentityPanel?: boolean;
  onToggleZeroTrustIdentityPanel?: () => void;
  showSystemOptimizerPanel?: boolean;
  onToggleSystemOptimizerPanel?: () => void;
  onOpenShortcutGuide?: () => void;
  onOpenUserGuide?: () => void;
  onOpenUnifiedSearch?: () => void;
  onOpenNotifications?: () => void;
  unreadNotificationCount?: number;
  isToolboxOpen: boolean;
  onToggleToolbox: () => void;
  isAiDeckOpen?: boolean;
  onToggleAiDeck?: () => void;
  isSplitViewEnabled?: boolean;
  onToggleSplitView?: () => void;
  onOpenLandingPage?: () => void;
}

export const HeaderNav: React.FC<HeaderNavProps> = ({
  activeView,
  setActiveView,
  stats,
  isMuted,
  setIsMuted,
  soundEnabled,
  setSoundEnabled,
  isEmergencyHalt,
  onTriggerEmergencyHalt,
  onOpenSettings,
  onOpenShortcutGuide,
  onOpenUserGuide,
  onOpenUnifiedSearch,
  onOpenNotifications,
  unreadNotificationCount = 0,
  settings,
  showEdgeVoicePanel = false,
  onToggleEdgeVoicePanel,
  showFoveatedAxPanel = false,
  onToggleFoveatedAxPanel,
  showDualLoopPanel = false,
  onToggleDualLoopPanel,
  showPersistentMemoryPanel = false,
  onTogglePersistentMemoryPanel,
  showGuardianConsensusPanel = false,
  onToggleGuardianConsensusPanel,
  showWebRtcAudioPanel = false,
  onToggleWebRtcAudioPanel,
  showArtifactCanvasPanel = false,
  onToggleArtifactCanvasPanel,
  showEqAcousticPanel = false,
  onToggleEqAcousticPanel,
  showWebGpuSlmPanel = false,
  onToggleWebGpuSlmPanel,
  showPredictiveIntentPanel = false,
  onTogglePredictiveIntentPanel,
  showAgentSwarmPanel = false,
  onToggleAgentSwarmPanel,
  showOsActuatorPanel = false,
  onToggleOsActuatorPanel,
  showEnterpriseGraphPanel = false,
  onToggleEnterpriseGraphPanel,
  showCronBrokerPanel = false,
  onToggleCronBrokerPanel,
  showZeroTrustIdentityPanel = false,
  onToggleZeroTrustIdentityPanel,
  showSystemOptimizerPanel = false,
  onToggleSystemOptimizerPanel,
  isToolboxOpen,
  onToggleToolbox,
  isAiDeckOpen = false,
  onToggleAiDeck,
  isSplitViewEnabled = false,
  onToggleSplitView,
  onOpenLandingPage,
}) => {
  const currentPalette = COLOR_PALETTES[settings?.theme?.palette || 'cyan'] || COLOR_PALETTES.cyan;
  const isAmoled = settings?.theme?.mode === 'amoled';
  const isLight = settings?.theme?.mode === 'light';

  // WinUI 3 CommandBar Menu Dropdown State
  const [activeMenu, setActiveMenu] = useState<'PERCEPTUAL' | 'COGNITIVE' | 'GOVERNANCE' | null>(null);
  const menuRef = useRef<HTMLDivElement>(null);

  // Close commandbar menus on outside click
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setActiveMenu(null);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Compute active counts for CommandBar badges
  const activePerceptualCount = [
    showEdgeVoicePanel,
    showFoveatedAxPanel,
    showWebRtcAudioPanel,
    showEqAcousticPanel,
    showPredictiveIntentPanel
  ].filter(Boolean).length;

  const activeCognitiveCount = [
    showDualLoopPanel,
    showPersistentMemoryPanel,
    showArtifactCanvasPanel,
    showWebGpuSlmPanel,
    showAgentSwarmPanel,
    showEnterpriseGraphPanel
  ].filter(Boolean).length;

  const activeGovernanceCount = [
    showGuardianConsensusPanel,
    showOsActuatorPanel,
    showCronBrokerPanel,
    showZeroTrustIdentityPanel
  ].filter(Boolean).length;

  const toggleMenu = (menu: 'PERCEPTUAL' | 'COGNITIVE' | 'GOVERNANCE') => {
    playSoundEffect('click', soundEnabled);
    setActiveMenu(prev => (prev === menu ? null : menu));
  };

  return (
    <header className={`border-b ${isLight ? 'border-slate-200 bg-[#f8fafc]/95 text-slate-800 shadow-[0_1px_3px_rgba(0,0,0,0.05)]' : isAmoled ? 'border-white/10 bg-black/95 text-gray-200' : 'border-cyan-900/40 bg-[#050508]/95 text-gray-300'} backdrop-blur-md sticky top-0 z-40 px-6 py-3.5 transition-colors duration-500 ease-in-out`}>
      <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4 sm:gap-6">
        {/* Left Brand Title with Serif Italic Theme */}
        <div className="flex items-center space-x-3.5">
          <div className="relative">
            <div
              className={`w-9.5 h-9.5 rounded-full border flex items-center justify-center transition-all ${settings.theme.arcReactorPulsing ? 'shadow-[0_0_15px_rgba(34,211,238,0.25)]' : ''}`}
              style={{
                borderColor: isLight ? `${currentPalette.accentHex}60` : `${currentPalette.accentHex}50`,
                backgroundColor: `${currentPalette.accentHex}15`
              }}
            >
              <Cpu
                className={`w-5 h-5 ${settings.theme.arcReactorPulsing ? 'animate-pulse' : ''}`}
                style={{ color: currentPalette.accentHex }}
              />
            </div>
            <span
              className={`absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 rounded-full border-2 ${isLight ? 'border-[#f8fafc]' : 'border-[#050508]'}`}
              style={{ backgroundColor: currentPalette.accentHex }}
            />
          </div>
          <div>
            <div
              className="font-mono text-[9px] tracking-[0.25em] uppercase flex items-center space-x-1.5"
              style={{ color: isLight ? '#0891b2' : currentPalette.accentHex }}
            >
              <span>Reconstructed Microkernel Architecture</span>
            </div>
            <div className="flex items-baseline space-x-2">
              <h1 className={`text-2.5xl font-serif tracking-tight italic ${isLight ? 'text-slate-900' : 'text-white'}`}>
                Project J.A.R.V.I.S.
              </h1>
              <span
                className="font-mono font-bold text-[10px] border px-2 py-0.5 rounded-sm"
                style={{
                  color: isLight ? '#0e7490' : currentPalette.accentHex,
                  borderColor: isLight ? `${currentPalette.accentHex}60` : `${currentPalette.accentHex}40`,
                  backgroundColor: `${currentPalette.accentHex}10`
                }}
              >
                v4.0 PROD
              </span>
              <div className="flex items-center space-x-2 border border-red-500/30 bg-red-500/5 px-2 py-0.5 rounded-sm">
                <div className="w-1.5 h-1.5 rounded-full bg-red-500 animate-pulse shadow-[0_0_8px_rgba(239,68,68,0.5)]" />
                <span className="font-mono font-bold text-[9px] text-red-400 uppercase tracking-tighter">
                  Local Link: Disconnected
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Center View Selector Tabs - Fluent UI Acrylic Pivot Tab Styling */}
        <div className={`flex items-center p-1 rounded-lg border shrink-0 backdrop-blur-md transition-all ${isLight ? 'bg-slate-200/80 border-slate-300 shadow-sm' : 'bg-[#0a0a0f]/90 border-white/10 shadow-lg'}`}>
          {onOpenLandingPage && (
            <button
              onClick={() => {
                onOpenLandingPage();
                playSoundEffect('click', soundEnabled);
              }}
              aria-label="Open Mark III Landing Page"
              className={`flex items-center space-x-2 px-3.5 py-2 rounded-md text-xs font-semibold transition-all duration-200 focus-visible:ring-2 focus-visible:ring-cyan-500 focus-visible:outline-none ${
                isLight
                  ? 'text-slate-600 hover:text-slate-900 hover:bg-slate-300/50 border-b-2 border-transparent'
                  : 'text-gray-300 hover:text-white hover:bg-white/5 border-b-2 border-transparent'
              }`}
            >
              <Home className="w-3.5 h-3.5 text-rose-400" />
              <span className="whitespace-nowrap">Mark III</span>
            </button>
          )}
          <button
            onClick={() => {
              setActiveView('HUD');
              playSoundEffect('click', soundEnabled);
            }}
            aria-label="Switch view to Command HUD"
            aria-current={activeView === 'HUD' ? 'page' : undefined}
            className={`flex items-center space-x-2 px-4 py-2 rounded-md text-xs font-semibold transition-all duration-200 focus-visible:ring-2 focus-visible:ring-cyan-500 focus-visible:outline-none ${
              activeView === 'HUD'
                ? isLight
                  ? 'bg-white text-cyan-700 shadow-sm border-b-2 border-cyan-500 font-bold'
                  : 'bg-cyan-500/15 text-cyan-200 border-b-2 border-cyan-400 font-bold'
                : isLight
                ? 'text-slate-600 hover:text-slate-900 hover:bg-slate-300/50 border-b-2 border-transparent'
                : 'text-gray-300 hover:text-white hover:bg-white/5 border-b-2 border-transparent'
            }`}
          >
            <Terminal className="w-3.5 h-3.5 text-cyan-500" />
            <span className="whitespace-nowrap">Command HUD</span>
          </button>
          <button
            onClick={() => {
              setActiveView('BLUEPRINT');
              playSoundEffect('click', soundEnabled);
            }}
            aria-label="Switch view to Enterprise Blueprint"
            aria-current={activeView === 'BLUEPRINT' ? 'page' : undefined}
            className={`flex items-center space-x-2 px-4 py-2 rounded-md text-xs font-semibold transition-all duration-200 focus-visible:ring-2 focus-visible:ring-cyan-500 focus-visible:outline-none ${
              activeView === 'BLUEPRINT'
                ? isLight
                  ? 'bg-white text-cyan-700 shadow-sm border-b-2 border-cyan-500 font-bold'
                  : 'bg-cyan-500/15 text-cyan-200 border-b-2 border-cyan-400 font-bold'
                : isLight
                ? 'text-slate-600 hover:text-slate-900 hover:bg-slate-300/50 border-b-2 border-transparent'
                : 'text-gray-300 hover:text-white hover:bg-white/5 border-b-2 border-transparent'
            }`}
          >
            <FileText className="w-3.5 h-3.5 text-cyan-500" />
            <span className="whitespace-nowrap">Enterprise Blueprint</span>
          </button>
          <button
            onClick={() => {
              setActiveView('STRATEGY');
              playSoundEffect('click', soundEnabled);
            }}
            aria-label="Switch view to Strategic Roadmap"
            aria-current={activeView === 'STRATEGY' ? 'page' : undefined}
            className={`flex items-center space-x-2 px-4 py-2 rounded-md text-xs font-semibold transition-all duration-200 focus-visible:ring-2 focus-visible:ring-purple-500 focus-visible:outline-none ${
              activeView === 'STRATEGY'
                ? isLight
                  ? 'bg-white text-purple-700 shadow-sm border-b-2 border-purple-500 font-bold'
                  : 'bg-purple-500/15 text-purple-200 border-b-2 border-purple-400 font-bold'
                : isLight
                ? 'text-slate-600 hover:text-slate-900 hover:bg-slate-300/50 border-b-2 border-transparent'
                : 'text-gray-300 hover:text-white hover:bg-white/5 border-b-2 border-transparent'
            }`}
          >
            <Sparkles className="w-3.5 h-3.5 text-purple-500 animate-pulse" />
            <span className="whitespace-nowrap">Strategic Roadmap</span>
          </button>
        </div>

        {/* WinUI 3 CommandBar MVP Module Group Menus & Control Toolbar */}
        <div className="flex items-center space-x-3 shrink-0" ref={menuRef}>
          {/* Adaptive Compact Telemetry Status Pill Indicator */}
          <div className="relative group">
            <button
              onClick={() => toggleMenu('TELEMETRY' as any)}
              aria-label="System Telemetry Stats & Infrastructure Health"
              className="flex items-center space-x-2 px-2.5 py-1 rounded-full bg-[#0a0a0f] border border-cyan-500/30 text-cyan-300 text-[11px] font-mono hover:border-cyan-400 hover:bg-cyan-950/40 transition-all shadow-sm focus-visible:ring-2 focus-visible:ring-cyan-400 focus-visible:outline-none"
              title="Click to view full infrastructure metrics & health"
            >
              <Activity className="w-3.5 h-3.5 text-cyan-400 animate-pulse" />
              <span className="font-semibold">{stats.totalP50LatencyMs || 48}ms</span>
              <span className="text-gray-500">|</span>
              <span className="text-emerald-400 hidden sm:inline">${stats.costPerMauUsd || 0.43}/MAU</span>
              <span className="text-gray-500 hidden sm:inline">|</span>
              <span className="text-amber-400 font-bold hidden md:inline">TPM 2.0</span>
            </button>

            {/* Hover / Click Expanded Telemetry Popover */}
            <div className="absolute right-0 mt-2 w-64 bg-[#0a0a0f]/95 border border-cyan-500/40 rounded-lg shadow-2xl backdrop-blur-xl z-50 p-3 text-xs font-mono hidden group-hover:block group-focus-within:block space-y-2 animate-in fade-in slide-in-from-top-1">
              <div className="text-[10px] text-cyan-400 font-bold uppercase tracking-wider border-b border-white/10 pb-1 flex items-center justify-between">
                <span>Infrastructure Health</span>
                <span className="text-emerald-400">NOMINAL</span>
              </div>
              <div className="space-y-1.5 text-gray-300 text-[11px]">
                <div className="flex items-center justify-between">
                  <span className="text-gray-400">Cognitive P50/P99:</span>
                  <span className="text-cyan-300 font-bold">{stats.totalP50LatencyMs || 48}ms / {stats.totalP99LatencyMs || 120}ms</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-gray-400">FinOps MAU Cost:</span>
                  <span className="text-emerald-400 font-bold">${stats.costPerMauUsd || 0.43} / MAU</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-gray-400">Hardware Attestation:</span>
                  <span className="text-amber-400 font-bold">TPM 2.0 (PCR0-7)</span>
                </div>
                <div className="flex items-center justify-between border-t border-white/5 pt-1">
                  <span className="text-gray-400">JetStream Message Rate:</span>
                  <span className="text-purple-300 font-bold">{stats.natsMessageRateSec} msgs/s</span>
                </div>
              </div>
            </div>
          </div>

          {/* WinUI 3 CommandBar Group Menus */}
          <div className="flex items-center space-x-2 relative">
            {/* GROUP 1: Perceptual Modules Dropdown */}
            <div className="relative">
              <button
                onClick={() => toggleMenu('PERCEPTUAL')}
                className={`flex items-center space-x-1.5 px-3 py-1.5 rounded-md border text-xs font-mono transition-all ${
                  activeMenu === 'PERCEPTUAL' || activePerceptualCount > 0
                    ? isLight
                      ? 'bg-purple-50 border-purple-400 text-purple-800 font-semibold'
                      : 'bg-purple-950/85 border-purple-500/60 text-purple-200 shadow-sm'
                    : isLight
                    ? 'bg-white border-slate-200 text-slate-600 hover:text-purple-700 hover:border-purple-300'
                    : 'bg-[#0a0a0f] border-white/10 text-gray-400 hover:text-purple-300 hover:border-purple-500/30'
                }`}
                title="Perceptual Voice & Vision Modules (MVP 1, 2, 6, 8, 10)"
              >
                <Eye className="w-3.5 h-3.5 text-purple-500" />
                <span className="text-[11px] font-semibold tracking-wide uppercase hidden sm:inline">Perceptual</span>
                {activePerceptualCount > 0 && (
                  <span className="bg-purple-600 text-white text-[9px] font-bold px-1.5 py-0.5 rounded-full leading-none">
                    {activePerceptualCount}
                  </span>
                )}
                <ChevronDown className={`w-3 h-3 text-purple-400 transition-transform ${activeMenu === 'PERCEPTUAL' ? 'rotate-180' : ''}`} />
              </button>

              {/* Dropdown Menu */}
              {activeMenu === 'PERCEPTUAL' && (
                <div className={`absolute left-0 mt-2.5 w-68 ${
                  isLight
                    ? 'bg-white border-slate-200 text-slate-800 shadow-[0_8px_32px_rgba(0,0,0,0.08)]'
                    : isAmoled
                    ? 'bg-black border-white/10 text-gray-100 shadow-[0_8px_32px_rgba(0,0,0,0.6)]'
                    : 'bg-[#0a0a0f]/95 border-purple-500/30 text-gray-200 shadow-[0_8px_32px_rgba(0,0,0,0.45)]'
                } border rounded-lg backdrop-blur-xl z-50 p-2 space-y-1 text-xs font-mono animate-in fade-in slide-in-from-top-2`}>
                  <div className={`px-3 py-1.5 text-[10px] uppercase font-bold tracking-wider border-b ${isLight ? 'text-slate-500 border-slate-100' : 'text-purple-400 border-white/5'}`}>
                    Perceptual &amp; Voice Modules
                  </div>

                  <button
                    onClick={() => { if (onToggleEdgeVoicePanel) onToggleEdgeVoicePanel(); playSoundEffect('click', soundEnabled); }}
                    className={`w-full flex items-center justify-between px-3.5 py-2 rounded-md transition-all ${
                      showEdgeVoicePanel
                        ? isLight
                          ? 'bg-purple-50 text-purple-900 border border-purple-200 font-bold'
                          : 'bg-purple-900/40 text-purple-200 border border-purple-500/30 font-bold'
                        : isLight
                        ? 'hover:bg-slate-50 text-slate-600 hover:text-slate-900'
                        : 'hover:bg-white/5 text-gray-300 hover:text-white'
                    }`}
                  >
                    <div className="flex items-center space-x-2">
                      <Zap className="w-3.5 h-3.5 text-purple-500" />
                      <span>MVP 1: EDGE VAD</span>
                    </div>
                    <span className={`text-[9px] font-bold px-2 py-0.5 rounded-full ${showEdgeVoicePanel ? 'bg-purple-600 text-white shadow-xs' : 'bg-gray-500/15 text-gray-400'}`}>{showEdgeVoicePanel ? 'ON' : 'OFF'}</span>
                  </button>

                  <button
                    onClick={() => { if (onToggleFoveatedAxPanel) onToggleFoveatedAxPanel(); playSoundEffect('click', soundEnabled); }}
                    className={`w-full flex items-center justify-between px-3.5 py-2 rounded-md transition-all ${
                      showFoveatedAxPanel
                        ? isLight
                          ? 'bg-cyan-50 text-cyan-900 border border-cyan-200 font-bold'
                          : 'bg-cyan-900/40 text-cyan-200 border border-cyan-500/30 font-bold'
                        : isLight
                        ? 'hover:bg-slate-50 text-slate-600 hover:text-slate-900'
                        : 'hover:bg-white/5 text-gray-300 hover:text-white'
                    }`}
                  >
                    <div className="flex items-center space-x-2">
                      <Scan className="w-3.5 h-3.5 text-cyan-500" />
                      <span>MVP 2: FOVEATED AX</span>
                    </div>
                    <span className={`text-[9px] font-bold px-2 py-0.5 rounded-full ${showFoveatedAxPanel ? 'bg-cyan-600 text-white shadow-xs' : 'bg-gray-500/15 text-gray-400'}`}>{showFoveatedAxPanel ? 'ON' : 'OFF'}</span>
                  </button>

                  <button
                    onClick={() => { if (onToggleWebRtcAudioPanel) onToggleWebRtcAudioPanel(); playSoundEffect('click', soundEnabled); }}
                    className={`w-full flex items-center justify-between px-3.5 py-2 rounded-md transition-all ${
                      showWebRtcAudioPanel
                        ? isLight
                          ? 'bg-cyan-50 text-cyan-900 border border-cyan-200 font-bold'
                          : 'bg-cyan-900/40 text-cyan-200 border border-cyan-500/30 font-bold'
                        : isLight
                        ? 'hover:bg-slate-50 text-slate-600 hover:text-slate-900'
                        : 'hover:bg-white/5 text-gray-300 hover:text-white'
                    }`}
                  >
                    <div className="flex items-center space-x-2">
                      <Radio className="w-3.5 h-3.5 text-cyan-500" />
                      <span>MVP 6: WEBRTC AUDIO</span>
                    </div>
                    <span className={`text-[9px] font-bold px-2 py-0.5 rounded-full ${showWebRtcAudioPanel ? 'bg-cyan-600 text-white shadow-xs' : 'bg-gray-500/15 text-gray-400'}`}>{showWebRtcAudioPanel ? 'ON' : 'OFF'}</span>
                  </button>

                  <button
                    onClick={() => { if (onToggleEqAcousticPanel) onToggleEqAcousticPanel(); playSoundEffect('click', soundEnabled); }}
                    className={`w-full flex items-center justify-between px-3.5 py-2 rounded-md transition-all ${
                      showEqAcousticPanel
                        ? isLight
                          ? 'bg-amber-50 text-amber-900 border border-amber-200 font-bold'
                          : 'bg-amber-900/40 text-amber-200 border border-amber-500/30 font-bold'
                        : isLight
                        ? 'hover:bg-slate-50 text-slate-600 hover:text-slate-900'
                        : 'hover:bg-white/5 text-gray-300 hover:text-white'
                    }`}
                  >
                    <div className="flex items-center space-x-2">
                      <Sliders className="w-3.5 h-3.5 text-amber-500" />
                      <span>MVP 8: EQ ACOUSTIC</span>
                    </div>
                    <span className={`text-[9px] font-bold px-2 py-0.5 rounded-full ${showEqAcousticPanel ? 'bg-amber-600 text-white shadow-xs' : 'bg-gray-500/15 text-gray-400'}`}>{showEqAcousticPanel ? 'ON' : 'OFF'}</span>
                  </button>

                  <button
                    onClick={() => { if (onTogglePredictiveIntentPanel) onTogglePredictiveIntentPanel(); playSoundEffect('click', soundEnabled); }}
                    className={`w-full flex items-center justify-between px-3.5 py-2 rounded-md transition-all ${
                      showPredictiveIntentPanel
                        ? isLight
                          ? 'bg-fuchsia-50 text-fuchsia-900 border border-fuchsia-200 font-bold'
                          : 'bg-fuchsia-900/40 text-fuchsia-200 border border-fuchsia-500/30 font-bold'
                        : isLight
                        ? 'hover:bg-slate-50 text-slate-600 hover:text-slate-900'
                        : 'hover:bg-white/5 text-gray-300 hover:text-white'
                    }`}
                  >
                    <div className="flex items-center space-x-2">
                      <Brain className="w-3.5 h-3.5 text-fuchsia-500" />
                      <span>MVP 10: PREDICTIVE</span>
                    </div>
                    <span className={`text-[9px] font-bold px-2 py-0.5 rounded-full ${showPredictiveIntentPanel ? 'bg-fuchsia-600 text-white shadow-xs' : 'bg-gray-500/15 text-gray-400'}`}>{showPredictiveIntentPanel ? 'ON' : 'OFF'}</span>
                  </button>
                </div>
              )}
            </div>

            {/* GROUP 2: Cognitive Engines Dropdown */}
            <div className="relative">
              <button
                onClick={() => toggleMenu('COGNITIVE')}
                className={`flex items-center space-x-1.5 px-3 py-1.5 rounded-md border text-xs font-mono transition-all ${
                  activeMenu === 'COGNITIVE' || activeCognitiveCount > 0
                    ? isLight
                      ? 'bg-indigo-50 border-indigo-400 text-indigo-800 font-semibold'
                      : 'bg-indigo-950/85 border-indigo-500/60 text-indigo-200 shadow-sm'
                    : isLight
                    ? 'bg-white border-slate-200 text-slate-600 hover:text-indigo-700 hover:border-indigo-300'
                    : 'bg-[#0a0a0f] border-white/10 text-gray-400 hover:text-indigo-300 hover:border-indigo-500/30'
                }`}
                title="Cognitive Reasoning & Memory Engines (MVP 3, 5, 7, 9, 11, 13)"
              >
                <Layers className="w-3.5 h-3.5 text-indigo-500" />
                <span className="text-[11px] font-semibold tracking-wide uppercase hidden sm:inline">Cognitive</span>
                {activeCognitiveCount > 0 && (
                  <span className="bg-indigo-600 text-white text-[9px] font-bold px-1.5 py-0.5 rounded-full leading-none">
                    {activeCognitiveCount}
                  </span>
                )}
                <ChevronDown className={`w-3 h-3 text-indigo-400 transition-transform ${activeMenu === 'COGNITIVE' ? 'rotate-180' : ''}`} />
              </button>

              {/* Dropdown Menu */}
              {activeMenu === 'COGNITIVE' && (
                <div className={`absolute left-0 mt-2.5 w-68 ${
                  isLight
                    ? 'bg-white border-slate-200 text-slate-800 shadow-[0_8px_32px_rgba(0,0,0,0.08)]'
                    : isAmoled
                    ? 'bg-black border-white/10 text-gray-100 shadow-[0_8px_32px_rgba(0,0,0,0.6)]'
                    : 'bg-[#0a0a0f]/95 border-indigo-500/30 text-gray-200 shadow-[0_8px_32px_rgba(0,0,0,0.45)]'
                } border rounded-lg backdrop-blur-xl z-50 p-2 space-y-1 text-xs font-mono animate-in fade-in slide-in-from-top-2`}>
                  <div className={`px-3 py-1.5 text-[10px] uppercase font-bold tracking-wider border-b ${isLight ? 'text-slate-500 border-slate-100' : 'text-indigo-400 border-white/5'}`}>
                    Cognitive &amp; Memory Engines
                  </div>

                  <button
                    onClick={() => { if (onToggleDualLoopPanel) onToggleDualLoopPanel(); playSoundEffect('click', soundEnabled); }}
                    className={`w-full flex items-center justify-between px-3.5 py-2 rounded-md transition-all ${
                      showDualLoopPanel
                        ? isLight
                          ? 'bg-purple-50 text-purple-900 border border-purple-200 font-bold'
                          : 'bg-purple-900/40 text-purple-200 border border-purple-500/30 font-bold'
                        : isLight
                        ? 'hover:bg-slate-50 text-slate-600 hover:text-slate-900'
                        : 'hover:bg-white/5 text-gray-300 hover:text-white'
                    }`}
                  >
                    <div className="flex items-center space-x-2">
                      <Network className="w-3.5 h-3.5 text-purple-500" />
                      <span>MVP 3: DUAL-LOOP FSM</span>
                    </div>
                    <span className={`text-[9px] font-bold px-2 py-0.5 rounded-full ${showDualLoopPanel ? 'bg-purple-600 text-white shadow-xs' : 'bg-gray-500/15 text-gray-400'}`}>{showDualLoopPanel ? 'ON' : 'OFF'}</span>
                  </button>

                  <button
                    onClick={() => { if (onTogglePersistentMemoryPanel) onTogglePersistentMemoryPanel(); playSoundEffect('click', soundEnabled); }}
                    className={`w-full flex items-center justify-between px-3.5 py-2 rounded-md transition-all ${
                      showPersistentMemoryPanel
                        ? isLight
                          ? 'bg-indigo-50 text-indigo-900 border border-indigo-200 font-bold'
                          : 'bg-indigo-900/40 text-indigo-200 border border-indigo-500/30 font-bold'
                        : isLight
                        ? 'hover:bg-slate-50 text-slate-600 hover:text-slate-900'
                        : 'hover:bg-white/5 text-gray-300 hover:text-white'
                    }`}
                  >
                    <div className="flex items-center space-x-2">
                      <Database className="w-3.5 h-3.5 text-indigo-500" />
                      <span>MVP 5: VECTOR MEMORY</span>
                    </div>
                    <span className={`text-[9px] font-bold px-2 py-0.5 rounded-full ${showPersistentMemoryPanel ? 'bg-indigo-600 text-white shadow-xs' : 'bg-gray-500/15 text-gray-400'}`}>{showPersistentMemoryPanel ? 'ON' : 'OFF'}</span>
                  </button>

                  <button
                    onClick={() => { if (onToggleArtifactCanvasPanel) onToggleArtifactCanvasPanel(); playSoundEffect('click', soundEnabled); }}
                    className={`w-full flex items-center justify-between px-3.5 py-2 rounded-md transition-all ${
                      showArtifactCanvasPanel
                        ? isLight
                          ? 'bg-indigo-50 text-indigo-900 border border-indigo-200 font-bold'
                          : 'bg-indigo-900/40 text-indigo-200 border border-indigo-500/30 font-bold'
                        : isLight
                        ? 'hover:bg-slate-50 text-slate-600 hover:text-slate-900'
                        : 'hover:bg-white/5 text-gray-300 hover:text-white'
                    }`}
                  >
                    <div className="flex items-center space-x-2">
                      <Code2 className="w-3.5 h-3.5 text-indigo-500" />
                      <span>MVP 7: ARTIFACT CANVAS</span>
                    </div>
                    <span className={`text-[9px] font-bold px-2 py-0.5 rounded-full ${showArtifactCanvasPanel ? 'bg-indigo-600 text-white shadow-xs' : 'bg-gray-500/15 text-gray-400'}`}>{showArtifactCanvasPanel ? 'ON' : 'OFF'}</span>
                  </button>

                  <button
                    onClick={() => { onToggleToolbox(); playSoundEffect('click', soundEnabled); }}
                    className={`w-full flex items-center justify-between px-3.5 py-2 rounded-md transition-all ${
                      isToolboxOpen
                        ? isLight
                          ? 'bg-amber-50 text-amber-900 border border-amber-200 font-bold'
                          : 'bg-amber-900/40 text-amber-200 border border-amber-500/30 font-bold'
                        : isLight
                        ? 'hover:bg-slate-50 text-slate-600 hover:text-slate-900'
                        : 'hover:bg-white/5 text-gray-300 hover:text-white'
                    }`}
                  >
                    <div className="flex items-center space-x-2">
                      <Wand2 className="w-3.5 h-3.5 text-amber-500" />
                      <span>ADVANCED TOOLBOX</span>
                    </div>
                    <span className={`text-[9px] font-bold px-2 py-0.5 rounded-full ${isToolboxOpen ? 'bg-amber-600 text-white shadow-xs' : 'bg-gray-500/15 text-gray-400'}`}>{isToolboxOpen ? 'ON' : 'OFF'}</span>
                  </button>

                  <button
                    onClick={() => { if (onToggleAiDeck) onToggleAiDeck(); playSoundEffect('click', soundEnabled); }}
                    className={`w-full flex items-center justify-between px-3.5 py-2 rounded-md transition-all ${
                      isAiDeckOpen
                        ? isLight
                          ? 'bg-cyan-50 text-cyan-900 border border-cyan-200 font-bold'
                          : 'bg-cyan-900/40 text-cyan-200 border border-cyan-500/30 font-bold'
                        : isLight
                        ? 'hover:bg-slate-50 text-slate-600 hover:text-slate-900'
                        : 'hover:bg-white/5 text-gray-300 hover:text-white'
                    }`}
                  >
                    <div className="flex items-center space-x-2">
                      <Sparkles className="w-3.5 h-3.5 text-cyan-400 animate-pulse" />
                      <span>AI CAPABILITIES DECK</span>
                    </div>
                    <span className={`text-[9px] font-bold px-2 py-0.5 rounded-full ${isAiDeckOpen ? 'bg-cyan-600 text-white shadow-xs' : 'bg-gray-500/15 text-gray-400'}`}>{isAiDeckOpen ? 'ON' : 'OFF'}</span>
                  </button>

                  <button
                    onClick={() => { if (onToggleWebGpuSlmPanel) onToggleWebGpuSlmPanel(); playSoundEffect('click', soundEnabled); }}
                    className={`w-full flex items-center justify-between px-3.5 py-2 rounded-md transition-all ${
                      showWebGpuSlmPanel
                        ? isLight
                          ? 'bg-teal-50 text-teal-900 border border-teal-200 font-bold'
                          : 'bg-teal-900/40 text-teal-200 border border-teal-500/30 font-bold'
                        : isLight
                        ? 'hover:bg-slate-50 text-slate-600 hover:text-slate-900'
                        : 'hover:bg-white/5 text-gray-300 hover:text-white'
                    }`}
                  >
                    <div className="flex items-center space-x-2">
                      <Cpu className="w-3.5 h-3.5 text-teal-500" />
                      <span>MVP 9: LOCAL SLM ENGINE</span>
                    </div>
                    <span className={`text-[9px] font-bold px-2 py-0.5 rounded-full ${showWebGpuSlmPanel ? 'bg-teal-600 text-white shadow-xs' : 'bg-gray-500/15 text-gray-400'}`}>{showWebGpuSlmPanel ? 'ON' : 'OFF'}</span>
                  </button>

                  <button
                    onClick={() => { if (onToggleAgentSwarmPanel) onToggleAgentSwarmPanel(); playSoundEffect('click', soundEnabled); }}
                    className={`w-full flex items-center justify-between px-3.5 py-2 rounded-md transition-all ${
                      showAgentSwarmPanel
                        ? isLight
                          ? 'bg-rose-50 text-rose-900 border border-rose-200 font-bold'
                          : 'bg-rose-900/40 text-rose-200 border border-rose-500/30 font-bold'
                        : isLight
                        ? 'hover:bg-slate-50 text-slate-600 hover:text-slate-900'
                        : 'hover:bg-white/5 text-gray-300 hover:text-white'
                    }`}
                  >
                    <div className="flex items-center space-x-2">
                      <Users className="w-3.5 h-3.5 text-rose-500" />
                      <span>MVP 11: AGENT SWARM</span>
                    </div>
                    <span className={`text-[9px] font-bold px-2 py-0.5 rounded-full ${showAgentSwarmPanel ? 'bg-rose-600 text-white shadow-xs' : 'bg-gray-500/15 text-gray-400'}`}>{showAgentSwarmPanel ? 'ON' : 'OFF'}</span>
                  </button>

                  <button
                    onClick={() => { if (onToggleEnterpriseGraphPanel) onToggleEnterpriseGraphPanel(); playSoundEffect('click', soundEnabled); }}
                    className={`w-full flex items-center justify-between px-3.5 py-2 rounded-md transition-all ${
                      showEnterpriseGraphPanel
                        ? isLight
                          ? 'bg-indigo-50 text-indigo-900 border border-indigo-200 font-bold'
                          : 'bg-indigo-900/40 text-indigo-200 border border-indigo-500/30 font-bold'
                        : isLight
                        ? 'hover:bg-slate-50 text-slate-600 hover:text-slate-900'
                        : 'hover:bg-white/5 text-gray-300 hover:text-white'
                    }`}
                  >
                    <div className="flex items-center space-x-2">
                      <Database className="w-3.5 h-3.5 text-indigo-500" />
                      <span>MVP 13: ENTERPRISE GRAPH</span>
                    </div>
                    <span className={`text-[9px] font-bold px-2 py-0.5 rounded-full ${showEnterpriseGraphPanel ? 'bg-indigo-600 text-white shadow-xs' : 'bg-gray-500/15 text-gray-400'}`}>{showEnterpriseGraphPanel ? 'ON' : 'OFF'}</span>
                  </button>
                </div>
              )}
            </div>

            {/* GROUP 3: Governance & Security Dropdown */}
            <div className="relative">
              <button
                onClick={() => toggleMenu('GOVERNANCE')}
                className={`flex items-center space-x-1.5 px-3 py-1.5 rounded-md border text-xs font-mono transition-all ${
                  activeMenu === 'GOVERNANCE' || activeGovernanceCount > 0
                    ? isLight
                      ? 'bg-emerald-50 border-emerald-400 text-emerald-800 font-semibold'
                      : 'bg-emerald-950/85 border-emerald-500/60 text-emerald-200 shadow-sm'
                    : isLight
                    ? 'bg-white border-slate-200 text-slate-600 hover:text-emerald-700 hover:border-emerald-300'
                    : 'bg-[#0a0a0f] border-white/10 text-gray-400 hover:text-emerald-300 hover:border-emerald-500/30'
                }`}
                title="Governance, Consensus & Actuator Modules (MVP 4, 12, 14, 15)"
              >
                <Shield className="w-3.5 h-3.5 text-emerald-500" />
                <span className="text-[11px] font-semibold tracking-wide uppercase hidden sm:inline">Governance</span>
                {activeGovernanceCount > 0 && (
                  <span className="bg-emerald-600 text-white text-[9px] font-bold px-1.5 py-0.5 rounded-full leading-none">
                    {activeGovernanceCount}
                  </span>
                )}
                <ChevronDown className={`w-3 h-3 text-emerald-400 transition-transform ${activeMenu === 'GOVERNANCE' ? 'rotate-180' : ''}`} />
              </button>

              {/* Dropdown Menu */}
              {activeMenu === 'GOVERNANCE' && (
                <div className={`absolute right-0 mt-2.5 w-68 ${
                  isLight
                    ? 'bg-white border-slate-200 text-slate-800 shadow-[0_8px_32px_rgba(0,0,0,0.08)]'
                    : isAmoled
                    ? 'bg-black border-white/10 text-gray-100 shadow-[0_8px_32px_rgba(0,0,0,0.6)]'
                    : 'bg-[#0a0a0f]/95 border-emerald-500/30 text-gray-200 shadow-[0_8px_32px_rgba(0,0,0,0.45)]'
                } border rounded-lg backdrop-blur-xl z-50 p-2 space-y-1 text-xs font-mono animate-in fade-in slide-in-from-top-2`}>
                  <div className={`px-3 py-1.5 text-[10px] uppercase font-bold tracking-wider border-b ${isLight ? 'text-slate-500 border-slate-100' : 'text-emerald-400 border-white/5'}`}>
                    Governance &amp; Security
                  </div>

                  <button
                    onClick={() => { if (onToggleGuardianConsensusPanel) onToggleGuardianConsensusPanel(); playSoundEffect('click', soundEnabled); }}
                    className={`w-full flex items-center justify-between px-3.5 py-2 rounded-md transition-all ${
                      showGuardianConsensusPanel
                        ? isLight
                          ? 'bg-emerald-50 text-emerald-900 border border-emerald-200 font-bold'
                          : 'bg-emerald-900/40 text-emerald-200 border border-emerald-500/30 font-bold'
                        : isLight
                        ? 'hover:bg-slate-50 text-slate-600 hover:text-slate-900'
                        : 'hover:bg-white/5 text-gray-300 hover:text-white'
                    }`}
                  >
                    <div className="flex items-center space-x-2">
                      <ShieldCheck className="w-3.5 h-3.5 text-emerald-500" />
                      <span>MVP 4: GUARDIAN CONSENSUS</span>
                    </div>
                    <span className={`text-[9px] font-bold px-2 py-0.5 rounded-full ${showGuardianConsensusPanel ? 'bg-emerald-600 text-white shadow-xs' : 'bg-gray-500/15 text-gray-400'}`}>{showGuardianConsensusPanel ? 'ON' : 'OFF'}</span>
                  </button>

                  <button
                    onClick={() => { if (onToggleOsActuatorPanel) onToggleOsActuatorPanel(); playSoundEffect('click', soundEnabled); }}
                    className={`w-full flex items-center justify-between px-3.5 py-2 rounded-md transition-all ${
                      showOsActuatorPanel
                        ? isLight
                          ? 'bg-cyan-50 text-cyan-900 border border-cyan-200 font-bold'
                          : 'bg-cyan-900/40 text-cyan-200 border border-cyan-500/30 font-bold'
                        : isLight
                        ? 'hover:bg-slate-50 text-slate-600 hover:text-slate-900'
                        : 'hover:bg-white/5 text-gray-300 hover:text-white'
                    }`}
                  >
                    <div className="flex items-center space-x-2">
                      <Terminal className="w-3.5 h-3.5 text-cyan-500" />
                      <span>MVP 12: OS ACTUATOR BRIDGE</span>
                    </div>
                    <span className={`text-[9px] font-bold px-2 py-0.5 rounded-full ${showOsActuatorPanel ? 'bg-cyan-600 text-white shadow-xs' : 'bg-gray-500/15 text-gray-400'}`}>{showOsActuatorPanel ? 'ON' : 'OFF'}</span>
                  </button>

                  <button
                    onClick={() => { if (onToggleCronBrokerPanel) onToggleCronBrokerPanel(); playSoundEffect('click', soundEnabled); }}
                    className={`w-full flex items-center justify-between px-3.5 py-2 rounded-md transition-all ${
                      showCronBrokerPanel
                        ? isLight
                          ? 'bg-amber-50 text-amber-900 border border-amber-200 font-bold'
                          : 'bg-amber-900/40 text-amber-200 border border-amber-500/30 font-bold'
                        : isLight
                        ? 'hover:bg-slate-50 text-slate-600 hover:text-slate-900'
                        : 'hover:bg-white/5 text-gray-300 hover:text-white'
                    }`}
                  >
                    <div className="flex items-center space-x-2">
                      <Activity className="w-3.5 h-3.5 text-amber-500" />
                      <span>MVP 14: ASYNC CRON BROKER</span>
                    </div>
                    <span className={`text-[9px] font-bold px-2 py-0.5 rounded-full ${showCronBrokerPanel ? 'bg-amber-600 text-white shadow-xs' : 'bg-gray-500/15 text-gray-400'}`}>{showCronBrokerPanel ? 'ON' : 'OFF'}</span>
                  </button>

                  <button
                    onClick={() => { if (onToggleZeroTrustIdentityPanel) onToggleZeroTrustIdentityPanel(); playSoundEffect('click', soundEnabled); }}
                    className={`w-full flex items-center justify-between px-3.5 py-2 rounded-md transition-all ${
                      showZeroTrustIdentityPanel
                        ? isLight
                          ? 'bg-blue-50 text-blue-900 border border-blue-200 font-bold'
                          : 'bg-blue-900/40 text-blue-200 border border-blue-500/30 font-bold'
                        : isLight
                        ? 'hover:bg-slate-50 text-slate-600 hover:text-slate-900'
                        : 'hover:bg-white/5 text-gray-300 hover:text-white'
                    }`}
                  >
                    <div className="flex items-center space-x-2">
                      <ShieldCheck className="w-3.5 h-3.5 text-blue-500" />
                      <span>MVP 15: ZERO-TRUST RBAC</span>
                    </div>
                    <span className={`text-[9px] font-bold px-2 py-0.5 rounded-full ${showZeroTrustIdentityPanel ? 'bg-blue-600 text-white shadow-xs' : 'bg-gray-500/15 text-gray-400'}`}>{showZeroTrustIdentityPanel ? 'ON' : 'OFF'}</span>
                  </button>

                  <button
                    onClick={() => { if (onToggleSystemOptimizerPanel) onToggleSystemOptimizerPanel(); playSoundEffect('click', soundEnabled); }}
                    className={`w-full flex items-center justify-between px-3.5 py-2 rounded-md transition-all ${
                      showSystemOptimizerPanel
                        ? isLight
                          ? 'bg-cyan-50 text-cyan-900 border border-cyan-200 font-bold'
                          : 'bg-cyan-900/40 text-cyan-200 border border-cyan-500/30 font-bold'
                        : isLight
                        ? 'hover:bg-slate-50 text-slate-600 hover:text-slate-900'
                        : 'hover:bg-white/5 text-gray-300 hover:text-white'
                    }`}
                  >
                    <div className="flex items-center space-x-2">
                      <Cpu className="w-3.5 h-3.5 text-cyan-400" />
                      <span>SYSTEM OPTIMIZER &amp; CPU PINNING</span>
                    </div>
                    <span className={`text-[9px] font-bold px-2 py-0.5 rounded-full ${showSystemOptimizerPanel ? 'bg-cyan-600 text-white shadow-xs' : 'bg-gray-500/15 text-gray-400'}`}>{showSystemOptimizerPanel ? 'ON' : 'OFF'}</span>
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* Primary Action Toolbar */}
          <div className={`flex items-center space-x-2 border-l pl-3 ${isLight ? 'border-slate-200' : 'border-white/10'}`}>
            {/* Unified In-Memory Fast Search Button */}
            <button
              onClick={() => {
                if (onOpenUnifiedSearch) onOpenUnifiedSearch();
                playSoundEffect('click', soundEnabled);
              }}
              aria-label="Open Unified Quick Launcher (Cmd + K / Option + Space)"
              className={`p-2 rounded-md border transition-all shadow-sm flex items-center space-x-1.5 ${
                isLight
                  ? 'bg-slate-100 border-slate-200 text-slate-700 hover:bg-cyan-50 hover:border-cyan-300 hover:text-cyan-800'
                  : 'bg-[#0a0a0f] border-cyan-500/30 text-cyan-400 hover:text-cyan-200 hover:border-cyan-400'
              }`}
              title="Global Quick Launcher (Cmd + K / Option + Space)"
            >
              <Search className="w-4 h-4" />
              <span className="hidden xl:inline text-[10px] font-mono font-bold uppercase">Launcher</span>
            </button>

            {/* Side-by-Side Split View Button (Claude Desktop Style) */}
            <button
              onClick={() => {
                if (onToggleSplitView) onToggleSplitView();
                playSoundEffect('click', soundEnabled);
              }}
              aria-label="Toggle Side-by-Side Dual-Pane Split View (Cmd + Shift + S)"
              className={`p-2 rounded-md border transition-all shadow-sm flex items-center space-x-1.5 ${
                isSplitViewEnabled
                  ? isLight
                    ? 'bg-cyan-100 border-cyan-500 text-cyan-900 font-bold shadow-md'
                    : 'bg-cyan-950/80 border-cyan-400 text-cyan-200 shadow-[0_0_12px_rgba(6,182,212,0.3)]'
                  : isLight
                  ? 'bg-slate-100 border-slate-200 text-slate-700 hover:bg-cyan-50 hover:border-cyan-300'
                  : 'bg-[#0a0a0f] border-white/10 text-gray-300 hover:text-cyan-300 hover:border-cyan-500/40'
              }`}
              title="Toggle Side-by-Side Dual-Pane Workspace (Cmd + Shift + S)"
            >
              <Columns className={`w-4 h-4 ${isSplitViewEnabled ? 'text-cyan-400 animate-pulse' : ''}`} />
              <span className="hidden xl:inline text-[10px] font-mono font-bold uppercase">
                {isSplitViewEnabled ? 'Split ON' : 'Split View'}
              </span>
            </button>

            {/* Consolidated Notification Center Bell */}
            <button
              onClick={() => {
                if (onOpenNotifications) onOpenNotifications();
                playSoundEffect('click', soundEnabled);
              }}
              aria-label="Open Consolidated Notification Center"
              className={`relative p-2 rounded-md border transition-all shadow-sm flex items-center ${
                unreadNotificationCount > 0
                  ? isLight
                    ? 'bg-amber-50 border-amber-300 text-amber-800'
                    : 'bg-amber-950/50 border-amber-500/50 text-amber-300'
                  : isLight
                  ? 'bg-slate-100 border-slate-200 text-slate-600 hover:text-slate-900'
                  : 'bg-[#0a0a0f] border-white/10 text-gray-300 hover:text-cyan-300'
              }`}
              title="Consolidated Notification Center & Alert Deduplication"
            >
              <Bell className="w-4 h-4" />
              {unreadNotificationCount > 0 && (
                <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-cyan-500 text-black text-[9px] font-bold flex items-center justify-center animate-pulse">
                  {unreadNotificationCount > 9 ? '9+' : unreadNotificationCount}
                </span>
              )}
            </button>

            {/* Active AI Provider Pill Badge */}
            <button
              onClick={onOpenSettings}
              className="hidden lg:flex items-center space-x-1.5 px-3 py-1.5 rounded-md border text-[10px] font-mono transition-all hover:scale-105"
              style={{
                borderColor: isLight ? `${currentPalette.accentHex}60` : `${currentPalette.accentHex}40`,
                backgroundColor: `${currentPalette.accentHex}10`,
                color: isLight ? '#0891b2' : currentPalette.accentHex
              }}
              title="Active AI Provider & Model. Click to modify in Settings (Alt+S)"
            >
              <Sparkles className="w-3 h-3 animate-pulse" />
              <span className="font-bold uppercase">{settings?.ai?.provider || 'gemini'}</span>
              <span className="opacity-70">({settings?.ai?.model?.split('-')[0] || 'flash'})</span>
            </button>

            {/* SFX Toggle Button */}
            <button
              onClick={() => {
                const nextSound = !soundEnabled;
                setSoundEnabled(nextSound);
                playSoundEffect(nextSound ? 'confirm' : 'click', true);
              }}
              className={`flex items-center space-x-1 px-3 py-1.5 rounded-md border text-xs font-mono transition-all ${
                soundEnabled
                  ? isLight
                    ? 'bg-cyan-100 border-cyan-400 text-cyan-800 font-semibold'
                    : 'bg-cyan-950/60 border-cyan-500/40 text-cyan-300 shadow-sm'
                  : isLight
                  ? 'bg-slate-100 border-slate-200 text-slate-500 hover:text-slate-700'
                  : 'bg-[#0a0a0f] border-white/10 text-gray-500 hover:text-gray-300'
              }`}
              title={soundEnabled ? 'UI Sound Cues Active (Iron Man Soundscape)' : 'UI Sound Cues Muted'}
            >
              <Radio className={`w-3.5 h-3.5 ${soundEnabled ? 'text-cyan-500 animate-pulse' : 'text-gray-500'}`} />
              <span className="hidden md:inline text-[10px] uppercase">{soundEnabled ? 'SFX' : 'MUTED'}</span>
            </button>

            {/* Audio Mute Button (TTS Speech) */}
            <button
              onClick={() => setIsMuted(!isMuted)}
              aria-label={isMuted ? 'Unmute Text-to-Speech Output' : 'Mute Text-to-Speech Output'}
              aria-pressed={isMuted}
              className={`p-2 rounded-md border transition-all ${
                isMuted
                  ? isLight
                    ? 'bg-amber-100 border-amber-300 text-amber-700 font-semibold'
                    : 'bg-amber-950/40 border-amber-500/40 text-amber-400'
                  : isLight
                  ? 'bg-slate-100 border-slate-200 text-slate-600 hover:bg-slate-200 hover:text-slate-800'
                  : 'bg-[#0a0a0f] border-white/10 text-gray-300 hover:text-cyan-400'
              }`}
              title={isMuted ? 'Voice Audio Response Muted' : 'Voice Audio Response Active'}
            >
              {isMuted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
            </button>

            {/* AI Capabilities Command Studio Deck Button */}
            <button
              onClick={() => {
                if (onToggleAiDeck) onToggleAiDeck();
                playSoundEffect('click', soundEnabled);
              }}
              aria-label="Open J.A.R.V.I.S. AI Capabilities Command Deck"
              className={`p-2 rounded-md border transition-all shadow-sm flex items-center space-x-1.5 ${
                isAiDeckOpen
                  ? isLight
                    ? 'bg-cyan-600 border-cyan-500 text-white shadow-md'
                    : 'bg-cyan-950 border-cyan-400 text-cyan-300 shadow-[0_0_12px_rgba(6,182,212,0.4)] font-bold'
                  : isLight
                  ? 'bg-cyan-50 border-cyan-200 text-cyan-800 hover:bg-cyan-100 font-semibold'
                  : 'bg-[#0a0a0f] border-cyan-500/30 text-cyan-400 hover:text-cyan-200 hover:border-cyan-400'
              }`}
              title="AI Capabilities Deck: Omni Chat, Live Voice, Vision & Grounding (Alt + A)"
            >
              <Sparkles className={`w-4 h-4 ${isAiDeckOpen ? 'animate-spin' : 'animate-pulse text-cyan-400'}`} />
              <span className="hidden lg:inline text-[10px] font-mono font-bold uppercase">AI STUDIO</span>
            </button>

            {/* User & Developer Guide Button */}
            <button
              onClick={() => {
                if (onOpenUserGuide) onOpenUserGuide();
                playSoundEffect('click', soundEnabled);
              }}
              aria-label="Open Interactive User & Developer Guide"
              className={`p-2 rounded-md border transition-all shadow-sm flex items-center space-x-1 ${
                isLight
                  ? 'bg-cyan-100 border-cyan-300 text-cyan-800 hover:bg-cyan-200 hover:text-cyan-900 font-semibold'
                  : 'bg-cyan-950/60 border-cyan-500/40 text-cyan-300 hover:text-white hover:border-cyan-400'
              }`}
              title="Interactive User & Developer Guide Modal (Alt + G)"
            >
              <BookOpen className="w-4 h-4 text-cyan-500" />
              <span className="hidden xl:inline text-[10px] font-mono font-bold uppercase">Guide</span>
            </button>

            {/* Shortcut Guide Button */}
            <button
              onClick={() => {
                if (onOpenShortcutGuide) onOpenShortcutGuide();
                playSoundEffect('click', soundEnabled);
              }}
              aria-label="Open Keyboard Shortcut Guide"
              className={`p-2 rounded-md border transition-all shadow-sm ${
                isLight
                  ? 'bg-slate-100 border-slate-200 text-slate-600 hover:bg-slate-200 hover:text-slate-800'
                  : 'bg-[#0a0a0f] border-white/10 text-gray-300 hover:text-cyan-300 hover:border-cyan-500/40'
              }`}
              title="Overlay Shortcut Guide (Shift + /)"
            >
              <Keyboard className="w-4 h-4" />
            </button>

            {/* Settings Gear Button */}
            <button
              onClick={onOpenSettings}
              aria-label="Open System Settings and AI Configuration"
              className={`p-2 rounded-md border transition-all shadow-sm ${
                isLight
                  ? 'bg-slate-100 border-slate-200 text-slate-600 hover:bg-slate-200 hover:text-slate-800'
                  : 'bg-[#0a0a0f] border-white/10 text-gray-300 hover:text-cyan-300 hover:border-cyan-500/40'
              }`}
              title="System Settings &amp; AI Provider Configuration (Alt+S)"
            >
              <Settings className="w-4 h-4" />
            </button>

            {/* Red Button Emergency Halt */}
            <button
              onClick={onTriggerEmergencyHalt}
              aria-label={isEmergencyHalt ? 'Disengage Emergency Halt' : 'Trigger Emergency Halt Kill-Switch'}
              aria-pressed={isEmergencyHalt}
              className={`flex items-center space-x-1.5 px-3 py-1.5 rounded-md border text-xs font-mono font-semibold transition-all ${
                isEmergencyHalt
                  ? 'bg-red-600 text-white border-red-400 animate-pulse'
                  : isLight
                  ? 'bg-red-50 hover:bg-red-100 text-red-700 border-red-200'
                  : 'bg-red-950/60 hover:bg-red-900 text-red-300 border-red-800/60'
              }`}
              title="Immediate Kill-Switch: Halts all active sub-agents and clears OS/Browser queues"
            >
              <AlertTriangle className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">{isEmergencyHalt ? 'HALTED' : 'HALT'}</span>
            </button>
          </div>
        </div>
      </div>
    </header>
  );
};

