import { JarvisSettings, AIProvider, ColorPalette, ThemeMode } from '../types';

export interface AIProviderModelInfo {
  id: string;
  name: string;
  contextWindow: string;
  latencyTier: string;
  description: string;
  supportsThinking?: boolean;
}

export interface AIProviderOption {
  id: AIProvider;
  name: string;
  tagline: string;
  badgeColor: string;
  models: AIProviderModelInfo[];
  defaultModel: string;
}

export const AI_PROVIDERS: AIProviderOption[] = [
  {
    id: 'gemini',
    name: 'Google Gemini (Native Engine)',
    tagline: 'High-speed multimodal cognitive routing with 1M+ context window',
    badgeColor: 'text-cyan-400 border-cyan-500/40 bg-cyan-950/60',
    defaultModel: 'gemini-3.1-flash-lite',
    models: [
      {
        id: 'gemini-3.1-flash-lite',
        name: 'Gemini 3.1 Flash Lite (Default)',
        contextWindow: '1M tokens',
        latencyTier: '< 40ms TTFB',
        description: 'Ultra-low latency Pareto-optimal model for real-time JARVIS intent routing and sub-agent execution.'
      },
      {
        id: 'gemini-2.5-pro',
        name: 'Gemini 2.5 Pro (Deep Reasoning)',
        contextWindow: '2M tokens',
        latencyTier: '120ms TTFB',
        description: 'Advanced multimodal reasoning with adaptive thinking budget for complex enterprise blueprints.',
        supportsThinking: true
      },
      {
        id: 'gemini-2.0-flash',
        name: 'Gemini 2.0 Flash (Balanced)',
        contextWindow: '1M tokens',
        latencyTier: '60ms TTFB',
        description: 'High-throughput multimodal assistant with native tool use and structured JSON outputs.'
      }
    ]
  },
  {
    id: 'openai',
    name: 'OpenAI (GPT & Reasoning Core)',
    tagline: 'Industry-standard reasoning models and agentic tool dispatch',
    badgeColor: 'text-emerald-400 border-emerald-500/40 bg-emerald-950/60',
    defaultModel: 'gpt-4o',
    models: [
      {
        id: 'gpt-4o',
        name: 'GPT-4o (Omni Dynamic)',
        contextWindow: '128K tokens',
        latencyTier: '95ms TTFB',
        description: 'Flagship multimodal reasoning engine with broad language understanding and tool calling.'
      },
      {
        id: 'gpt-4o-mini',
        name: 'GPT-4o Mini (Cost Optimized)',
        contextWindow: '128K tokens',
        latencyTier: '50ms TTFB',
        description: 'Lightweight high-speed model for fast intent parsing and repetitive diagnostic steps.'
      },
      {
        id: 'o3-mini',
        name: 'o3-mini (High-Performance Reasoning)',
        contextWindow: '200K tokens',
        latencyTier: '180ms TTFB',
        description: 'Specialized STEM and architectural chain-of-thought engine with adjustable reasoning effort.',
        supportsThinking: true
      },
      {
        id: 'o1',
        name: 'o1 (Autonomous Deep Reasoner)',
        contextWindow: '200K tokens',
        latencyTier: '450ms TTFB',
        description: 'Maximum deliberative reasoning for multi-step software synthesis and formal verification.',
        supportsThinking: true
      }
    ]
  },
  {
    id: 'anthropic',
    name: 'Anthropic Claude (Constitutional AI)',
    tagline: 'Nuanced natural language comprehension, coding, and precise instruction following',
    badgeColor: 'text-purple-400 border-purple-500/40 bg-purple-950/60',
    defaultModel: 'claude-3-7-sonnet',
    models: [
      {
        id: 'claude-3-7-sonnet',
        name: 'Claude 3.7 Sonnet (Hybrid Reasoning)',
        contextWindow: '200K tokens',
        latencyTier: '110ms TTFB',
        description: 'State-of-the-art hybrid standard and extended thinking for high-level agentic task orchestration.',
        supportsThinking: true
      },
      {
        id: 'claude-3-5-haiku',
        name: 'Claude 3.5 Haiku (Rapid Response)',
        contextWindow: '200K tokens',
        latencyTier: '45ms TTFB',
        description: 'High speed and near-instant reflex execution for speech comprehension and quick actions.'
      },
      {
        id: 'claude-3-opus',
        name: 'Claude 3 Opus (Comprehensive Analysis)',
        contextWindow: '200K tokens',
        latencyTier: '320ms TTFB',
        description: 'Deep contextual analysis for complex regulatory audits and cross-repository migrations.'
      }
    ]
  },
  {
    id: 'ollama',
    name: 'Ollama',
    tagline: 'Local model runner with offline inference, zero telemetry, and OpenAI‑compatible endpoint. Supports multimodal reasoning, agentic tool dispatch, and custom model hosting.',
    badgeColor: 'text-amber-400 border-amber-500/40 bg-amber-950/60',
    defaultModel: 'llama3.2',
    models: [
      {
        id: 'llama3.2',
        name: 'Llama 3.2 (General Reasoning)',
        contextWindow: '128K tokens',
        latencyTier: 'Local GPU (< 10ms)',
        description: 'Advanced local reasoning for general-purpose tasks and high-fidelity instruction following.'
      },
      {
        id: 'mistral-7b-instruct',
        name: 'Mistral 7B Instruct (Lightweight Coding/Analysis)',
        contextWindow: '128K tokens',
        latencyTier: 'Local GPU (< 5ms)',
        description: 'Highly efficient compact model optimized for rapid code generation and diagnostic analysis.'
      },
      {
        id: 'qwen2.5-32b-instruct',
        name: 'Qwen 2.5 32B Instruct (Large-Scale Enterprise)',
        contextWindow: '128K tokens',
        latencyTier: 'Local GPU (25ms)',
        description: 'Frontier-class open weights model for complex tool use and cross-repository software synthesis.'
      }
    ]
  },
  {
    id: 'deepseek',
    name: 'DeepSeek Cloud (Deep Reasoning)',
    tagline: 'Cost-efficient frontier open-source architecture with DeepSeek R1 reasoning',
    badgeColor: 'text-blue-400 border-blue-500/40 bg-blue-950/60',
    defaultModel: 'deepseek-chat',
    models: [
      {
        id: 'deepseek-chat',
        name: 'DeepSeek V3 (Chat & Code)',
        contextWindow: '64K tokens',
        latencyTier: '80ms TTFB',
        description: 'High-efficiency general conversational reasoning with FP8 mixed-precision latency.'
      },
      {
        id: 'deepseek-reasoner',
        name: 'DeepSeek R1 (Reasoner)',
        contextWindow: '64K tokens',
        latencyTier: '240ms TTFB',
        description: 'Full-scale reasoning model generating rigorous internal rationale prior to action.',
        supportsThinking: true
      }
    ]
  },
  {
    id: 'groq',
    name: 'Groq LPU (Ultra-Low Latency)',
    tagline: 'Hardware Tensor Streaming Processors delivering 500+ tokens/sec',
    badgeColor: 'text-orange-400 border-orange-500/40 bg-orange-950/60',
    defaultModel: 'llama-3.3-70b-versatile',
    models: [
      {
        id: 'llama-3.3-70b-versatile',
        name: 'Llama 3.3 70B Versatile (Groq LPU)',
        contextWindow: '128K tokens',
        latencyTier: '< 15ms TTFB (550 t/s)',
        description: 'Sub-second real-time voice loop execution powered by dedicated LPU silicon.'
      },
      {
        id: 'mixtral-8x7b-32768',
        name: 'Mixtral 8x7B (Groq LPU)',
        contextWindow: '32K tokens',
        latencyTier: '< 10ms TTFB (600 t/s)',
        description: 'Sparse mixture-of-experts for instantaneous intent parsing.'
      }
    ]
  },
  {
    id: 'mistral',
    name: 'Mistral AI (European Sovereign)',
    tagline: 'Lightweight, high-precision models with strong European data sovereignty compliance',
    badgeColor: 'text-yellow-400 border-yellow-500/40 bg-yellow-950/60',
    defaultModel: 'mistral-large-latest',
    models: [
      {
        id: 'mistral-large-latest',
        name: 'Mistral Large 2 (Latest)',
        contextWindow: '128K tokens',
        latencyTier: '90ms TTFB',
        description: 'Multilingual flag-bearing model with robust JSON mode and function calling capabilities.'
      },
      {
        id: 'mistral-small-latest',
        name: 'Mistral Small 3 (Edge Efficient)',
        contextWindow: '32K tokens',
        latencyTier: '40ms TTFB',
        description: 'Low-latency compact model designed for fast reasoning and edge deployment.'
      }
    ]
  }
];

