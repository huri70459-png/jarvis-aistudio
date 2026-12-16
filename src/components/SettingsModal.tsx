import React, { useState, useEffect, useRef } from 'react';
import {
  JarvisSettings,
  AIProvider,
  ColorPalette,
  ThemeMode,
  HotkeyConfig
} from '../types';
import {
  AI_PROVIDERS,
  COLOR_PALETTES,
  DEFAULT_JARVIS_SETTINGS,
  exportConfigFile,
  validateAndImportConfig
} from '../utils/settingsManager';
import {
  Settings,
  Cpu,
  Palette,
  Mic,
  Keyboard,
  Power,
  FileCode,
  Check,
  RefreshCw,
  Download,
  Upload,
  Copy,
  Volume2,
  VolumeX,
  X,
  Sliders,
  Sparkles,
  Shield,
  Zap,
  Globe,
  Radio,
  Layers,
  AlertCircle,
  Wand2
} from 'lucide-react';
import { playSoundEffect } from '../utils/soundEffects';
import { useThemeStore, type PaletteId } from '../stores/themeStore';

interface SettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  settings: JarvisSettings;
  onUpdateSettings: (newSettings: JarvisSettings) => void;
  onTestVoice: (text: string) => void;
  availableVoices: SpeechSynthesisVoice[];
}

