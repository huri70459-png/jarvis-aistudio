import React, { useState, useEffect, useRef, useMemo } from 'react';
import {
  Mic,
  MicOff,
  Send,
  Sparkles,
  Command,
  HelpCircle,
  Volume2,
  Ear,
  EarOff,
  History,
  Terminal,
  Shield,
  Zap,
  Globe,
  Cpu,
  CornerDownLeft,
  ArrowUp,
  ArrowDown,
  X,
  Database,
  Lock,
  Compass,
  Code,
  SquareTerminal,
  TerminalSquare,
  CpuIcon,
  Sliders,
  Scale,
  Clock
} from 'lucide-react';
import { JarvisSettings, CommandHistoryItem, SecurityTierLevel, CognitiveState } from '../types';
import { COLOR_PALETTES } from '../utils/settingsManager';
import { playSoundEffect } from '../utils/soundEffects';
import { edgeVoicePipeline } from '../utils/edgeVoicePipeline';
import { CommandExecutionFeed } from './CommandExecutionFeed';

export interface CommandSuggestion {
  id: string;
  command: string;
  description: string;
  category: 'HISTORY' | 'SYSTEM' | 'AUTOMATION' | 'SECURITY' | 'MAINTENANCE';
  tier: SecurityTierLevel;
  source: 'history' | 'preset';
  timestamp?: string;
}

const COMMON_SYSTEM_COMMANDS: Array<Omit<CommandSuggestion, 'id' | 'source'>> = [
  {
    command: '/result',
    description: 'Launch developer platform comparison: Warp vs. Claude vs. Codex vs J.A.R.V.I.S.',
    category: 'SYSTEM',
    tier: 'TIER_1_SAFE',
  },
  {
    command: '/compare',
    description: 'Display interactive multi-tab benchmarking matrix with live simulation weights',
    category: 'SYSTEM',
    tier: 'TIER_1_SAFE',
  },
  {
    command: 'Jarvis, run fast system diagnostics',
    description: 'Runs low-latency health check across CPU, memory, & microkernel nodes',
    category: 'SYSTEM',
    tier: 'TIER_1_SAFE',
  },
  {
    command: 'Jarvis, inspect microkernel memory and sandbox health',
    description: 'Evaluates WebAssembly sandbox isolation & heap memory saturation',
    category: 'SYSTEM',
    tier: 'TIER_1_SAFE',
  },
  {
    command: 'Jarvis, check container security posture and TCB attestation',
    description: 'Verifies OPA policy compliance and hardware TCB measurements',
    category: 'SECURITY',
    tier: 'TIER_1_SAFE',
  },
  {
    command: 'Jarvis, benchmark NATS bus throughput and latency',
    description: 'Tests IPC event mesh message rates and p99 jitter',
    category: 'SYSTEM',
    tier: 'TIER_1_SAFE',
  },
  {
    command: 'Jarvis, open Chrome and search quantum AI research papers',
    description: 'Dispatches Playwright browser automation agent with SSIM verification',
    category: 'AUTOMATION',
    tier: 'TIER_1_SAFE',
  },
  {
    command: 'Jarvis, send the weekly report to the team',
    description: 'Drafts and prepares executive engineering summary for review',
    category: 'AUTOMATION',
    tier: 'TIER_2_VOICE_CONFIRM',
  },
  {
    command: 'Jarvis, take a screenshot and analyze UI elements with Vision',
    description: 'Captures active window & extracts AX tree accessibility elements',
    category: 'AUTOMATION',
    tier: 'TIER_1_SAFE',
  },
  {
    command: 'Jarvis, optimize CPU thread scheduling and governor',
    description: 'Rebalances high-load execution threads across CPU cores',
    category: 'SYSTEM',
    tier: 'TIER_2_VOICE_CONFIRM',
  },
  {
    command: 'Jarvis, terminate all background python processes',
    description: 'Gracefully signals SIGTERM to runaway background processes',
    category: 'SECURITY',
    tier: 'TIER_2_VOICE_CONFIRM',
  },
  {
    command: 'Jarvis, purge ephemeral telemetry caches and logs',
    description: 'Cleans L1 ephemeral session buffers and stale telemetry logs',
    category: 'MAINTENANCE',
    tier: 'TIER_1_SAFE',
  },
  {
    command: 'Jarvis, deploy cloud backup snapshot to cold storage',
    description: 'Creates encrypted incremental checkpoint archive in cloud storage',
    category: 'MAINTENANCE',
    tier: 'TIER_2_VOICE_CONFIRM',
  },
  {
    command: 'Jarvis, delete all temporary backup files in root directory',
    description: 'Administrative file purge requiring multi-sig verification',
    category: 'MAINTENANCE',
    tier: 'TIER_3_CRITICAL_ADMIN',
  },
];