export interface PaletteThemeConfig {
  id: ColorPalette;
  name: string;
  accentHex: string;
  secondaryHex: string;
  description: string;
  badgeBg: string;
  badgeText: string;
  badgeBorder: string;
  glowClass: string;
  ringClass: string;
  borderClass: string;
  activeTabClass: string;
  buttonPrimaryClass: string;
  textAccentClass: string;
}

export const COLOR_PALETTES: Record<ColorPalette, PaletteThemeConfig> = {
  cyan: {
    id: 'cyan',
    name: 'Arc Reactor Cyan',
    accentHex: '#22d3ee',
    secondaryHex: '#0891b2',
    description: 'Iconic Tony Stark Mark LXXXV holographic HUD signature with electric cyan luminescence.',
    badgeBg: 'bg-cyan-950/60',
    badgeText: 'text-cyan-300',
    badgeBorder: 'border-cyan-500/40',
    glowClass: 'shadow-[0_0_20px_rgba(34,211,238,0.25)]',
    ringClass: 'ring-cyan-400',
    borderClass: 'border-cyan-500/40',
    activeTabClass: 'bg-cyan-950/80 text-cyan-300 border-cyan-500/50',
    buttonPrimaryClass: 'bg-cyan-500 hover:bg-cyan-400 text-slate-950',
    textAccentClass: 'text-cyan-400'
  },
  amber: {
    id: 'amber',
    name: 'Stark Gold & Industrial Amber',
    accentHex: '#f59e0b',
    secondaryHex: '#d97706',
    description: 'Hot-rod titanium gold plating with warm industrial telemetry feedback.',
    badgeBg: 'bg-amber-950/60',
    badgeText: 'text-amber-300',
    badgeBorder: 'border-amber-500/40',
    glowClass: 'shadow-[0_0_20px_rgba(245,158,11,0.25)]',
    ringClass: 'ring-amber-400',
    borderClass: 'border-amber-500/40',
    activeTabClass: 'bg-amber-950/80 text-amber-300 border-amber-500/50',
    buttonPrimaryClass: 'bg-amber-500 hover:bg-amber-400 text-slate-950',
    textAccentClass: 'text-amber-400'
  },
  purple: {
    id: 'purple',
    name: 'Neural Amethyst',
    accentHex: '#a855f7',
    secondaryHex: '#7e22ce',
    description: 'Deep synthetic cognition palette evoking advanced quantum computing and vector embeddings.',
    badgeBg: 'bg-purple-950/60',
    badgeText: 'text-purple-300',
    badgeBorder: 'border-purple-500/40',
    glowClass: 'shadow-[0_0_20px_rgba(168,85,247,0.25)]',
    ringClass: 'ring-purple-400',
    borderClass: 'border-purple-500/40',
    activeTabClass: 'bg-purple-950/80 text-purple-300 border-purple-500/50',
    buttonPrimaryClass: 'bg-purple-500 hover:bg-purple-400 text-slate-950',
    textAccentClass: 'text-purple-400'
  },
  emerald: {
    id: 'emerald',
    name: 'Cyber Matrix Emerald',
    accentHex: '#10b981',
    secondaryHex: '#059669',
    description: 'High-security zero-trust verification aesthetic inspired by root cryptographic shells.',
    badgeBg: 'bg-emerald-950/60',
    badgeText: 'text-emerald-300',
    badgeBorder: 'border-emerald-500/40',
    glowClass: 'shadow-[0_0_20px_rgba(16,185,129,0.25)]',
    ringClass: 'ring-emerald-400',
    borderClass: 'border-emerald-500/40',
    activeTabClass: 'bg-emerald-950/80 text-emerald-300 border-emerald-500/50',
    buttonPrimaryClass: 'bg-emerald-500 hover:bg-emerald-400 text-slate-950',
    textAccentClass: 'text-emerald-400'
  },
  crimson: {
    id: 'crimson',
    name: 'Crimson Protocol Alert',
    accentHex: '#f43f5e',
    secondaryHex: '#e11d48',
    description: 'High-alert tactical operations mode emphasizing emergency override authorization.',
    badgeBg: 'bg-rose-950/60',
    badgeText: 'text-rose-300',
    badgeBorder: 'border-rose-500/40',
    glowClass: 'shadow-[0_0_20px_rgba(244,63,94,0.25)]',
    ringClass: 'ring-rose-400',
    borderClass: 'border-rose-500/40',
    activeTabClass: 'bg-rose-950/80 text-rose-300 border-rose-500/50',
    buttonPrimaryClass: 'bg-rose-500 hover:bg-rose-400 text-slate-950',
    textAccentClass: 'text-rose-400'
  },
  monochrome: {
    id: 'monochrome',
    name: 'Stealth Titanium & Platinum',
    accentHex: '#94a3b8',
    secondaryHex: '#475569',
    description: 'Understated aerospace finish with high-contrast grayscale typography and minimalist borders.',
    badgeBg: 'bg-slate-900/80',
    badgeText: 'text-slate-200',
    badgeBorder: 'border-slate-400/40',
    glowClass: 'shadow-[0_0_20px_rgba(148,163,184,0.25)]',
    ringClass: 'ring-slate-300',
    borderClass: 'border-slate-400/40',
    activeTabClass: 'bg-slate-800 text-slate-100 border-slate-400/50',
    buttonPrimaryClass: 'bg-slate-200 hover:bg-white text-slate-950',
    textAccentClass: 'text-slate-300'
  }
};

