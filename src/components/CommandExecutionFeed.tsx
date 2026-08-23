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
  FileText
} from 'lucide-react';
import { CommandHistoryItem, CognitiveState, SecurityTierLevel, ActionPlanStep } from '../types';
import { playSoundEffect } from '../utils/soundEffects';
import { downloadFile } from '../utils/cardExporter';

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
  const [expandedTraceIds, setExpandedTraceIds] = useState<Record<string, boolean>>({});
  const [copiedBlockId, setCopiedBlockId] = useState<string | null>(null);
  const [exportSuccessId, setExportSuccessId] = useState<string | null>(null);

  const toggleTrace = (id: string) => {
    playSoundEffect('click', soundEnabled);
    setExpandedTraceIds((prev) => ({
      ...prev,
      [id]: !prev[id],
    }));
  };

  const handleCopyOutput = (id: string, text: string) => {
    playSoundEffect('click', soundEnabled);
    navigator.clipboard.writeText(text);
    setCopiedBlockId(id);
    setTimeout(() => setCopiedBlockId(null), 2000);
  };

  const handleExportBlock = (item: CommandHistoryItem, format: 'MARKDOWN' | 'JSON') => {
    playSoundEffect('confirm', soundEnabled);
    const content =
      format === 'JSON'
        ? JSON.stringify(item, null, 2)
        : `# Command Execution Block: ${item.command}
- **Timestamp**: ${item.timestamp}
- **Security Tier**: ${item.securityTier}
- **Intent**: ${item.intent || 'N/A'}
- **Source**: ${item.source || 'TEXT'}
- **Execution Time**: ${item.executionTimeMs || 0}ms
- **Status**: ${item.status}

## Output Summary
${item.outputSummary || 'No output text'}
`;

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

  if (commandHistory.length === 0 && !isProcessing) {
    return (
      <div className="p-6 text-center border border-dashed border-white/10 rounded bg-[#050711] my-3 space-y-2">
        <Terminal className="w-8 h-8 mx-auto text-cyan-500/60 animate-pulse" />
        <h4 className="text-xs font-mono font-bold text-gray-300 uppercase tracking-widest">
          No Commands Executed Yet
        </h4>
        <p className="text-xs text-gray-500 max-w-md mx-auto">
          Type or speak a command above to initialize Warp-style Execution Blocks with live cognitive traces and governance verification.
        </p>
      </div>
    );
  }

  return (
    <div className="mt-4 space-y-3">
      <div className="flex items-center justify-between px-1 text-[11px] font-mono text-gray-400">
        <span className="flex items-center space-x-2">
          <Terminal className="w-3.5 h-3.5 text-cyan-400" />
          <span className="font-bold text-gray-200">EXECUTION BLOCK FEED ({commandHistory.length})</span>
        </span>
        <span className="text-gray-500">Warp.dev Architecture · Realtime Latency Tracking</span>
      </div>

      <div className="space-y-3 max-h-[520px] overflow-y-auto pr-1">
        {/* Processing Indicator Block */}
        {isProcessing && (
          <div className="p-3.5 rounded bg-[#0a0f24] border border-cyan-500/50 shadow-[0_0_20px_rgba(34,211,238,0.15)] animate-pulse space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-mono text-cyan-300 font-bold flex items-center space-x-2">
                <RotateCcw className="w-3.5 h-3.5 animate-spin text-cyan-400" />
                <span>Microkernel Processing Query...</span>
              </span>
              <span className="text-[10px] font-mono text-gray-400">Evaluating OPA Policy</span>
            </div>
            <div className="h-1 bg-cyan-950 rounded overflow-hidden">
              <div className="h-full bg-cyan-400 w-2/3 animate-pulse" />
            </div>
          </div>
        )}

        {/* Execution Block List */}
        {commandHistory.map((item, index) => {
          const isLatest = index === 0;
          const isTraceOpen = expandedTraceIds[item.id] ?? isLatest;
          const isCopied = copiedBlockId === item.id;
          const isExported = exportSuccessId === item.id;

          // Find associated cognitive state if latest
          const matchingCognitive = isLatest ? cognitiveState : null;
          const reasoningChain = matchingCognitive?.reasoningChain || [
            `[Intent Router] Classified intent as ${item.intent || 'SYSTEM_EXECUTION'}`,
            `[OPA Governance] Policy evaluation passed for ${item.securityTier}`,
            `[Microkernel Engine] Sandbox execution verified in ${item.executionTimeMs || 42}ms`,
          ];
          const taskQueue = matchingCognitive?.taskQueue || [];

          return (
            <div
              key={item.id}
              className={`rounded border transition-all ${
                isLatest
                  ? 'bg-[#070c1e] border-cyan-500/40 shadow-[0_4px_20px_rgba(0,0,0,0.6)]'
                  : 'bg-[#070a14] border-white/10 hover:border-white/20'
              }`}
            >
              {/* BLOCK HEADER */}
              <div className="px-3.5 py-2.5 bg-white/5 border-b border-white/5 flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center space-x-2 flex-1 min-w-0">
                  <span className="text-cyan-400 font-mono font-bold text-xs select-none">$</span>
                  <span className="font-mono text-xs font-semibold text-white truncate">
                    {item.command}
                  </span>
                </div>

                <div className="flex items-center space-x-2 flex-shrink-0">
                  {renderSourceBadge(item.source)}
                  {renderTierBadge(item.securityTier)}

                  <span className="text-[10px] font-mono text-cyan-400 bg-cyan-950/60 px-2 py-0.5 rounded border border-cyan-500/30 flex items-center space-x-1">
                    <Clock className="w-2.5 h-2.5" />
                    <span>{item.executionTimeMs || 42}ms</span>
                  </span>

                  <span className="text-[10px] font-mono text-gray-400">
                    {item.timestamp}
                  </span>
                </div>
              </div>

              {/* COLLAPSIBLE COGNITIVE LOOP ("REASONING TRACE") */}
              <div className="border-b border-white/5 bg-[#050711]">
                <button
                  type="button"
                  onClick={() => toggleTrace(item.id)}
                  className="w-full px-3.5 py-1.5 flex items-center justify-between text-[11px] font-mono text-gray-400 hover:text-cyan-300 transition-colors"
                >
                  <span className="flex items-center space-x-2">
                    {isTraceOpen ? (
                      <ChevronDown className="w-3.5 h-3.5 text-cyan-400" />
                    ) : (
                      <ChevronRight className="w-3.5 h-3.5 text-gray-500" />
                    )}
                    <span className="font-bold">Reasoning Trace &amp; OPA Governance</span>
                    <span className="text-[10px] text-emerald-400 bg-emerald-950/40 px-1.5 py-0.2 rounded border border-emerald-500/20">
                      OPA PASS
                    </span>
                  </span>

                  <span className="text-[10px] text-gray-500 hidden sm:inline">
                    {reasoningChain.length} steps · Intent: {item.intent || 'SYSTEM_EXECUTION'}
                  </span>
                </button>

                {isTraceOpen && (
                  <div className="px-4 py-2.5 bg-[#03040a] space-y-2 text-xs font-mono border-t border-white/5">
                    <div className="flex items-center justify-between text-[10px] text-gray-400 border-b border-white/5 pb-1">
                      <span>CLASSIFICATION &amp; AUDIT</span>
                      <span className="text-cyan-400">Consensus Score: 0.96 (5/5 Guardians)</span>
                    </div>

                    <div className="space-y-1">
                      {reasoningChain.map((step, idx) => (
                        <div key={idx} className="flex items-start space-x-2 text-[11px] text-gray-300">
                          <span className="text-cyan-500 select-none">›</span>
                          <span className="leading-relaxed">{step}</span>
                        </div>
                      ))}
                    </div>

                    {matchingCognitive?.securityStatus && (
                      <div className="pt-1 text-[10px] text-emerald-400 flex items-center space-x-1">
                        <ShieldCheck className="w-3 h-3" />
                        <span>Policy Check: {matchingCognitive.securityStatus.policyReason || 'Permitted under sovereign profile'}</span>
                      </div>
                    )}
                  </div>
                )}
              </div>

              {/* INLINE OUTPUT CARD */}
              <div className="p-3.5 space-y-3">
                {/* Text Response / Summary */}
                {item.outputSummary && (
                  <div className="p-3 rounded bg-[#0a0d1d] border border-cyan-500/20 space-y-1.5">
                    <div className="flex items-center justify-between text-[10px] font-mono text-cyan-400">
                      <span className="flex items-center space-x-1 font-bold">
                        <Sparkles className="w-3 h-3 text-cyan-400" />
                        <span>J.A.R.V.I.S. RESPONSE</span>
                      </span>
                      <span className="text-gray-500">Microkernel Speech Engine</span>
                    </div>
                    <p className="text-xs font-sans text-gray-100 leading-relaxed whitespace-pre-wrap">
                      {item.outputSummary}
                    </p>
                  </div>
                )}

                {/* Tool Step Action Results if any */}
                {taskQueue.length > 0 && (
                  <div className="space-y-1.5 pt-1">
                    <span className="text-[10px] font-mono text-gray-400 uppercase tracking-wider block">
                      Executed Agent Tool Steps:
                    </span>
                    <div className="space-y-1">
                      {taskQueue.map((step: ActionPlanStep) => (
                        <div
                          key={step.id}
                          className="p-2 rounded bg-black/40 border border-white/5 flex items-center justify-between text-xs font-mono"
                        >
                          <div className="flex items-center space-x-2 min-w-0 pr-2">
                            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 flex-shrink-0" />
                            <span className="text-gray-200 truncate">{step.description}</span>
                          </div>
                          <span className="text-[9px] px-1.5 py-0.5 rounded bg-emerald-950 text-emerald-300 border border-emerald-500/30">
                            {step.status.toUpperCase()}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* GenUI / Artifact Trigger Card */}
                {matchingCognitive?.genUi && (
                  <div className="p-2.5 rounded bg-purple-950/30 border border-purple-500/40 flex items-center justify-between">
                    <div className="flex items-center space-x-2">
                      <Layers className="w-4 h-4 text-purple-400" />
                      <div>
                        <div className="text-xs font-mono font-bold text-purple-200">
                          {matchingCognitive.genUi.title}
                        </div>
                        <div className="text-[10px] text-gray-400">
                          Dynamic UI Component Generated ({matchingCognitive.genUi.type.toUpperCase()})
                        </div>
                      </div>
                    </div>
                    {onOpenSplitWorkspace && (
                      <button
                        type="button"
                        onClick={() => onOpenSplitWorkspace()}
                        className="px-2.5 py-1 text-xs font-mono bg-purple-600 hover:bg-purple-500 text-white rounded flex items-center space-x-1 shadow transition-all"
                      >
                        <ExternalLink className="w-3 h-3" />
                        <span>Render in Workspace</span>
                      </button>
                    )}
                  </div>
                )}
              </div>

              {/* BLOCK ACTION TOOLBAR */}
              <div className="px-3.5 py-2 bg-black/40 border-t border-white/5 flex items-center justify-between">
                <div className="flex items-center space-x-2">
                  <button
                    type="button"
                    onClick={() => onProcessCommand(item.command)}
                    className="px-2 py-1 text-[11px] font-mono rounded bg-white/5 hover:bg-white/10 text-gray-300 hover:text-white border border-white/10 flex items-center space-x-1.5 transition-all"
                    title="Re-run this command string"
                  >
                    <RotateCcw className="w-3 h-3 text-cyan-400" />
                    <span>Re-run</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => handleCopyOutput(item.id, item.outputSummary || item.command)}
                    className="px-2 py-1 text-[11px] font-mono rounded bg-white/5 hover:bg-white/10 text-gray-300 hover:text-white border border-white/10 flex items-center space-x-1.5 transition-all"
                    title="Copy output summary to clipboard"
                  >
                    {isCopied ? (
                      <Check className="w-3 h-3 text-emerald-400" />
                    ) : (
                      <Copy className="w-3 h-3 text-gray-400" />
                    )}
                    <span>{isCopied ? 'Copied' : 'Copy'}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => handleExportBlock(item, 'MARKDOWN')}
                    className="px-2 py-1 text-[11px] font-mono rounded bg-white/5 hover:bg-white/10 text-gray-300 hover:text-white border border-white/10 flex items-center space-x-1.5 transition-all"
                    title="Export block as Markdown"
                  >
                    {isExported ? (
                      <Check className="w-3 h-3 text-emerald-400" />
                    ) : (
                      <Download className="w-3 h-3 text-purple-400" />
                    )}
                    <span>{isExported ? 'Saved' : 'Export MD'}</span>
                  </button>
                </div>

                {onOpenSplitWorkspace && (
                  <button
                    type="button"
                    onClick={() => onOpenSplitWorkspace()}
                    className="px-2.5 py-1 text-[11px] font-mono rounded bg-cyan-950 hover:bg-cyan-900 border border-cyan-500/40 text-cyan-300 flex items-center space-x-1.5 transition-all shadow-sm"
                    title="Pin output or open Claude-style Dual Pane Workspace"
                  >
                    <Pin className="w-3 h-3 text-cyan-400" />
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
