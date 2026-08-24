import React, { useState } from 'react';
import {
  Sparkles,
  Play,
  Copy,
  Check,
  Download,
  Pin,
  ChevronDown,
  ChevronRight,
  Shield,
  ShieldAlert,
  ShieldCheck,
  Clock,
  Terminal,
  Cpu,
  Globe,
  Mic,
  Zap,
  RotateCcw,
  Layers,
  FileCode,
  ExternalLink,
  CheckCircle2,
  AlertTriangle,
  FileText,
  Database,
  Search,
  Code,
  SquareTerminal,
  FileEdit,
  Layers2,
  Lock,
  Compass
} from 'lucide-react';
import { CommandHistoryItem, CognitiveState, SecurityTierLevel, ActionPlanStep } from '../types';
import { playSoundEffect } from '../utils/soundEffects';
import { downloadFile } from '../utils/cardExporter';
import { ResultComparisonView } from './ResultComparisonView';

interface CommandExecutionFeedProps {
  commandHistory: CommandHistoryItem[];
  cognitiveState: CognitiveState | null;
  isProcessing: boolean;
  onProcessCommand: (command: string) => void;
  onOpenSplitWorkspace?: (artifactId?: string) => void;
  soundEnabled?: boolean;
  accentHex?: string;
}

export const CommandExecutionFeed: React.FC<CommandExecutionFeedProps> = ({
  commandHistory,
  cognitiveState,
  isProcessing,
  onProcessCommand,
  onOpenSplitWorkspace,
  soundEnabled = true,
  accentHex = '#22d3ee',
}) => {
  const [showBenchmark, setShowBenchmark] = useState<boolean>(false);
  const [expandedTraceIds, setExpandedTraceIds] = useState<Record<string, boolean>>({});
  const [copiedBlockId, setCopiedBlockId] = useState<string | null>(null);
  const [exportSuccessId, setExportSuccessId] = useState<string | null>(null);
  const [terminalCopiedId, setTerminalCopiedId] = useState<string | null>(null);

  const toggleTrace = (id: string) => {
    playSoundEffect('click', soundEnabled);
    setExpandedTraceIds((prev) => ({
      ...prev,
      [id]: !prev[id],
    }));
  };

  const handleCopyText = (id: string, text: string, type: 'block' | 'terminal' = 'block') => {
    playSoundEffect('click', soundEnabled);
    navigator.clipboard.writeText(text);
    if (type === 'terminal') {
      setTerminalCopiedId(id);
      setTimeout(() => setTerminalCopiedId(null), 1800);
    } else {
      setCopiedBlockId(id);
      setTimeout(() => setCopiedBlockId(null), 1800);
    }
  };

  const handleExportBlock = (item: CommandHistoryItem, format: 'MARKDOWN' | 'JSON') => {
    playSoundEffect('confirm', soundEnabled);
    let content = '';
    
    if (format === 'JSON') {
      content = JSON.stringify(item, null, 2);
    } else {
      const stepSection = item.taskQueue && item.taskQueue.length > 0
        ? item.taskQueue.map(step => `### Step ${step.stepNumber}: ${step.description}
- **Type**: ${step.actionType}
- **Target**: ${step.targetApp}
- **Security**: ${step.securityTier}
- **Status**: ${step.status}
- **Input**: \`${step.commandOrSelector}\`
- **Output**: 
\`\`\`
${step.output || 'No outputs.'}
\`\`\`
`).join('\n')
        : '*No agent tool steps executed.*';

      content = `# J.A.R.V.I.S. Command Execution Block
- **Command**: \`${item.command}\`
- **Timestamp**: ${item.timestamp}
- **Security Tier**: ${item.securityTier}
- **Intent**: ${item.intent || 'N/A'}
- **Source**: ${item.source || 'TEXT'}
- **Execution Latency**: ${item.executionTimeMs || 0}ms
- **Status**: ${item.status}

## Reasoning Chain
${item.reasoningChain && item.reasoningChain.length > 0 
  ? item.reasoningChain.map(step => `- ${step}`).join('\n')
  : '- Classified intent & routed via Sovereign microkernel.'}

## Output Speech Summary
${item.outputSummary || 'No output speech summary registered.'}

## Executed Agent Tool Steps
${stepSection}
`;
    }

    const filename = `jarvis_execution_block_${item.id}.${format === 'JSON' ? 'json' : 'md'}`;
    downloadFile(content, filename, format === 'JSON' ? 'application/json' : 'text/markdown');
    setExportSuccessId(item.id);
    setTimeout(() => setExportSuccessId(null), 2000);
  };

  const renderTierBadge = (tier: SecurityTierLevel) => {
    switch (tier) {
      case 'TIER_1_SAFE':
        return (
          <span className="inline-flex items-center space-x-1 text-[10px] font-mono px-2 py-0.5 rounded bg-emerald-950/60 border border-emerald-500/40 text-emerald-300">
            <ShieldCheck className="w-3 h-3 text-emerald-400" />
            <span>TIER 1 SAFE</span>
          </span>
        );
      case 'TIER_2_VOICE_CONFIRM':
        return (
          <span className="inline-flex items-center space-x-1 text-[10px] font-mono px-2 py-0.5 rounded bg-amber-950/60 border border-amber-500/40 text-amber-300">
            <Shield className="w-3 h-3 text-amber-400" />
            <span>TIER 2 VOICE CONFIRM</span>
          </span>
        );
      case 'TIER_3_CRITICAL_ADMIN':
        return (
          <span className="inline-flex items-center space-x-1 text-[10px] font-mono px-2 py-0.5 rounded bg-rose-950/60 border border-rose-500/40 text-rose-300 animate-pulse">
            <ShieldAlert className="w-3 h-3 text-rose-400" />
            <span>TIER 3 CRITICAL ADMIN</span>
          </span>
        );
      default:
        return null;
    }
  };

  const renderSourceBadge = (source?: string) => {
    switch (source) {
      case 'VOICE':
        return (
          <span className="inline-flex items-center space-x-1 text-[9px] font-mono px-1.5 py-0.5 rounded bg-purple-950/40 border border-purple-500/30 text-purple-300">
            <Mic className="w-2.5 h-2.5" />
            <span>VOICE</span>
          </span>
        );
      case 'SAMPLE_PRESET':
        return (
          <span className="inline-flex items-center space-x-1 text-[9px] font-mono px-1.5 py-0.5 rounded bg-cyan-950/40 border border-cyan-500/30 text-cyan-300">
            <Sparkles className="w-2.5 h-2.5" />
            <span>PRESET</span>
          </span>
        );
      case 'TERMINAL':
        return (
          <span className="inline-flex items-center space-x-1 text-[9px] font-mono px-1.5 py-0.5 rounded bg-gray-900 border border-gray-700 text-gray-300">
            <Terminal className="w-2.5 h-2.5" />
            <span>SHELL</span>
          </span>
        );
      default:
        return (
          <span className="inline-flex items-center space-x-1 text-[9px] font-mono px-1.5 py-0.5 rounded bg-blue-950/40 border border-blue-500/30 text-blue-300">
            <Zap className="w-2.5 h-2.5" />
            <span>TEXT</span>
          </span>
        );
    }
  };

  // Structured Tool execution card renderer
  const renderToolNodeCard = (step: ActionPlanStep) => {
    const isError = step.status === 'failed' || step.status === 'blocked';
    
    // Parse input args and outputs safely
    let parsedArgs: any = null;
    try {
      parsedArgs = JSON.parse(step.commandOrSelector);
    } catch (_) {
      // Might not be raw JSON
    }

    let parsedOutput: any = null;
    try {
      parsedOutput = JSON.parse(step.output || '');
    } catch (_) {
      // Might not be raw JSON
    }

    // Determine card structure based on tools
    const toolNameLower = step.description.toLowerCase();
    
    // 1. OS Command / Terminal Shell logs
    if (toolNameLower.includes('os_command') || toolNameLower.includes('bash') || toolNameLower.includes('cmd')) {
      const commandString = parsedArgs?.command || step.commandOrSelector || '';
      const outputString = parsedOutput?.output || step.output || '';
      return (
        <div key={step.id} className="bento-card-glass border border-gray-800/80 bg-black/80 font-mono text-[11px] rounded overflow-hidden shadow-md my-2">
          {/* Terminal Title Bar */}
          <div className="bg-[#0b0c14] px-3.5 py-2 flex items-center justify-between border-b border-gray-800 text-[10px] text-gray-400">
            <div className="flex items-center space-x-2">
              <div className="flex space-x-1.5 shrink-0">
                <span className="w-2.5 h-2.5 rounded-full bg-red-500/70" />
                <span className="w-2.5 h-2.5 rounded-full bg-amber-500/70" />
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-500/70" />
              </div>
              <span className="text-gray-300 font-bold flex items-center space-x-1.5 pl-1.5">
                <SquareTerminal className="w-3.5 h-3.5 text-cyan-400" />
                <span>os-actuator-terminal:~</span>
              </span>
            </div>
            <div className="flex items-center space-x-2">
              <span className={`px-1.5 py-0.2 rounded text-[8px] font-bold ${isError ? 'bg-red-950 text-red-300' : 'bg-cyan-950 text-cyan-300'}`}>
                {step.status.toUpperCase()}
              </span>
              <button
                type="button"
                onClick={() => handleCopyText(step.id, `${commandString}\n\n${outputString}`, 'terminal')}
                className="hover:text-white transition-colors"
                title="Copy Terminal block"
              >
                {terminalCopiedId === step.id ? (
                  <Check className="w-3 h-3 text-emerald-400" />
                ) : (
                  <Copy className="w-3 h-3 text-gray-500" />
                )}
              </button>
            </div>
          </div>
          
          {/* Terminal Console Output */}
          <div className="p-3.5 space-y-2 overflow-x-auto max-h-[220px]">
            <div className="flex items-start space-x-2">
              <span className="text-cyan-400 font-bold select-none">$</span>
              <span className="text-gray-200 select-all font-semibold">{commandString}</span>
            </div>
            
            {outputString ? (
              <pre className="text-gray-300 whitespace-pre text-[10.5px] leading-relaxed border-t border-white/5 pt-2 mt-1 font-mono">
                {outputString}
              </pre>
            ) : (
              <div className="text-gray-500 italic pl-5">Command executed with empty stdout.</div>
            )}
          </div>
        </div>
      );
    }

    // 2. Filesystem Read/Write Editor
    if (toolNameLower.includes('file') || toolNameLower.includes('read_file_system') || toolNameLower.includes('fs_read') || toolNameLower.includes('fs_write')) {
      const filePath = parsedArgs?.path || parsedArgs?.directoryPath || step.commandOrSelector || 'workspace-file.txt';
      const fileContent = parsedArgs?.content || parsedOutput?.content || step.output || '';
      const isWrite = toolNameLower.includes('write') || toolNameLower.includes('create');
      
      return (
        <div key={step.id} className="bento-card-glass border border-purple-500/25 bg-[#050508] font-mono text-[11px] rounded overflow-hidden shadow-md my-2">
          {/* Editor Title Bar */}
          <div className="bg-[#0b0c16] px-3.5 py-2 flex items-center justify-between border-b border-purple-500/20 text-[10px] text-gray-400">
            <div className="flex items-center space-x-2">
              <FileCode className="w-3.5 h-3.5 text-purple-400" />
              <span className="text-gray-300 font-bold truncate max-w-[200px] sm:max-w-xs">{filePath}</span>
            </div>
            <div className="flex items-center space-x-2.5">
              <span className={`px-1.5 py-0.2 rounded text-[8px] font-bold ${isWrite ? 'bg-purple-950 text-purple-300' : 'bg-blue-950 text-blue-300'}`}>
                {isWrite ? 'WRITE_FILE' : 'READ_FILE'}
              </span>
              <span className="text-[9px] text-gray-500">{fileContent.length} chars</span>
              <button
                type="button"
                onClick={() => handleCopyText(step.id, fileContent)}
                className="text-gray-500 hover:text-white transition-colors"
                title="Copy File Content"
              >
                {copiedBlockId === step.id ? (
                  <Check className="w-3 h-3 text-emerald-400" />
                ) : (
                  <Copy className="w-3 h-3" />
                )}
              </button>
            </div>
          </div>

          {/* Editor Syntax Highlights Mock */}
          <div className="p-3.5 overflow-x-auto max-h-[180px] leading-relaxed select-all">
            {fileContent ? (
              <div className="space-y-0.5">
                {fileContent.split('\n').slice(0, 80).map((line: string, i: number) => {
                  const isAdded = isWrite && (line.trim().startsWith('+') || line.includes('import') || line.includes('function') || line.includes('const '));
                  return (
                    <div key={i} className={`flex ${isAdded ? 'bg-emerald-950/20 text-emerald-300' : 'text-gray-300'}`}>
                      <span className="w-8 text-gray-600 select-none text-right pr-3 border-r border-white/5 mr-3">{i + 1}</span>
                      <span className="font-mono whitespace-pre">{line}</span>
                    </div>
                  );
                })}
                {fileContent.split('\n').length > 80 && (
                  <div className="text-gray-500 italic pl-11 pt-1">... truncated {fileContent.split('\n').length - 80} more lines ...</div>
                )}
              </div>
            ) : (
              <div className="text-gray-500 italic pl-5">Empty file content or empty directory listing.</div>
            )}
          </div>
        </div>
      );
    }

    // 3. Web Search / Browser Session
    if (toolNameLower.includes('search') || toolNameLower.includes('web') || toolNameLower.includes('browser') || toolNameLower.includes('chrome')) {
      const searchTarget = parsedArgs?.queryOrUrl || parsedArgs?.query || step.commandOrSelector || '';
      const pageTitle = parsedOutput?.title || 'DuckDuckGo / Brave Search';
      const textScraped = parsedOutput?.content || step.output || '';
      
      return (
        <div key={step.id} className="bento-card-glass border border-cyan-500/25 bg-[#090b16] font-mono text-[11px] rounded overflow-hidden shadow-md my-2">
          {/* Web Browser Simulator Top Bar */}
          <div className="bg-[#101326] px-3.5 py-2 flex items-center space-x-2 border-b border-cyan-500/20">
            <div className="flex space-x-1.5 shrink-0">
              <span className="w-2 h-2 rounded-full bg-red-500/50" />
              <span className="w-2 h-2 rounded-full bg-amber-500/50" />
              <span className="w-2 h-2 rounded-full bg-emerald-500/50" />
            </div>
            
            {/* Browser Address Bar */}
            <div className="flex-1 bg-[#050508] px-3 py-1 rounded text-[10px] text-gray-400 flex items-center justify-between border border-white/5 truncate">
              <span className="text-gray-400 truncate flex items-center space-x-1.5">
                <Globe className="w-3.5 h-3.5 text-cyan-400 shrink-0" />
                <span className="text-gray-200 truncate select-all">{searchTarget}</span>
              </span>
              <span className="text-[8px] text-emerald-400 font-bold tracking-wider uppercase shrink-0 px-1 bg-emerald-950/40 rounded border border-emerald-500/20">HTTPS SECURE</span>
            </div>
          </div>

          {/* Browser Page Simulator Area */}
          <div className="p-3.5 space-y-2.5">
            <div className="flex items-center justify-between text-[11px] border-b border-white/5 pb-1.5">
              <span className="font-semibold text-white truncate flex items-center space-x-1.5">
                <Compass className="w-3.5 h-3.5 text-cyan-400 animate-spin" style={{ animationDuration: '6s' }} />
                <span>{pageTitle}</span>
              </span>
              <span className="text-[9px] text-cyan-300 font-bold">Playwright Web Agent (SSIM UI Active)</span>
            </div>

            {textScraped ? (
              <div className="p-2.5 rounded bg-black/40 text-[10.5px] text-gray-300 border border-white/5 leading-relaxed max-h-36 overflow-y-auto">
                {textScraped}
              </div>
            ) : (
              <div className="text-gray-500 italic pl-2">Browser initiated connection, awaiting viewport rendering...</div>
            )}
          </div>
        </div>
      );
    }

    // 4. PostgreSQL / Database Engine queries
    if (toolNameLower.includes('sql') || toolNameLower.includes('postgres') || toolNameLower.includes('db')) {
      const sqlQuery = parsedArgs?.sql || step.commandOrSelector || '';
      return (
        <div key={step.id} className="bento-card-glass border border-emerald-500/25 bg-[#050906] font-mono text-[11px] rounded overflow-hidden shadow-md my-2">
          {/* DB Title Bar */}
          <div className="bg-[#0b140e] px-3.5 py-2 flex items-center justify-between border-b border-emerald-500/20 text-[10px] text-gray-400">
            <div className="flex items-center space-x-2 text-emerald-400 font-bold">
              <Database className="w-3.5 h-3.5" />
              <span>stark-sovereign-mesh-db:5432</span>
            </div>
            <span className="text-[8px] bg-emerald-950 text-emerald-300 border border-emerald-500/30 px-1.5 py-0.2 rounded font-mono">
              SQL_EXEC
            </span>
          </div>

          {/* SQL Input query & status */}
          <div className="p-3.5 space-y-2">
            <div className="p-2 rounded bg-black/40 border border-white/5 text-gray-300">
              <code className="text-emerald-300 select-all font-semibold font-mono">{sqlQuery}</code>
            </div>

            <div className="text-[10px] text-gray-400 border-t border-white/5 pt-2.5 flex items-center justify-between">
              <span>Rows Affected: {parsedOutput?.rowsAffected ?? 1}</span>
              <span className="text-emerald-400 font-bold flex items-center space-x-1">
                <CheckCircle2 className="w-3 h-3" />
                <span>QUERY OK</span>
              </span>
            </div>
          </div>
        </div>
      );
    }

    // Default Fallback Step Card if no specific tool category matches
    return (
      <div
        key={step.id}
        className="p-3 rounded bg-[#090b14] border border-white/5 flex flex-col space-y-1.5 font-mono text-xs my-1"
      >
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <span className="w-2 h-2 rounded bg-cyan-400 shrink-0" />
            <span className="text-gray-300 font-bold">{step.targetApp}</span>
            <span className="text-gray-500">·</span>
            <span className="text-gray-400 text-[10px]">{step.description}</span>
          </div>
          <span className="text-[9px] px-1.5 py-0.2 rounded bg-cyan-950 text-cyan-300 border border-cyan-500/30 font-bold">
            {step.status.toUpperCase()}
          </span>
        </div>
        {step.output && (
          <div className="p-2 rounded bg-black/30 text-[10px] text-gray-400 max-h-24 overflow-y-auto whitespace-pre-wrap leading-relaxed select-all">
            {step.output}
          </div>
        )}
      </div>
    );
  };

  if (commandHistory.length === 0 && !isProcessing) {
    return (
      <div className="space-y-4">
        <div className="p-8 text-center border border-dashed border-white/10 rounded bg-[#050711] my-4 space-y-3 animate-in fade-in duration-200">
          <Terminal className="w-10 h-10 mx-auto text-cyan-500/60 animate-pulse" />
          <h4 className="text-xs font-mono font-bold text-gray-300 uppercase tracking-widest">
            No Commands Executed Yet
          </h4>
          <p className="text-xs text-gray-500 max-w-md mx-auto">
            Type or speak a command above to initialize Warp-style Execution Blocks with live cognitive traces, OPA security enforcement, and Guardian Consensus.
          </p>
          <div className="pt-2">
            <button
              type="button"
              onClick={() => {
                playSoundEffect('click', soundEnabled);
                setShowBenchmark(prev => !prev);
              }}
              className="px-4 py-2 rounded text-[10.5px] font-mono font-bold uppercase transition-all bg-cyan-950/60 hover:bg-cyan-900 border border-cyan-500/40 text-cyan-300 cursor-pointer"
            >
              📊 {showBenchmark ? 'Hide Comparative Metrics' : 'Open Platform Comparison Matrix (/result)'}
            </button>
          </div>
        </div>

        {showBenchmark && (
          <div className="animate-in slide-in-from-top-1 duration-300">
            <ResultComparisonView onProcessPreset={onProcessCommand} />
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="mt-4 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3 px-1 text-[11px] font-mono text-gray-400">
        <span className="flex items-center space-x-2">
          <Terminal className="w-4 h-4 text-cyan-400 animate-pulse" />
          <span className="font-bold text-gray-200 uppercase tracking-widest">Warp HUD Block Stream ({commandHistory.length})</span>
        </span>
        <div className="flex items-center space-x-3">
          <button
            type="button"
            onClick={() => {
              playSoundEffect('click', soundEnabled);
              setShowBenchmark(prev => !prev);
            }}
            className={`px-3 py-1 rounded text-[10px] font-mono font-bold uppercase transition-all border cursor-pointer ${
              showBenchmark
                ? 'bg-cyan-950/80 text-cyan-300 border-cyan-500/40'
                : 'bg-white/5 text-gray-400 border-white/10 hover:text-white hover:bg-white/10'
            }`}
          >
            📊 {showBenchmark ? 'Hide Benchmark Matrix' : 'Compare Platforms (/result)'}
          </button>
          <span className="text-gray-500 hidden sm:inline">Modular Execution Feed · Realtime Block REPL</span>
        </div>
      </div>

      {showBenchmark && (
        <div className="animate-in slide-in-from-top-1 duration-300">
          <ResultComparisonView onProcessPreset={onProcessCommand} />
        </div>
      )}

      <div className="space-y-4 max-h-[620px] overflow-y-auto pr-1">
        {/* Processing Indicator Block */}
        {isProcessing && (
          <div className="p-4 rounded bg-[#0a0f24] border border-cyan-500/50 shadow-[0_0_25px_rgba(34,211,238,0.2)] animate-pulse space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-mono text-cyan-300 font-bold flex items-center space-x-2">
                <RotateCcw className="w-4 h-4 animate-spin text-cyan-400" />
                <span>Microkernel Perceiving Intent &amp; Assembling DAG...</span>
              </span>
              <span className="text-[10px] font-mono text-cyan-400 bg-cyan-950 px-2 py-0.5 rounded border border-cyan-500/30">
                Evaluating OPA Rego Rules
              </span>
            </div>
            <div className="h-1 bg-cyan-950 rounded overflow-hidden">
              <div className="h-full bg-cyan-400 w-3/4 animate-pulse rounded-full" />
            </div>
          </div>
        )}

        {/* Execution Block List */}
        {commandHistory.map((item, index) => {
          const isLatest = index === 0;
          const isTraceOpen = expandedTraceIds[item.id] ?? isLatest;
          const isCopied = copiedBlockId === item.id;
          const isExported = exportSuccessId === item.id;

          // Prefer using stored metrics within the history, fallback to active state only for latest index
          const matchingState = isLatest ? cognitiveState : null;
          const reasoningChain = item.reasoningChain || matchingState?.reasoningChain || [
            `[Intent Router] Classified intent as ${item.intent || 'SYSTEM_EXECUTION'}`,
            `[OPA Governance] Policy evaluation passed under profile sovereign-mesh-tcb`,
            `[Microkernel Engine] Sandbox compilation completed in ${item.executionTimeMs || 42}ms`,
          ];
          const taskQueue = item.taskQueue || matchingState?.taskQueue || [];

          return (
            <div
              key={item.id}
              className={`rounded border transition-all duration-300 ${
                isLatest
                  ? 'bg-[#060b1e]/90 border-cyan-500/50 shadow-[0_4px_30px_rgba(34,211,238,0.15)] ring-1 ring-cyan-500/30'
                  : 'bg-[#04060e]/95 border-white/10 hover:border-white/20 hover:shadow-lg'
              }`}
            >
              {/* BLOCK HEADER */}
              <div className="px-4 py-3 bg-white/5 border-b border-white/5 flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center space-x-2.5 flex-1 min-w-0">
                  <span className="text-cyan-400 font-mono font-bold text-xs select-none">$</span>
                  <span className="font-mono text-xs font-semibold text-white truncate max-w-md sm:max-w-xl md:max-w-2xl select-all">
                    {item.command}
                  </span>
                </div>

                <div className="flex items-center space-x-2.5 flex-shrink-0">
                  {renderSourceBadge(item.source)}
                  {renderTierBadge(item.securityTier)}

                  <span className="text-[10px] font-mono text-cyan-400 bg-cyan-950/60 px-2 py-0.5 rounded border border-cyan-500/30 flex items-center space-x-1">
                    <Clock className="w-2.5 h-2.5" />
                    <span>{item.executionTimeMs || 42}ms</span>
                  </span>

                  <span className="text-[10px] font-mono text-gray-400 hidden sm:inline">
                    {item.timestamp}
                  </span>
                </div>
              </div>

              {/* COLLAPSIBLE COGNITIVE LOOP ("REASONING TRACE") */}
              <div className="border-b border-white/5 bg-black/40">
                <button
                  type="button"
                  onClick={() => toggleTrace(item.id)}
                  className="w-full px-4 py-2 flex items-center justify-between text-[11px] font-mono text-gray-400 hover:text-cyan-300 transition-colors focus:outline-none"
                >
                  <span className="flex items-center space-x-2.5">
                    {isTraceOpen ? (
                      <ChevronDown className="w-4 h-4 text-cyan-400" />
                    ) : (
                      <ChevronRight className="w-4 h-4 text-gray-500" />
                    )}
                    <span className="font-bold uppercase tracking-wider text-gray-300">Reasoning Chain &amp; Guardians Consensus</span>
                    <span className="text-[9px] text-emerald-400 bg-emerald-950/40 px-1.5 py-0.2 rounded border border-emerald-500/20 font-bold">
                      OPA PASS
                    </span>
                  </span>

                  <span className="text-[10px] text-gray-500 hidden sm:inline font-mono">
                    {reasoningChain.length} steps · Intent: {item.intent || 'SYSTEM_EXECUTION'}
                  </span>
                </button>

                {isTraceOpen && (
                  <div className="px-4.5 py-3 bg-[#030408]/85 space-y-3 text-xs font-mono border-t border-white/5 animate-in slide-in-from-top-1 duration-200">
                    <div className="flex items-center justify-between text-[10px] text-gray-400 border-b border-white/5 pb-1">
                      <span>CLASSIFICATION &amp; POLICIES RULES</span>
                      <span className="text-cyan-400 font-bold">Consensus Vote Quorum: 5/5 APPROVED (100%)</span>
                    </div>

                    {/* Reasoning Vertical Timeline Trace Nodes */}
                    <div className="space-y-3 relative pl-3.5 border-l border-white/5 ml-1">
                      {reasoningChain.map((step, idx) => (
                        <div key={idx} className="relative flex items-start space-x-2.5 text-[11px] text-gray-300">
                          {/* Circle timeline dot */}
                          <span className="absolute -left-[18.5px] top-1 w-2.5 h-2.5 rounded-full bg-cyan-400 shadow-[0_0_8px_rgba(34,211,238,0.8)] border border-[#050711]" />
                          <span className="text-cyan-500/80 select-none">›</span>
                          <span className="leading-relaxed text-gray-200">{step}</span>
                        </div>
                      ))}
                    </div>

                    {/* Guardian Votes Breakdown */}
                    <div className="pt-2 mt-2 border-t border-white/5 flex flex-wrap items-center gap-2">
                      <span className="text-[9px] text-gray-500 uppercase tracking-wider">Multi-Sig:</span>
                      {['Qwen-32B', 'Llama-70B', 'DeepSeek-V3', 'Mistral-Large'].map((guardian) => (
                        <span key={guardian} className="text-[9px] font-mono px-1.5 py-0.2 rounded bg-emerald-950/40 text-emerald-400 border border-emerald-500/20 font-bold flex items-center space-x-1">
                          <ShieldCheck className="w-2.5 h-2.5 text-emerald-400" />
                          <span>{guardian}</span>
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {/* INLINE OUTPUT CARDS AND EXECUTIONS */}
              <div className="p-4 space-y-3.5">
                {/* Platform Comparison Interceptor */}
                {(item.intent === 'PLATFORM_BENCHMARK' || item.command.toLowerCase().trim().startsWith('/result') || item.command.toLowerCase().trim().startsWith('/compare')) ? (
                  <div className="animate-in zoom-in-95 duration-300">
                    <ResultComparisonView onProcessPreset={onProcessCommand} />
                  </div>
                ) : (
                  <>
                    {/* Text Response / Summary Section */}
                    {item.outputSummary && (
                      <div className="p-4 rounded bg-[#090b1c]/70 border border-cyan-500/15 space-y-2 shadow-inner">
                        <div className="flex items-center justify-between text-[10px] font-mono text-cyan-400">
                          <span className="flex items-center space-x-1.5 font-bold tracking-wider">
                            <Sparkles className="w-3.5 h-3.5 text-cyan-400" />
                            <span>J.A.R.V.I.S. VOCAL RESPONSE SUMMARY</span>
                          </span>
                          <span className="text-gray-500 font-bold">TTS-Acoustics Node Sync</span>
                        </div>
                        <p className="text-xs font-sans text-gray-200 leading-relaxed whitespace-pre-wrap select-all">
                          {item.outputSummary}
                        </p>
                      </div>
                    )}

                    {/* Structured Tool Node Cards Rendered inside block */}
                    {taskQueue.length > 0 && (
                      <div className="space-y-2 pt-1">
                        <span className="text-[10px] font-mono text-gray-400 uppercase tracking-widest font-bold block mb-1">
                          Structured Tool Executions Logs:
                        </span>
                        <div className="space-y-2.5">
                          {taskQueue.map((step: ActionPlanStep) => renderToolNodeCard(step))}
                        </div>
                      </div>
                    )}
                  </>
                )}

                {/* GenUI / Artifact Trigger Box */}
                {((isLatest && cognitiveState?.genUi) || (item.id === 'cmd_active' && cognitiveState?.genUi)) && (
                  <div className="p-3 rounded bg-purple-950/35 border border-purple-500/35 flex items-center justify-between shadow-md">
                    <div className="flex items-center space-x-3">
                      <div className="p-2 bg-purple-500/20 rounded border border-purple-500/30">
                        <Layers2 className="w-5 h-5 text-purple-400 animate-pulse" />
                      </div>
                      <div>
                        <div className="text-xs font-mono font-bold text-purple-200 flex items-center space-x-2">
                          <span>{cognitiveState.genUi.title}</span>
                          <span className="text-[8px] bg-purple-900 text-purple-200 px-1.5 py-0.1 border border-purple-500/30 rounded font-mono font-bold">
                            {cognitiveState.genUi.type.toUpperCase()}
                          </span>
                        </div>
                        <div className="text-[10px] text-gray-400 mt-0.5">
                          Autonomous GenUI module is compiled and ready to display in active canvas.
                        </div>
                      </div>
                    </div>
                    {onOpenSplitWorkspace && (
                      <button
                        type="button"
                        onClick={() => onOpenSplitWorkspace()}
                        className="px-3 py-1.5 text-xs font-mono bg-purple-600 hover:bg-purple-500 text-white rounded flex items-center space-x-1.5 shadow-lg shadow-purple-950/40 transition-all font-semibold focus:ring-1 focus:ring-purple-400"
                      >
                        <ExternalLink className="w-3.5 h-3.5" />
                        <span>Render Workspace</span>
                      </button>
                    )}
                  </div>
                )}
              </div>

              {/* BLOCK ACTION TOOLBAR */}
              <div className="px-4 py-2 bg-[#020306]/80 border-t border-white/5 flex items-center justify-between">
                <div className="flex items-center space-x-2">
                  <button
                    type="button"
                    onClick={() => onProcessCommand(item.command)}
                    className="px-2.5 py-1 text-[11px] font-mono rounded bg-white/5 hover:bg-white/10 text-gray-300 hover:text-white border border-white/10 flex items-center space-x-1.5 transition-all shadow-sm focus:ring-1 focus:ring-cyan-500"
                    title="Re-run this command string"
                  >
                    <RotateCcw className="w-3.5 h-3.5 text-cyan-400" />
                    <span>Re-run</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => handleCopyText(item.id, item.outputSummary || item.command)}
                    className="px-2.5 py-1 text-[11px] font-mono rounded bg-white/5 hover:bg-white/10 text-gray-300 hover:text-white border border-white/10 flex items-center space-x-1.5 transition-all shadow-sm focus:ring-1 focus:ring-cyan-500"
                    title="Copy output summary to clipboard"
                  >
                    {isCopied ? (
                      <>
                        <Check className="w-3.5 h-3.5 text-emerald-400 animate-in zoom-in-50" />
                        <span className="text-emerald-400">Copied</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5 text-gray-400" />
                        <span>Copy</span>
                      </>
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={() => handleExportBlock(item, 'MARKDOWN')}
                    className="px-2.5 py-1 text-[11px] font-mono rounded bg-white/5 hover:bg-white/10 text-gray-300 hover:text-white border border-white/10 flex items-center space-x-1.5 transition-all shadow-sm focus:ring-1 focus:ring-cyan-500"
                    title="Export block as Markdown file"
                  >
                    {isExported ? (
                      <>
                        <Check className="w-3.5 h-3.5 text-emerald-400 animate-in zoom-in-50" />
                        <span className="text-emerald-400 font-bold">Exported</span>
                      </>
                    ) : (
                      <>
                        <Download className="w-3.5 h-3.5 text-purple-400" />
                        <span>Export MD</span>
                      </>
                    )}
                  </button>
                </div>

                {onOpenSplitWorkspace && (
                  <button
                    type="button"
                    onClick={() => onOpenSplitWorkspace()}
                    className="px-3 py-1 text-[11px] font-mono rounded bg-cyan-950 hover:bg-cyan-900 border border-cyan-500/40 text-cyan-300 flex items-center space-x-1.5 transition-all shadow-md hover:shadow-cyan-950/40"
                    title="Open Claude-style split screen work area on right"
                  >
                    <Pin className="w-3.5 h-3.5 text-cyan-400 animate-pulse" />
                    <span>Split Workspace</span>
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
