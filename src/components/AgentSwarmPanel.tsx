import React, { useState, useEffect } from 'react';
import { Network, Play, Terminal, Users, Cpu, ShieldCheck, FileCode, CheckCircle, Database, Server, Activity, RefreshCw, CheckCircle2 } from 'lucide-react';
import { AgentSwarmTelemetry, JarvisSettings } from '../types';
import { agentSwarmEngine } from '../utils/agentSwarmEngine';
import { backgroundLintEngine, CodeQualityTelemetry } from '../utils/backgroundLintEngine';
import { playSoundEffect } from '../utils/soundEffects';
import { AgentRoutingGraph } from './AgentRoutingGraph';

interface AgentSwarmPanelProps {
  settings?: JarvisSettings;
  soundEnabled?: boolean;
  onClose?: () => void;
}

export const AgentSwarmPanel: React.FC<AgentSwarmPanelProps> = ({
  settings,
  soundEnabled = true,
  onClose,
}) => {
  const [telemetry, setTelemetry] = useState<AgentSwarmTelemetry>(agentSwarmEngine.getTelemetry());
  const [qualityTelemetry, setQualityTelemetry] = useState<CodeQualityTelemetry>(backgroundLintEngine.getTelemetry());
  const [managerPrompt, setManagerPrompt] = useState('Implement a secure local cache layer for the database index');

  useEffect(() => {
    const unsub1 = agentSwarmEngine.subscribe((t) => setTelemetry(t));
    const unsub2 = backgroundLintEngine.subscribe((q) => setQualityTelemetry(q));
    return () => {
      unsub1();
      unsub2();
    };
  }, []);

  const handleLaunchSwarm = () => {
    if (telemetry.status === 'ORCHESTRATING' || telemetry.status === 'CONSOLIDATING') return;
    playSoundEffect('click', soundEnabled);
    agentSwarmEngine.orchestrateSwarmMission(managerPrompt);
  };

  const getRoleIcon = (role: string) => {
    switch(role) {
      case 'MANAGER': return <Server className="w-4 h-4 text-rose-400" />;
      case 'DATA_RETRIEVER': return <Database className="w-4 h-4 text-emerald-400" />;
      case 'CODE_WRITER': return <FileCode className="w-4 h-4 text-indigo-400" />;
      case 'REFLECTIVE_CRITIC': return <Activity className="w-4 h-4 text-cyan-400" />;
      case 'SECURITY_REVIEWER': return <ShieldCheck className="w-4 h-4 text-amber-400" />;
      default: return <Cpu className="w-4 h-4 text-gray-400" />;
    }
  };

  const getStatusColor = (status: string) => {
    switch(status) {
      case 'IDLE': return 'text-gray-500 border-gray-500/30';
      case 'THINKING': return 'text-cyan-400 border-cyan-500/50 bg-cyan-950/30 animate-pulse';
      case 'EXECUTING': return 'text-indigo-400 border-indigo-500/50 bg-indigo-950/30';
      case 'COMPLETED': return 'text-emerald-400 border-emerald-500/50 bg-emerald-950/30';
      case 'ERROR': return 'text-red-400 border-red-500/50 bg-red-950/30';
      default: return 'text-gray-400 border-gray-500/30';
    }
  };

  return (
    <div className="bg-[#0f050a]/95 border border-rose-500/30 rounded-xl p-5 shadow-2xl backdrop-blur-md relative overflow-hidden text-gray-200">
      <div className="absolute top-0 right-0 w-80 h-80 bg-rose-500/5 rounded-full blur-3xl pointer-events-none" />

      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 border-b border-rose-500/20 pb-4 mb-5 relative z-10">
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 rounded-lg bg-rose-950/80 border border-rose-500/40 flex items-center justify-center shadow-[0_0_15px_rgba(244,63,94,0.2)]">
            <Network className={`w-5 h-5 text-rose-400 ${telemetry.status === 'ORCHESTRATING' ? 'animate-spin-slow' : ''}`} />
          </div>
          <div>
            <div className="flex items-center space-x-2">
              <h2 className="text-base font-bold tracking-wider text-white font-mono uppercase">
                MVP 11: Hierarchical Agent Swarm
              </h2>
              <span className="px-2 py-0.5 rounded text-[10px] font-mono bg-rose-950 border border-rose-500/50 text-rose-300">
                Multi-Agent
              </span>
            </div>
            <p className="text-xs text-gray-400 mt-0.5 font-mono">
              Parallel Task Delegation &amp; Output Consolidation Topology
            </p>
          </div>
        </div>
      </div>

      {/* Real-time Background Code Quality Status Strip (CodeX Benchmark) */}
      <div className="bento-inner-panel p-2.5 bg-black/60 border border-emerald-500/30 rounded-lg mb-4 flex flex-wrap items-center justify-between gap-2 text-xs font-mono relative z-10">
        <div className="flex items-center space-x-3 flex-wrap gap-y-1">
          <div className="flex items-center space-x-1.5 bg-emerald-950/80 text-emerald-300 border border-emerald-500/40 px-2.5 py-1 rounded">
            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
            <span className="font-bold">Linting:</span>
            <span className="text-emerald-200">{qualityTelemetry.lintStatus}</span>
          </div>

          <div className="flex items-center space-x-1.5 bg-cyan-950/80 text-cyan-300 border border-cyan-500/40 px-2.5 py-1 rounded">
            <CheckCircle2 className="w-3.5 h-3.5 text-cyan-400" />
            <span className="font-bold">Build:</span>
            <span className="text-cyan-200">{qualityTelemetry.buildStatus} ({qualityTelemetry.bundleSizeKb}kB)</span>
          </div>

          <div className="flex items-center space-x-1.5 bg-indigo-950/80 text-indigo-300 border border-indigo-500/40 px-2.5 py-1 rounded">
            <CheckCircle2 className="w-3.5 h-3.5 text-indigo-400" />
            <span className="font-bold">Types:</span>
            <span className="text-indigo-200">{qualityTelemetry.typeStatus}</span>
          </div>
        </div>

        <button
          onClick={() => backgroundLintEngine.runVerification(soundEnabled)}
          disabled={qualityTelemetry.isVerifying}
          className="px-2.5 py-1 rounded bg-emerald-950 hover:bg-emerald-900 border border-emerald-500/40 text-emerald-200 text-[11px] font-bold flex items-center space-x-1 transition-all disabled:opacity-50"
        >
          <RefreshCw className={`w-3 h-3 ${qualityTelemetry.isVerifying ? 'animate-spin text-emerald-400' : ''}`} />
          <span>{qualityTelemetry.isVerifying ? 'Verifying...' : 'Re-verify Quality'}</span>
        </button>
      </div>

      {/* Control Strip */}
      <div className="flex space-x-3 mb-5 relative z-10">
        <input
          type="text"
          value={managerPrompt}
          onChange={(e) => setManagerPrompt(e.target.value)}
          placeholder="Mission directive for Manager Agent..."
          className="flex-1 bg-black/40 border border-rose-500/30 rounded px-3 py-2 text-rose-100 font-mono text-xs outline-none focus:border-rose-500 transition-colors"
          disabled={telemetry.status === 'ORCHESTRATING' || telemetry.status === 'CONSOLIDATING'}
        />
        <button
          onClick={handleLaunchSwarm}
          disabled={telemetry.status === 'ORCHESTRATING' || telemetry.status === 'CONSOLIDATING' || !managerPrompt}
          className="bg-rose-950/80 hover:bg-rose-900 text-rose-200 px-4 py-2 rounded border border-rose-500/50 font-mono text-xs flex items-center justify-center space-x-2 disabled:opacity-50 transition-colors"
        >
          {telemetry.status === 'ORCHESTRATING' || telemetry.status === 'CONSOLIDATING' ? (
             <Cpu className="w-4 h-4 animate-spin" />
          ) : (
             <Play className="w-4 h-4" />
          )}
          <span>{telemetry.status === 'IDLE' ? 'Launch Swarm' : telemetry.status === 'COMPLETED' ? 'Relaunch' : telemetry.status}</span>
        </button>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 relative z-10 mb-5">
        <div className="bg-[#050805] border border-rose-500/20 rounded-lg p-3">
          <div className="flex items-center justify-between text-gray-400 text-xs font-mono mb-1">
            <span>Swarm Status</span>
            <Activity className="w-3.5 h-3.5 text-rose-400" />
          </div>
          <div className="text-sm font-bold font-mono text-rose-300">
            {telemetry.status}
          </div>
          <div className="text-[10px] text-gray-500 font-mono mt-1 truncate">
            {telemetry.swarmId}
          </div>
        </div>

        <div className="bg-[#050805] border border-rose-500/20 rounded-lg p-3">
          <div className="flex items-center justify-between text-gray-400 text-xs font-mono mb-1">
            <span>Active Nodes</span>
            <Users className="w-3.5 h-3.5 text-rose-400" />
          </div>
          <div className="text-xl font-bold font-mono text-rose-300">
            {telemetry.activeAgents.length}
          </div>
          <div className="text-[10px] text-gray-500 font-mono mt-1">
            Parallel Workers
          </div>
        </div>

        <div className="bg-[#050805] border border-indigo-500/20 rounded-lg p-3">
          <div className="flex items-center justify-between text-gray-400 text-xs font-mono mb-1">
            <span>Tokens Consumed</span>
            <Terminal className="w-3.5 h-3.5 text-indigo-400" />
          </div>
          <div className="text-xl font-bold font-mono text-indigo-300">
            {telemetry.totalTokensConsumed}
          </div>
          <div className="text-[10px] text-gray-500 font-mono mt-1">
            Across all sub-agents
          </div>
        </div>

        <div className="bg-[#050805] border border-emerald-500/20 rounded-lg p-3">
          <div className="flex items-center justify-between text-gray-400 text-xs font-mono mb-1">
            <span>Total Latency</span>
            <CheckCircle className="w-3.5 h-3.5 text-emerald-400" />
          </div>
          <div className="text-xl font-bold font-mono text-emerald-300">
            {telemetry.swarmLatencyMs}ms
          </div>
          <div className="text-[10px] text-gray-500 font-mono mt-1">
            End-to-End Orchestration
          </div>
        </div>
      </div>

      {/* Swarm Grid & Radar Load Distribution Chart */}
      <div className="bg-[#050805] border border-white/10 rounded-lg p-4 font-mono text-xs relative z-10">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between font-bold text-gray-300 uppercase mb-3 border-b border-white/10 pb-2">
          <span>Active Swarm Topology &amp; Agent Load Radar</span>
          <span className="text-[10px] text-rose-400 font-mono">Radar Polygon: Token &amp; Execution Latency Distribution</span>
        </div>

        {/* Radar Chart + Routing Graph Row */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 mb-4">
          <div className="lg:col-span-2">
            <AgentRoutingGraph telemetry={telemetry} />
          </div>

          {/* Sub-Agent Load Radar Chart */}
          <div className="bg-[#020307] border border-rose-500/30 rounded-lg p-3 flex flex-col items-center justify-center relative overflow-hidden">
            <div className="text-[10px] font-bold text-rose-300 uppercase mb-2">Sub-Agent Load Distribution Radar</div>
            <svg className="w-44 h-44" viewBox="0 0 200 200">
              {/* Concentric Radar Rings */}
              <circle cx="100" cy="100" r="80" fill="none" stroke="#f43f5e" strokeWidth="0.5" strokeDasharray="2,2" opacity="0.3" />
              <circle cx="100" cy="100" r="55" fill="none" stroke="#f43f5e" strokeWidth="0.5" opacity="0.3" />
              <circle cx="100" cy="100" r="30" fill="none" stroke="#f43f5e" strokeWidth="0.5" opacity="0.3" />
              <line x1="100" y1="20" x2="100" y2="180" stroke="#f43f5e" strokeWidth="0.5" opacity="0.2" />
              <line x1="20" y1="100" x2="180" y2="100" stroke="#f43f5e" strokeWidth="0.5" opacity="0.2" />

              {/* Dynamic Polygon Calculation */}
              {(() => {
                const numAgents = Math.max(3, telemetry.activeAgents.length);
                const points = telemetry.activeAgents.map((ag, i) => {
                  const angle = (i / numAgents) * 2 * Math.PI - Math.PI / 2;
                  const loadVal = Math.min(1, ((ag.executionTimeMs || 120) / 400) + 0.3);
                  const r = loadVal * 70;
                  const x = 100 + r * Math.cos(angle);
                  const y = 100 + r * Math.sin(angle);
                  return `${x},${y}`;
                }).join(' ');

                return (
                  <polygon
                    points={points || "100,30 160,120 40,120"}
                    fill="rgba(244, 63, 94, 0.25)"
                    stroke="#f43f5e"
                    strokeWidth="2"
                    className="transition-all duration-300"
                  />
                );
              })()}
            </svg>
            <div className="text-[9px] text-gray-400 mt-1 flex justify-between w-full px-2">
              <span>Manager</span>
              <span>Retriever</span>
              <span>Code</span>
              <span>Reviewer</span>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {telemetry.activeAgents.length > 0 ? telemetry.activeAgents.map((agent) => (
            <div key={agent.id} className={`p-3 rounded-lg border flex flex-col justify-between ${getStatusColor(agent.status)}`}>
              <div className="flex items-center justify-between mb-2 border-b border-white/5 pb-2">
                <div className="flex items-center space-x-2">
                   {getRoleIcon(agent.role)}
                   <span className="font-bold text-gray-200">{agent.role}</span>
                </div>
                <span className="text-[9px] px-1.5 py-0.5 rounded bg-black/50 text-gray-300 border border-white/10">
                  {agent.model}
                </span>
              </div>
              
              <div className="flex-1 mb-2">
                <div className="text-[10px] text-gray-400 font-bold mb-1 flex justify-between">
                  <span>Current Task:</span>
                  <span className={agent.status === 'COMPLETED' ? 'text-emerald-400' : ''}>{agent.status}</span>
                </div>
                <div className="text-gray-300 leading-tight">
                  {agent.currentTask || 'Awaiting instructions...'}
                </div>
              </div>
              
              {(agent.outputSnippet || agent.executionTimeMs) && (
                <div className="mt-2 pt-2 border-t border-white/5 text-[9px] text-gray-500 flex justify-between items-end">
                   <span className="text-emerald-500/80 italic max-w-[70%] truncate pr-2" title={agent.outputSnippet}>{agent.outputSnippet}</span>
                   <span>{agent.executionTimeMs ? `${agent.executionTimeMs}ms` : ''}</span>
                </div>
              )}
            </div>
          )) : (
            <div className="col-span-full text-gray-500 text-center py-6">Swarm topology inactive. Awaiting mission directive.</div>
          )}
        </div>
      </div>
    </div>
  );
};