export const DEFAULT_JARVIS_SETTINGS: JarvisSettings = {
  version: '4.0.0',
  updatedAt: new Date().toISOString(),
  ai: {
    provider: 'gemini',
    model: 'gemini-3.1-flash-lite',
    temperature: 0.15,
    maxTokens: 4096,
    reasoningEffort: 'medium',
    localEndpointUrl: 'http://localhost:11434',
    systemPromptPreset: 'jarvis_standard'
  },
  theme: {
    mode: 'dark',
    palette: 'cyan',
    glowIntensity: 'high',
    backgroundGrid: 'animated',
    arcReactorPulsing: true,
    highContrast: false
  },
  voice: {
    voiceInputEnabled: true,
    sttEngine: 'deepgram',
    wakeWordEnabled: true,
    wakeWordSensitivity: 0.75,
    ttsEnabled: true,
    speechVoice: 'British English Male (Jarvis)',
    speechRate: 1.05,
    speechPitch: 0.95,
    autoSpeakResponses: true,
    // MVP 1 Zero-Latency Edge Voice Perception & Barge-In defaults
    vadEngine: 'silero_wasm',
    vadSensitivity: 0.65,
    bargeInEnabled: true,
    bargeInDuckingGain: 0.05,
    streamingSttLatencyMs: 14,
    edgeSampleRate: 16000,
    showBargeInHud: true
  },
  hotkeys: {
    pushToTalk: 'Space',
    emergencyHalt: 'Escape',
    toggleSettings: 'Alt+S',
    toggleLeftDrawer: 'Alt+H',
    toggleRightDrawer: 'Alt+M',
    focusCommandInput: 'Ctrl+K',
    clearConsole: 'Ctrl+L',
    toggleToolbox: 'Alt+T',
    toggleSnip: 'Ctrl+Shift+S',
    toggleNotes: 'Alt+N'
  },
  startup: {
    autoLaunchOnBoot: true,
    defaultView: 'HUD',
    autoRunDiagnosticsOnBoot: true,
    playBootGreeting: true,
    restoreLastSession: true,
    soundEffectsEnabled: true
  },
  toolbox: {
    theme: 'monokai',
    fontSize: 13,
    wordWrap: true,
    lineNumbers: true,
    autoFormat: true,
    minimap: true,
    lintingEnabled: true,
    autoSaveIntervalMs: 5000,
    snipHotkey: 'Alt+S',
    notesHotkey: 'Alt+N',
    ocrModel: 'llama3.2-vision'
  }
};

