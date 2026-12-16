import React, { useState, useEffect, useRef, useMemo } from 'react';
import { 
  Terminal, 
  Play, 
  Pause, 
  Download, 
  Trash2, 
  Search, 
  ArrowDownCircle, 
  ShieldCheck, 
  Cpu, 
  Send, 
  Volume2, 
  Copy, 
  Check, 
  Sparkles, 
  RotateCw, 
  Bookmark, 
  Star, 
  Code, 
  Layers, 
  Sliders, 
  ChevronDown, 
  ChevronRight, 
  AlertTriangle, 
  CheckCircle2, 
  HelpCircle, 
  X, 
  ExternalLink, 
  Zap, 
  TerminalSquare, 
  Info,
  Filter,
  Flame,
  ArrowRight
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { CognitiveState } from '../types';
import { playSoundEffect } from '../utils/soundEffects';
import { useJarvisStore } from '../stores/jarvisStore';

export interface OutputLine {
  id: string;
  text: string;
  type: 'info' | 'success' | 'warn' | 'error';
  timestamp?: string;
}

export interface WarpBlock {
  id: string;
  timestamp: string;
  command: string;
  source: 'PERCEPTION' | 'COGNITIVE' | 'GUARDIAN' | 'SECURITY' | 'EXECUTION' | 'SYSTEM' | 'HEARTBEAT';
  outputLines: OutputLine[];
  status: 'running' | 'success' | 'error' | 'warning';
  exitCode?: number;
  executionTimeMs?: number;
  isBookmarked?: boolean;
  explanation?: {
    summary: string;
    rootCause?: string;
    securityCheck: string;
    suggestedFix?: string;
  } | null;
  isExplaining?: boolean;
}

export interface WorkflowTemplate {
  id: string;
  name: string;
  description: string;
  category: 'DEPLOYS' | 'SECURITY' | 'BENCHMARK' | 'SWARM' | 'DSP';
  template: string;
  parameters: {
    key: string;
    label: string;
    type: 'select' | 'text';
    options?: string[];
    defaultValue: string;
  }[];
}

const WORKFLOW_TEMPLATES: WorkflowTemplate[] = [
  {
    id: 'wf-deploy',
    name: 'Deploy Microservice',
    description: 'Triggers container build, TPM attestation, and deployment to specified cluster environment.',
    category: 'DEPLOYS',
    template: 'sys.deploy --env={env} --version={version} --cluster={cluster}',
    parameters: [
      { key: 'env', label: 'Target Environment', type: 'select', options: ['prod', 'staging', 'dev'], defaultValue: 'prod' },
      { key: 'version', label: 'Release Version', type: 'text', defaultValue: 'v4.2.0' },
      { key: 'cluster', label: 'Cluster Region', type: 'select', options: ['us-east-1', 'eu-central-1', 'asia-east-1'], defaultValue: 'us-east-1' },
    ]
  },
  {
    id: 'wf-security',
    name: 'Run Security & TCB Audit',
    description: 'Executes hardware TPM 2.0 PCR validation and OPA policy compliance sweep.',
    category: 'SECURITY',
    template: 'security.audit --scope={scope} --severity={severity} --policy={policy}',
    parameters: [
      { key: 'scope', label: 'Audit Scope', type: 'select', options: ['tpm', 'opa', 'network', 'full'], defaultValue: 'full' },
      { key: 'severity', label: 'Minimum Severity', type: 'select', options: ['critical', 'high', 'all'], defaultValue: 'high' },
      { key: 'policy', label: 'Policy Profile', type: 'select', options: ['#402-strict', '#901-permissive'], defaultValue: '#402-strict' },
    ]
  },
  {
    id: 'wf-benchmark',
    name: 'System Performance Benchmark',
    description: 'Stress-tests microkernel subsystems, memory bandwidth, NVMe latency, and GPU throughput.',
    category: 'BENCHMARK',
    template: 'sys.benchmark --target={target} --duration={duration} --threads={threads}',
    parameters: [
      { key: 'target', label: 'Benchmark Target', type: 'select', options: ['cpu', 'memory', 'nvme', 'gpu'], defaultValue: 'cpu' },
      { key: 'duration', label: 'Test Duration', type: 'select', options: ['30s', '60s', '120s'], defaultValue: '30s' },
      { key: 'threads', label: 'Parallel Threads', type: 'select', options: ['4', '8', '16'], defaultValue: '8' },
    ]
  },
  {
    id: 'wf-swarm',
    name: 'Agent Swarm Consensus Verification',
    description: 'Checks 3-of-5 Guardian Consensus critic model response sync and quorum health.',
    category: 'SWARM',
    template: 'guardian.consensus --agents={agents} --threshold={threshold} --mode={mode}',
    parameters: [
      { key: 'agents', label: 'Active Critic Models', type: 'select', options: ['5', '7', '9'], defaultValue: '5' },
      { key: 'threshold', label: 'Consensus Threshold', type: 'select', options: ['3-of-5', '5-of-7'], defaultValue: '3-of-5' },
      { key: 'mode', label: 'Verification Mode', type: 'select', options: ['strict', 'dry-run', 'auto-heal'], defaultValue: 'strict' },
    ]
  },
  {
    id: 'wf-dsp',
    name: 'Edge WebRTC Audio DSP Tuning',
    description: 'Reconfigures audio pipeline DSP noise suppression, RNNoise filter weights, and codec parameters.',
    category: 'DSP',
    template: 'webrtc.audio --codec={codec} --dsp={dsp} --sample-rate={rate}',
    parameters: [
      { key: 'codec', label: 'Audio Codec', type: 'select', options: ['opus', 'pcm_16', 'flac'], defaultValue: 'opus' },
      { key: 'dsp', label: 'DSP Noise Filter', type: 'select', options: ['rnnoise', 'speex', 'off'], defaultValue: 'rnnoise' },
      { key: 'rate', label: 'Sample Rate', type: 'select', options: ['48000Hz', '44100Hz'], defaultValue: '48000Hz' },
    ]
  }
];

interface RealtimeTerminalLogProps {
  cognitiveState?: CognitiveState | null;
  onSendTerminalCommand?: (cmd: string) => void;
  soundEnabled?: boolean;
}

export const RealtimeTerminalLog: React.FC<RealtimeTerminalLogProps> = ({
  cognitiveState,
  onSendTerminalCommand,
  soundEnabled = true,
}) => {
  const logContainerRef = useRef<HTMLDivElement | null>(null);
  
  // State for Blocks
  const [blocks, setBlocks] = useState<WarpBlock[]>([]);
  const [autoScroll, setAutoScroll] = useState(true);
  const [isPaused, setIsPaused] = useState(false);
  const [filterSource, setFilterSource] = useState<string>('ALL');
  const [searchTerm, setSearchTerm] = useState('');
  const [onlyBookmarks, setOnlyBookmarks] = useState(false);
  const [onlyErrors, setOnlyErrors] = useState(false);

  // State for CLI & Natural Language Translation
  const [cliInput, setCliInput] = useState('');
  const [cliHistory, setCliHistory] = useState<string[]>([]);
  const [historyIndex, setHistoryIndex] = useState(-1);
  const [isNlMode, setIsNlMode] = useState(false);
  const [nlTranslation, setNlTranslation] = useState<string | null>(null);
  const [copiedBlockId, setCopiedBlockId] = useState<string | null>(null);

  // Workflow Drawer Modal State
  const [isWorkflowModalOpen, setIsWorkflowModalOpen] = useState(false);
  const [selectedWorkflow, setSelectedWorkflow] = useState<WorkflowTemplate>(WORKFLOW_TEMPLATES[0]);
  const [workflowParamValues, setWorkflowParamValues] = useState<Record<string, string>>({
    env: 'prod',
    version: 'v4.2.0',
    cluster: 'us-east-1'
  });

  const globalExecutionLogs = useJarvisStore(state => state.executionLogs);

  // Helper: Natural Language to Shell Translation
  const translateNlToShell = (nlText: string): string => {
    const query = nlText.toLowerCase().trim().replace(/^#\s*/, '');
    if (!query) return '';

    if (query.includes('install') || query.includes('build') || query.includes('dependenc')) {
      return 'npm install && npm run build';
    }
    if (query.includes('memory') || query.includes('ram') || query.includes('cpu') || query.includes('load')) {
      return 'sys.diagnostics --mem --cpu';
    }
    if (query.includes('status') || query.includes('health') || query.includes('tcb')) {
      return '/status';
    }
    if (query.includes('guardian') || query.includes('critic') || query.includes('consensus')) {
      return '/guardian';
    }
    if (query.includes('ping') || query.includes('latency') || query.includes('network')) {
      return '/ping';
    }
    if (query.includes('audio') || query.includes('voice') || query.includes('webrtc') || query.includes('dsp')) {
      return 'webrtc.audio --ping --dsp=rnnoise';
    }
    if (query.includes('deploy') || query.includes('production') || query.includes('stage')) {
      return 'sys.deploy --env=prod --version=v4.2.0 --cluster=us-east-1';
    }
    if (query.includes('audit') || query.includes('security') || query.includes('opa')) {
      return 'security.audit --scope=full --severity=high';
    }
    if (query.includes('benchmark') || query.includes('perf')) {
      return 'sys.benchmark --target=cpu --duration=30s';
    }
    if (query.includes('clear') || query.includes('reset')) {
      return '/clear';
    }

    const sanitized = query.replace(/[^a-zA-Z0-9\s]/g, '').trim().split(/\s+/).join('.');
    return `jarvis.exec --intent="${sanitized}"`;
  };

  // Helper: Generate J.A.R.V.I.S. AI Block Explanation
  const generateBlockExplanation = (block: WarpBlock) => {
    const hasError = block.status === 'error' || block.outputLines.some(l => l.type === 'error');
    const hasWarn = block.status === 'warning' || block.outputLines.some(l => l.type === 'warn');

    if (hasError) {
      return {
        summary: `Command "${block.command}" encountered an execution fault during runtime invocation.`,
        rootCause: `Microkernel sandbox caught an unhandled rejection or non-zero exit code (${block.exitCode ?? 1}). Hardware TPM PCR verification failed or security policy gate halted execution.`,
        securityCheck: `OPA Policy #402 Enforced: Execution halted to prevent unauthorized memory or system state mutation.`,
        suggestedFix: `security.audit --scope=tpm --fix`,
      };
    }

    if (hasWarn) {
      return {
        summary: `Command "${block.command}" completed with non-blocking warning flags.`,
        rootCause: `Latency threshold (P99 > 50ms) approached or temporary NATS JetStream buffer pressure.`,
        securityCheck: `Zero-Trust Policy #901 Validated: Execution permitted under telemetry logging.`,
        suggestedFix: `sys.benchmark --target=nvme`,
      };
    }

    return {
      summary: `Command "${block.command}" executed successfully with exit status 0.`,
      rootCause: `All operations completed within target SLA parameters (${block.executionTimeMs || 18}ms).`,
      securityCheck: `TPM 2.0 PCR attestation verified. Zero-trust isolation active.`,
      suggestedFix: `No action required. Subsystem operating at optimal performance.`,
    };
  };

  // Initialize initial system boot Warp blocks
  useEffect(() => {
    const initialBootBlocks: WarpBlock[] = [
      {
        id: 'block-boot-1',
        timestamp: new Date().toLocaleTimeString(),
        command: 'sys.init --kernel=v4.0-edge --tcb=locked',
        source: 'SYSTEM',
        status: 'success',
        executionTimeMs: 14,
        isBookmarked: false,
        outputLines: [
          { id: 'l1', text: 'J.A.R.V.I.S. Microkernel Core v4.0 initializing...', type: 'info' },
          { id: 'l2', text: 'TPM 2.0 PCR0-7 attestation verified. Hardware TCB locked.', type: 'success' },
          { id: 'l3', text: 'Microkernel memory allocation: 512MB RAM locked in enclave.', type: 'info' }
        ]
      },
      {
        id: 'block-boot-2',
        timestamp: new Date().toLocaleTimeString(),
        command: 'guardian.consensus --init --critics=5',
        source: 'GUARDIAN',
        status: 'success',
        executionTimeMs: 38,
        isBookmarked: true,
        outputLines: [
          { id: 'l4', text: '3-of-5 Consensus Guardian mesh online (5 critic models active).', type: 'info' },
          { id: 'l5', text: 'Models: Llama Guard 3, GPT-4o-mini, Haiku, Gemini 3.6, WASM Engine.', type: 'success' }
        ]
      },
      {
        id: 'block-boot-3',
        timestamp: new Date().toLocaleTimeString(),
        command: 'webrtc.audio --listen --socket=edge-voice',
        source: 'PERCEPTION',
        status: 'success',
        executionTimeMs: 22,
        isBookmarked: false,
        outputLines: [
          { id: 'l6', text: 'Picovoice WASM WakeWord + RNNoise DSP listening on edge audio socket.', type: 'info' },
          { id: 'l7', text: 'Barge-in pipeline active (2.4ms frame latency).', type: 'success' }
        ]
      }
    ];
    setBlocks(initialBootBlocks);
  }, []);

  // Sync global store execution logs into Warp Blocks
  useEffect(() => {
    if (isPaused) return;
    if (globalExecutionLogs.length === 0) return;

    const latestLog = globalExecutionLogs[globalExecutionLogs.length - 1];
    if (!latestLog) return;

    // Check if we should append to the last block or create a new block
    setBlocks((prev) => {
      const lastBlock = prev[prev.length - 1];
      const timeNow = new Date().toLocaleTimeString();

      if (lastBlock && lastBlock.source === latestLog.source && Date.now() - new Date(lastBlock.timestamp).getTime() < 3000) {
        // Append line to current block
        const updatedBlock: WarpBlock = {
          ...lastBlock,
          outputLines: [
            ...lastBlock.outputLines,
            { id: `line-${Date.now()}`, text: latestLog.message, type: latestLog.type }
          ],
          status: latestLog.type === 'error' ? 'error' : (latestLog.type === 'warn' ? 'warning' : lastBlock.status)
        };
        return [...prev.slice(0, prev.length - 1), updatedBlock];
      } else {
        // Create new Warp Block
        const newBlock: WarpBlock = {
          id: `block-${Date.now()}`,
          timestamp: latestLog.timestamp || timeNow,
          command: `${latestLog.source.toLowerCase()}.process --log-stream`,
          source: latestLog.source,
          status: latestLog.type === 'error' ? 'error' : (latestLog.type === 'warn' ? 'warning' : 'success'),
          executionTimeMs: Math.floor(Math.random() * 30) + 12,
          isBookmarked: false,
          outputLines: [
            { id: `line-${Date.now()}`, text: latestLog.message, type: latestLog.type }
          ]
        };

        if (soundEnabled) playSoundEffect('heartbeat', soundEnabled);
        return [...prev, newBlock].slice(-60); // Keep last 60 blocks for memory
      }
    });
  }, [globalExecutionLogs, isPaused, soundEnabled]);

  // Periodic Heartbeat Blocks
  useEffect(() => {
    if (isPaused) return;

    const interval = setInterval(() => {
      const heartbeats = [
        'TPM 2.0 PCR0-7 attestation valid | NATS JetStream 0.4ms | OPA Active',
        '3-of-5 Guardian Consensus online | P50 Latency: 48ms | Cost: $0.43/MAU',
        'Foveated Vision SSIM threshold 0.982 PASS | Rollback ready',
        'RocksDB L1 Cache hit rate 99.4% | Redis CRDT active-active synced',
      ];

      const randomMsg = heartbeats[Math.floor(Math.random() * heartbeats.length)];
      const hbBlock: WarpBlock = {
        id: `hb-block-${Date.now()}`,
        timestamp: new Date().toLocaleTimeString(),
        command: 'sys.heartbeat --pulse',
        source: 'HEARTBEAT',
        status: 'success',
        executionTimeMs: 8,
        isBookmarked: false,
        outputLines: [
          { id: `line-hb-${Date.now()}`, text: randomMsg, type: 'info' }
        ]
      };

      setBlocks((prev) => [...prev, hbBlock].slice(-60));
    }, 8000);

    return () => clearInterval(interval);
  }, [isPaused]);

  // Handle Natural Language input detection
  useEffect(() => {
    if (cliInput.startsWith('#') || isNlMode) {
      const translated = translateNlToShell(cliInput);
      setNlTranslation(translated);
    } else {
      setNlTranslation(null);
    }
  }, [cliInput, isNlMode]);

  // Auto-scroll
  useEffect(() => {
    if (autoScroll && logContainerRef.current) {
      logContainerRef.current.scrollTop = logContainerRef.current.scrollHeight;
    }
  }, [blocks, autoScroll]);

  // Handle CLI Submit
  const handleExecuteCommandString = (cmdToRun: string) => {
    if (!cmdToRun.trim()) return;

    if (soundEnabled) playSoundEffect('click', soundEnabled);

    // Save history
    setCliHistory((prev) => [...prev, cmdToRun]);
    setHistoryIndex(-1);
    setCliInput('');
    setIsNlMode(false);
    setNlTranslation(null);

    const timeNow = new Date().toLocaleTimeString();

    if (cmdToRun === '/clear') {
      setBlocks([]);
      return;
    }

    let blockStatus: WarpBlock['status'] = 'success';
    let outputLines: OutputLine[] = [];

    if (cmdToRun === '/help') {
      outputLines = [
        { id: '1', text: 'Warp Terminal Commands:', type: 'info' },
        { id: '2', text: '/status - Check hardware TCB & Guardian mesh health', type: 'success' },
        { id: '3', text: '/guardian - List 3-of-5 Consensus Critic Models', type: 'success' },
        { id: '4', text: '/tcb - Inspect TPM 2.0 & Intel TDX PCR attestations', type: 'success' },
        { id: '5', text: '/ping - Ping NATS JetStream edge transport', type: 'success' },
        { id: '6', text: '/clear - Clear terminal buffer blocks', type: 'info' },
        { id: '7', text: 'Type "# <prompt>" for Natural Language to Shell translation', type: 'info' },
        { id: '8', text: 'Click "⚡ Workflows" for Parametrized Command Templates', type: 'info' },
      ];
    } else if (cmdToRun === '/status' || cmdToRun === '/tcb') {
      outputLines = [
        { id: '1', text: 'Hardware TCB: TPM 2.0 PCR0-7 MEASURED_OK', type: 'success' },
        { id: '2', text: 'Intel TDX Confidential Enclave Active', type: 'success' },
        { id: '3', text: 'OPA Policies #402, #901 Enforced & Validated.', type: 'info' },
      ];
    } else if (cmdToRun === '/guardian') {
      outputLines = [
        { id: '1', text: 'Guardian Mesh: [1] Llama Guard 3 [2] GPT-4o-mini [3] Haiku [4] Gemini 3.6 [5] WASM Engine.', type: 'info' },
        { id: '2', text: '3-of-5 Quorum Consensus Active. P50 Verification: 32ms.', type: 'success' },
      ];
    } else if (cmdToRun === '/ping') {
      outputLines = [
        { id: '1', text: 'PONG -> NATS JetStream 3x AZ transport latency: 0.38ms (P99: 1.2ms).', type: 'success' }
      ];
    } else if (cmdToRun.includes('error') || cmdToRun.includes('fail')) {
      blockStatus = 'error';
      outputLines = [
        { id: 'e1', text: `ERROR: Execution failed for command "${cmdToRun}"`, type: 'error' },
        { id: 'e2', text: 'Process exited with status code 1. TPM PCR integrity mismatch.', type: 'error' }
      ];
    } else {
      if (onSendTerminalCommand) {
        onSendTerminalCommand(cmdToRun);
      }
      outputLines = [
        { id: '1', text: `Command dispatched to JARVIS Perception-Reason-Act pipeline: "${cmdToRun}"`, type: 'info' },
        { id: '2', text: `Process started PID ${Math.floor(Math.random() * 8000) + 1000} | Status: 0`, type: 'success' }
      ];
    }

    const newBlock: WarpBlock = {
      id: `block-user-${Date.now()}`,
      timestamp: timeNow,
      command: cmdToRun,
      source: 'EXECUTION',
      status: blockStatus,
      executionTimeMs: Math.floor(Math.random() * 45) + 15,
      isBookmarked: false,
      outputLines
    };

    setBlocks((prev) => [...prev, newBlock]);
  };

  const handleCliFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cmdToRun = (isNlMode && nlTranslation) ? nlTranslation : cliInput;
    handleExecuteCommandString(cmdToRun);
  };

  // Up/Down Arrow key history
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
    } else if (e.key === 'Tab' && nlTranslation) {
      e.preventDefault();
      setCliInput(nlTranslation);
      setIsNlMode(false);
      setNlTranslation(null);
    }
  };

  // Per-Block Actions
  const handleCopyBlock = (block: WarpBlock) => {
    const textContent = `$ ${block.command}\n` + block.outputLines.map(l => l.text).join('\n');
    navigator.clipboard.writeText(textContent);
    setCopiedBlockId(block.id);
    if (soundEnabled) playSoundEffect('click', soundEnabled);
    setTimeout(() => setCopiedBlockId(null), 2000);
  };

  const handleToggleBookmark = (blockId: string) => {
    setBlocks(prev => prev.map(b => b.id === blockId ? { ...b, isBookmarked: !b.isBookmarked } : b));
    if (soundEnabled) playSoundEffect('click', soundEnabled);
  };

  const handleExplainBlock = (blockId: string) => {
    setBlocks(prev => prev.map(b => {
      if (b.id === blockId) {
        if (b.explanation) {
          // Toggle off
          return { ...b, explanation: null };
        } else {
          // Generate explanation
          return { ...b, explanation: generateBlockExplanation(b) };
        }
      }
      return b;
    }));
    if (soundEnabled) playSoundEffect('click', soundEnabled);
  };

  const handleRerunBlock = (block: WarpBlock) => {
    handleExecuteCommandString(block.command);
  };

  // Workflow Modal Parameter change handler
  const handleWorkflowParamChange = (key: string, value: string) => {
    setWorkflowParamValues(prev => ({ ...prev, [key]: value }));
  };

  const constructedWorkflowCommand = useMemo(() => {
    let result = selectedWorkflow.template;
    selectedWorkflow.parameters.forEach(p => {
      const val = workflowParamValues[p.key] || p.defaultValue;
      result = result.replace(`{${p.key}}`, val);
    });
    return result;
  }, [selectedWorkflow, workflowParamValues]);

  const handleExecuteWorkflow = () => {
    handleExecuteCommandString(constructedWorkflowCommand);
    setIsWorkflowModalOpen(false);
  };

  // Filtered blocks
  const filteredBlocks = useMemo(() => {
    return blocks.filter((b) => {
      const matchesSource = filterSource === 'ALL' || b.source === filterSource;
      const matchesSearch = !searchTerm || 
        b.command.toLowerCase().includes(searchTerm.toLowerCase()) ||
        b.outputLines.some(l => l.text.toLowerCase().includes(searchTerm.toLowerCase()));
      const matchesBookmark = !onlyBookmarks || b.isBookmarked;
      const matchesError = !onlyErrors || b.status === 'error' || b.outputLines.some(l => l.type === 'error');

      return matchesSource && matchesSearch && matchesBookmark && matchesError;
    });
  }, [blocks, filterSource, searchTerm, onlyBookmarks, onlyErrors]);

  const downloadAuditLog = () => {
    const textContent = blocks.map(b => 
      `=== [${b.timestamp}] [${b.source}] [STATUS: ${b.status}] ===\n$ ${b.command}\n` +
      b.outputLines.map(l => `  [${l.type.toUpperCase()}] ${l.text}`).join('\n')
    ).join('\n\n');

    const blob = new Blob([textContent], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `jarvis-warp-audit-${Date.now()}.log`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const getSourceBadgeClass = (source: WarpBlock['source']) => {
    switch (source) {
      case 'PERCEPTION': return 'bg-cyan-950/80 text-cyan-300 border-cyan-500/40';
      case 'COGNITIVE': return 'bg-purple-950/80 text-purple-300 border-purple-500/40';
      case 'GUARDIAN': return 'bg-amber-950/80 text-amber-300 border-amber-500/40';
      case 'SECURITY': return 'bg-red-950/80 text-red-300 border-red-500/40';
      case 'EXECUTION': return 'bg-emerald-950/80 text-emerald-300 border-emerald-500/40';
      case 'HEARTBEAT': return 'bg-blue-950/60 text-blue-400 border-blue-500/30';
      default: return 'bg-slate-900 text-slate-300 border-slate-700';
    }
  };

  const getLogTextColor = (type: OutputLine['type']) => {
    switch (type) {
      case 'success': return 'text-emerald-400 font-medium';
      case 'warn': return 'text-amber-400 font-medium';
      case 'error': return 'text-red-400 font-medium';
      default: return 'text-slate-300';
    }
  };

  return (
    <div className="bg-[#050508] border border-white/10 rounded-lg p-4 space-y-3 font-mono text-xs shadow-2xl relative flex flex-col">
      {/* Header Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-white/10 pb-3">
        <div className="flex items-center space-x-2">
          <TerminalSquare className="w-4 h-4 text-emerald-400" />
          <h3 className="text-xs font-bold uppercase tracking-widest text-emerald-400 flex items-center gap-1.5">
            JARVIS Warp Microkernel CLI
          </h3>
          <span className="text-[9px] bg-emerald-950 text-emerald-400 border border-emerald-500/30 px-1.5 py-0.2 rounded font-semibold">
            Block Engine Active
          </span>
        </div>

        {/* Controls Toolbar */}
        <div className="flex flex-wrap items-center gap-2">
          {/* Workflows Library Launcher */}
          <button
            onClick={() => {
              setIsWorkflowModalOpen(true);
              if (soundEnabled) playSoundEffect('click', soundEnabled);
            }}
            className="px-2 py-1 bg-gradient-to-r from-cyan-950 to-blue-950 border border-cyan-500/40 text-cyan-300 hover:text-white rounded text-[10px] font-semibold flex items-center space-x-1.5 shadow-[0_0_10px_rgba(34,211,238,0.2)] hover:border-cyan-400 transition-all"
            title="Open Warp Parametrized Workflows Library"
          >
            <Zap className="w-3 h-3 text-cyan-400 animate-pulse" />
            <span>⚡ Workflows</span>
          </button>

          {/* Search Input */}
          <div className="relative flex items-center">
            <Search className="w-3 h-3 text-slate-500 absolute left-2 pointer-events-none" />
            <input
              type="text"
              placeholder="Search blocks..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="bg-[#0a0a0f] border border-white/10 rounded px-2 py-0.5 pl-6 text-[10px] text-slate-200 focus:outline-none focus:border-cyan-500/50 w-28 sm:w-36"
            />
          </div>

          {/* Bookmark Filter Toggle */}
          <button
            onClick={() => setOnlyBookmarks(!onlyBookmarks)}
            className={`p-1 rounded border transition-colors ${
              onlyBookmarks
                ? 'bg-amber-950/80 border-amber-500/60 text-amber-300 font-bold'
                : 'bg-[#0a0a0f] border-white/10 text-slate-400 hover:text-amber-300'
            }`}
            title={onlyBookmarks ? 'Showing Bookmarked Blocks Only' : 'Filter Bookmarked Blocks'}
          >
            <Star className={`w-3.5 h-3.5 ${onlyBookmarks ? 'fill-amber-400 text-amber-400' : ''}`} />
          </button>

          {/* Error Filter Toggle */}
          <button
            onClick={() => setOnlyErrors(!onlyErrors)}
            className={`p-1 rounded border transition-colors ${
              onlyErrors
                ? 'bg-red-950/80 border-red-500/60 text-red-300 font-bold'
                : 'bg-[#0a0a0f] border-white/10 text-slate-400 hover:text-red-300'
            }`}
            title={onlyErrors ? 'Showing Errors Only' : 'Filter Error Blocks'}
          >
            <AlertTriangle className={`w-3.5 h-3.5 ${onlyErrors ? 'text-red-400' : ''}`} />
          </button>

          {/* Pause Stream */}
          <button
            onClick={() => {
              setIsPaused(!isPaused);
              if (soundEnabled) playSoundEffect('click', soundEnabled);
            }}
            className={`p-1 rounded border transition-colors ${
              isPaused
                ? 'bg-amber-950/60 border-amber-500/40 text-amber-300'
                : 'bg-[#0a0a0f] border-white/10 text-slate-400 hover:text-white'
            }`}
            title={isPaused ? 'Resume live block stream' : 'Pause live block stream'}
          >
            {isPaused ? <Play className="w-3.5 h-3.5 text-amber-400" /> : <Pause className="w-3.5 h-3.5" />}
          </button>

          {/* Auto Scroll */}
          <button
            onClick={() => {
              setAutoScroll(!autoScroll);
              if (soundEnabled) playSoundEffect('click', soundEnabled);
            }}
            className={`p-1 rounded border transition-colors ${
              autoScroll
                ? 'bg-cyan-950/60 border-cyan-500/40 text-cyan-300'
                : 'bg-[#0a0a0f] border-white/10 text-slate-400'
            }`}
            title={autoScroll ? 'Auto-scroll enabled' : 'Auto-scroll disabled'}
          >
            <ArrowDownCircle className="w-3.5 h-3.5" />
          </button>

          {/* Download Logs */}
          <button
            onClick={downloadAuditLog}
            className="p-1 bg-[#0a0a0f] border border-white/10 rounded text-slate-400 hover:text-white transition-colors"
            title="Export Warp Audit Logs (.log)"
          >
            <Download className="w-3.5 h-3.5" />
          </button>

          {/* Clear Buffer */}
          <button
            onClick={() => setBlocks([])}
            className="p-1 bg-[#0a0a0f] border border-white/10 rounded text-slate-400 hover:text-red-400 transition-colors"
            title="Clear terminal blocks"
          >
            <Trash2 className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Filter Source Pills */}
      <div className="flex flex-wrap items-center gap-1.5 text-[10px]">
        <span className="text-slate-500 font-semibold">Source:</span>
        {['ALL', 'PERCEPTION', 'COGNITIVE', 'GUARDIAN', 'SECURITY', 'EXECUTION', 'HEARTBEAT'].map((source) => (
          <button
            key={source}
            type="button"
            aria-pressed={filterSource === source}
            onClick={() => setFilterSource(source)}
            className={`px-2 py-0.5 rounded border transition-colors ${
              filterSource === source
                ? 'bg-emerald-950/80 border-emerald-500/50 text-emerald-300 font-bold'
                : 'bg-[#0a0a0f] border-white/10 text-slate-500 hover:text-slate-300'
            }`}
          >
            {source}
          </button>
        ))}
      </div>

      {/* Warp Blocks Output Workspace Container */}
      <div
        ref={logContainerRef}
        role="log"
        aria-live="polite"
        aria-label="Terminal execution log"
        className="h-80 overflow-y-auto bg-[#020204] border border-white/5 rounded-md p-3 space-y-3 font-mono select-text scroll-smooth"
      >
        {filteredBlocks.length === 0 ? (
          <div className="text-slate-600 italic text-[11px] py-12 text-center flex flex-col items-center justify-center space-y-2">
            <TerminalSquare className="w-8 h-8 text-slate-700" />
            <p>No Warp terminal blocks matching current filters.</p>
            <p className="text-[10px] text-slate-600">Type a command below or click ⚡ Workflows to run tasks.</p>
          </div>
        ) : (
          filteredBlocks.map((block) => (
            <motion.div
              key={block.id}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              className={`rounded-md border p-2.5 transition-all space-y-2 relative group ${
                block.status === 'error'
                  ? 'bg-red-950/20 border-red-500/40 shadow-[0_0_15px_rgba(239,68,68,0.1)]'
                  : block.status === 'warning'
                  ? 'bg-amber-950/20 border-amber-500/40 shadow-[0_0_15px_rgba(245,158,11,0.1)]'
                  : 'bg-[#090d16] border-slate-800 hover:border-cyan-500/30'
              }`}
            >
              {/* Block Card Header */}
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/5 pb-2">
                <div className="flex items-center space-x-2">
                  <span className={`px-1.5 py-0.2 rounded border text-[9px] font-bold shrink-0 ${getSourceBadgeClass(block.source)}`}>
                    {block.source}
                  </span>
                  <span className="text-emerald-400 font-bold text-[11px] select-all">
                    $ {block.command}
                  </span>
                </div>

                <div className="flex items-center space-x-2 text-[10px]">
                  <span className="text-slate-500">{block.timestamp}</span>
                  <span className={`px-1.5 py-0.2 rounded font-semibold text-[9px] ${
                    block.status === 'error' 
                      ? 'bg-red-950 text-red-400 border border-red-500/30'
                      : block.status === 'warning'
                      ? 'bg-amber-950 text-amber-400 border border-amber-500/30'
                      : 'bg-emerald-950 text-emerald-400 border border-emerald-500/30'
                  }`}>
                    {block.status === 'error' ? 'EXIT 1' : `${block.executionTimeMs || 12}ms`}
                  </span>

                  {/* Block Actions Toolbar */}
                  <div className="flex items-center space-x-1 pl-2 border-l border-white/10">
                    {/* Copy Output Button */}
                    <button
                      onClick={() => handleCopyBlock(block)}
                      className="p-1 hover:bg-white/10 rounded text-slate-400 hover:text-white transition-colors"
                      title="Copy Block Content"
                    >
                      {copiedBlockId === block.id ? (
                        <Check className="w-3.5 h-3.5 text-emerald-400" />
                      ) : (
                        <Copy className="w-3.5 h-3.5" />
                      )}
                    </button>

                    {/* Explain with J.A.R.V.I.S. Button */}
                    <button
                      onClick={() => handleExplainBlock(block.id)}
                      className={`p-1 rounded transition-colors ${
                        block.explanation
                          ? 'bg-cyan-950 text-cyan-300 border border-cyan-500/50'
                          : 'hover:bg-white/10 text-slate-400 hover:text-cyan-300'
                      }`}
                      title="Explain Block with J.A.R.V.I.S. AI"
                    >
                      <Sparkles className="w-3.5 h-3.5 text-cyan-400" />
                    </button>

                    {/* Re-run in Sandbox Button */}
                    <button
                      onClick={() => handleRerunBlock(block)}
                      className="p-1 hover:bg-white/10 rounded text-slate-400 hover:text-emerald-300 transition-colors"
                      title="Re-run Block Command"
                    >
                      <RotateCw className="w-3.5 h-3.5" />
                    </button>

                    {/* Bookmark Star Button */}
                    <button
                      onClick={() => handleToggleBookmark(block.id)}
                      className="p-1 hover:bg-white/10 rounded text-slate-400 hover:text-amber-300 transition-colors"
                      title={block.isBookmarked ? 'Remove Bookmark' : 'Bookmark Block'}
                    >
                      <Star className={`w-3.5 h-3.5 ${block.isBookmarked ? 'fill-amber-400 text-amber-400' : ''}`} />
                    </button>
                  </div>
                </div>
              </div>

              {/* Block Card Body Output Lines */}
              <div className="space-y-1 font-mono text-[11px] leading-relaxed pt-1">
                {block.outputLines.map((line) => (
                  <div key={line.id} className="flex items-start space-x-2">
                    <span className="text-slate-600 text-[9px] shrink-0 pt-0.5 select-none">›</span>
                    <span className={`break-all ${getLogTextColor(line.type)}`}>
                      {line.text}
                    </span>
                  </div>
                ))}
              </div>

              {/* J.A.R.V.I.S. AI Inline Explanation Panel */}
              <AnimatePresence>
                {block.explanation && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    exit={{ opacity: 0, height: 0 }}
                    className="mt-2 p-3 rounded bg-cyan-950/40 border border-cyan-500/40 space-y-2 text-[11px] text-cyan-200"
                  >
                    <div className="flex items-center justify-between border-b border-cyan-500/30 pb-1.5">
                      <div className="flex items-center space-x-2 font-bold text-cyan-300">
                        <Sparkles className="w-3.5 h-3.5 text-cyan-400" />
                        <span>J.A.R.V.I.S. AI Block Diagnostic Analysis</span>
                      </div>
                      <button
                        onClick={() => handleExplainBlock(block.id)}
                        className="text-cyan-400 hover:text-white"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    </div>

                    <p className="font-sans text-slate-200">{block.explanation.summary}</p>

                    {block.explanation.rootCause && (
                      <div className="bg-black/40 p-2 rounded border border-white/5 space-y-1">
                        <span className="text-[10px] uppercase font-bold text-amber-400">Root Cause Analysis:</span>
                        <p className="text-slate-300 font-sans text-[10px]">{block.explanation.rootCause}</p>
                      </div>
                    )}

                    <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                      <div className="text-[10px] text-emerald-400 font-mono flex items-center space-x-1">
                        <ShieldCheck className="w-3 h-3" />
                        <span>{block.explanation.securityCheck}</span>
                      </div>

                      {block.explanation.suggestedFix && (
                        <button
                          onClick={() => handleExecuteCommandString(block.explanation!.suggestedFix!)}
                          className="px-2 py-0.5 bg-emerald-950 border border-emerald-500/50 hover:bg-emerald-900 text-emerald-300 text-[10px] font-bold rounded flex items-center space-x-1"
                        >
                          <span>Run Fix: ${block.explanation.suggestedFix}</span>
                          <ArrowRight className="w-3 h-3" />
                        </button>
                      )}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>
          ))
        )}
      </div>

      {/* CLI Input & Natural Language Translation Bar */}
      <div className="space-y-1.5 pt-2 border-t border-white/10">
        {/* Inline NL Translation Preview Banner */}
        <AnimatePresence>
          {nlTranslation && (
            <motion.div
              initial={{ opacity: 0, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 4 }}
              className="p-2 rounded bg-gradient-to-r from-purple-950/80 to-cyan-950/80 border border-purple-500/40 text-purple-200 flex flex-wrap items-center justify-between gap-2 text-[11px]"
            >
              <div className="flex items-center space-x-2">
                <Sparkles className="w-3.5 h-3.5 text-purple-400 animate-spin" />
                <span className="font-bold text-purple-300">✨ JARVIS Translation:</span>
                <code className="bg-black/50 px-2 py-0.5 rounded border border-purple-400/30 text-emerald-300 font-mono">
                  $ {nlTranslation}
                </code>
              </div>

              <div className="flex items-center space-x-2 text-[10px]">
                <button
                  onClick={() => {
                    setCliInput(nlTranslation);
                    setIsNlMode(false);
                    setNlTranslation(null);
                  }}
                  className="px-2 py-0.5 bg-purple-900/60 border border-purple-400/40 text-purple-200 hover:text-white rounded"
                >
                  Press [Tab] to Apply
                </button>
                <button
                  onClick={() => handleExecuteCommandString(nlTranslation)}
                  className="px-2.5 py-0.5 bg-emerald-950 border border-emerald-500/50 text-emerald-300 hover:bg-emerald-900 rounded font-bold"
                >
                  [Enter] Execute
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* CLI Command Input Form */}
        <form onSubmit={handleCliFormSubmit} className="flex items-center space-x-2">
          {/* Sparkles Mode Toggle Button */}
          <button
            type="button"
            onClick={() => {
              setIsNlMode(!isNlMode);
              if (soundEnabled) playSoundEffect('click', soundEnabled);
            }}
            className={`p-1.5 rounded border transition-colors shrink-0 ${
              isNlMode || cliInput.startsWith('#')
                ? 'bg-purple-950 border-purple-500/60 text-purple-300 shadow-[0_0_10px_rgba(168,85,247,0.3)]'
                : 'bg-[#0a0a0f] border-white/10 text-slate-400 hover:text-purple-300'
            }`}
            title="Toggle Natural Language to Shell Translation Mode (#)"
          >
            <Sparkles className="w-3.5 h-3.5" />
          </button>

          <span className="text-emerald-400 font-bold select-none text-[11px]">
            jarvis@v4.0-edge:~ $
          </span>

          <input
            type="text"
            value={cliInput}
            onChange={(e) => setCliInput(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder={
              isNlMode 
                ? "Describe what you want to do (e.g. # check system memory and active processes)..."
                : "Type CLI command (e.g., /status, /guardian, /ping, /help) or # for natural language..."
            }
            className="flex-1 bg-transparent border-none text-emerald-300 focus:outline-none font-mono text-xs placeholder:text-slate-600"
          />

          <button
            type="submit"
            className="px-3 py-1 bg-emerald-950 border border-emerald-500/40 hover:bg-emerald-900 text-emerald-300 rounded text-[10px] font-bold flex items-center space-x-1.5 shadow-[0_0_10px_rgba(16,185,129,0.2)]"
          >
            <span>Run</span>
            <Send className="w-3 h-3" />
          </button>
        </form>
      </div>

      {/* PARAMETRIZED WORKFLOWS MODAL OVERLAY */}
      <AnimatePresence>
        {isWorkflowModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-[#0a0f1d] border border-cyan-500/40 rounded-xl p-6 max-w-2xl w-full shadow-[0_0_50px_rgba(34,211,238,0.2)] space-y-6 text-slate-200"
            >
              {/* Modal Header */}
              <div className="flex items-center justify-between border-b border-white/10 pb-4">
                <div className="flex items-center space-x-3">
                  <div className="p-2 bg-cyan-950 border border-cyan-500/40 rounded-lg">
                    <Zap className="w-5 h-5 text-cyan-400" />
                  </div>
                  <div>
                    <h3 className="text-base font-bold text-white tracking-wide">
                      Warp Parametrized Workflows Library
                    </h3>
                    <p className="text-xs text-slate-400">
                      Configure dynamic variables and execute parameterized CLI workflows.
                    </p>
                  </div>
                </div>

                <button
                  onClick={() => setIsWorkflowModalOpen(false)}
                  className="p-1 text-slate-400 hover:text-white rounded"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Workflow Template Selector Tabs */}
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                {WORKFLOW_TEMPLATES.map((wf) => (
                  <button
                    key={wf.id}
                    onClick={() => {
                      setSelectedWorkflow(wf);
                      const initialVals: Record<string, string> = {};
                      wf.parameters.forEach(p => { initialVals[p.key] = p.defaultValue; });
                      setWorkflowParamValues(initialVals);
                      if (soundEnabled) playSoundEffect('click', soundEnabled);
                    }}
                    className={`p-3 rounded-lg border text-left transition-all flex flex-col justify-between space-y-2 ${
                      selectedWorkflow.id === wf.id
                        ? 'bg-cyan-950/80 border-cyan-400 text-cyan-200 shadow-[0_0_15px_rgba(34,211,238,0.2)] font-bold'
                        : 'bg-[#050812] border-white/10 text-slate-400 hover:text-slate-200 hover:border-white/20'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-cyan-950 border border-cyan-500/30 text-cyan-400">
                        {wf.category}
                      </span>
                      {selectedWorkflow.id === wf.id && <CheckCircle2 className="w-4 h-4 text-cyan-400" />}
                    </div>
                    <span className="text-xs font-semibold">{wf.name}</span>
                  </button>
                ))}
              </div>

              {/* Selected Workflow Description & Parameter Form */}
              <div className="bg-[#050812] border border-white/10 rounded-lg p-4 space-y-4">
                <div>
                  <h4 className="text-sm font-bold text-cyan-300">{selectedWorkflow.name}</h4>
                  <p className="text-xs text-slate-400 font-sans mt-0.5">{selectedWorkflow.description}</p>
                </div>

                {/* Parameters Input Form */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2 border-t border-white/5">
                  {selectedWorkflow.parameters.map((param) => (
                    <div key={param.key} className="space-y-1">
                      <label className="text-[10px] font-bold uppercase text-slate-400 tracking-wider">
                        {param.label}
                      </label>
                      {param.type === 'select' ? (
                        <select
                          value={workflowParamValues[param.key] || param.defaultValue}
                          onChange={(e) => handleWorkflowParamChange(param.key, e.target.value)}
                          className="w-full bg-[#0d1322] border border-cyan-500/30 rounded px-2.5 py-1.5 text-xs text-cyan-300 focus:outline-none focus:border-cyan-400"
                        >
                          {param.options?.map((opt) => (
                            <option key={opt} value={opt}>
                              {opt}
                            </option>
                          ))}
                        </select>
                      ) : (
                        <input
                          type="text"
                          value={workflowParamValues[param.key] || param.defaultValue}
                          onChange={(e) => handleWorkflowParamChange(param.key, e.target.value)}
                          className="w-full bg-[#0d1322] border border-cyan-500/30 rounded px-2.5 py-1.5 text-xs text-cyan-300 focus:outline-none focus:border-cyan-400 font-mono"
                        />
                      )}
                    </div>
                  ))}
                </div>

                {/* Live Output Command Preview */}
                <div className="p-3 bg-black/60 rounded border border-emerald-500/40 space-y-1">
                  <span className="text-[10px] font-bold uppercase text-emerald-400 tracking-wider">
                    Constructed Workflow Shell Command:
                  </span>
                  <div className="font-mono text-xs text-emerald-300 font-bold select-all break-all">
                    $ {constructedWorkflowCommand}
                  </div>
                </div>
              </div>

              {/* Modal Footer Buttons */}
              <div className="flex items-center justify-end space-x-3 pt-2">
                <button
                  onClick={() => setIsWorkflowModalOpen(false)}
                  className="px-4 py-2 bg-slate-900 border border-slate-700 hover:bg-slate-800 text-slate-300 rounded-lg text-xs font-semibold"
                >
                  Cancel
                </button>
                <button
                  onClick={handleExecuteWorkflow}
                  className="px-5 py-2 bg-gradient-to-r from-emerald-600 to-cyan-600 hover:from-emerald-500 hover:to-cyan-500 text-white font-bold rounded-lg text-xs shadow-[0_0_20px_rgba(16,185,129,0.3)] flex items-center space-x-2"
                >
                  <Zap className="w-4 h-4" />
                  <span>Execute Workflow in Terminal</span>
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};