export const SettingsModal: React.FC<SettingsModalProps> = ({
  isOpen,
  onClose,
  settings,
  onUpdateSettings,
  onTestVoice,
  availableVoices
}) => {
  const [activeTab, setActiveTab] = useState<'AI' | 'THEME' | 'VOICE' | 'HOTKEYS' | 'TOOLBOX' | 'STARTUP' | 'CONFIG'>('AI');
  const [recordingHotkeyField, setRecordingHotkeyField] = useState<keyof HotkeyConfig | null>(null);
  const [copiedJson, setCopiedJson] = useState(false);
  const [importStatus, setImportStatus] = useState<{ message: string; type: 'success' | 'error' } | null>(null);
  const [showResetConfirm, setShowResetConfirm] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const dialogRef = useRef<HTMLDivElement>(null);
  const previousFocusRef = useRef<HTMLElement | null>(null);

  // Focus first control on open, restore trigger focus on close
  useEffect(() => {
    if (isOpen) {
      previousFocusRef.current = document.activeElement as HTMLElement | null;
      const timer = setTimeout(() => {
        const firstFocusable = dialogRef.current?.querySelector<HTMLElement>(
          'input:not([disabled]):not([type="hidden"]), select:not([disabled]), button:not([disabled]), [tabindex]:not([tabindex="-1"])',
        );
        firstFocusable?.focus();
      }, 40);
      return () => clearTimeout(timer);
    } else if (previousFocusRef.current) {
      previousFocusRef.current.focus();
      previousFocusRef.current = null;
    }
  }, [isOpen]);

  // Focus trap + hotkey recording handler
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (recordingHotkeyField) {
        e.preventDefault();
        e.stopPropagation();
        e.stopImmediatePropagation();

        if (e.key === 'Escape') {
          setRecordingHotkeyField(null);
          return;
        }

        let combo = '';
        if (e.ctrlKey) combo += 'Ctrl+';
        if (e.altKey) combo += 'Alt+';
        if (e.shiftKey) combo += 'Shift+';
        if (e.metaKey) combo += 'Meta+';

        let keyName = e.key;
        if (keyName === ' ') keyName = 'Space';
        else if (keyName === 'Control' || keyName === 'Alt' || keyName === 'Shift' || keyName === 'Meta') {
          return; // wait for actual key
        } else if (keyName.length === 1) {
          keyName = keyName.toUpperCase();
        }

        combo += keyName;

        const updatedHotkeys = {
          ...settings.hotkeys,
          [recordingHotkeyField]: combo
        };

        onUpdateSettings({
          ...settings,
          hotkeys: updatedHotkeys
        });

        playSoundEffect('confirm', settings.startup.soundEffectsEnabled);
        setRecordingHotkeyField(null);
        return;
      }

      if (e.key === 'Tab' && isOpen && dialogRef.current) {
        const focusables = Array.from(
          dialogRef.current.querySelectorAll<HTMLElement>(
            'button:not([disabled]), [href], input:not([disabled]):not([type="hidden"]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])',
          ),
        ).filter((el) => el.offsetParent !== null);
        if (focusables.length === 0) {
          e.preventDefault();
          return;
        }
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        if (e.shiftKey) {
          if (document.activeElement === first || !dialogRef.current.contains(document.activeElement)) {
            e.preventDefault();
            last.focus();
          }
        } else if (document.activeElement === last || !dialogRef.current.contains(document.activeElement)) {
          e.preventDefault();
          first.focus();
        }
      }
    };

    if (isOpen) {
      window.addEventListener('keydown', handleKeyDown, { capture: true, passive: false });
    }
    return () => {
      window.removeEventListener('keydown', handleKeyDown, { capture: true });
    };
  }, [isOpen, recordingHotkeyField, settings, onUpdateSettings]);

  if (!isOpen) return null;

  const currentProvider = AI_PROVIDERS.find((p) => p.id === settings.ai.provider) || AI_PROVIDERS[0];
  const currentPalette = COLOR_PALETTES[settings.theme.palette] || COLOR_PALETTES.cyan;

  const handleProviderChange = (providerId: AIProvider) => {
    const provider = AI_PROVIDERS.find((p) => p.id === providerId);
    if (!provider) return;

    onUpdateSettings({
      ...settings,
      ai: {
        ...settings.ai,
        provider: providerId,
        model: provider.defaultModel
      }
    });
    playSoundEffect('click', settings.startup.soundEffectsEnabled);
  };

  const handleImportFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const content = event.target?.result as string;
      const result = validateAndImportConfig(content);
      if (result.success && result.settings) {
        onUpdateSettings(result.settings);
        setImportStatus({ message: 'Configuration successfully imported from config.json!', type: 'success' });
        playSoundEffect('confirm', result.settings.startup.soundEffectsEnabled);
      } else {
        setImportStatus({ message: result.error || 'Failed to import configuration file.', type: 'error' });
        playSoundEffect('security_alert', settings.startup.soundEffectsEnabled);
      }
      setTimeout(() => setImportStatus(null), 5000);
    };
    reader.readAsText(file);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleCopyJson = () => {
    navigator.clipboard.writeText(JSON.stringify(settings, null, 2));
    setCopiedJson(true);
    playSoundEffect('click', settings.startup.soundEffectsEnabled);
    setTimeout(() => setCopiedJson(false), 2000);
  };

  const handleResetDefaults = () => {
    onUpdateSettings(DEFAULT_JARVIS_SETTINGS);
    setShowResetConfirm(false);
    playSoundEffect('reexecute', true);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-black/80 backdrop-blur-md animate-in fade-in duration-200"
      onClick={onClose}
    >
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-label="JARVIS System Configuration"
        onClick={(e) => e.stopPropagation()}
        className="bg-[#08080c] border border-cyan-500/40 rounded-sm w-full max-w-4xl max-h-[90vh] shadow-[0_0_50px_rgba(34,211,238,0.2)] flex flex-col overflow-hidden text-gray-200 font-sans"
        style={{
          boxShadow: `0 0 50px ${currentPalette.accentHex}25`
        }}
      >
        {/* Modal Header Bar */}
        <div className="px-5 py-4 bg-[#0a0a0f] border-b border-white/10 flex items-center justify-between shrink-0">
          <div className="flex items-center space-x-3">
            <div
              className="w-8 h-8 rounded-sm bg-[#050508] border flex items-center justify-center"
              style={{
                borderColor: `${currentPalette.accentHex}60`,
                color: currentPalette.accentHex
              }}
            >
              <Settings className="w-4 h-4 animate-spin-slow" aria-hidden="true" />
            </div>
            <div>
              <div className="flex items-center space-x-2">
                <h2 className="text-sm sm:text-base font-bold font-mono tracking-wider uppercase text-white">
                  JARVIS System Configuration
                </h2>
                <span className="text-[10px] font-mono px-2 py-0.5 rounded-sm bg-emerald-950 text-emerald-300 border border-emerald-500/30">
                  config.json active
                </span>
              </div>
              <p className="text-[11px] text-gray-400 font-sans">
                Customize AI reasoning engines, UI themes, voice telemetry, hotkeys, and boot lifecycle
              </p>
            </div>
          </div>

          <div className="flex items-center space-x-2">
            <button
              type="button"
              onClick={() => exportConfigFile(settings)}
              className="hidden sm:flex items-center space-x-1 px-2.5 py-1.5 rounded-sm bg-[#050508] hover:bg-cyan-950/40 border border-cyan-500/30 text-cyan-300 text-xs font-mono transition-all"
              title="Download current settings as config.json"
            >
              <Download className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Export config.json</span>
            </button>

            <button
              type="button"
              aria-label="Close Settings"
              onClick={onClose}
              className="p-1.5 rounded-sm bg-[#050508] hover:bg-red-950/40 border border-white/10 hover:border-red-500/40 text-gray-400 hover:text-red-300 transition-all"
              title="Close Settings (Esc)"
            >
              <X className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>
        </div>

        {/* Tab Navigation Ribbon */}
        <div role="tablist" aria-label="Configuration sections" className="flex items-center space-x-1 px-4 py-2 bg-[#050508] border-b border-white/5 font-mono text-xs overflow-x-auto shrink-0">
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'AI'}
            onClick={() => setActiveTab('AI')}
            className={`flex items-center space-x-1.5 px-3 py-1.5 rounded-sm transition-all whitespace-nowrap ${
              activeTab === 'AI'
                ? 'bg-cyan-950 text-cyan-300 border border-cyan-500/50 font-bold shadow-[0_0_10px_rgba(34,211,238,0.2)]'
                : 'text-gray-400 hover:text-gray-200'
            }`}
          >
            <Cpu className="w-3.5 h-3.5 text-cyan-400" aria-hidden="true" />
            <span>AI Provider</span>
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'THEME'}
            onClick={() => setActiveTab('THEME')}
            className={`flex items-center space-x-1.5 px-3 py-1.5 rounded-sm transition-all whitespace-nowrap ${
              activeTab === 'THEME'
                ? 'bg-cyan-950 text-cyan-300 border border-cyan-500/50 font-bold shadow-[0_0_10px_rgba(34,211,238,0.2)]'
                : 'text-gray-400 hover:text-gray-200'
            }`}
          >
            <Palette className="w-3.5 h-3.5 text-cyan-400" aria-hidden="true" />
            <span>Theme &amp; Colors</span>
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'VOICE'}
            onClick={() => setActiveTab('VOICE')}
            className={`flex items-center space-x-1.5 px-3 py-1.5 rounded-sm transition-all whitespace-nowrap ${
              activeTab === 'VOICE'
                ? 'bg-cyan-950 text-cyan-300 border border-cyan-500/50 font-bold shadow-[0_0_10px_rgba(34,211,238,0.2)]'
                : 'text-gray-400 hover:text-gray-200'
            }`}
          >
            <Mic className="w-3.5 h-3.5 text-cyan-400" aria-hidden="true" />
            <span>Voice &amp; Audio</span>
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'HOTKEYS'}
            onClick={() => setActiveTab('HOTKEYS')}
            className={`flex items-center space-x-1.5 px-3 py-1.5 rounded-sm transition-all whitespace-nowrap ${
              activeTab === 'HOTKEYS'
                ? 'bg-cyan-950 text-cyan-300 border border-cyan-500/50 font-bold shadow-[0_0_10px_rgba(34,211,238,0.2)]'
                : 'text-gray-400 hover:text-gray-200'
            }`}
          >
            <Keyboard className="w-3.5 h-3.5 text-cyan-400" aria-hidden="true" />
            <span>Hotkeys &amp; Controls</span>
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'TOOLBOX'}
            onClick={() => setActiveTab('TOOLBOX')}
            className={`flex items-center space-x-1.5 px-3 py-1.5 rounded-sm transition-all whitespace-nowrap ${
              activeTab === 'TOOLBOX'
                ? 'bg-cyan-950 text-cyan-300 border border-cyan-500/50 font-bold shadow-[0_0_10px_rgba(34,211,238,0.2)]'
                : 'text-gray-400 hover:text-gray-200'
            }`}
          >
            <Wand2 className="w-3.5 h-3.5 text-cyan-400" aria-hidden="true" />
            <span>Advanced Toolbox</span>
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'STARTUP'}
            onClick={() => setActiveTab('STARTUP')}
            className={`flex items-center space-x-1.5 px-3 py-1.5 rounded-sm transition-all whitespace-nowrap ${
              activeTab === 'STARTUP'
                ? 'bg-cyan-950 text-cyan-300 border border-cyan-500/50 font-bold shadow-[0_0_10px_rgba(34,211,238,0.2)]'
                : 'text-gray-400 hover:text-gray-200'
            }`}
          >
            <Power className="w-3.5 h-3.5 text-cyan-400" aria-hidden="true" />
            <span>Startup &amp; System</span>
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'CONFIG'}
            onClick={() => setActiveTab('CONFIG')}
            className={`flex items-center space-x-1.5 px-3 py-1.5 rounded-sm transition-all whitespace-nowrap ${
              activeTab === 'CONFIG'
                ? 'bg-cyan-950 text-cyan-300 border border-cyan-500/50 font-bold shadow-[0_0_10px_rgba(34,211,238,0.2)]'
                : 'text-gray-400 hover:text-gray-200'
            }`}
          >
            <FileCode className="w-3.5 h-3.5 text-cyan-400" aria-hidden="true" />
            <span>config.json Sync</span>
          </button>
        </div>

        {/* Tab Content Area */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-6">
          {/* ========================================================================= */}
          {/* TAB 1: AI PROVIDER & MODEL SELECTION */}
          {/* ========================================================================= */}
          {activeTab === 'AI' && (
            <div className="space-y-6 font-sans">
              {/* Provider Selection Card */}
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-mono font-bold uppercase tracking-wider text-cyan-400 flex items-center space-x-2">
                    <Cpu className="w-4 h-4 text-cyan-400" />
                    <span>Select Primary AI Reasoning Provider</span>
                  </label>
                  <span className="text-[11px] font-mono text-gray-400">
                    Active: <strong className="text-white">{currentProvider.name}</strong>
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
                  {AI_PROVIDERS.map((prov) => {
                    const isSelected = settings.ai.provider === prov.id;
                    return (
                      <button
                        key={prov.id}
                        type="button"
                        onClick={() => handleProviderChange(prov.id)}
                        className={`p-3 rounded-sm border text-left transition-all ${
                          isSelected
                            ? 'bg-cyan-950/80 border-cyan-400 shadow-[0_0_15px_rgba(34,211,238,0.2)] ring-1 ring-cyan-400'
                            : 'bg-[#050508] border-white/10 hover:border-white/20 hover:bg-[#0a0a0f]'
                        }`}
                      >
                        <div className="flex items-center justify-between mb-1">
                          <span className="font-mono font-bold text-xs text-white">{prov.name.split(' ')[0]}</span>
                          {isSelected ? (
                            <span className="w-2 h-2 rounded-full bg-cyan-400 shadow-[0_0_6px_rgba(34,211,238,1)]" />
                          ) : (
                            <span className="w-2 h-2 rounded-full bg-gray-700" />
                          )}
                        </div>
                        <p className="text-[11px] text-gray-300 leading-relaxed font-sans">{prov.tagline}</p>
                        <div className="mt-2 flex items-center justify-between text-[10px] font-mono text-gray-400 pt-1 border-t border-white/5">
                          <span>{prov.models.length} models</span>
                          <span className={prov.badgeColor}>{prov.defaultModel}</span>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Model Dropdown & Specs */}
              <div className="bg-[#050508] border border-white/10 rounded-sm p-4 space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="text-xs font-mono font-bold uppercase tracking-wider text-gray-300 block">
                      Active Model for {currentProvider.name}
                    </label>
                    <select
                      value={settings.ai.model}
                      onChange={(e) => {
                        onUpdateSettings({
                          ...settings,
                          ai: { ...settings.ai, model: e.target.value }
                        });
                        playSoundEffect('click', settings.startup.soundEffectsEnabled);
                      }}
                      className="w-full bg-[#0a0a0f] border border-cyan-500/30 rounded-sm px-3 py-2 text-xs font-mono text-cyan-300 focus:outline-none focus:border-cyan-400"
                    >
                      {currentProvider.models.map((m) => (
                        <option key={m.id} value={m.id} className="bg-[#08080c] text-white">
                          {m.name} ({m.contextWindow})
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-xs font-mono font-bold uppercase tracking-wider text-gray-300 block">
                      System Persona &amp; Tone Preset
                    </label>
                    <select
                      value={settings.ai.systemPromptPreset}
                      onChange={(e) => {
                        onUpdateSettings({
                          ...settings,
                          ai: { ...settings.ai, systemPromptPreset: e.target.value as any }
                        });
                        playSoundEffect('click', settings.startup.soundEffectsEnabled);
                      }}
                      className="w-full bg-[#0a0a0f] border border-white/10 rounded-sm px-3 py-2 text-xs font-mono text-gray-200 focus:outline-none focus:border-cyan-400"
                    >
                      <option value="jarvis_standard">JARVIS Standard (Polite British Butler &amp; Engineer)</option>
                      <option value="jarvis_concise">JARVIS Concise (Tactical Short Responses)</option>
                      <option value="stark_playful">Tony Stark Persona (High-Tech &amp; Witty)</option>
                      <option value="enterprise_strict">Enterprise Strict (Formal JSON &amp; Audit Logs)</option>
                    </select>
                  </div>
                </div>

                {/* Selected Model Details Box */}
                {(() => {
                  const selectedModelInfo = currentProvider.models.find((m) => m.id === settings.ai.model) || currentProvider.models[0];
                  return (
                    <div className="bg-[#0a0a0f] border border-white/5 rounded-sm p-3 font-mono text-xs space-y-2">
                      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/5 pb-2">
                        <div className="flex items-center space-x-2">
                          <Sparkles className="w-3.5 h-3.5 text-cyan-400" />
                          <span className="font-bold text-white">{selectedModelInfo.name}</span>
                        </div>
                        <div className="flex items-center space-x-2 text-[10px]">
                          <span className="bg-cyan-950 text-cyan-300 border border-cyan-500/30 px-2 py-0.5 rounded">
                            Context: {selectedModelInfo.contextWindow}
                          </span>
                          <span className="bg-emerald-950 text-emerald-300 border border-emerald-500/30 px-2 py-0.5 rounded">
                            Latency: {selectedModelInfo.latencyTier}
                          </span>
                        </div>
                      </div>
                      <p className="text-[11px] text-gray-300 font-sans leading-relaxed">{selectedModelInfo.description}</p>
                    </div>
                  );
                })()}

                {/* Advanced Sliders: Temperature, Max Tokens, Reasoning */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2 border-t border-white/5">
                  <div className="space-y-1.5">
                    <div className="flex justify-between text-xs font-mono">
                      <span className="text-gray-400">Temperature</span>
                      <span className="text-cyan-400 font-bold">{settings.ai.temperature.toFixed(2)}</span>
                    </div>
                    <input
                      type="range"
                      min="0.0"
                      max="1.0"
                      step="0.05"
                      value={settings.ai.temperature}
                      onChange={(e) =>
                        onUpdateSettings({
                          ...settings,
                          ai: { ...settings.ai, temperature: parseFloat(e.target.value) }
                        })
                      }
                      className="w-full accent-cyan-400"
                    />
                    <div className="flex justify-between text-[10px] text-gray-500 font-mono">
                      <span>Exact / Deterministic (0.0)</span>
                      <span>Creative (1.0)</span>
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <div className="flex justify-between text-xs font-mono">
                      <span className="text-gray-400">Max Tokens</span>
                      <span className="text-cyan-400 font-bold">{settings.ai.maxTokens}</span>
                    </div>
                    <select
                      value={settings.ai.maxTokens}
                      onChange={(e) =>
                        onUpdateSettings({
                          ...settings,
                          ai: { ...settings.ai, maxTokens: parseInt(e.target.value, 10) }
                        })
                      }
                      className="w-full bg-[#0a0a0f] border border-white/10 rounded-sm px-2.5 py-1.5 text-xs font-mono text-gray-200"
                    >
                      <option value="1024">1,024 Tokens (Fastest)</option>
                      <option value="2048">2,048 Tokens</option>
                      <option value="4096">4,096 Tokens (Balanced)</option>
                      <option value="8192">8,192 Tokens (Deep Analysis)</option>
                    </select>
                  </div>

                  <div className="space-y-1.5">
                    <div className="flex justify-between text-xs font-mono">
                      <span className="text-gray-400">Reasoning Effort</span>
                      <span className="text-purple-400 font-bold uppercase">{settings.ai.reasoningEffort}</span>
                    </div>
                    <select
                      value={settings.ai.reasoningEffort}
                      onChange={(e) =>
                        onUpdateSettings({
                          ...settings,
                          ai: { ...settings.ai, reasoningEffort: e.target.value as any }
                        })
                      }
                      className="w-full bg-[#0a0a0f] border border-white/10 rounded-sm px-2.5 py-1.5 text-xs font-mono text-purple-300"
                    >
                      <option value="off">Disabled (Direct Stream)</option>
                      <option value="low">Low (1-2 Reasoning Cycles)</option>
                      <option value="medium">Medium (Standard Chain of Thought)</option>
                      <option value="high">High (Deep CoT &amp; Verification)</option>
                    </select>
                  </div>
                </div>

                {/* Local Endpoint Override for Ollama */}
                {settings.ai.provider === 'ollama' && (
                  <div className="p-3 bg-amber-950/20 border border-amber-500/30 rounded-sm space-y-2">
                    <label className="text-xs font-mono font-bold text-amber-300 uppercase tracking-wider block">
                      Local Ollama / vLLM Server Base URL
                    </label>
                    <input
                      type="text"
                      value={settings.ai.localEndpointUrl || 'http://localhost:11434'}
                      onChange={(e) =>
                        onUpdateSettings({
                          ...settings,
                          ai: { ...settings.ai, localEndpointUrl: e.target.value }
                        })
                      }
                      placeholder="http://localhost:11434"
                      className="w-full bg-[#0a0a0f] border border-amber-500/40 rounded-sm px-3 py-2 text-xs font-mono text-white placeholder-gray-500 focus:outline-none"
                    />
                    <p className="text-[10px] text-gray-400 font-mono">
                      Must expose an OpenAI-compatible /v1/chat/completions endpoint on localhost or local network.
                    </p>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* ========================================================================= */}
          {/* TAB 2: THEME & COLOR PALETTES */}
          {/* ========================================================================= */}
          {activeTab === 'THEME' && (
            <div className="space-y-6 font-sans">
              {/* Theme Mode Switcher */}
              <div className="bg-[#050508] border border-white/10 rounded-sm p-4 space-y-3">
                <label className="text-xs font-mono font-bold uppercase tracking-wider text-cyan-400 block">
                  Color Mode &amp; Contrast Archetype
                </label>
                <div className="grid grid-cols-3 gap-3">
                  <button
                    type="button"
                    onClick={() => {
                      onUpdateSettings({
                        ...settings,
                        theme: { ...settings.theme, mode: 'dark' }
                      });
                      playSoundEffect('click', settings.startup.soundEffectsEnabled);
                    }}
                    className={`p-3 rounded-sm border text-left font-mono text-xs transition-all ${
                      settings.theme.mode === 'dark'
                        ? 'bg-cyan-950/80 border-cyan-400 ring-1 ring-cyan-400'
                        : 'bg-[#0a0a0f] border-white/10 hover:border-white/20'
                    }`}
                  >
                    <div className="flex items-center justify-between mb-1">
                      <span className="font-bold text-white">Stark Dark Mode</span>
                      <span className="w-3 h-3 rounded-full bg-[#050508] border border-cyan-400" />
                    </div>
                    <p className="text-[11px] text-gray-400 font-sans">Deep dark canvas with holographic HUD glows.</p>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      onUpdateSettings({
                        ...settings,
                        theme: { ...settings.theme, mode: 'light' }
                      });
                      playSoundEffect('click', settings.startup.soundEffectsEnabled);
                    }}
                    className={`p-3 rounded-sm border text-left font-mono text-xs transition-all ${
                      settings.theme.mode === 'light'
                        ? 'bg-cyan-950/80 border-cyan-400 ring-1 ring-cyan-400'
                        : 'bg-[#0a0a0f] border-white/10 hover:border-white/20'
                    }`}
                  >
                    <div className="flex items-center justify-between mb-1">
                      <span className="font-bold text-white">Refined Light Mode</span>
                      <span className="w-3 h-3 rounded-full bg-slate-200 border border-slate-400" />
                    </div>
                    <p className="text-[11px] text-gray-400 font-sans">High-contrast light canvas for daylight legibility.</p>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      onUpdateSettings({
                        ...settings,
                        theme: { ...settings.theme, mode: 'amoled' }
                      });
                      playSoundEffect('click', settings.startup.soundEffectsEnabled);
                    }}
                    className={`p-3 rounded-sm border text-left font-mono text-xs transition-all ${
                      settings.theme.mode === 'amoled'
                        ? 'bg-cyan-950/80 border-cyan-400 ring-1 ring-cyan-400'
                        : 'bg-[#0a0a0f] border-white/10 hover:border-white/20'
                    }`}
                  >
                    <div className="flex items-center justify-between mb-1">
                      <span className="font-bold text-white">AMOLED Black</span>
                      <span className="w-3 h-3 rounded-full bg-black border border-white/40" />
                    </div>
                    <p className="text-[11px] text-gray-400 font-sans">Pure #000000 black for maximum battery &amp; contrast.</p>
                  </button>
                </div>
              </div>

              {/* Color Palettes Picker */}
              <div className="space-y-3">
                <label className="text-xs font-mono font-bold uppercase tracking-wider text-cyan-400 block">
                  Holographic Color Palette (Live Swatches)
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                  {(Object.keys(COLOR_PALETTES) as ColorPalette[]).map((paletteKey) => {
                    const pal = COLOR_PALETTES[paletteKey];
                    const isSelected = settings.theme.palette === paletteKey;

                    return (
                      <button
                        key={paletteKey}
                        type="button"
                        onClick={() => {
                          useThemeStore.getState().setTone(paletteKey as PaletteId);
                          onUpdateSettings({
                            ...settings,
                            theme: { ...settings.theme, palette: paletteKey }
                          });
                          playSoundEffect('click', settings.startup.soundEffectsEnabled);
                        }}
                        className={`p-3.5 rounded-sm border text-left transition-all ${
                          isSelected
                            ? 'bg-[#0a0a0f] border-2 shadow-lg ring-1 scale-102 z-10'
                            : 'bg-[#050508] border-white/10 hover:border-white/30 hover:bg-[#0a0a0f]'
                        }`}
                        style={{
                          borderColor: isSelected ? pal.accentHex : undefined
                        }}
                      >
                        <div className="flex items-center justify-between mb-2">
                          <div className="flex items-center space-x-2">
                            <div
                              className="w-4 h-4 rounded-full shadow-[0_0_8px_rgba(255,255,255,0.4)]"
                              style={{ backgroundColor: pal.accentHex }}
                            />
                            <span className="font-mono font-bold text-xs text-white">{pal.name}</span>
                          </div>
                          {isSelected && (
                            <span
                              className="text-[9px] font-mono font-bold px-1.5 py-0.2 rounded border"
                              style={{
                                color: pal.accentHex,
                                borderColor: `${pal.accentHex}80`,
                                backgroundColor: `${pal.accentHex}15`
                              }}
                            >
                              SELECTED
                            </span>
                          )}
                        </div>

                        <p className="text-[11px] text-gray-300 font-sans leading-relaxed">{pal.description}</p>

                        {/* Visual mini-swatch preview bar */}
                        <div className="mt-3 flex items-center space-x-1.5 pt-2 border-t border-white/5">
                          <span
                            className="h-1.5 flex-1 rounded-full"
                            style={{ backgroundColor: pal.accentHex }}
                          />
                          <span
                            className="h-1.5 flex-1 rounded-full opacity-60"
                            style={{ backgroundColor: pal.secondaryHex }}
                          />
                          <span className="h-1.5 flex-1 rounded-full bg-white/10" />
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Visual Effects & Animation Toggles */}
              <div className="bg-[#050508] border border-white/10 rounded-sm p-4 space-y-3 font-mono text-xs">
                <span className="font-bold text-gray-200 block uppercase tracking-wider">
                  Visual FX &amp; Rendering Fidelity
                </span>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <label className="flex items-center justify-between p-2.5 rounded bg-[#0a0a0f] border border-white/5 cursor-pointer">
                    <span className="text-gray-300">Glow Intensity:</span>
                    <select
                      value={settings.theme.glowIntensity}
                      onChange={(e) =>
                        onUpdateSettings({
                          ...settings,
                          theme: { ...settings.theme, glowIntensity: e.target.value as any }
                        })
                      }
                      className="bg-[#050508] border border-white/10 rounded px-2 py-1 text-cyan-300 text-xs font-mono"
                    >
                      <option value="high">High (Maximum)</option>
                      <option value="balanced">Balanced</option>
                      <option value="low">Minimal (Low Power)</option>
                    </select>
                  </label>

                  <label className="flex items-center justify-between p-2.5 rounded bg-[#0a0a0f] border border-white/5 cursor-pointer">
                    <span className="text-gray-300">Background Grid:</span>
                    <select
                      value={settings.theme.backgroundGrid}
                      onChange={(e) =>
                        onUpdateSettings({
                          ...settings,
                          theme: { ...settings.theme, backgroundGrid: e.target.value as any }
                        })
                      }
                      className="bg-[#050508] border border-white/10 rounded px-2 py-1 text-cyan-300 text-xs font-mono"
                    >
                      <option value="animated">Animated Flux</option>
                      <option value="static">Static Orthogonal</option>
                      <option value="none">Disabled</option>
                    </select>
                  </label>

                  <label className="flex items-center justify-between p-2.5 rounded bg-[#0a0a0f] border border-white/5 cursor-pointer">
                    <span className="text-gray-300">Arc Reactor Pulse:</span>
                    <input
                      type="checkbox"
                      checked={settings.theme.arcReactorPulsing}
                      onChange={(e) =>
                        onUpdateSettings({
                          ...settings,
                          theme: { ...settings.theme, arcReactorPulsing: e.target.checked }
                        })
                      }
                      className="accent-cyan-400 w-4 h-4"
                    />
                  </label>
                </div>
              </div>
            </div>
          )}

          {/* ========================================================================= */}
          {/* TAB 3: VOICE & AUDIO SETTINGS */}
          {/* ========================================================================= */}
          {activeTab === 'VOICE' && (
            <div className="space-y-6 font-sans">
              <div className="bg-[#050508] border border-white/10 rounded-sm p-4 space-y-4">
                <div className="flex items-center justify-between border-b border-white/5 pb-3">
                  <div className="flex items-center space-x-2">
                    <Mic className="w-4 h-4 text-cyan-400" />
                    <div>
                      <span className="text-xs font-mono font-bold uppercase text-white block">
                        Microphone &amp; Voice Input Capture
                      </span>
                      <span className="text-[11px] text-gray-400">
                        Enable real-time Web Speech / Deepgram STT stream
                      </span>
                    </div>
                  </div>
                  <input
                    type="checkbox"
                    checked={settings.voice.voiceInputEnabled}
                    onChange={(e) => {
                      onUpdateSettings({
                        ...settings,
                        voice: { ...settings.voice, voiceInputEnabled: e.target.checked }
                      });
                      playSoundEffect('click', settings.startup.soundEffectsEnabled);
                    }}
                    className="w-5 h-5 accent-cyan-400 cursor-pointer"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="text-xs font-mono font-bold text-gray-300 block">STT Pipeline Engine</label>
                    <select
                      value={settings.voice.sttEngine}
                      onChange={(e) =>
                        onUpdateSettings({
                          ...settings,
                          voice: { ...settings.voice, sttEngine: e.target.value as any }
                        })
                      }
                      className="w-full bg-[#0a0a0f] border border-white/10 rounded px-3 py-2 text-xs font-mono text-cyan-300"
                    >
                      <option value="deepgram">Deepgram Nova-2 (WebSocket Duplex &lt; 180ms)</option>
                      <option value="whisper_local">Whisper.cpp (On-Device Local WASM)</option>
                      <option value="web_speech">Web Speech API (Browser Native)</option>
                    </select>
                  </div>

                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between">
                      <label className="text-xs font-mono font-bold text-gray-300">
                        Wake-Word ("Jarvis") Listener
                      </label>
                      <input
                        type="checkbox"
                        checked={settings.voice.wakeWordEnabled}
                        onChange={(e) => {
                          onUpdateSettings({
                            ...settings,
                            voice: { ...settings.voice, wakeWordEnabled: e.target.checked }
                          });
                          playSoundEffect('click', settings.startup.soundEffectsEnabled);
                        }}
                        className="w-4 h-4 accent-cyan-400 cursor-pointer"
                      />
                    </div>
                    <div className="flex justify-between text-[11px] font-mono text-gray-400">
                      <span>Sensitivity Threshold</span>
                      <span className="text-cyan-400 font-bold">{Math.round(settings.voice.wakeWordSensitivity * 100)}%</span>
                    </div>
                    <input
                      type="range"
                      min="0.1"
                      max="1.0"
                      step="0.05"
                      disabled={!settings.voice.wakeWordEnabled}
                      value={settings.voice.wakeWordSensitivity}
                      onChange={(e) =>
                        onUpdateSettings({
                          ...settings,
                          voice: { ...settings.voice, wakeWordSensitivity: parseFloat(e.target.value) }
                        })
                      }
                      className="w-full accent-cyan-400 disabled:opacity-40"
                    />
                  </div>
                </div>
              </div>

              {/* Text-To-Speech Synthesis Controls */}
              <div className="bg-[#050508] border border-white/10 rounded-sm p-4 space-y-4">
                <div className="flex items-center justify-between border-b border-white/5 pb-3">
                  <div className="flex items-center space-x-2">
                    <Volume2 className="w-4 h-4 text-cyan-400" />
                    <div>
                      <span className="text-xs font-mono font-bold uppercase text-white block">
                        JARVIS Spoken Audio Response (TTS)
                      </span>
                      <span className="text-[11px] text-gray-400">
                        Synthesizes natural British spoken responses after task completion
                      </span>
                    </div>
                  </div>
                  <input
                    type="checkbox"
                    checked={settings.voice.ttsEnabled}
                    onChange={(e) => {
                      onUpdateSettings({
                        ...settings,
                        voice: { ...settings.voice, ttsEnabled: e.target.checked }
                      });
                      playSoundEffect('click', settings.startup.soundEffectsEnabled);
                    }}
                    className="w-5 h-5 accent-cyan-400 cursor-pointer"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div className="space-y-1.5 sm:col-span-1">
                    <label className="text-xs font-mono font-bold text-gray-300 block">Speech Voice</label>
                    <select
                      value={settings.voice.speechVoice}
                      onChange={(e) =>
                        onUpdateSettings({
                          ...settings,
                          voice: { ...settings.voice, speechVoice: e.target.value }
                        })
                      }
                      className="w-full bg-[#0a0a0f] border border-white/10 rounded px-2.5 py-2 text-xs font-mono text-gray-200"
                    >
                      <option value="British English Male (Jarvis)">British English Male (Jarvis)</option>
                      <option value="Friday (Modern AI Female)">Friday (Modern AI Female)</option>
                      {availableVoices.map((v, i) => (
                        <option key={i} value={v.name}>
                          {v.name} ({v.lang})
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="space-y-1.5">
                    <div className="flex justify-between text-xs font-mono">
                      <span className="text-gray-300">Speech Rate</span>
                      <span className="text-cyan-400 font-bold">{settings.voice.speechRate.toFixed(2)}x</span>
                    </div>
                    <input
                      type="range"
                      min="0.75"
                      max="1.5"
                      step="0.05"
                      value={settings.voice.speechRate}
                      onChange={(e) =>
                        onUpdateSettings({
                          ...settings,
                          voice: { ...settings.voice, speechRate: parseFloat(e.target.value) }
                        })
                      }
                      className="w-full accent-cyan-400"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <div className="flex justify-between text-xs font-mono">
                      <span className="text-gray-300">Speech Pitch</span>
                      <span className="text-cyan-400 font-bold">{settings.voice.speechPitch.toFixed(2)}</span>
                    </div>
                    <input
                      type="range"
                      min="0.8"
                      max="1.3"
                      step="0.05"
                      value={settings.voice.speechPitch}
                      onChange={(e) =>
                        onUpdateSettings({
                          ...settings,
                          voice: { ...settings.voice, speechPitch: parseFloat(e.target.value) }
                        })
                      }
                      className="w-full accent-cyan-400"
                    />
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
                  <button
                    type="button"
                    onClick={() => onTestVoice('All systems nominal, sir. I am fully operational and awaiting your command.')}
                    className="flex items-center space-x-1.5 px-3 py-1.5 bg-cyan-950/60 hover:bg-cyan-900 border border-cyan-500/40 text-cyan-300 rounded text-xs font-mono transition-all"
                  >
                    <Volume2 className="w-3.5 h-3.5 text-cyan-400" />
                    <span>Test JARVIS Audio Voice Output</span>
                  </button>

                  <label className="flex items-center space-x-2 text-xs font-mono text-gray-300 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={settings.voice.autoSpeakResponses}
                      onChange={(e) =>
                        onUpdateSettings({
                          ...settings,
                          voice: { ...settings.voice, autoSpeakResponses: e.target.checked }
                        })
                      }
                      className="accent-cyan-400"
                    />
                    <span>Auto-speak command results</span>
                  </label>
                </div>
              </div>

              {/* MVP 1: Edge Voice Perception & Full-Duplex Barge-In Pipeline */}
              <div className="bg-[#050508] border border-purple-500/30 rounded-sm p-4 space-y-4">
                <div className="flex items-center justify-between border-b border-white/5 pb-3">
                  <div className="flex items-center space-x-2">
                    <Zap className="w-4 h-4 text-purple-400" />
                    <div>
                      <div className="flex items-center space-x-2">
                        <span className="text-xs font-mono font-bold uppercase text-white block">
                          MVP 1: Zero-Latency Edge Voice Perception &amp; Barge-In
                        </span>
                        <span className="text-[9px] font-mono bg-purple-950 text-purple-300 border border-purple-500/40 px-1.5 py-0.2 rounded">
                          &lt; 15ms Pipeline
                        </span>
                      </div>
                      <span className="text-[11px] text-gray-400">
                        On-device Silero VAD (16kHz WASM) + Sub-10ms audio ducking &amp; conversational barge-in
                      </span>
                    </div>
                  </div>
                  <input
                    type="checkbox"
                    checked={settings.voice.bargeInEnabled ?? true}
                    onChange={(e) => {
                      onUpdateSettings({
                        ...settings,
                        voice: { ...settings.voice, bargeInEnabled: e.target.checked }
                      });
                      playSoundEffect('click', settings.startup.soundEffectsEnabled);
                    }}
                    className="w-5 h-5 accent-purple-400 cursor-pointer"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div className="space-y-1.5">
                    <label className="text-xs font-mono font-bold text-gray-300 block">VAD Engine Mode</label>
                    <select
                      value={settings.voice.vadEngine || 'silero_wasm'}
                      onChange={(e) =>
                        onUpdateSettings({
                          ...settings,
                          voice: { ...settings.voice, vadEngine: e.target.value as any }
                        })
                      }
                      className="w-full bg-[#0a0a0f] border border-white/10 rounded px-2.5 py-2 text-xs font-mono text-purple-300"
                    >
                      <option value="silero_wasm">Silero VAD v5 (WASM/SIMD 16kHz)</option>
                      <option value="energy_zcr">Energy + Zero-Crossing Rate (ZCR)</option>
                      <option value="continuous">Continuous Ring Buffer</option>
                    </select>
                  </div>

                  <div className="space-y-1.5">
                    <div className="flex justify-between text-xs font-mono">
                      <span className="text-gray-300">VAD Speech Probability Threshold</span>
                      <span className="text-purple-400 font-bold">{Math.round((settings.voice.vadSensitivity || 0.65) * 100)}%</span>
                    </div>
                    <input
                      type="range"
                      min="0.10"
                      max="0.95"
                      step="0.05"
                      value={settings.voice.vadSensitivity || 0.65}
                      onChange={(e) =>
                        onUpdateSettings({
                          ...settings,
                          voice: { ...settings.voice, vadSensitivity: parseFloat(e.target.value) }
                        })
                      }
                      className="w-full accent-purple-400"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <div className="flex justify-between text-xs font-mono">
                      <span className="text-gray-300">Barge-In Ducking Gain</span>
                      <span className="text-amber-400 font-bold">{Math.round((settings.voice.bargeInDuckingGain ?? 0.05) * 100)}%</span>
                    </div>
                    <input
                      type="range"
                      min="0.00"
                      max="0.30"
                      step="0.01"
                      value={settings.voice.bargeInDuckingGain ?? 0.05}
                      onChange={(e) =>
                        onUpdateSettings({
                          ...settings,
                          voice: { ...settings.voice, bargeInDuckingGain: parseFloat(e.target.value) }
                        })
                      }
                      className="w-full accent-amber-400"
                    />
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* ========================================================================= */}
          {/* TAB 4: HOTKEYS & KEYBOARD SHORTCUTS */}
          {/* ========================================================================= */}
          {activeTab === 'HOTKEYS' && (
            <div className="space-y-4 font-mono text-xs">
              <div className="bg-[#050508] border border-white/10 rounded-sm p-4 space-y-3">
                <div className="flex items-center justify-between border-b border-white/5 pb-2">
                  <span className="font-bold text-cyan-400 uppercase tracking-wider flex items-center space-x-2">
                    <Keyboard className="w-4 h-4 text-cyan-400" />
                    <span>Configurable Global Keyboard Shortcuts</span>
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      onUpdateSettings({
                        ...settings,
                        hotkeys: DEFAULT_JARVIS_SETTINGS.hotkeys
                      });
                      playSoundEffect('confirm', settings.startup.soundEffectsEnabled);
                    }}
                    className="text-[10px] text-gray-400 hover:text-cyan-300 underline"
                  >
                    Reset Hotkeys to Default
                  </button>
                </div>

                <p className="text-[11px] text-gray-400 font-sans">
                  Click on any hotkey card to record a new key combination.
                </p>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-2">
                  {[
                    { key: 'pushToTalk' as keyof HotkeyConfig, label: 'Push-To-Talk Microphone', desc: 'Hold or press to activate voice recording stream' },
                    { key: 'emergencyHalt' as keyof HotkeyConfig, label: 'Emergency Halt Kill-Switch', desc: 'Immediate fail-safe freeze of sub-agents and actuators' },
                    { key: 'toggleSettings' as keyof HotkeyConfig, label: 'Open Settings Dialog', desc: 'Opens this system preferences menu' },
                    { key: 'toggleLeftDrawer' as keyof HotkeyConfig, label: 'Toggle History & Telemetry', desc: 'Expands left drawer panel' },
                    { key: 'toggleRightDrawer' as keyof HotkeyConfig, label: 'Toggle Macros & Cognitive', desc: 'Expands right drawer panel' },
                    { key: 'focusCommandInput' as keyof HotkeyConfig, label: 'Focus Command Bar', desc: 'Highlights text command input for immediate typing' },
                    { key: 'clearConsole' as keyof HotkeyConfig, label: 'Clear Console Logs', desc: 'Purges live execution logs in real-time' }
                  ].map((item) => {
                    const isRecording = recordingHotkeyField === item.key;
                    const currentValue = settings.hotkeys[item.key];

                    return (
                      <div
                        key={item.key}
                        className={`p-3 rounded-sm border transition-all flex items-center justify-between ${
                          isRecording
                            ? 'bg-purple-950/80 border-purple-400 ring-2 ring-purple-400 animate-pulse'
                            : 'bg-[#0a0a0f] border-white/10 hover:border-cyan-500/40'
                        }`}
                      >
                        <div className="space-y-0.5">
                          <span className="font-bold text-gray-200 block text-xs">{item.label}</span>
                          <span className="text-[10px] text-gray-400 font-sans block">{item.desc}</span>
                        </div>

                        <button
                          type="button"
                          onClick={() => {
                            setRecordingHotkeyField(isRecording ? null : item.key);
                            playSoundEffect('click', settings.startup.soundEffectsEnabled);
                          }}
                          className={`px-3 py-1.5 rounded-sm font-bold text-xs transition-all border ${
                            isRecording
                              ? 'bg-purple-500 text-slate-950 border-purple-300 animate-bounce'
                              : 'bg-[#050508] text-cyan-300 border-cyan-500/30 hover:border-cyan-400'
                          }`}
                        >
                          {isRecording ? 'Press Key...' : currentValue}
                        </button>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {/* ========================================================================= */}
          {/* TAB: ADVANCED TOOLBOX SETTINGS */}
          {/* ========================================================================= */}
          {activeTab === 'TOOLBOX' && (
            <div className="space-y-6 font-sans">
              <div className="bg-[#050508] border border-white/10 rounded-sm p-4 space-y-4">
                <div className="flex items-center justify-between border-b border-white/5 pb-3">
                  <div className="flex items-center space-x-2">
                    <Wand2 className="w-4 h-4 text-amber-400" />
                    <div>
                      <span className="text-xs font-mono font-bold uppercase text-white block">
                        Advanced Toolbox Configuration
                      </span>
                      <span className="text-[11px] text-gray-400">
                        Multi-format Code/Doc Editor & Viewer preferences
                      </span>
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-3 p-3 bg-[#0a0a0f] border border-white/5 rounded-sm">
                    <label className="text-xs font-mono font-bold text-gray-300 block uppercase tracking-wider">Editor Preferences</label>
                    
                    <div className="flex items-center justify-between">
                      <span className="text-[11px] text-gray-400 font-mono">Auto-format on Save</span>
                      <input
                        type="checkbox"
                        checked={settings.toolbox.autoFormat}
                        onChange={(e) => {
                          onUpdateSettings({
                            ...settings,
                            toolbox: { ...settings.toolbox, autoFormat: e.target.checked }
                          });
                        }}
                        className="w-4 h-4 accent-cyan-400"
                      />
                    </div>

                    <div className="flex items-center justify-between">
                      <span className="text-[11px] text-gray-400 font-mono">Word Wrap</span>
                      <input
                        type="checkbox"
                        checked={settings.toolbox.wordWrap}
                        onChange={(e) => {
                          onUpdateSettings({
                            ...settings,
                            toolbox: { ...settings.toolbox, wordWrap: e.target.checked }
                          });
                        }}
                        className="w-4 h-4 accent-cyan-400"
                      />
                    </div>

                    <div className="flex items-center justify-between">
                      <span className="text-[11px] text-gray-400 font-mono">Line Numbers</span>
                      <input
                        type="checkbox"
                        checked={settings.toolbox.lineNumbers}
                        onChange={(e) => {
                          onUpdateSettings({
                            ...settings,
                            toolbox: { ...settings.toolbox, lineNumbers: e.target.checked }
                          });
                        }}
                        className="w-4 h-4 accent-cyan-400"
                      />
                    </div>
                  </div>

                  <div className="space-y-3 p-3 bg-[#0a0a0f] border border-white/5 rounded-sm">
                    <label className="text-xs font-mono font-bold text-gray-300 block uppercase tracking-wider">Appearance</label>
                    
                    <div className="space-y-1.5">
                      <div className="flex justify-between text-[11px] font-mono">
                        <span className="text-gray-400">Font Size</span>
                        <span className="text-cyan-400 font-bold">{settings.toolbox.fontSize}px</span>
                      </div>
                      <input
                        type="range"
                        min="10"
                        max="24"
                        step="1"
                        value={settings.toolbox.fontSize}
                        onChange={(e) =>
                          onUpdateSettings({
                            ...settings,
                            toolbox: { ...settings.toolbox, fontSize: parseInt(e.target.value, 10) }
                          })
                        }
                        className="w-full accent-cyan-400"
                      />
                    </div>

                    <div className="space-y-1.5 pt-2">
                      <label className="text-[11px] font-mono text-gray-400 block">Editor Theme</label>
                      <select
                        value={settings.toolbox.theme}
                        onChange={(e) =>
                          onUpdateSettings({
                            ...settings,
                            toolbox: { ...settings.toolbox, theme: e.target.value as any }
                          })
                        }
                        className="w-full bg-[#050508] border border-white/10 rounded px-2.5 py-1.5 text-[11px] font-mono text-gray-200"
                      >
                        <option value="monokai">Monokai (Dark)</option>
                        <option value="github">GitHub (Light)</option>
                        <option value="dracula">Dracula (Vampire)</option>
                      </select>
                    </div>
                  </div>
                </div>

                <div className="p-3 bg-cyan-950/20 border border-cyan-500/30 rounded-sm">
                  <div className="flex items-center space-x-2 mb-2">
                    <AlertCircle className="w-3.5 h-3.5 text-cyan-400" />
                    <span className="text-[11px] font-mono font-bold text-cyan-300 uppercase">Artifact Synchronization</span>
                  </div>
                  <p className="text-[11px] text-gray-400 leading-relaxed">
                    The Toolbox automatically synchronizes with the system's Artifact Manager. Edits made here will persist across the HUD and Blueprint views.
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* ========================================================================= */}
          {/* TAB 5: STARTUP & SYSTEM LIFECYCLE */}
          {/* ========================================================================= */}
          {activeTab === 'STARTUP' && (
            <div className="space-y-4 font-sans text-xs">
              <div className="bg-[#050508] border border-white/10 rounded-sm p-4 space-y-4 font-mono">
                <span className="text-xs font-bold text-cyan-400 uppercase tracking-wider block">
                  Daemon Startup &amp; Initialization Behavior
                </span>

                <div className="space-y-3">
                  <label className="flex items-center justify-between p-3 rounded-sm bg-[#0a0a0f] border border-white/5 cursor-pointer">
                    <div>
                      <span className="font-bold text-gray-200 block">Auto-Launch on Boot (OS Daemon)</span>
                      <span className="text-[11px] text-gray-400 font-sans">
                        Automatically register background daemon on operating system startup
                      </span>
                    </div>
                    <input
                      type="checkbox"
                      checked={settings.startup.autoLaunchOnBoot}
                      onChange={(e) =>
                        onUpdateSettings({
                          ...settings,
                          startup: { ...settings.startup, autoLaunchOnBoot: e.target.checked }
                        })
                      }
                      className="w-5 h-5 accent-cyan-400"
                    />
                  </label>

                  <label className="flex items-center justify-between p-3 rounded-sm bg-[#0a0a0f] border border-white/5 cursor-pointer">
                    <div>
                      <span className="font-bold text-gray-200 block">Default Viewport on Load</span>
                      <span className="text-[11px] text-gray-400 font-sans">
                        Choose whether the app boots directly into HUD or Blueprint spec
                      </span>
                    </div>
                    <select
                      value={settings.startup.defaultView}
                      onChange={(e) =>
                        onUpdateSettings({
                          ...settings,
                          startup: { ...settings.startup, defaultView: e.target.value as any }
                        })
                      }
                      className="bg-[#050508] border border-white/10 rounded px-2.5 py-1 text-cyan-300 text-xs font-mono"
                    >
                      <option value="HUD">Command HUD Simulator</option>
                      <option value="BLUEPRINT">Enterprise Blueprint Spec v4.0</option>
                    </select>
                  </label>

                  <label className="flex items-center justify-between p-3 rounded-sm bg-[#0a0a0f] border border-white/5 cursor-pointer">
                    <div>
                      <span className="font-bold text-gray-200 block">Run Microkernel Diagnostics on Startup</span>
                      <span className="text-[11px] text-gray-400 font-sans">
                        Automatically execute self-test and hardware root of trust attestation check
                      </span>
                    </div>
                    <input
                      type="checkbox"
                      checked={settings.startup.autoRunDiagnosticsOnBoot}
                      onChange={(e) =>
                        onUpdateSettings({
                          ...settings,
                          startup: { ...settings.startup, autoRunDiagnosticsOnBoot: e.target.checked }
                        })
                      }
                      className="w-5 h-5 accent-cyan-400"
                    />
                  </label>

                  <label className="flex items-center justify-between p-3 rounded-sm bg-[#0a0a0f] border border-white/5 cursor-pointer">
                    <div>
                      <span className="font-bold text-gray-200 block">Audio Boot Greeting ("Jarvis online")</span>
                      <span className="text-[11px] text-gray-400 font-sans">
                        Play speech greeting when application loads
                      </span>
                    </div>
                    <input
                      type="checkbox"
                      checked={settings.startup.playBootGreeting}
                      onChange={(e) =>
                        onUpdateSettings({
                          ...settings,
                          startup: { ...settings.startup, playBootGreeting: e.target.checked }
                        })
                      }
                      className="w-5 h-5 accent-cyan-400"
                    />
                  </label>

                  <label className="flex items-center justify-between p-3 rounded-sm bg-[#0a0a0f] border border-white/5 cursor-pointer">
                    <div>
                      <span className="font-bold text-gray-200 block">Sound Effects (UI SFX)</span>
                      <span className="text-[11px] text-gray-400 font-sans">
                        Play Stark HUD audio cues during execution and status changes
                      </span>
                    </div>
                    <input
                      type="checkbox"
                      checked={settings.startup.soundEffectsEnabled}
                      onChange={(e) =>
                        onUpdateSettings({
                          ...settings,
                          startup: { ...settings.startup, soundEffectsEnabled: e.target.checked }
                        })
                      }
                      className="w-5 h-5 accent-cyan-400"
                    />
                  </label>

                  <label className="flex items-center justify-between p-3 rounded-sm bg-[#0a0a0f] border border-white/5 cursor-pointer">
                    <div>
                      <span className="font-bold text-gray-200 block">Restore Last Active Session</span>
                      <span className="text-[11px] text-gray-400 font-sans">
                        Preserve command history and task states across browser refreshes
                      </span>
                    </div>
                    <input
                      type="checkbox"
                      checked={settings.startup.restoreLastSession}
                      onChange={(e) =>
                        onUpdateSettings({
                          ...settings,
                          startup: { ...settings.startup, restoreLastSession: e.target.checked }
                        })
                      }
                      className="w-5 h-5 accent-cyan-400"
                    />
                  </label>
                </div>
              </div>
            </div>
          )}

          {/* ========================================================================= */}
          {/* TAB 6: CONFIG.JSON PERSISTENCE & BACKUP */}
          {/* ========================================================================= */}
          {activeTab === 'CONFIG' && (
            <div className="space-y-4 font-mono text-xs">
              <div className="bg-[#050508] border border-white/10 rounded-sm p-4 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/5 pb-2">
                  <div className="flex items-center space-x-2">
                    <FileCode className="w-4 h-4 text-cyan-400" />
                    <span className="font-bold text-white">Local config.json Live Persistence</span>
                  </div>

                  <div className="flex items-center space-x-2">
                    <button
                      type="button"
                      onClick={handleCopyJson}
                      className="flex items-center space-x-1 px-2.5 py-1 bg-[#0a0a0f] hover:bg-cyan-950/40 border border-white/10 text-gray-300 hover:text-cyan-300 rounded text-[11px] transition-all"
                    >
                      {copiedJson ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                      <span>{copiedJson ? 'Copied!' : 'Copy JSON'}</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => exportConfigFile(settings)}
                      className="flex items-center space-x-1 px-2.5 py-1 bg-cyan-950/60 hover:bg-cyan-900 border border-cyan-500/40 text-cyan-300 rounded text-[11px] transition-all"
                    >
                      <Download className="w-3 h-3" />
                      <span>Download File</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      className="flex items-center space-x-1 px-2.5 py-1 bg-[#0a0a0f] hover:bg-purple-950/40 border border-purple-500/40 text-purple-300 rounded text-[11px] transition-all"
                    >
                      <Upload className="w-3 h-3" />
                      <span>Import config.json</span>
                    </button>
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept=".json,application/json"
                      onChange={handleImportFile}
                      className="hidden"
                    />
                  </div>
                </div>

                {importStatus && (
                  <div
                    className={`p-2.5 rounded border text-xs flex items-center space-x-2 ${
                      importStatus.type === 'success'
                        ? 'bg-emerald-950/80 border-emerald-500/50 text-emerald-300'
                        : 'bg-red-950/80 border-red-500/50 text-red-300'
                    }`}
                  >
                    {importStatus.type === 'success' ? (
                      <Check className="w-4 h-4 text-emerald-400 shrink-0" />
                    ) : (
                      <AlertCircle className="w-4 h-4 text-red-400 shrink-0" />
                    )}
                    <span>{importStatus.message}</span>
                  </div>
                )}

                <div className="relative">
                  <pre className="bg-[#0a0a0f] p-3 rounded border border-white/5 text-cyan-300/90 text-[11px] font-mono max-h-[260px] overflow-y-auto leading-relaxed">
                    {JSON.stringify(settings, null, 2)}
                  </pre>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-white/5">
                  <span className="text-gray-400 text-[10px]">
                    Last Synchronized: {new Date(settings.updatedAt).toLocaleString()}
                  </span>

                  {showResetConfirm ? (
                    <div className="flex items-center space-x-2">
                      <span className="text-red-400 text-[11px] font-bold">Reset all settings?</span>
                      <button
                        type="button"
                        onClick={handleResetDefaults}
                        className="px-2 py-1 bg-red-600 hover:bg-red-500 text-white rounded text-[10px] font-bold"
                      >
                        Yes, Reset
                      </button>
                      <button
                        type="button"
                        onClick={() => setShowResetConfirm(false)}
                        className="px-2 py-1 bg-[#0a0a0f] text-gray-300 rounded text-[10px]"
                      >
                        Cancel
                      </button>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setShowResetConfirm(true)}
                      className="text-red-400 hover:text-red-300 text-[11px] underline"
                    >
                      Factory Reset All Settings
                    </button>
                  )}
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Modal Footer Bar */}
        <div className="px-5 py-3 bg-[#0a0a0f] border-t border-white/10 flex items-center justify-between shrink-0 font-mono text-xs">
          <div className="flex items-center space-x-2 text-gray-400 text-[11px]">
            <Check className="w-3.5 h-3.5 text-emerald-400" />
            <span>Settings automatically persisted to local storage</span>
          </div>

          <button
            type="button"
            onClick={() => {
              playSoundEffect('confirm', settings.startup.soundEffectsEnabled);
              onClose();
            }}
            className="px-5 py-2 rounded-sm font-bold text-xs transition-all shadow-md"
            style={{
              backgroundColor: currentPalette.accentHex,
              color: '#050508'
            }}
          >
            Apply &amp; Close
          </button>
        </div>
      </div>
    </div>
  );
};