const STORAGE_KEY = 'jarvis_config_json';

/**
 * Load settings from localStorage with schema migration and default fallback
 */
export function loadJarvisSettings(): JarvisSettings {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      // Deep merge with defaults to preserve new fields
      return {
        ...DEFAULT_JARVIS_SETTINGS,
        ...parsed,
        ai: {
          ...DEFAULT_JARVIS_SETTINGS.ai,
          ...(parsed.ai || {})
        },
        theme: {
          ...DEFAULT_JARVIS_SETTINGS.theme,
          ...(parsed.theme || {})
        },
        voice: {
          ...DEFAULT_JARVIS_SETTINGS.voice,
          ...(parsed.voice || {})
        },
        hotkeys: {
          ...DEFAULT_JARVIS_SETTINGS.hotkeys,
          ...(parsed.hotkeys || {})
        },
        startup: {
          ...DEFAULT_JARVIS_SETTINGS.startup,
          ...(parsed.startup || {})
        },
        toolbox: {
          ...DEFAULT_JARVIS_SETTINGS.toolbox,
          ...(parsed.toolbox || {})
        }
      };
    }
  } catch (err) {
    console.warn('Failed to parse jarvis_config_json from localStorage, using defaults:', err);
  }
  return DEFAULT_JARVIS_SETTINGS;
}

