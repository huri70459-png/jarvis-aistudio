import React, { useState, useEffect } from 'react';
import {
  Network,
  Activity,
  Zap,
  RotateCcw,
  ShieldAlert,
  Layers,
  ArrowRight,
  Sparkles,
  Database,
  CheckCircle2,
  Clock,
  Play,
  Flame,
  X
} from 'lucide-react';
import {
  DualLoopCognitiveTelemetry,
  LangGraphNodeId,
  JarvisSettings
} from '../types';
import { dualLoopLangGraphEngine } from '../utils/dualLoopLangGraphEngine';
import { persistentMemoryEngine } from '../utils/persistentMemoryEngine';
import { playSoundEffect } from '../utils/soundEffects';

interface DualLoopLangGraphPanelProps {
  settings?: JarvisSettings;
  soundEnabled?: boolean;
  onExecuteCommand?: (command: string) => void;
  onClose?: () => void;
}

export const DualLoopLangGraphPanel: React.FC<DualLoopLangGraphPanelProps> = ({
  settings,
  soundEnabled = true,
  onExecuteCommand,
  onClose,
}) => {
  const [telemetry, setTelemetry] = useState<DualLoopCognitiveTelemetry>(dualLoopLangGraphEngine.getTelemetry());
  const [activeTab, setActiveTab] = useState<'GRAPH' | 'MEMORY_INJECTION' | 'CYCLE_LOGS'>('GRAPH');
  const [isExecutingTest, setIsExecutingTest] = useState(false);

  useEffect(() => {
    const unsub = dualLoopLangGraphEngine.subscribe((t) => {
      setTelemetry(t);
    });
    return unsub;
  }, []);

  const nodes: Array<{ id: LangGraphNodeId; name: string; desc: string; loop: 'FAST' | 'DELIBERATIVE' | 'BOTH' }> = [
    { id: 'PERCEPTION', name: '1. Perception Edge', desc: '16kHz VAD & AX Tree', loop: 'BOTH' },
    { id: 'INTENT_ROUTER', name: '2. Intent Classifier', desc: 'ONNX Fast Router (<8ms)', loop: 'BOTH' },
    { id: 'MEMORY_RETRIEVAL', name: '3. Vector Memory Index', desc: 'MVP 5 Cosine Recall (<4ms)', loop: 'DELIBERATIVE' },
    { id: 'LANGGRAPH_PLANNER', name: '4. LangGraph Planner', desc: 'Qwen2.5-32B FSM Planner', loop: 'DELIBERATIVE' },
    { id: 'GUARDIAN_CONSENSUS', name: '5. 3-of-5 Guardian', desc: 'Multi-LLM Voting Mesh', loop: 'DELIBERATIVE' },
    { id: 'SECURITY_MESH', name: '6. OPA Security Mesh', desc: 'Tier 1/2/3 Policy Audit', loop: 'DELIBERATIVE' },
    { id: 'EXECUTION', name: '7. Actuator & Playwright', desc: 'Foveated Reticle & OS Bridge', loop: 'BOTH' },
    { id: 'VERIFICATION_FEEDBACK', name: '8. SSIM Verification', desc: 'Pre/Post Visual Diff (>95%)', loop: 'BOTH' },
    { id: 'REPLAN_RECOVERY', name: '9. Re-plan Recovery', desc: 'Autonomous Back-Edge Loop', loop: 'DELIBERATIVE' },
  ];

  const handleRunFastReflex = async () => {
    setIsExecutingTest(true);
    playSoundEffect('click', soundEnabled);
    await dualLoopLangGraphEngine.executePipeline('status check and cpu telemetry');
    setIsExecutingTest(false);
  };

  const handleRunDeliberative = async () => {
    setIsExecutingTest(true);
    playSoundEffect('click', soundEnabled);
    await dualLoopLangGraphEngine.executePipeline('Compile Q3 performance report and email to team@enterprise.io');
    setIsExecutingTest(false);
  };

  const handleTriggerReplan = async () => {
    setIsExecutingTest(true);
    await dualLoopLangGraphEngine.triggerReplanRecovery();
    setIsExecutingTest(false);
  };

  return (
    <div className="bg-[#080c16]/95 border border-purple-500/30 rounded-xl p-5 shadow-2xl backdrop-blur-md relative overflow-hidden text-gray-200">
      {/* Ambient Gradient */}
      <div className="absolute top-0 right-0 w-96 h-96 bg-purple-500/5 rounded-full blur-3xl pointer-events-none" />

      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 border-b border-white/10 pb-4 mb-5">
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 rounded-lg bg-purple-950/80 border border-purple-500/40 flex items-center justify-center shadow-[0_0_15px_rgba(168,85,247,0.2)]">
            <Network className="w-5 h-5 text-purple-400" />
          </div>
          <div>
            <div className="flex items-center space-x-2">
              <h2 className="text-base font-bold tracking-wider text-white font-mono uppercase">
                MVP 3: Dual-Loop LangGraph Cognitive Engine
              </h2>
              <span className="px-2 py-0.5 rounded text-[10px] font-mono bg-purple-950 border border-purple-500/50 text-purple-300">
                Autonomous FSM
              </span>
            </div>
            <p className="text-xs text-gray-400 mt-0.5">
              Dual Topology: Sub-30ms Fast Reflex Loop &amp; Deliberative Multi-Agent Graph with Cyclical Recovery
            </p>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={handleRunFastReflex}
            disabled={isExecutingTest}
            className="px-3 py-1.5 rounded bg-cyan-950 hover:bg-cyan-900 border border-cyan-500/40 text-cyan-300 text-xs font-mono flex items-center space-x-1.5 transition-all disabled:opacity-50"
          >
            <Zap className="w-3.5 h-3.5" />
            <span>Test Fast Loop (&lt;30ms)</span>
          </button>

          <button
            onClick={handleRunDeliberative}
            disabled={isExecutingTest}
            className="px-3 py-1.5 rounded bg-purple-950 hover:bg-purple-900 border border-purple-500/40 text-purple-300 text-xs font-mono flex items-center space-x-1.5 transition-all disabled:opacity-50"
          >
            <Play className="w-3.5 h-3.5" />
            <span>Test Deliberative Flow</span>
          </button>

          <button
            onClick={handleTriggerReplan}
            disabled={isExecutingTest}
            className="px-3 py-1.5 rounded bg-amber-950 hover:bg-amber-900 border border-amber-500/40 text-amber-300 text-xs font-mono flex items-center space-x-1.5 transition-all disabled:opacity-50"
            title="Simulate SSIM stall triggering autonomous backward replan recovery"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Simulate Re-Plan</span>
          </button>
        </div>
      </div>

      {/* Top 4 Performance Badges */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-5">
        <div className="bg-[#04060d] border border-cyan-500/20 rounded-lg p-3">
          <div className="flex items-center justify-between text-gray-400 text-xs font-mono mb-1">
            <span>Fast Reflex Loop</span>
            <Zap className="w-3.5 h-3.5 text-cyan-400" />
          </div>
          <div className="flex items-baseline space-x-2">
            <span className="text-xl font-bold font-mono text-cyan-300">
              {telemetry.fastLoopLatencyMs} ms
            </span>
            <span className="text-[10px] text-emerald-400 font-mono">SUB-30MS</span>
          </div>
          <div className="text-[10px] text-gray-400 font-mono mt-2">
            Bypasses Multi-LLM mesh
          </div>
        </div>

        <div className="bg-[#04060d] border border-purple-500/20 rounded-lg p-3">
          <div className="flex items-center justify-between text-gray-400 text-xs font-mono mb-1">
            <span>Deliberative Cycle</span>
            <Activity className="w-3.5 h-3.5 text-purple-400" />
          </div>
          <div className="flex items-baseline space-x-2">
            <span className="text-xl font-bold font-mono text-purple-300">
              {telemetry.deliberativeLoopLatencyMs} ms
            </span>
            <span className="text-[10px] text-purple-400 font-mono">3-OF-5 MESH</span>
          </div>
          <div className="text-[10px] text-gray-400 font-mono mt-2">
            Multi-step state graph
          </div>
        </div>

        <div className="bg-[#04060d] border border-indigo-500/20 rounded-lg p-3">
          <div className="flex items-center justify-between text-gray-400 text-xs font-mono mb-1">
            <span>Memory Vector Recall</span>
            <Database className="w-3.5 h-3.5 text-indigo-400" />
          </div>
          <div className="flex items-baseline space-x-2">
            <span className="text-xl font-bold font-mono text-indigo-300">
              {telemetry.vectorSearchLatencyMs} ms
            </span>
            <span className="text-[10px] text-emerald-400 font-mono">MVP 5 INJECT</span>
          </div>
          <div className="text-[10px] text-gray-400 font-mono mt-2">
            {telemetry.retrievedMemories.length} Memories Recalled
          </div>
        </div>

        <div className="bg-[#04060d] border border-amber-500/20 rounded-lg p-3">
          <div className="flex items-center justify-between text-gray-400 text-xs font-mono mb-1">
            <span>Re-plan Recovery</span>
            <RotateCcw className="w-3.5 h-3.5 text-amber-400" />
          </div>
          <div className="flex items-baseline space-x-2">
            <span className="text-xl font-bold font-mono text-amber-300">
              {telemetry.replanCount} Cycles
            </span>
            <span className="text-[10px] text-amber-400 font-mono">
              {telemetry.isReplanning ? 'REPLANNING' : 'STABLE'}
            </span>
          </div>
          <div className="text-[10px] text-gray-400 font-mono mt-2">
            Cyclical SSIM Self-Heal
          </div>
        </div>
      </div>

      {/* Interactive Visual Graph: Node Sequence */}
      <div className="bg-[#04060d] border border-white/10 rounded-lg p-4 mb-5 space-y-4">
        <div className="flex items-center justify-between border-b border-white/5 pb-2">
          <span className="text-xs font-mono text-gray-300 font-bold uppercase">
            Active LangGraph Node Flow &amp; State Transitions
          </span>
          <span className="text-[10px] font-mono text-purple-400">
            Active Loop: <strong>{telemetry.loopType}</strong>
          </span>
        </div>

        {/* Node Grid Layout */}
        <div className="grid grid-cols-1 sm:grid-cols-3 lg:grid-cols-5 gap-2.5">
          {nodes.map((n) => {
            const isActive = telemetry.currentNode === n.id;
            const isReplanNode = n.id === 'REPLAN_RECOVERY';
            return (
              <div
                key={n.id}
                className={`p-3 rounded-lg border transition-all font-mono text-xs space-y-1 relative ${
                  isActive
                    ? isReplanNode
                      ? 'bg-amber-950/70 border-amber-400 text-amber-200 shadow-[0_0_15px_rgba(245,158,11,0.4)] scale-105'
                      : 'bg-purple-950/70 border-purple-400 text-purple-200 shadow-[0_0_15px_rgba(168,85,247,0.4)] scale-105'
                    : 'bg-[#060914] border-white/5 text-gray-400 hover:border-white/20'
                }`}
              >
                {isActive && (
                  <div className="absolute -top-1.5 -right-1.5 w-3 h-3 bg-emerald-400 rounded-full animate-ping" />
                )}
                <div className="font-bold truncate">{n.name}</div>
                <div className="text-[10px] text-gray-400 line-clamp-1">{n.desc}</div>
                <div className="text-[9px] text-gray-500 uppercase tracking-tighter pt-1">
                  Loop: {n.loop}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Memory Injection Banner if retrieved */}
      {telemetry.retrievedMemories.length > 0 && (
        <div className="bg-[#04060d] border border-indigo-500/30 rounded-lg p-3 mb-5 space-y-2 font-mono text-xs">
          <div className="flex items-center justify-between text-indigo-300 font-bold border-b border-white/5 pb-1">
            <span className="flex items-center space-x-1.5">
              <Database className="w-3.5 h-3.5" />
              <span>MVP 5 Persistent Memories Recalled in Planning Cycle</span>
            </span>
            <span className="text-[10px] text-emerald-400">
              Consolidation: {telemetry.memoryConsolidationStatus}
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-2 pt-1">
            {telemetry.retrievedMemories.map((mem, idx) => (
              <div key={idx} className="bg-[#070b16] p-2 rounded border border-white/5 text-[11px] space-y-1">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] px-1.5 py-0.2 rounded bg-indigo-950 text-indigo-300 uppercase font-bold">
                    {mem.tier}
                  </span>
                  <span className="text-emerald-400 font-bold text-[10px]">
                    {(mem.similarityScore * 100).toFixed(1)}% Cosine Match
                  </span>
                </div>
                <div className="text-gray-300 truncate">{mem.snippet}</div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Step Cycle Latency Timeline */}
      <div className="bg-[#04060d] border border-white/10 rounded-lg p-3 font-mono text-xs">
        <div className="flex items-center justify-between text-gray-400 mb-2 border-b border-white/5 pb-1">
          <span>Execution Cycle Latency Breakdown</span>
          <span className="text-emerald-400">Total: {telemetry.deliberativeLoopLatencyMs}ms</span>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {telemetry.cycleHistory.map((c, idx) => (
            <div key={idx} className="flex items-center space-x-1.5 text-[11px] bg-white/5 px-2 py-1 rounded">
              <span className="text-gray-400">{c.node}:</span>
              <span className="text-cyan-300 font-bold">{c.durationMs}ms</span>
              {idx < telemetry.cycleHistory.length - 1 && (
                <ArrowRight className="w-2.5 h-2.5 text-gray-600 ml-1" />
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
