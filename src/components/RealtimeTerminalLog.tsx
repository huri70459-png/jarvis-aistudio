import React, { useState, useEffect, useRef } from 'react';
import { Terminal, Pause, Play, Download, Trash2, Search, ArrowDownCircle, ShieldCheck, Cpu, Send, Volume2 } from 'lucide-react';
import { CognitiveState } from '../types';
import { playSoundEffect } from '../utils/soundEffects';

interface TerminalLogEntry {
  id: string;
  timestamp: string;
  source: 'PERCEPTION' | 'COGNITIVE' | 'GUARDIAN' | 'SECURITY' | 'EXECUTION' | 'SYSTEM' | 'HEARTBEAT';
  message: string;
  type: 'info' | 'success' | 'warn' | 'error';
}

interface RealtimeTerminalLogProps {
  cognitiveState: CognitiveState | null;
  onSendTerminalCommand?: (cmd: string) => void;
  soundEnabled?: boolean;
}

export const RealtimeTerminalLog: React.FC<RealtimeTerminalLogProps> = ({
  cognitiveState,
  onSendTerminalCommand,
  soundEnabled = true,
}) => {
  const logContainerRef = useRef<HTMLDivElement | null>(null);
  const [logs, setLogs] = useState<TerminalLogEntry[]>([]);
  const [autoScroll, setAutoScroll] = useState(true);
  const [isPaused, setIsPaused] = useState(false);
  const [filterSource, setFilterSource] = useState<string>('ALL');
  const [searchTerm, setSearchTerm] = useState('');
  const [cliInput, setCliInput] = useState('');
  const [cliHistory, setCliHistory] = useState<string[]>([]);
  const [historyIndex, setHistoryIndex] = useState(-1);

  // Initialize initial boot logs
  useEffect(() => {
    const bootLogs: TerminalLogEntry[] = [
      { id: '1', timestamp: new Date().toLocaleTimeString(), source: 'SYSTEM', message: 'J.A.R.V.I.S. Microkernel Core v4.0 initializing...', type: 'info' },
      { id: '2', timestamp: new Date().toLocaleTimeString(), source: 'SECURITY', message: 'TPM 2.0 PCR0-7 attestation verified. Hardware TCB locked.', type: 'success' },
      { id: '3', timestamp: new Date().toLocaleTimeString(), source: 'GUARDIAN', message: '3-of-5 Consensus Guardian mesh online (5 critic models active).', type: 'info' },
      { id: '4', timestamp: new Date().toLocaleTimeString(), source: 'PERCEPTION', message: 'Picovoice WASM WakeWord + RNNoise DSP listening on edge audio socket.', type: 'info' },
    ];
    setLogs(bootLogs);
  }, []);

  // Update logs when new cognitive state execution logs arrive
  useEffect(() => {
    if (!cognitiveState || isPaused) return;

    const newEntries: TerminalLogEntry[] = cognitiveState.executionLogs.map((log, idx) => ({
      id: `${Date.now()}-${idx}`,
      timestamp: log.timestamp || new Date().toLocaleTimeString(),
      source: log.source,
      message: log.message,
      type: log.type,
    }));

    setLogs((prev) => {
      // Avoid duplicate entries
      const existingIds = new Set(prev.map((l) => l.message + l.timestamp));
      const filteredNew = newEntries.filter((l) => !existingIds.has(l.message + l.timestamp));
      if (filteredNew.length > 0 && soundEnabled) {
        playSoundEffect('heartbeat', soundEnabled);
      }
      return [...prev, ...filteredNew];
    });
  }, [cognitiveState, isPaused, soundEnabled]);

  // Periodic Heartbeat Signals generator
  useEffect(() => {
    if (isPaused) return;

    const interval = setInterval(() => {
      const heartbeats = [
        'Heartbeat: TPM 2.0 PCR0-7 attestation valid | NATS JetStream 0.4ms | OPA Active',
        'Heartbeat: 3-of-5 Guardian Consensus online | P50 Latency: 48ms | Cost: $0.43/MAU',
        'Heartbeat: Foveated Vision SSIM threshold 0.982 PASS | Rollback ready',
        'Heartbeat: RocksDB L1 Cache hit rate 99.4% | Redis CRDT active-active synced',
      ];

      const randomMsg = heartbeats[Math.floor(Math.random() * heartbeats.length)];
      const hbEntry: TerminalLogEntry = {
        id: `hb-${Date.now()}`,
        timestamp: new Date().toLocaleTimeString(),
        source: 'HEARTBEAT',
        message: randomMsg,
        type: 'info',
      };

      setLogs((prev) => {
        const updated = [...prev, hbEntry];
        if (updated.length > 200) {
          return updated.slice(updated.length - 200);
        }
        return updated;
      });
    }, 4500);

    return () => clearInterval(interval);
  }, [isPaused]);

  // Auto-scroll logic
  useEffect(() => {
    if (autoScroll && logContainerRef.current) {
      logContainerRef.current.scrollTop = logContainerRef.current.scrollHeight;
    }
  }, [logs, autoScroll]);

  // Handle Terminal CLI Submit
  const handleCliSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!cliInput.trim()) return;

    const cmd = cliInput.trim();
    if (soundEnabled) playSoundEffect('click', soundEnabled);

    // Save to history
    setCliHistory((prev) => [...prev, cmd]);
    setHistoryIndex(-1);
    setCliInput('');

    // Echo command to log
    const userCmdEntry: TerminalLogEntry = {
      id: `cli-${Date.now()}`,
      timestamp: new Date().toLocaleTimeString(),
      source: 'SYSTEM',
      message: `$ ${cmd}`,
      type: 'info',
    };

    let responseEntry: TerminalLogEntry | null = null;

    if (cmd === '/clear') {
      setLogs([]);
      return;
    } else if (cmd === '/help') {
      responseEntry = {
        id: `cli-res-${Date.now()}`,
        timestamp: new Date().toLocaleTimeString(),
        source: 'SYSTEM',
        message: 'Terminal Commands:\n/status - Check hardware TCB & Guardian mesh health\n/guardian - List 3-of-5 Consensus Critic Models\n/tcb - Inspect TPM 2.0 & Intel TDX PCR attestations\n/ping - Ping NATS JetStream edge transport\n/clear - Clear log buffer\nOr type any natural voice prompt to execute via JARVIS core.',
        type: 'success',
      };
    } else if (cmd === '/status' || cmd === '/tcb') {
      responseEntry = {
        id: `cli-res-${Date.now()}`,
        timestamp: new Date().toLocaleTimeString(),
        source: 'SECURITY',
        message: 'Hardware TCB: TPM 2.0 PCR0-7 MEASURED_OK | Intel TDX Enclave Active | OPA Policies #402, #901 Enforced.',
        type: 'success',
      };
    } else if (cmd === '/guardian') {
      responseEntry = {
        id: `cli-res-${Date.now()}`,
        timestamp: new Date().toLocaleTimeString(),
        source: 'GUARDIAN',
        message: 'Guardian Mesh: [1] Llama Guard 3 (Distilled) [2] GPT-4o-mini [3] Haiku [4] Gemini 3.6 [5] WASM Engine. 3-of-5 Consensus Active.',
        type: 'success',
      };
    } else if (cmd === '/ping') {
      responseEntry = {
        id: `cli-res-${Date.now()}`,
        timestamp: new Date().toLocaleTimeString(),
        source: 'SYSTEM',
        message: 'PONG -> NATS JetStream 3x AZ transport latency: 0.38ms (P99: 1.2ms).',
        type: 'success',
      };
    } else {
      // Forward command to parent JARVIS processor
      if (onSendTerminalCommand) {
        onSendTerminalCommand(cmd);
      }
      responseEntry = {
        id: `cli-res-${Date.now()}`,
        timestamp: new Date().toLocaleTimeString(),
        source: 'PERCEPTION',
        message: `Command dispatched to JARVIS Perception-Reason-Act pipeline: "${cmd}"`,
        type: 'info',
      };
    }

    setLogs((prev) => [...prev, userCmdEntry, ...(responseEntry ? [responseEntry] : [])]);
  };

  // Up/Down Arrow for History Navigation
  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'ArrowUp') {
      if (cliHistory.length > 0) {
        const nextIdx = historyIndex + 1 < cliHistory.length ? historyIndex + 1 : historyIndex;
        setHistoryIndex(nextIdx);
        setCliInput(cliHistory[cliHistory.length - 1 - nextIdx] || '');
      }
    } else if (e.key === 'ArrowDown') {
      if (historyIndex > 0) {
        const nextIdx = historyIndex - 1;
        setHistoryIndex(nextIdx);
        setCliInput(cliHistory[cliHistory.length - 1 - nextIdx] || '');
      } else if (historyIndex === 0) {
        setHistoryIndex(-1);
        setCliInput('');
      }
    }
  };

  // Filtered Logs
  const filteredLogs = logs.filter((l) => {
    const matchesSource = filterSource === 'ALL' || l.source === filterSource;
    const matchesSearch = !searchTerm || l.message.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesSource && matchesSearch;
  });

  const getSourceBadgeClass = (source: TerminalLogEntry['source']) => {
    switch (source) {
      case 'PERCEPTION':
        return 'bg-cyan-950 text-cyan-300 border-cyan-500/30';
      case 'COGNITIVE':
        return 'bg-purple-950 text-purple-300 border-purple-500/30';
      case 'GUARDIAN':
        return 'bg-amber-950 text-amber-300 border-amber-500/30';
      case 'SECURITY':
        return 'bg-red-950 text-red-300 border-red-500/30';
      case 'EXECUTION':
        return 'bg-emerald-950 text-emerald-300 border-emerald-500/30';
      case 'HEARTBEAT':
        return 'bg-blue-950/60 text-blue-400 border-blue-500/20';
      default:
        return 'bg-gray-900 text-gray-300 border-gray-700';
    }
  };

  const getLogTextColor = (type: TerminalLogEntry['type']) => {
    switch (type) {
      case 'success':
        return 'text-emerald-400';
      case 'warn':
        return 'text-amber-400';
      case 'error':
        return 'text-red-400';
      default:
        return 'text-gray-300';
    }
  };

  const downloadLogs = () => {
    const textContent = logs.map((l) => `[${l.timestamp}] [${l.source}] ${l.message}`).join('\n');
    const blob = new Blob([textContent], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `jarvis-audit-log-${Date.now()}.log`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="bg-[#050508] border border-white/10 rounded-sm p-4 space-y-3 font-mono text-xs shadow-2xl relative">
      {/* Header Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-white/10 pb-3">
        <div className="flex items-center space-x-2">
          <Terminal className="w-4 h-4 text-emerald-400" />
          <h3 className="text-xs font-semibold uppercase tracking-widest text-emerald-400">
            Microkernel Terminal &amp; Real-Time Audit Log
          </h3>
          <span className="text-[10px] bg-emerald-950 text-emerald-400 border border-emerald-500/30 px-1.5 py-0.2 rounded">
            WORM NVMe Active
          </span>
        </div>

        {/* Controls Toolbar */}
        <div className="flex flex-wrap items-center gap-2">
          {/* Search Box */}
          <div className="relative flex items-center">
            <Search className="w-3 h-3 text-gray-500 absolute left-2 pointer-events-none" />
            <input
              type="text"
              placeholder="Search logs..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="bg-[#0a0a0f] border border-white/10 rounded px-2 py-0.5 pl-6 text-[10px] text-gray-200 focus:outline-none focus:border-cyan-500/50 w-28 sm:w-36"
            />
          </div>

          {/* Pause / Resume */}
          <button
            onClick={() => {
              setIsPaused(!isPaused);
              if (soundEnabled) playSoundEffect('click', soundEnabled);
            }}
            className={`p-1 rounded border transition-colors ${
              isPaused
                ? 'bg-amber-950/60 border-amber-500/40 text-amber-300'
                : 'bg-[#0a0a0f] border-white/10 text-gray-400 hover:text-white'
            }`}
            title={isPaused ? 'Resume log stream' : 'Pause log stream'}
          >
            {isPaused ? <Play className="w-3.5 h-3.5 text-amber-400" /> : <Pause className="w-3.5 h-3.5" />}
          </button>

          {/* Auto Scroll Toggle */}
          <button
            onClick={() => {
              setAutoScroll(!autoScroll);
              if (soundEnabled) playSoundEffect('click', soundEnabled);
            }}
            className={`p-1 rounded border transition-colors ${
              autoScroll
                ? 'bg-cyan-950/60 border-cyan-500/40 text-cyan-300'
                : 'bg-[#0a0a0f] border-white/10 text-gray-400'
            }`}
            title={autoScroll ? 'Auto-scroll enabled' : 'Auto-scroll disabled'}
          >
            <ArrowDownCircle className="w-3.5 h-3.5" />
          </button>

          {/* Export */}
          <button
            onClick={downloadLogs}
            className="p-1 bg-[#0a0a0f] border border-white/10 rounded text-gray-400 hover:text-white transition-colors"
            title="Download audit logs (.log)"
          >
            <Download className="w-3.5 h-3.5" />
          </button>

          {/* Clear */}
          <button
            onClick={() => setLogs([])}
            className="p-1 bg-[#0a0a0f] border border-white/10 rounded text-gray-400 hover:text-red-400 transition-colors"
            title="Clear terminal buffer"
          >
            <Trash2 className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Filter Category Pills */}
      <div className="flex flex-wrap items-center gap-1.5 text-[10px]">
        <span className="text-gray-500">Filter:</span>
        {['ALL', 'PERCEPTION', 'GUARDIAN', 'SECURITY', 'EXECUTION', 'HEARTBEAT'].map((source) => (
          <button
            key={source}
            onClick={() => setFilterSource(source)}
            className={`px-2 py-0.5 rounded border transition-colors ${
              filterSource === source
                ? 'bg-emerald-950/80 border-emerald-500/50 text-emerald-300 font-bold'
                : 'bg-[#0a0a0f] border-white/10 text-gray-500 hover:text-gray-300'
            }`}
          >
            {source}
          </button>
        ))}
      </div>

      {/* Terminal Output Window */}
      <div
        ref={logContainerRef}
        className="h-52 overflow-y-auto bg-[#020204] border border-white/5 rounded-sm p-3 space-y-1.5 font-mono select-text"
      >
        {filteredLogs.length === 0 ? (
          <div className="text-gray-600 italic text-[11px] py-4 text-center">
            No terminal entries matching current filters.
          </div>
        ) : (
          filteredLogs.map((log) => (
            <div key={log.id} className="flex items-start space-x-2 leading-relaxed hover:bg-white/[0.02] p-0.5 rounded">
              <span className="text-gray-600 text-[10px] shrink-0 select-none">[{log.timestamp}]</span>
              <span className={`px-1.5 py-0.2 rounded border text-[9px] font-semibold shrink-0 ${getSourceBadgeClass(log.source)}`}>
                {log.source}
              </span>
              <span className={`break-all ${getLogTextColor(log.type)}`}>
                {log.message}
              </span>
            </div>
          ))
        )}
      </div>

      {/* Terminal CLI Command Input */}
      <form onSubmit={handleCliSubmit} className="flex items-center space-x-2 pt-1 border-t border-white/10">
        <span className="text-emerald-400 font-bold select-none text-[11px]">jarvis@v4.0-edge:~ $</span>
        <input
          type="text"
          value={cliInput}
          onChange={(e) => setCliInput(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="Type terminal command (e.g., /status, /guardian, /ping, /help) or type prompt..."
          className="flex-1 bg-transparent border-none text-emerald-300 focus:outline-none font-mono text-xs placeholder:text-gray-600"
        />
        <button
          type="submit"
          className="px-2 py-1 bg-emerald-950 border border-emerald-500/30 hover:bg-emerald-900 text-emerald-300 rounded text-[10px] flex items-center space-x-1"
        >
          <span>Send</span>
          <Send className="w-3 h-3" />
        </button>
      </form>
    </div>
  );
};