/**
 * Save settings to localStorage
 */
export function saveJarvisSettings(settings: JarvisSettings): void {
  try {
    const toSave: JarvisSettings = {
      ...settings,
      updatedAt: new Date().toISOString()
    };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(toSave, null, 2));
  } catch (err) {
    console.error('Failed to save jarvis_config_json to localStorage:', err);
  }
}

/**
 * Export settings as a downloadable config.json file
 */
export function exportConfigFile(settings: JarvisSettings): void {
  const dataStr = 'data:text/json;charset=utf-8,' + encodeURIComponent(JSON.stringify(settings, null, 2));
  const downloadAnchor = document.createElement('a');
  downloadAnchor.setAttribute('href', dataStr);
  downloadAnchor.setAttribute('download', 'config.json');
  document.body.appendChild(downloadAnchor);
  downloadAnchor.click();
  downloadAnchor.remove();
}

/**
 * Parse and validate an imported config.json string
 */
export function validateAndImportConfig(jsonString: string): { success: boolean; settings?: JarvisSettings; error?: string } {
  try {
    const parsed = JSON.parse(jsonString);
    if (!parsed || typeof parsed !== 'object') {
      return { success: false, error: 'Invalid JSON file: Root is not an object.' };
    }

    const validated: JarvisSettings = {
      version: parsed.version || DEFAULT_JARVIS_SETTINGS.version,
      updatedAt: new Date().toISOString(),
      ai: {
        ...DEFAULT_JARVIS_SETTINGS.ai,
        ...(parsed.ai || {})
      },
      theme: {
        ...DEFAULT_JARVIS_SETTINGS.theme,
        ...(parsed.theme || {})
      },
      voice: {
        ...DEFAULT_JARVIS_SETTINGS.voice,
        ...(parsed.voice || {})
      },
      hotkeys: {
        ...DEFAULT_JARVIS_SETTINGS.hotkeys,
        ...(parsed.hotkeys || {})
      },
      startup: {
        ...DEFAULT_JARVIS_SETTINGS.startup,
        ...(parsed.startup || {})
      },
      toolbox: {
        ...DEFAULT_JARVIS_SETTINGS.toolbox,
        ...(parsed.toolbox || {})
      }
    };

    saveJarvisSettings(validated);
    return { success: true, settings: validated };
  } catch (err: any) {
    return { success: false, error: `JSON Parse error: ${err.message}` };
  }
}