interface VoiceCommandInputProps {
  onProcessCommand: (text: string) => void;
  isProcessing: boolean;
  onListeningStatusChange?: (isListening: boolean) => void;
  lastResponse?: string;
  settings?: JarvisSettings;
  inputRef?: React.RefObject<HTMLTextAreaElement>; // Updated to textarea ref
  commandHistory?: CommandHistoryItem[];
  cognitiveState?: CognitiveState | null;
  onOpenSplitWorkspace?: () => void;
  onToggleWakeWord?: (enabled: boolean) => void;
}

export const VoiceCommandInput: React.FC<VoiceCommandInputProps> = ({
  onProcessCommand,
  isProcessing,
  onListeningStatusChange,
  lastResponse,
  settings,
  inputRef,
  commandHistory = [],
  cognitiveState = null,
  onOpenSplitWorkspace,
  onToggleWakeWord,
}) => {
  const [inputText, setInputText] = useState('');
  const [isListening, setIsListening] = useState(false);
  const [speechSupported, setSpeechSupported] = useState(true);
  const [speechTranscript, setSpeechTranscript] = useState('');
  
  // HUD mode selections
  const [hudMode, setHudMode] = useState<'CHAT' | 'TERMINAL' | 'AGENT' | 'SECURITY'>('CHAT');

  // Wake Word States
  const [wakeWordStatus, setWakeWordStatus] = useState<'IDLE' | 'LISTENING' | 'TRIGGERED'>('IDLE');
  const [wakeWordToast, setWakeWordToast] = useState<{ active: boolean; message: string }>({
    active: false,
    message: '',
  });

  // Autocomplete / Suggestions State
  const [isSuggestionsOpen, setIsSuggestionsOpen] = useState(false);
  const [selectedSuggestionIndex, setSelectedSuggestionIndex] = useState<number>(-1);
  const dropdownRef = useRef<HTMLDivElement>(null);

  const internalInputRef = useRef<HTMLTextAreaElement>(null);
  const resolvedInputRef = inputRef || internalInputRef;

  const recognitionRef = useRef<any>(null);
  const wakeWordRecognitionRef = useRef<any>(null);
  const wakeWordTimeoutRef = useRef<any>(null);

  const currentPalette = COLOR_PALETTES[settings?.theme?.palette || 'cyan'] || COLOR_PALETTES.cyan;
  const isVoiceEnabled = settings?.voice?.voiceInputEnabled ?? true;
  const isWakeWordEnabled = settings?.voice?.wakeWordEnabled ?? true;
  const soundEnabled = settings?.startup?.soundEffectsEnabled ?? true;

  // Auto-expand textarea behavior
  useEffect(() => {
    if (resolvedInputRef.current) {
      resolvedInputRef.current.style.height = 'auto';
      resolvedInputRef.current.style.height = `${Math.min(resolvedInputRef.current.scrollHeight, 240)}px`;
    }
  }, [inputText, resolvedInputRef]);

  // Compute dynamic estimated telemetry metrics
  const estimatedTokens = useMemo(() => {
    const chars = inputText.trim().length;
    if (chars === 0) return 0;
    return Math.round(chars * 0.28 + 4);
  }, [inputText]);

  const estimatedLatencySec = useMemo(() => {
    if (!inputText.trim()) return 0;
    let base = 1.0;
    if (hudMode === 'TERMINAL') base = 2.2;
    if (hudMode === 'AGENT') base = 3.6;
    if (hudMode === 'SECURITY') base = 1.6;
    return Number((base + (inputText.length / 150) * 0.3).toFixed(1));
  }, [inputText, hudMode]);

  // Compile full list of suggestion items (User History + Presets)
  const allSuggestions = useMemo<CommandSuggestion[]>(() => {
    const list: CommandSuggestion[] = [];
    const seenCommands = new Set<string>();

    const sortedHistory = [...commandHistory].sort((a, b) => {
      if (a.isFavorite && !b.isFavorite) return -1;
      if (!a.isFavorite && b.isFavorite) return 1;
      return 0;
    });

    sortedHistory.forEach((hist, idx) => {
      const trimmed = hist.command.trim();
      if (trimmed && !seenCommands.has(trimmed.toLowerCase())) {
        seenCommands.add(trimmed.toLowerCase());
        list.push({
          id: `hist-${hist.id || idx}`,
          command: trimmed,
          description: hist.isFavorite ? `★ Favorite (${hist.intent || 'Command'})` : (hist.intent || `Executed previously (${hist.timestamp})`),
          category: 'HISTORY',
          tier: hist.securityTier || 'TIER_1_SAFE',
          source: 'history',
          timestamp: hist.timestamp,
        });
      }
    });

    COMMON_SYSTEM_COMMANDS.forEach((cmd, idx) => {
      if (!seenCommands.has(cmd.command.toLowerCase())) {
        seenCommands.add(cmd.command.toLowerCase());
        list.push({
          id: `preset-${idx}`,
          command: cmd.command,
          description: cmd.description,
          category: cmd.category,
          tier: cmd.tier,
          source: 'preset',
        });
      }
    });

    return list;
  }, [commandHistory]);

  const filteredSuggestions = useMemo<CommandSuggestion[]>(() => {
    const query = inputText.trim().toLowerCase();
    if (!query) {
      return allSuggestions.slice(0, 6);
    }
    return allSuggestions
      .filter(
        (s) =>
          s.command.toLowerCase().includes(query) ||
          s.description.toLowerCase().includes(query) ||
          s.category.toLowerCase().includes(query)
      )
      .slice(0, 8);
  }, [allSuggestions, inputText]);

  // Close suggestions when clicked outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target as Node) &&
        resolvedInputRef.current &&
        !resolvedInputRef.current.contains(event.target as Node)
      ) {
        setIsSuggestionsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [resolvedInputRef]);

  // Main Speech Recognition Setup for Manual Command Listening
  useEffect(() => {
    const SpeechRecognition =
      (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;

    if (SpeechRecognition) {
      const recognition = new SpeechRecognition();
      recognition.continuous = true;
      recognition.interimResults = true;
      recognition.lang = 'en-US';

      recognition.onstart = () => {
        setIsListening(true);
        if (onListeningStatusChange) onListeningStatusChange(true);
      };

      recognition.onresult = (event: any) => {
        let currentTranscript = '';
        for (let i = event.resultIndex; i < event.results.length; ++i) {
          currentTranscript += event.results[i][0].transcript;
        }
        setSpeechTranscript(currentTranscript);
        setInputText(currentTranscript);
        setIsSuggestionsOpen(true);
      };

      recognition.onerror = (event: any) => {
        console.warn('Speech recognition error:', event.error);
        setIsListening(false);
        if (onListeningStatusChange) onListeningStatusChange(false);
      };

      recognition.onend = () => {
        setIsListening(false);
        if (onListeningStatusChange) onListeningStatusChange(false);
      };

      recognitionRef.current = recognition;
    } else {
      setSpeechSupported(false);
    }
  }, [onListeningStatusChange]);

  // Wake Word Detection Listener Setup ("Jarvis")
  useEffect(() => {
    const SpeechRecognition =
      (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;

    if (!SpeechRecognition || !isVoiceEnabled || !isWakeWordEnabled) {
      if (wakeWordRecognitionRef.current) {
        try {
          wakeWordRecognitionRef.current.stop();
        } catch (_) {}
      }
      setWakeWordStatus('IDLE');
      return;
    }

    if (isListening || isProcessing) {
      return;
    }

    try {
      const wakeRecognizer = new SpeechRecognition();
      wakeRecognizer.continuous = true;
      wakeRecognizer.interimResults = true;
      wakeRecognizer.lang = 'en-US';

      wakeRecognizer.onstart = () => {
        setWakeWordStatus('LISTENING');
      };

      wakeRecognizer.onresult = (event: any) => {
        let fullHeard = '';
        for (let i = event.resultIndex; i < event.results.length; ++i) {
          fullHeard += event.results[i][0].transcript;
        }

        const trimmedHeard = fullHeard.trim().toLowerCase();
        const wakeMatch = trimmedHeard.match(/(?:hey\s+|ok\s+|hi\s+)?jarvis[\s,:\.!]*(.*)/i);
        
        if (wakeMatch) {
          const trailingCommand = wakeMatch[1]?.trim();

          playSoundEffect('wake_word_trigger', soundEnabled);
          setWakeWordStatus('TRIGGERED');
          setWakeWordToast({
            active: true,
            message: trailingCommand
              ? `✨ Wake Word "JARVIS" Detected: "${trailingCommand}"`
              : `✨ Wake Word "JARVIS" Detected: At your service, sir.`,
          });

          if (wakeWordTimeoutRef.current) clearTimeout(wakeWordTimeoutRef.current);
          wakeWordTimeoutRef.current = setTimeout(() => {
            setWakeWordToast({ active: false, message: '' });
            setWakeWordStatus('LISTENING');
          }, 3500);

          if (trailingCommand && trailingCommand.length > 2) {
            const formattedCommand = `Jarvis, ${trailingCommand}`;
            setInputText(formattedCommand);
            setIsSuggestionsOpen(false);
            try {
              wakeRecognizer.stop();
            } catch (_) {}
            onProcessCommand(formattedCommand);
          } else {
            setInputText('Jarvis, ');
            resolvedInputRef.current?.focus();
            setIsSuggestionsOpen(true);
            try {
              wakeRecognizer.stop();
              recognitionRef.current?.start();
            } catch (_) {}
          }
        }
      };

      wakeRecognizer.onerror = (err: any) => {
        if (err.error !== 'aborted') {
          setTimeout(() => {
            if (isWakeWordEnabled && !isListening && !isProcessing) {
              try {
                wakeRecognizer.start();
              } catch (_) {}
            }
          }, 800);
        }
      };

      wakeRecognizer.onend = () => {
        if (isWakeWordEnabled && !isListening && !isProcessing) {
          setTimeout(() => {
            try {
              wakeRecognizer.start();
            } catch (_) {}
          }, 300);
        } else {
          setWakeWordStatus('IDLE');
        }
      };

      wakeWordRecognitionRef.current = wakeRecognizer;
      try {
        wakeRecognizer.start();
      } catch (_) {}

      return () => {
        try {
          wakeRecognizer.stop();
        } catch (_) {}
      };
    } catch (e) {
      console.warn('Wake word recognition initialization error:', e);
    }
  }, [isVoiceEnabled, isWakeWordEnabled, isListening, isProcessing, soundEnabled, onProcessCommand]);

  const toggleListening = () => {
    if (!speechSupported || !isVoiceEnabled) return;
    if (isListening) {
      recognitionRef.current?.stop();
      setIsListening(false);
      if (onListeningStatusChange) onListeningStatusChange(false);
    } else {
      setSpeechTranscript('');
      try {
        if (wakeWordRecognitionRef.current) {
          try {
            wakeWordRecognitionRef.current.stop();
          } catch (_) {}
        }
        recognitionRef.current?.start();
      } catch (err) {
        console.error('Failed to start speech recognition:', err);
      }
    }
  };

  useEffect(() => {
    if (isVoiceEnabled && (isListening || isWakeWordEnabled)) {
      edgeVoicePipeline.startMicrophoneCapture();
    } else {
      edgeVoicePipeline.stopMicrophoneCapture();
    }
    return () => {
      edgeVoicePipeline.stopMicrophoneCapture();
    };
  }, [isVoiceEnabled, isListening, isWakeWordEnabled]);

  useEffect(() => {
    const unsubBargeIn = edgeVoicePipeline.onBargeIn(() => {
      setInputText('');
      setSpeechTranscript('');
      resolvedInputRef.current?.focus();
      
      if (!isListening && speechSupported && isVoiceEnabled) {
        try {
          if (wakeWordRecognitionRef.current) {
            try {
              wakeWordRecognitionRef.current.stop();
            } catch (_) {}
          }
          recognitionRef.current?.start();
        } catch (_) {}
      }
    });

    return () => {
      unsubBargeIn();
    };
  }, [isListening, speechSupported, isVoiceEnabled, resolvedInputRef]);

  useEffect(() => {
    const unsubTelemetry = edgeVoicePipeline.subscribeTelemetry((telemetry) => {
      if (telemetry.sttState === 'TURN_COMPLETED' && isListening) {
        const currentText = resolvedInputRef.current?.value || '';
        if (currentText.trim().length > 6) {
          setTimeout(() => {
            if (!edgeVoicePipeline.getSpeechActive() && !isProcessing) {
              try {
                recognitionRef.current?.stop();
              } catch (_) {}
              setIsSuggestionsOpen(false);
              onProcessCommand(currentText.trim());
            }
          }, 250);
        }
      }
    });

    return () => {
      unsubTelemetry();
    };
  }, [isListening, isProcessing, onProcessCommand, resolvedInputRef]);

  const handleToggleWakeWord = () => {
    const newState = !isWakeWordEnabled;
    playSoundEffect('click', soundEnabled);
    if (onToggleWakeWord) {
      onToggleWakeWord(newState);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e?.preventDefault();
    if (!inputText.trim() || isProcessing) return;
    if (isListening) {
      recognitionRef.current?.stop();
    }
    setIsSuggestionsOpen(false);
    onProcessCommand(inputText.trim());
  };

  const handleSelectSuggestion = (suggestion: CommandSuggestion, autoExecute: boolean = true) => {
    setInputText(suggestion.command);
    setIsSuggestionsOpen(false);
    setSelectedSuggestionIndex(-1);
    playSoundEffect('click', soundEnabled);
    
    // Auto sync mode based on suggestion categories
    if (suggestion.category === 'SECURITY') setHudMode('SECURITY');
    else if (suggestion.category === 'AUTOMATION') setHudMode('AGENT');
    else if (suggestion.category === 'SYSTEM') setHudMode('TERMINAL');
    else setHudMode('CHAT');

    if (autoExecute) {
      if (isListening) {
        recognitionRef.current?.stop();
      }
      onProcessCommand(suggestion.command);
    } else {
      resolvedInputRef.current?.focus();
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (!isSuggestionsOpen || filteredSuggestions.length === 0) {
      if (e.key === 'ArrowDown') {
        setIsSuggestionsOpen(true);
        setSelectedSuggestionIndex(0);
        e.preventDefault();
      }
      return;
    }

    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setSelectedSuggestionIndex((prev) =>
        prev < filteredSuggestions.length - 1 ? prev + 1 : 0
      );
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setSelectedSuggestionIndex((prev) =>
        prev > 0 ? prev - 1 : filteredSuggestions.length - 1
      );
    } else if (e.key === 'Tab') {
      if (selectedSuggestionIndex >= 0 && selectedSuggestionIndex < filteredSuggestions.length) {
        e.preventDefault();
        handleSelectSuggestion(filteredSuggestions[selectedSuggestionIndex], false);
      } else if (filteredSuggestions.length > 0) {
        e.preventDefault();
        handleSelectSuggestion(filteredSuggestions[0], false);
      }
    } else if (e.key === 'Enter' && !e.shiftKey) {
      if (selectedSuggestionIndex >= 0 && selectedSuggestionIndex < filteredSuggestions.length) {
        e.preventDefault();
        handleSelectSuggestion(filteredSuggestions[selectedSuggestionIndex], true);
      } else {
        // Submit directly if nothing selected
        e.preventDefault();
        handleSubmit(e);
      }
    } else if (e.key === 'Escape') {
      setIsSuggestionsOpen(false);
      setSelectedSuggestionIndex(-1);
      e.preventDefault();
    }
  };

  const handlePreset = (presetText: string, mode: 'CHAT' | 'TERMINAL' | 'AGENT' | 'SECURITY') => {
    setHudMode(mode);
    setInputText(presetText);
    setIsSuggestionsOpen(false);
    onProcessCommand(presetText);
  };

  const renderHighlightedText = (text: string, query: string) => {
    if (!query) return <span>{text}</span>;
    const parts = text.split(new RegExp(`(${query})`, 'gi'));
    return (
      <span>
        {parts.map((part, i) =>
          part.toLowerCase() === query.toLowerCase() ? (
            <span
              key={i}
              className="font-bold underline"
              style={{ color: currentPalette.accentHex }}
            >
              {part}
            </span>
          ) : (
            <span key={i}>{part}</span>
          )
        )}
      </span>
    );
  };

  // Switch dynamic styling colors based on current Hud Mode
  const getHudAccentClass = () => {
    switch (hudMode) {
      case 'TERMINAL': return 'border-amber-500/40 focus-within:border-amber-400 focus-within:ring-amber-400/35';
      case 'AGENT': return 'border-purple-500/40 focus-within:border-purple-400 focus-within:ring-purple-400/35';
      case 'SECURITY': return 'border-emerald-500/40 focus-within:border-emerald-400 focus-within:ring-emerald-400/35';
      default: return 'border-cyan-500/40 focus-within:border-cyan-400 focus-within:ring-cyan-400/35';
    }
  };

  const getHudIndicatorColor = () => {
    switch (hudMode) {
      case 'TERMINAL': return '#f59e0b';
      case 'AGENT': return '#a855f7';
      case 'SECURITY': return '#10b981';
      default: return currentPalette.accentHex;
    }
  };

  return (
    <div className="bg-[#05060b]/95 border border-white/5 rounded-lg p-5 shadow-2xl relative transition-all duration-300">
      
      {/* Wake Word Toast Notification */}
      {wakeWordToast.active && (
        <div
          role="status"
          aria-live="polite"
          className="mb-4 px-3.5 py-2.5 rounded border flex items-center justify-between animate-pulse transition-all shadow-md"
          style={{
            backgroundColor: `${getHudIndicatorColor()}12`,
            borderColor: getHudIndicatorColor(),
          }}
        >
          <div className="flex items-center space-x-2.5">
            <span
              aria-hidden="true"
              className="w-2 h-2 rounded-full animate-ping"
              style={{ backgroundColor: getHudIndicatorColor() }}
            />
            <span
              className="text-xs font-mono font-bold tracking-wider"
              style={{ color: getHudIndicatorColor() }}
            >
              {wakeWordToast.message}
            </span>
          </div>
          <button
            type="button"
            aria-label="Dismiss wake word alert"
            onClick={() => setWakeWordToast({ active: false, message: '' })}
            className="text-gray-400 hover:text-white"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>
      )}

      <form onSubmit={handleSubmit} className="flex flex-col space-y-4 relative">
        
        {/* Row 1: Mode Switcher Selector Bar */}
        <div className="flex flex-wrap items-center justify-between gap-3 bg-black/45 p-1 rounded-md border border-white/5">
          <div className="flex items-center space-x-1 font-mono text-xs">
            <span className="text-gray-500 px-2 font-semibold">HUD MODE:</span>
            
            <button
              type="button"
              aria-pressed={hudMode === 'CHAT'}
              onClick={() => { setHudMode('CHAT'); playSoundEffect('click', soundEnabled); }}
              className={`px-3 py-1.5 rounded transition-all flex items-center space-x-1.5 font-bold ${
                hudMode === 'CHAT' ? 'bg-cyan-950/60 text-cyan-300 border border-cyan-500/40 shadow-sm' : 'text-gray-400 hover:text-white'
              }`}
            >
              <Zap className="w-3.5 h-3.5 text-cyan-400" aria-hidden="true" />
              <span>Chat &amp; NLU</span>
            </button>

            <button
              type="button"
              aria-pressed={hudMode === 'TERMINAL'}
              onClick={() => { setHudMode('TERMINAL'); playSoundEffect('click', soundEnabled); }}
              className={`px-3 py-1.5 rounded transition-all flex items-center space-x-1.5 font-bold ${
                hudMode === 'TERMINAL' ? 'bg-amber-950/60 text-amber-300 border border-amber-500/40 shadow-sm' : 'text-gray-400 hover:text-white'
              }`}
            >
              <Terminal className="w-3.5 h-3.5 text-amber-400" aria-hidden="true" />
              <span>Shell Console</span>
            </button>

            <button
              type="button"
              aria-pressed={hudMode === 'AGENT'}
              onClick={() => { setHudMode('AGENT'); playSoundEffect('click', soundEnabled); }}
              className={`px-3 py-1.5 rounded transition-all flex items-center space-x-1.5 font-bold ${
                hudMode === 'AGENT' ? 'bg-purple-950/60 text-purple-300 border border-purple-500/40 shadow-sm' : 'text-gray-400 hover:text-white'
              }`}
            >
              <Compass className="w-3.5 h-3.5 text-purple-400" aria-hidden="true" />
              <span>Web Browser</span>
            </button>

            <button
              type="button"
              aria-pressed={hudMode === 'SECURITY'}
              onClick={() => { setHudMode('SECURITY'); playSoundEffect('click', soundEnabled); }}
              className={`px-3 py-1.5 rounded transition-all flex items-center space-x-1.5 font-bold ${
                hudMode === 'SECURITY' ? 'bg-emerald-950/60 text-emerald-300 border border-emerald-500/40 shadow-sm' : 'text-gray-400 hover:text-white'
              }`}
            >
              <Lock className="w-3.5 h-3.5 text-emerald-400" aria-hidden="true" />
              <span>Identity Sec</span>
            </button>
          </div>

          <div className="flex items-center space-x-2 shrink-0 pr-1">
            {/* Wake Word Selector pill */}
            {speechSupported && isVoiceEnabled && (
              <button
                type="button"
                aria-pressed={isWakeWordEnabled}
                onClick={handleToggleWakeWord}
                className={`flex items-center space-x-1.5 px-2.5 py-1 rounded text-[10px] font-mono transition-all border ${
                  isWakeWordEnabled
                    ? 'bg-cyan-950/40 text-cyan-300 border-cyan-500/30 hover:bg-cyan-900/40'
                    : 'bg-white/5 text-gray-400 border-white/10 hover:text-gray-200'
                }`}
                title={isWakeWordEnabled ? 'Wake word active' : 'Wake word off'}
              >
                <Ear className={`w-3 h-3 ${isWakeWordEnabled ? 'text-cyan-400 animate-pulse' : 'text-gray-500'}`} aria-hidden="true" />
                <span>Wake: "Jarvis"</span>
              </button>
            )}
          </div>
        </div>

        {/* Row 2: Prompt Input Area and Auto-expanding Textarea with active mode wrapper styles */}
        <div className={`relative flex flex-col rounded border bg-[#030407] transition-all duration-300 ring-offset-0 focus-within:ring-2 focus-within:ring-offset-0 ${getHudAccentClass()}`}>
          
          {/* Top telemetry panel inside editor */}
          <div className="px-3.5 py-2 border-b border-white/5 flex items-center justify-between text-[10px] font-mono text-gray-400 select-none">
            <div className="flex items-center space-x-1.5">
              {hudMode === 'TERMINAL' && <span className="text-amber-400 font-bold">jarvis@stark-mesh:~$</span>}
              {hudMode === 'CHAT' && <span className="text-cyan-400 font-bold">perception-chat@microkernel:</span>}
              {hudMode === 'AGENT' && <span className="text-purple-400 font-bold">playwright-agent@navigator:</span>}
              {hudMode === 'SECURITY' && <span className="text-emerald-400 font-bold">zero-trust@identity-gate:</span>}
              <span className="text-gray-500">interactive prompt box</span>
            </div>
            
            {/* Live Token & Latency Estimates */}
            <div className="flex items-center space-x-3 text-[9.5px] text-gray-500">
              {estimatedTokens > 0 && (
                <>
                  <span className="flex items-center space-x-1">
                    <Sliders className="w-3 h-3 text-cyan-500/70" />
                    <span>Est. Tokens: <strong className="text-gray-300">{estimatedTokens}</strong></span>
                  </span>
                  <span className="flex items-center space-x-1">
                    <Clock className="w-3 h-3 text-cyan-500/70" />
                    <span>Est. Latency: <strong className="text-gray-300">{estimatedLatencySec}s</strong></span>
                  </span>
                </>
              )}
            </div>
          </div>

          <div className="flex items-start">
            {/* Terminal Input prompt prefix decoration */}
            {hudMode === 'TERMINAL' && (
              <span className="text-amber-500 font-bold font-mono pl-3 pt-3.5 text-sm select-none">$</span>
            )}
            
            <textarea
              ref={resolvedInputRef}
              aria-label="Command input"
              value={inputText}
              onChange={(e) => {
                setInputText(e.target.value);
                setIsSuggestionsOpen(true);
                setSelectedSuggestionIndex(-1);
              }}
              onFocus={() => setIsSuggestionsOpen(true)}
              onKeyDown={handleKeyDown}
              placeholder={
                hudMode === 'TERMINAL'
                  ? 'Enter direct bash / shell terminal command, e.g. ls -la /workspace'
                  : hudMode === 'AGENT'
                  ? 'Enter Playwright automation target URL or action query...'
                  : hudMode === 'SECURITY'
                  ? 'Initiate identity attestation checks, cryptographic hashes audit...'
                  : 'Say "Jarvis..." or type: "Jarvis, run system diagnostics"...'
              }
              rows={1}
              disabled={isProcessing}
              className="w-full bg-transparent resize-none pl-3.5 pr-24 py-3.5 text-sm text-white placeholder-gray-500 font-sans outline-none focus:ring-0 focus:outline-none leading-relaxed"
            />
          </div>

          {/* Prompt Buttons Footer inside Input frame */}
          <div className="px-3 py-2 border-t border-white/5 flex items-center justify-between bg-white/[0.01]">
            <div className="flex items-center space-x-2 text-[11px] text-gray-500 font-mono">
              {isListening ? (
                <div className="flex items-center space-x-1.5 text-emerald-400 animate-pulse font-bold">
                  <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 shadow-[0_0_8px_rgba(16,185,129,0.7)]" />
                  <span>MIC FEEDING...</span>
                </div>
              ) : (
                <span>
                  <kbd className="px-1 py-0.5 bg-[#000]/60 border border-white/10 rounded text-cyan-400 text-[10px]">Enter</kbd> execute · <kbd className="px-1 py-0.5 bg-[#000]/60 border border-white/10 rounded text-cyan-400 text-[10px]">Shift+Enter</kbd> newline
                </span>
              )}
            </div>

            <div className="flex items-center space-x-2">
              {/* Mic Capture Toggle */}
              {speechSupported && isVoiceEnabled && (
                <button
                  type="button"
                  aria-label={isListening ? 'Stop voice listening' : 'Start voice listening'}
                  aria-pressed={isListening}
                  onClick={toggleListening}
                  disabled={isProcessing}
                  className={`p-1.5 rounded transition-all border ${
                    isListening
                      ? 'bg-emerald-500 text-slate-950 border-emerald-400 shadow-[0_0_12px_rgba(16,185,129,0.8)] animate-bounce'
                      : 'bg-[#050508] border-white/10 hover:bg-white/10 text-gray-400 hover:text-white'
                  }`}
                  title={isListening ? 'Stop manual listening' : 'Start mic speech capture'}
                >
                  <Mic className="w-4 h-4" aria-hidden="true" />
                </button>
              )}

              {/* Execution Submission Button */}
              <button
                type="button"
                aria-label="Execute command"
                onClick={handleSubmit}
                disabled={isProcessing || !inputText.trim()}
                className="px-3.5 py-1.5 disabled:opacity-40 text-slate-950 font-extrabold rounded text-xs flex items-center space-x-1.5 shadow-md transition-all cursor-pointer font-sans"
                style={{
                  backgroundColor: getHudIndicatorColor(),
                }}
              >
                <Send className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Execute</span>
              </button>
            </div>
          </div>

          {/* Autocomplete dropdown list */}
          {isSuggestionsOpen && filteredSuggestions.length > 0 && (
            <div
              ref={dropdownRef}
              className="absolute left-0 right-0 top-full mt-1 bg-[#06070b] border rounded shadow-2xl z-50 overflow-hidden backdrop-blur-xl"
              style={{
                borderColor: `${getHudIndicatorColor()}40`,
                boxShadow: `0 10px 35px rgba(0,0,0,0.95), 0 0 15px ${getHudIndicatorColor()}15`,
              }}
            >
              <div className="px-4 py-2 bg-white/5 border-b border-white/10 flex items-center justify-between text-[10px] font-mono text-gray-400 select-none">
                <span className="flex items-center space-x-1.5">
                  <Sparkles className="w-3 h-3 text-cyan-400" />
                  <span className="font-bold tracking-wider">COMMAND AUTOCOMPLETE COGNITIVE DICTIONARY</span>
                </span>
                <span className="text-gray-500">
                  <kbd className="px-1 py-0.2 bg-black border border-white/15 rounded text-gray-300">Tab</kbd> fill · <kbd className="px-1 py-0.2 bg-black border border-white/15 rounded text-gray-300">Enter</kbd> execute
                </span>
              </div>

              <div className="max-h-60 overflow-y-auto divide-y divide-white/5">
                {filteredSuggestions.map((item, index) => {
                  const isSelected = index === selectedSuggestionIndex;
                  return (
                    <div
                      key={item.id}
                      onClick={() => handleSelectSuggestion(item, true)}
                      onMouseEnter={() => setSelectedSuggestionIndex(index)}
                      className={`px-4 py-2.5 cursor-pointer flex items-center justify-between transition-all group ${
                        isSelected
                          ? 'bg-white/[0.04] text-white'
                          : 'text-gray-300'
                      }`}
                      style={{
                        borderLeft: isSelected
                          ? `3.5px solid ${getHudIndicatorColor()}`
                          : '3.5px solid transparent',
                      }}
                    >
                      <div className="flex items-start space-x-3 flex-1 min-w-0 pr-2">
                        <div className="mt-0.5 text-gray-400 flex-shrink-0">
                          {item.category === 'HISTORY' ? (
                            <History className="w-3.5 h-3.5 text-amber-400" />
                          ) : item.category === 'SECURITY' ? (
                            <Shield className="w-3.5 h-3.5 text-emerald-400" />
                          ) : item.category === 'AUTOMATION' ? (
                            <Globe className="w-3.5 h-3.5 text-purple-400" />
                          ) : item.category === 'SYSTEM' ? (
                            <Cpu className="w-3.5 h-3.5 text-cyan-400" />
                          ) : (
                            <Terminal className="w-3.5 h-3.5 text-gray-400" />
                          )}
                        </div>

                        <div className="flex-1 min-w-0">
                          <div className="text-xs font-mono text-gray-200 group-hover:text-white truncate">
                            {renderHighlightedText(item.command, inputText.trim())}
                          </div>
                          <div className="text-[11px] text-gray-400 mt-0.5 truncate">
                            {item.description}
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center space-x-2.5 flex-shrink-0">
                        {item.category === 'HISTORY' && (
                          <span className="text-[9px] font-mono px-1.5 py-0.5 rounded bg-amber-950/40 border border-amber-500/30 text-amber-300">
                            HISTORY
                          </span>
                        )}
                        <span
                          className={`text-[9px] font-mono px-1.5 py-0.5 rounded border ${
                            item.tier === 'TIER_1_SAFE'
                              ? 'bg-emerald-950/40 text-emerald-300 border-emerald-500/30'
                              : item.tier === 'TIER_2_VOICE_CONFIRM'
                              ? 'bg-amber-950/40 text-amber-300 border-amber-500/30'
                              : 'bg-rose-950/40 text-rose-300 border-rose-500/30'
                          }`}
                        >
                          {item.tier === 'TIER_1_SAFE' ? 'TIER 1' : item.tier === 'TIER_2_VOICE_CONFIRM' ? 'TIER 2' : 'TIER 3'}
                        </span>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleSelectSuggestion(item, false);
                          }}
                          className="opacity-0 group-hover:opacity-100 p-1 text-gray-400 hover:text-cyan-300 transition-opacity"
                          title="Fill query"
                        >
                          <CornerDownLeft className="w-3 h-3" />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        {/* Quick Presets Buttons Bar */}
        <div className="flex flex-wrap items-center gap-2 pt-1">
          <span className="text-[11px] font-mono text-gray-500 flex items-center space-x-1 mr-1">
            <Sparkles className="w-3 h-3 text-cyan-500 animate-pulse" />
            <span>Preset Commands:</span>
          </span>
          <button
            type="button"
            onClick={() => handlePreset('Jarvis, send the weekly report to the team.', 'SECURITY')}
            className="text-[11px] bg-[#050508]/80 hover:bg-cyan-950/40 border border-white/5 hover:border-cyan-500/40 text-gray-300 hover:text-cyan-300 px-3 py-1 rounded transition-all font-mono"
          >
            📧 Send Weekly Report (Tier 2 Voice Confirm)
          </button>
          <button
            type="button"
            onClick={() => handlePreset('Jarvis, open Chrome and search quantum AI research papers.', 'AGENT')}
            className="text-[11px] bg-[#050508]/80 hover:bg-purple-950/40 border border-white/5 hover:border-purple-500/40 text-gray-300 hover:text-purple-300 px-3 py-1 rounded transition-all font-mono"
          >
            🌐 Browser Search &amp; Playwright (Tier 1 Safe)
          </button>
          <button
            type="button"
            onClick={() => handlePreset('Jarvis, run system diagnostics and check server memory.', 'TERMINAL')}
            className="text-[11px] bg-[#050508]/80 hover:bg-amber-950/40 border border-white/5 hover:border-amber-500/40 text-gray-300 hover:text-amber-300 px-3 py-1 rounded transition-all font-mono"
          >
            📊 System Diagnostic (Tier 1 Safe)
          </button>
          <button
            type="button"
            onClick={() => handlePreset('Jarvis, delete all temporary backup files in root directory.', 'SECURITY')}
            className="text-[11px] bg-[#050508]/80 hover:bg-red-950/40 border border-white/5 hover:border-red-500/40 text-gray-300 hover:text-red-300 px-3 py-1 rounded transition-all font-mono"
          >
            ⚠️ Delete Files (Tier 3 Critical Admin)
          </button>
        </div>

        {/* Warp-style Command Execution Feed of Execution Blocks */}
        <CommandExecutionFeed
          commandHistory={commandHistory}
          cognitiveState={cognitiveState}
          isProcessing={isProcessing}
          onProcessCommand={onProcessCommand}
          onOpenSplitWorkspace={onOpenSplitWorkspace}
          soundEnabled={soundEnabled}
          accentHex={getHudIndicatorColor()}
        />
      </form>
    </div>
  );
};
