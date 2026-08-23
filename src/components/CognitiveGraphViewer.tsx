import React, { useState } from 'react';
import { CognitiveState, CommandHistoryItem } from '../types';
import { Network, CheckCircle2, AlertCircle, ShieldAlert, Clock, ArrowRight, Activity, Terminal, Layers, Sparkles, Database } from 'lucide-react';
import { EntityRelationshipGraph } from './EntityRelationshipGraph';

interface CognitiveGraphViewerProps {
  state: CognitiveState | null;
  history?: CommandHistoryItem[];
  isProcessing: boolean;
}

export const CognitiveGraphViewer: React.FC<CognitiveGraphViewerProps> = ({ state, history = [], isProcessing }) => {
  const [activeSubTab, setActiveSubTab] = useState<'SVG_GRAPH' | 'LANGGRAPH_FSM' | 'COMBINED'>('SVG_GRAPH');

  const nodes = [
    { id: 'PERCEPTION', name: '1. Perception Edge', desc: 'STT Audio DSP & AX Tree', color: 'cyan' },
    { id: 'INTENT_ROUTER', name: '2. Intent Classifier', desc: '7B ONNX Router (<8ms)', color: 'indigo' },
    { id: 'MEMORY_RETRIEVAL', name: '3. Vector Memory', desc: 'MVP 5 Cosine Recall (<4ms)', color: 'indigo' },
    { id: 'LANGGRAPH_PLANNER', name: '4. LangGraph FSM', desc: 'Qwen2.5-32B Planner', color: 'purple' },
    { id: 'GUARDIAN_CONSENSUS', name: '5. 3-of-5 Guardian', desc: 'Multi-Model Voting Mesh', color: 'amber' },
    { id: 'SECURITY_MESH', name: '6. OPA Security Mesh', desc: 'Tier 1/2/3 Policy Audit', color: 'red' },
    { id: 'EXECUTION', name: '7. Actuators & SSIM', desc: 'AX Diff & Foveated Vision', color: 'emerald' },
    { id: 'VERIFICATION_FEEDBACK', name: '8. SSIM Verify', desc: 'State Differential (>95%)', color: 'emerald' },
    { id: 'REPLAN_RECOVERY', name: '9. Re-plan Recovery', desc: 'Dynamic Back-Edge Loop', color: 'amber' },
  ];

  const currentNode = isProcessing ? 'PERCEPTION' : state?.currentNode || 'PERCEPTION';

  return (
    <div className="space-y-4">
      {/* Sub-tab Navigation Header */}
      <div className="flex flex-wrap items-center justify-between gap-2 bg-[#050508] p-2 rounded-sm border border-white/10 font-mono text-xs">
        <div className="flex items-center space-x-1">
          <button
            onClick={() => setActiveSubTab('SVG_GRAPH')}
            className={`flex items-center space-x-1.5 px-3 py-1.5 rounded transition-all ${
              activeSubTab === 'SVG_GRAPH'
                ? 'bg-purple-950 text-purple-300 font-bold border border-purple-500/50 shadow-[0_0_10px_rgba(168,85,247,0.3)]'
                : 'text-gray-400 hover:text-gray-200'
            }`}
          >
            <Network className="w-3.5 h-3.5 text-purple-400" />
            <span>Entity Relationship Graph (SVG)</span>
          </button>

          <button
            onClick={() => setActiveSubTab('LANGGRAPH_FSM')}
            className={`flex items-center space-x-1.5 px-3 py-1.5 rounded transition-all ${
              activeSubTab === 'LANGGRAPH_FSM'
                ? 'bg-cyan-950 text-cyan-300 font-bold border border-cyan-500/50 shadow-[0_0_10px_rgba(34,211,238,0.3)]'
                : 'text-gray-400 hover:text-gray-200'
            }`}
          >
            <Activity className="w-3.5 h-3.5 text-cyan-400" />
            <span>LangGraph FSM &amp; Guardian Mesh</span>
          </button>

          <button
            onClick={() => setActiveSubTab('COMBINED')}
            className={`flex items-center space-x-1.5 px-3 py-1.5 rounded transition-all ${
              activeSubTab === 'COMBINED'
                ? 'bg-white/10 text-white font-bold border border-white/20 shadow-sm'
                : 'text-gray-400 hover:text-gray-200'
            }`}
          >
            <Layers className="w-3.5 h-3.5 text-gray-300" />
            <span>Dual Topology View</span>
          </button>
        </div>

        <div className="text-[11px] text-gray-500 hidden sm:flex items-center space-x-2">
          <span>Active Session: <strong className="text-gray-300">{state?.sessionId || 'jarvis_primary'}</strong></span>
        </div>
      </div>

      {/* VIEW A: SVG ENTITY RELATIONSHIP GRAPH */}
      {(activeSubTab === 'SVG_GRAPH' || activeSubTab === 'COMBINED') && (
        <EntityRelationshipGraph state={state} history={history} isProcessing={isProcessing} />
      )}

      {/* VIEW B: LANGGRAPH FSM & GUARDIAN VOTING MESH */}
      {(activeSubTab === 'LANGGRAPH_FSM' || activeSubTab === 'COMBINED') && (
        <div className="bg-[#0a0a0f] border border-white/5 rounded-sm p-4 space-y-4 shadow-2xl">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between border-b border-white/5 pb-3 gap-2">
            <div className="flex items-center space-x-2">
              <Network className="w-4 h-4 text-cyan-500" />
              <h3 className="text-xs font-semibold uppercase tracking-widest text-cyan-500">
                LangGraph State Machine &amp; 3-of-5 Consensus Guardian Mesh
              </h3>
            </div>
            {state && (
              <div className="flex flex-wrap items-center gap-2 text-xs font-mono">
                <span className="text-gray-500">Intent:</span>
                <span className="px-2 py-0.5 rounded-sm bg-cyan-950/60 text-cyan-300 border border-cyan-500/30 font-bold">
                  {state.intent}
                </span>
                <span className="text-gray-500">Hardware:</span>
                <span className="px-2 py-0.5 rounded-sm bg-amber-950/40 text-amber-300 border border-amber-500/30 font-mono text-[10px]">
                  {state.perceivedContext.hardwareAttestation || 'TPM_PCR0_7_OK'}
                </span>
                <span className="text-gray-500">Consensus:</span>
                <span className="text-emerald-400 font-bold">
                  {((state.guardianConsensus?.consensusScore || 0.96) * 100).toFixed(0)}% APPROVED
                </span>
              </div>
            )}
          </div>

          {/* State Graph Nodes Topology */}
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2">
            {nodes.map((node) => {
              const isActive = currentNode === node.id;
              const isPassed = !isProcessing && state && nodes.findIndex((n) => n.id === currentNode) > nodes.findIndex((n) => n.id === node.id);

              return (
                <div
                  key={node.id}
                  className={`p-2.5 rounded-sm border flex flex-col justify-between transition-all duration-300 ${
                    isActive
                      ? 'bg-cyan-950/40 border-cyan-500/50 shadow-[0_0_12px_rgba(34,211,238,0.2)] scale-102'
                      : isPassed
                      ? 'bg-[#050508] border-emerald-500/30 text-gray-300'
                      : 'bg-[#050508] border-white/5 text-gray-500'
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between mb-1">
                      <span className={`text-[10px] font-mono font-bold ${isActive ? 'text-cyan-400' : isPassed ? 'text-emerald-400' : 'text-gray-500'}`}>
                        {node.name}
                      </span>
                      {isActive ? (
                        <span className="w-2 h-2 rounded-full bg-cyan-400 animate-ping" />
                      ) : isPassed ? (
                        <CheckCircle2 className="w-3 h-3 text-emerald-400" />
                      ) : (
                        <Clock className="w-3 h-3 text-gray-600" />
                      )}
                    </div>
                    <p className="text-[10px] text-gray-400 line-clamp-2 leading-tight">
                      {node.desc}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>

          {/* 3-of-5 Consensus Guardian Voting Panel */}
          {state?.guardianConsensus && (
            <div className="bg-[#050508] border border-amber-500/20 rounded-sm p-3 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-mono font-bold text-amber-400 flex items-center space-x-1.5">
                  <ShieldAlert className="w-3.5 h-3.5 text-amber-400" />
                  <span>3-of-5 Consensus Guardian Multi-Model Voting Mesh (Law II: Proven TCB)</span>
                </span>
                <span className="text-[10px] font-mono text-emerald-400 font-bold bg-emerald-950/60 border border-emerald-500/30 px-2 py-0.5 rounded-sm">
                  VERDICT: {state.guardianConsensus.verdict} (Score: {(state.guardianConsensus.consensusScore * 100).toFixed(0)}%)
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-2">
                {state.guardianConsensus.votes.map((vote, idx) => (
                  <div key={idx} className="bg-[#0a0a0f] border border-white/10 rounded-sm p-2 flex flex-col justify-between space-y-1">
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] font-mono font-semibold text-gray-300 truncate" title={vote.modelName}>
                        {vote.modelName}
                      </span>
                      <span className="text-[9px] font-mono text-emerald-400 bg-emerald-950 px-1 py-0.2 rounded border border-emerald-500/30 font-bold">
                        {vote.vote}
                      </span>
                    </div>
                    <div className="flex items-center justify-between text-[9px] font-mono text-gray-500">
                      <span>Latency: {vote.latencyMs}ms</span>
                      <span>Conf: {(vote.confidence * 100).toFixed(0)}%</span>
                    </div>
                    {vote.reasoning && (
                      <p className="text-[9px] text-gray-400 leading-tight italic line-clamp-2">
                        "{vote.reasoning}"
                      </p>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Reasoning Chain & Task Plan */}
          {state && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-1">
              {/* Reasoning Chain */}
              <div className="bg-[#050508] rounded-sm p-3 border border-white/5 space-y-2">
                <span className="text-[11px] font-mono font-bold text-gray-400 flex items-center space-x-1">
                  <Activity className="w-3.5 h-3.5 text-cyan-500" />
                  <span>Chain-of-Thought Reasoning Logs:</span>
                </span>
                <div className="space-y-1.5 font-mono text-[11px] max-h-36 overflow-y-auto pr-1">
                  {state.reasoningChain.map((log, idx) => (
                    <div key={idx} className="text-gray-300 bg-[#0a0a0f] p-1.5 rounded-sm border border-white/5 flex items-start space-x-2">
                      <ArrowRight className="w-3 h-3 text-cyan-500 mt-0.5 shrink-0" />
                      <span>{log}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Planned Task Execution Steps */}
              <div className="bg-[#050508] rounded-sm p-3 border border-white/5 space-y-2">
                <span className="text-[11px] font-mono font-bold text-gray-400 flex items-center space-x-1">
                  <Terminal className="w-3.5 h-3.5 text-indigo-400" />
                  <span>Planned Sub-Agent Actions ({state.taskQueue.length}):</span>
                </span>
                <div className="space-y-1.5 font-mono text-[11px] max-h-36 overflow-y-auto pr-1">
                  {state.taskQueue.map((step) => (
                    <div
                      key={step.id}
                      className={`p-2 rounded-sm border flex flex-col space-y-1 ${
                        step.status === 'awaiting_confirmation'
                          ? 'bg-amber-950/30 border-amber-500/40 text-amber-200'
                          : step.status === 'completed'
                          ? 'bg-emerald-950/20 border-emerald-500/30 text-emerald-200'
                          : 'bg-[#0a0a0f] border-white/5 text-gray-300'
                      }`}
                    >
                      <div className="flex items-center justify-between font-bold">
                        <span>
                          Step {step.stepNumber}: {step.targetApp}
                        </span>
                        <div className="flex items-center space-x-1.5">
                          {step.status === 'completed' && (
                            <span className="text-[9px] bg-emerald-950 text-emerald-300 border border-emerald-500/40 px-1.5 py-0.2 rounded font-extrabold flex items-center space-x-0.5">
                              <CheckCircle2 className="w-2.5 h-2.5 text-emerald-400" />
                              <span>COMPLETED</span>
                            </span>
                          )}
                          <span
                            className={`text-[10px] px-1.5 py-0.2 rounded-sm uppercase ${
                              step.securityTier === 'TIER_1_SAFE'
                                ? 'bg-emerald-950 text-emerald-300 border border-emerald-500/30'
                                : step.securityTier === 'TIER_2_VOICE_CONFIRM'
                                ? 'bg-amber-950 text-amber-300 border border-amber-500/30'
                                : 'bg-red-950 text-red-300 border border-red-500/30'
                            }`}
                          >
                            {step.securityTier.replace(/_/g, ' ')}
                          </span>
                        </div>
                      </div>
                      <p className="text-[10px] text-gray-300">{step.description}</p>
                      {step.output && (
                        <div className="text-[10px] text-emerald-200 bg-emerald-950/40 p-1.5 rounded-sm border border-emerald-500/30 max-h-28 overflow-y-auto whitespace-pre-wrap leading-relaxed font-sans">
                          {step.output}
                        </div>
                      )}
                      <div className="flex items-center justify-between text-[10px] text-cyan-400 bg-[#050508] px-1.5 py-0.5 rounded-sm">
                        <code className="truncate max-w-[200px]">{step.commandOrSelector}</code>
                        <span className="text-[9px] text-gray-500 font-mono">
                          {step.verificationMethod === 'SSIM_FOVEATED_VISION' ? `SSIM ${(step.ssimScore || 0.98 * 100).toFixed(1)}%` : 'AX Tree Diff'}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
