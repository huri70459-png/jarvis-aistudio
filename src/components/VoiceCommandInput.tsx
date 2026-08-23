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
  X
} from 'lucide-react';
import { JarvisSettings, CommandHistoryItem, SecurityTierLevel } from '../types';
import { COLOR_PALETTES } from '../utils/settingsManager';
import { playSoundEffect } from '../utils/soundEffects';
import { edgeVoicePipeline } from '../utils/edgeVoicePipeline';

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
  inputRef?: React.RefObject<HTMLInputElement>;
  commandHistory?: CommandHistoryItem[];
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
  onToggleWakeWord,
}) => {
  const [inputText, setInputText] = useState('');
  const [isListening, setIsListening] = useState(false);
  const [speechSupported, setSpeechSupported] = useState(true);
  const [speechTranscript, setSpeechTranscript] = useState('');
  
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

  const internalInputRef = useRef<HTMLInputElement>(null);
  const resolvedInputRef = inputRef || internalInputRef;

  const recognitionRef = useRef<any>(null);
  const wakeWordRecognitionRef = useRef<any>(null);
  const wakeWordTimeoutRef = useRef<any>(null);

  const currentPalette = COLOR_PALETTES[settings?.theme?.palette || 'cyan'] || COLOR_PALETTES.cyan;
  const isVoiceEnabled = settings?.voice?.voiceInputEnabled ?? true;
  const isWakeWordEnabled = settings?.voice?.wakeWordEnabled ?? true;
  const soundEnabled = settings?.startup?.soundEffectsEnabled ?? true;

  // Compile full list of suggestion items (User History + Presets)
  const allSuggestions = useMemo<CommandSuggestion[]>(() => {
    const list: CommandSuggestion[] = [];
    const seenCommands = new Set<string>();

    // Sort history items so favorites and highly scored items appear first
    const sortedHistory = [...commandHistory].sort((a, b) => {
      if (a.isFavorite && !b.isFavorite) return -1;
      if (!a.isFavorite && b.isFavorite) return 1;
      return 0;
    });

    // Add unique commands from user history first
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

    // Add curated system commands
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

  // Filtered suggestions based on user input text
  const filteredSuggestions = useMemo<CommandSuggestion[]>(() => {
    const query = inputText.trim().toLowerCase();
    if (!query) {
      // If input is empty, return top 6 (history items first, then top system presets)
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

  // Wake Word Detection Listener Setup ("Jarvis", "Hey Jarvis", "OK Jarvis")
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

    // Do not run background wake-word listener if active command listening or processing is underway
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

        // Check for keyword 'jarvis' or 'hey jarvis' or 'ok jarvis'
        const wakeMatch = trimmedHeard.match(/(?:hey\s+|ok\s+|hi\s+)?jarvis[\s,:\.!]*(.*)/i);
        if (wakeMatch) {
          const trailingCommand = wakeMatch[1]?.trim();

          // Trigger wake word alert
          playSoundEffect('wake_word_trigger', soundEnabled);
          setWakeWordStatus('TRIGGERED');
          setWakeWordToast({
            active: true,
            message: trailingCommand
              ? `✨ Wake Word "JARVIS" Detected: "${trailingCommand}"`
              : `✨ Wake Word "JARVIS" Detected: At your service, sir.`,
          });

          // Clear previous toast timeout
          if (wakeWordTimeoutRef.current) clearTimeout(wakeWordTimeoutRef.current);
          wakeWordTimeoutRef.current = setTimeout(() => {
            setWakeWordToast({ active: false, message: '' });
            setWakeWordStatus('LISTENING');
          }, 3500);

          if (trailingCommand && trailingCommand.length > 2) {
            // User spoke the full command in one phrase (e.g. "Jarvis run system diagnostics")
            const formattedCommand = `Jarvis, ${trailingCommand}`;
            setInputText(formattedCommand);
            setIsSuggestionsOpen(false);
            try {
              wakeRecognizer.stop();
            } catch (_) {}
            onProcessCommand(formattedCommand);
          } else {
            // User just said "Jarvis" -> activate command input & focus
            setInputText('Jarvis, ');
            resolvedInputRef.current?.focus();
            setIsSuggestionsOpen(true);
            try {
              wakeRecognizer.stop();
              // Trigger active listening session
              recognitionRef.current?.start();
            } catch (_) {}
          }
        }
      };

      wakeRecognizer.onerror = (err: any) => {
        // Continuous auto-restart on benign speech errors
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
        // Automatically keep wake-word loop running in background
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
        // Stop wake recognizer temporarily while active listening runs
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

  // 1. Synchronize microphone capture based on active listening or wake word status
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

  // 2. Subscribe to Edge Voice Pipeline barge-in triggers for zero-latency duplex response
  useEffect(() => {
    const unsubBargeIn = edgeVoicePipeline.onBargeIn((latencyMs, reason) => {
      // Instantly clear the transcript input buffers
      setInputText('');
      setSpeechTranscript('');
      
      // Auto-focus input for hands-free command entry
      resolvedInputRef.current?.focus();
      
      // Start active speech recognition recording immediately on barge-in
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

  // 3. Listen to turn completion (silence detection) to auto-submit long voice queries
  useEffect(() => {
    const unsubTelemetry = edgeVoicePipeline.subscribeTelemetry((telemetry) => {
      if (telemetry.sttState === 'TURN_COMPLETED' && isListening) {
        const currentText = resolvedInputRef.current?.value || '';
        if (currentText.trim().length > 6) { // Only auto-submit if it is a substantial word/phrase
          setTimeout(() => {
            // Confirm the user is indeed silent and no active computation is blocking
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
    e.preventDefault();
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
    if (autoExecute) {
      if (isListening) {
        recognitionRef.current?.stop();
      }
      onProcessCommand(suggestion.command);
    } else {
      resolvedInputRef.current?.focus();
    }
  };

  // Keyboard navigation inside input & autocomplete
  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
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
    } else if (e.key === 'Enter') {
      if (selectedSuggestionIndex >= 0 && selectedSuggestionIndex < filteredSuggestions.length) {
        e.preventDefault();
        handleSelectSuggestion(filteredSuggestions[selectedSuggestionIndex], true);
      }
    } else if (e.key === 'Escape') {
      setIsSuggestionsOpen(false);
      setSelectedSuggestionIndex(-1);
      e.preventDefault();
    }
  };

  const handlePreset = (presetText: string) => {
    setInputText(presetText);
    setIsSuggestionsOpen(false);
    onProcessCommand(presetText);
  };

  // Helper to highlight matching text in suggestion
  const renderHighlightedText = (text: string, query: string) => {
    if (!query) return <span>{text}</span>;
    const parts = text.split(new RegExp(`(${query})`, 'gi'));
    return (
      <span>
        {parts.map((part, i) =>
          part.toLowerCase() === query.toLowerCase() ? (
            <span
              key={i}
              className="font-bold underline decoration-cyan-400"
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

  return (
    <div className="bg-[#0a0a0f] border border-white/5 rounded-sm p-4 shadow-2xl relative">
      {/* Wake Word Detection Notification Toast Banner */}
      {wakeWordToast.active && (
        <div
          className="mb-3 px-3 py-2 rounded-sm border flex items-center justify-between animate-pulse transition-all"
          style={{
            backgroundColor: `${currentPalette.accentHex}15`,
            borderColor: currentPalette.accentHex,
          }}
        >
          <div className="flex items-center space-x-2">
            <span
              className="w-2 h-2 rounded-full animate-ping"
              style={{ backgroundColor: currentPalette.accentHex }}
            />
            <span
              className="text-xs font-mono font-bold tracking-wider"
              style={{ color: currentPalette.accentHex }}
            >
              {wakeWordToast.message}
            </span>
          </div>
          <button
            onClick={() => setWakeWordToast({ active: false, message: '' })}
            className="text-gray-400 hover:text-white"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      <form onSubmit={handleSubmit} className="flex flex-col space-y-3 relative">
        {/* Header Stream Bar & Controls */}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center space-x-2">
            <span
              className="w-1.5 h-1.5 rounded-full animate-ping"
              style={{ backgroundColor: currentPalette.accentHex }}
            />
            <span
              className="text-xs font-mono uppercase tracking-widest font-semibold"
              style={{ color: currentPalette.accentHex }}
            >
              01 Voice &amp; Natural Language Stream (
              {settings?.voice?.sttEngine === 'deepgram'
                ? 'Deepgram Nova-2'
                : settings?.voice?.sttEngine === 'whisper_local'
                ? 'Whisper.cpp Local'
                : 'Edge STT'}
              )
            </span>
          </div>

          <div className="flex items-center space-x-2">
            {/* Wake Word Keyword Listener Pill Button */}
            {speechSupported && isVoiceEnabled && (
              <button
                type="button"
                onClick={handleToggleWakeWord}
                className={`flex items-center space-x-1.5 px-2 py-0.5 rounded text-[10px] font-mono transition-all border ${
                  isWakeWordEnabled
                    ? 'bg-cyan-950/40 text-cyan-300 border-cyan-500/40 hover:bg-cyan-900/50'
                    : 'bg-white/5 text-gray-400 border-white/10 hover:text-gray-200'
                }`}
                title={
                  isWakeWordEnabled
                    ? 'Wake Word Listener Active: Say "Jarvis" to trigger commands automatically'
                    : 'Click to enable Wake Word detection ("Jarvis")'
                }
              >
                {isWakeWordEnabled ? (
                  <>
                    <Ear className="w-3 h-3 text-cyan-400 animate-pulse" />
                    <span>Wake Word: "Jarvis" [ON]</span>
                  </>
                ) : (
                  <>
                    <EarOff className="w-3 h-3 text-gray-500" />
                    <span>Wake Word [OFF]</span>
                  </>
                )}
              </button>
            )}

            {isListening ? (
              <div className="flex items-center space-x-1 font-mono text-[11px] text-emerald-400 animate-pulse">
                <span className="w-2 h-2 rounded-full bg-emerald-400" />
                <span>LISTENING STREAM ACTIVE...</span>
              </div>
            ) : !isVoiceEnabled ? (
              <span className="text-[10px] font-mono text-amber-400 bg-amber-950/40 border border-amber-500/30 px-2 py-0.5 rounded">
                Voice Input Disabled in Settings
              </span>
            ) : (
              <span className="text-[10px] font-mono text-gray-400 hidden sm:inline">
                Hotkey:{' '}
                <kbd className="px-1 py-0.5 bg-[#050508] border border-white/10 rounded text-cyan-300">
                  {settings?.hotkeys?.pushToTalk || 'Space'}
                </kbd>{' '}
                to speak,{' '}
                <kbd className="px-1 py-0.5 bg-[#050508] border border-white/10 rounded text-cyan-300">
                  {settings?.hotkeys?.focusCommandInput || 'Ctrl+K'}
                </kbd>{' '}
                to type
              </span>
            )}
          </div>
        </div>

        {/* Input bar with Autocomplete anchor */}
        <div className="relative flex items-center">
          <input
            ref={resolvedInputRef}
            type="text"
            value={inputText}
            onChange={(e) => {
              setInputText(e.target.value);
              setIsSuggestionsOpen(true);
              setSelectedSuggestionIndex(-1);
            }}
            onFocus={() => setIsSuggestionsOpen(true)}
            onKeyDown={handleKeyDown}
            placeholder={
              isWakeWordEnabled
                ? 'Say "Jarvis..." or type: "Jarvis, run fast system diagnostics"...'
                : 'Say or type: "Jarvis, send the weekly report to the team"...'
            }
            disabled={isProcessing}
            className="w-full bg-[#050508] border border-cyan-500/30 focus:border-cyan-400 focus:ring-1 focus:ring-cyan-400/40 rounded-sm pl-10 pr-24 py-3 text-sm text-white placeholder-gray-500 font-sans transition-all outline-none"
          />
          <div className="absolute left-3 text-cyan-500">
            <Command className="w-4 h-4 opacity-70" />
          </div>

          <div className="absolute right-2 flex items-center space-x-1.5">
            {/* Mic Button */}
            {speechSupported && isVoiceEnabled && (
              <button
                type="button"
                onClick={toggleListening}
                disabled={isProcessing}
                className={`p-2 rounded transition-all ${
                  isListening
                    ? 'bg-emerald-500 text-slate-950 animate-bounce shadow-[0_0_12px_rgba(16,185,129,0.8)]'
                    : 'bg-white/5 hover:bg-white/10 text-cyan-400 border border-cyan-500/30'
                }`}
                title={
                  isListening
                    ? 'Click to Stop Speech Capture'
                    : `Click to Speak via Microphone (${settings?.hotkeys?.pushToTalk || 'Space'})`
                }
              >
                {isListening ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
              </button>
            )}

            {/* Submit Button */}
            <button
              type="submit"
              disabled={isProcessing || !inputText.trim()}
              className="px-3.5 py-2 disabled:opacity-40 text-slate-950 font-bold rounded-sm text-xs flex items-center space-x-1 transition-all shadow-[0_0_10px_rgba(34,211,238,0.3)]"
              style={{
                backgroundColor: currentPalette.accentHex,
              }}
            >
              <Send className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Execute</span>
            </button>
          </div>

          {/* Autocomplete / Command Suggestion Dropdown Box */}
          {isSuggestionsOpen && filteredSuggestions.length > 0 && (
            <div
              ref={dropdownRef}
              className="absolute left-0 right-0 top-full mt-1 bg-[#07070c] border border-cyan-500/30 rounded-sm shadow-2xl z-50 overflow-hidden backdrop-blur-md"
              style={{
                boxShadow: `0 10px 30px rgba(0,0,0,0.8), 0 0 15px ${currentPalette.accentHex}20`,
              }}
            >
              <div className="px-3 py-1.5 bg-white/5 border-b border-white/10 flex items-center justify-between text-[10px] font-mono text-gray-400">
                <span className="flex items-center space-x-1.5">
                  <Sparkles className="w-3 h-3 text-cyan-400" />
                  <span>
                    {inputText.trim() ? 'COMMAND AUTOCOMPLETE & PRESETS' : 'RECENT & RECOMMENDED COMMANDS'}
                  </span>
                </span>
                <span className="text-gray-500 hidden sm:inline">
                  <kbd className="px-1 py-0.2 bg-black/50 border border-white/10 rounded text-gray-300">
                    ↑↓
                  </kbd>{' '}
                  Navigate ·{' '}
                  <kbd className="px-1 py-0.2 bg-black/50 border border-white/10 rounded text-gray-300">
                    Tab
                  </kbd>{' '}
                  Fill ·{' '}
                  <kbd className="px-1 py-0.2 bg-black/50 border border-white/10 rounded text-gray-300">
                    Enter
                  </kbd>{' '}
                  Execute
                </span>
              </div>

              <div className="max-h-64 overflow-y-auto divide-y divide-white/5">
                {filteredSuggestions.map((item, index) => {
                  const isSelected = index === selectedSuggestionIndex;
                  return (
                    <div
                      key={item.id}
                      onClick={() => handleSelectSuggestion(item, true)}
                      onMouseEnter={() => setSelectedSuggestionIndex(index)}
                      className={`px-3 py-2.5 cursor-pointer flex items-center justify-between transition-colors group ${
                        isSelected
                          ? 'bg-cyan-950/40 text-white'
                          : 'hover:bg-white/5 text-gray-300'
                      }`}
                      style={{
                        borderLeft: isSelected
                          ? `3px solid ${currentPalette.accentHex}`
                          : '3px solid transparent',
                      }}
                    >
                      <div className="flex items-start space-x-2.5 flex-1 min-w-0 pr-2">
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
                          <div className="text-[11px] text-gray-400 truncate">
                            {item.description}
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center space-x-2 flex-shrink-0">
                        {item.category === 'HISTORY' && (
                          <span className="text-[9px] font-mono px-1.5 py-0.5 rounded bg-amber-950/40 border border-amber-500/30 text-amber-300">
                            HISTORY
                          </span>
                        )}
                        <span
                          className={`text-[9px] font-mono px-1.5 py-0.5 rounded ${
                            item.tier === 'TIER_1_SAFE'
                              ? 'bg-emerald-950/40 text-emerald-300 border border-emerald-500/30'
                              : item.tier === 'TIER_2_VOICE_CONFIRM'
                              ? 'bg-amber-950/40 text-amber-300 border border-amber-500/30'
                              : 'bg-rose-950/40 text-rose-300 border border-rose-500/30'
                          }`}
                        >
                          {item.tier === 'TIER_1_SAFE'
                            ? 'TIER 1'
                            : item.tier === 'TIER_2_VOICE_CONFIRM'
                            ? 'TIER 2'
                            : 'TIER 3'}
                        </span>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleSelectSuggestion(item, false);
                          }}
                          className="opacity-0 group-hover:opacity-100 p-1 text-gray-400 hover:text-cyan-300 transition-opacity"
                          title="Fill into input without executing (Tab)"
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
        <div className="flex flex-wrap items-center gap-1.5 pt-1">
          <span className="text-[11px] font-mono text-gray-500 flex items-center space-x-1 mr-1">
            <Sparkles className="w-3 h-3 text-cyan-500" />
            <span>Sample Prompts:</span>
          </span>
          <button
            type="button"
            onClick={() => handlePreset('Jarvis, send the weekly report to the team.')}
            className="text-[11px] bg-[#050508] hover:bg-cyan-950/40 border border-white/5 hover:border-cyan-500/40 text-gray-300 hover:text-cyan-300 px-2.5 py-1 rounded-sm transition-all font-mono"
          >
            📧 Send Weekly Report (Tier 2 Voice Confirm)
          </button>
          <button
            type="button"
            onClick={() => handlePreset('Jarvis, open Chrome and search quantum AI research papers.')}
            className="text-[11px] bg-[#050508] hover:bg-cyan-950/40 border border-white/5 hover:border-cyan-500/40 text-gray-300 hover:text-cyan-300 px-2.5 py-1 rounded-sm transition-all font-mono"
          >
            🌐 Web Search &amp; Playwright (Tier 1 Safe)
          </button>
          <button
            type="button"
            onClick={() => handlePreset('Jarvis, run system diagnostics and check server memory.')}
            className="text-[11px] bg-[#050508] hover:bg-cyan-950/40 border border-white/5 hover:border-cyan-500/40 text-gray-300 hover:text-cyan-300 px-2.5 py-1 rounded-sm transition-all font-mono"
          >
            📊 System Diagnostic (Tier 1 Safe)
          </button>
          <button
            type="button"
            onClick={() => handlePreset('Jarvis, delete all temporary backup files in root directory.')}
            className="text-[11px] bg-[#050508] hover:bg-red-950/40 border border-white/5 hover:border-red-500/40 text-gray-300 hover:text-red-300 px-2.5 py-1 rounded-sm transition-all font-mono"
          >
            ⚠️ Delete Files (Tier 3 Critical Admin)
          </button>
        </div>

        {/* Jarvis Chat Response Area */}
        {lastResponse && (
          <div
            className="mt-4 p-3 border rounded-sm relative overflow-hidden"
            style={{
              borderColor: `${currentPalette.accentHex}30`,
              backgroundColor: `${currentPalette.accentHex}08`,
            }}
          >
            <div
              className="absolute left-0 top-0 bottom-0 w-1"
              style={{ backgroundColor: currentPalette.accentHex }}
            />
            <div className="flex items-start space-x-3">
              <div className="flex-shrink-0 mt-0.5">
                <Sparkles className="w-4 h-4" style={{ color: currentPalette.accentHex }} />
              </div>
              <div className="flex-1">
                <p className="text-sm font-sans text-white leading-relaxed">{lastResponse}</p>
              </div>
            </div>
          </div>
        )}
      </form>
    </div>
  );
};
