import React, { useState } from 'react';
import {
  GitMerge,
  Play,
  RotateCcw,
  CheckCircle2,
  XCircle,
  Clock,
  Layers,
  Terminal,
  Database,
  Globe,
  FileText,
  Shield,
  Cpu,
  Sparkles,
  ArrowRight,
  AlertTriangle,
  X
} from 'lucide-react';
import { ExecutionPlan, TaskNode, createDagPlanFromPrompt, runDagExecution } from '../utils/dagToolOrchestrator';
import { McpTool } from '../types';
import { playSoundEffect } from '../utils/soundEffects';

interface DagToolOrchestratorPanelProps {
  soundEnabled?: boolean;
  onClose?: () => void;
}

export const DagToolOrchestratorPanel: React.FC<DagToolOrchestratorPanelProps> = ({
  soundEnabled = true,
  onClose,
}) => {
  const [prompt, setPrompt] = useState('Audit repository security vulnerabilities, inspect workspace files, query PostgreSQL audit logs, and cross-reference CVE advisories.');
  const [plan, setPlan] = useState<ExecutionPlan | null>(null);
  const [isExecuting, setIsExecuting] = useState(false);
  const [selectedNode, setSelectedNode] = useState<TaskNode | null>(null);

  const sampleTools: McpTool[] = [
    { id: 'tool_fs_read', serverId: 'mcp_fs', serverName: 'Filesystem Server', name: 'fs_read_file', description: 'Read file', parametersSchema: {}, category: 'FILESYSTEM' },
    { id: 'tool_fs_list', serverId: 'mcp_fs', serverName: 'Filesystem Server', name: 'fs_list_directory', description: 'List dir', parametersSchema: {}, category: 'FILESYSTEM' },
    { id: 'tool_gh_repos', serverId: 'mcp_gh', serverName: 'GitHub Server', name: 'github_list_repos', description: 'List repos', parametersSchema: {}, category: 'GITHUB' },
    { id: 'tool_pg_query', serverId: 'mcp_pg', serverName: 'PostgreSQL Server', name: 'postgres_query', description: 'Run SQL query', parametersSchema: {}, category: 'DATABASE' },
    { id: 'tool_search_web', serverId: 'mcp_search', serverName: 'Search Server', name: 'brave_web_search', description: 'Web search', parametersSchema: {}, category: 'WEB_SEARCH' },
  ];

  const handleGeneratePlan = () => {
    playSoundEffect('click', soundEnabled);
    const newPlan = createDagPlanFromPrompt(prompt, sampleTools);
    setPlan(newPlan);
    setSelectedNode(null);
  };

  const handleExecutePlan = async () => {
    if (!plan) return;
    setIsExecuting(true);
    playSoundEffect('click', soundEnabled);

    const updatedPlan = await runDagExecution(plan, (updatedNode) => {
      setPlan(prev => prev ? {
        ...prev,
        nodes: { ...prev.nodes, [updatedNode.id]: updatedNode }
      } : null);
      if (selectedNode && selectedNode.id === updatedNode.id) {
        setSelectedNode({ ...updatedNode });
      }
    });

    setPlan({ ...updatedPlan });
    setIsExecuting(false);
    playSoundEffect('confirm', soundEnabled);
  };

  const getNodeStatusBadge = (status: TaskNode['status']) => {
    switch (status) {
      case 'completed':
        return <span className="flex items-center space-x-1 text-emerald-400"><CheckCircle2 className="w-3.5 h-3.5" /><span>Completed</span></span>;
      case 'running':
        return <span className="flex items-center space-x-1 text-cyan-400 animate-pulse"><Cpu className="w-3.5 h-3.5 animate-spin" /><span>Running</span></span>;
      case 'failed':
        return <span className="flex items-center space-x-1 text-rose-400"><XCircle className="w-3.5 h-3.5" /><span>Failed</span></span>;
      case 'retrying':
        return <span className="flex items-center space-x-1 text-amber-400 animate-pulse"><RotateCcw className="w-3.5 h-3.5 animate-spin" /><span>Retrying</span></span>;
      case 'skipped':
        return <span className="flex items-center space-x-1 text-gray-400"><Clock className="w-3.5 h-3.5" /><span>Skipped</span></span>;
      default:
        return <span className="flex items-center space-x-1 text-gray-400"><Clock className="w-3.5 h-3.5" /><span>Pending</span></span>;
    }
  };

  return (
    <div className="bg-[#080c16]/95 border border-cyan-500/30 rounded-xl p-5 shadow-2xl backdrop-blur-md relative text-gray-200 font-mono">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-white/10 pb-4 mb-5">
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 rounded-lg bg-cyan-950/80 border border-cyan-500/40 flex items-center justify-center shadow-[0_0_15px_rgba(34,211,238,0.2)]">
            <GitMerge className="w-5 h-5 text-cyan-400" />
          </div>
          <div>
            <div className="flex items-center space-x-2">
              <h2 className="text-base font-bold tracking-wider text-white uppercase">
                DAG Tool Orchestrator & Multi-Tool Execution Engine
              </h2>
              <span className="px-2 py-0.5 rounded text-[10px] bg-cyan-950 border border-cyan-500/50 text-cyan-300">
                Phase 1 Active
              </span>
            </div>
            <p className="text-xs text-gray-400 font-sans mt-0.5">
              Topological sorting, parallel wave execution, and structured error boundaries for complex multi-tool workflows.
            </p>
          </div>
        </div>

        {onClose && (
          <button
            onClick={onClose}
            className="p-1.5 rounded hover:bg-white/10 text-gray-400 hover:text-white transition-all"
          >
            <X className="w-5 h-5" />
          </button>
        )}
      </div>

      {/* Prompt Input & Plan Generator */}
      <div className="space-y-3 mb-6">
        <label className="text-xs font-bold text-cyan-300 uppercase tracking-widest flex items-center space-x-2">
          <Sparkles className="w-3.5 h-3.5" />
          <span>Complex Multi-Tool Agent Prompt</span>
        </label>
        <div className="flex gap-2">
          <input
            type="text"
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            placeholder="Enter complex multi-tool instruction..."
            className="flex-1 bg-black/60 border border-cyan-500/30 rounded-lg px-3 py-2 text-xs text-gray-200 focus:outline-none focus:border-cyan-400"
          />
          <button
            onClick={handleGeneratePlan}
            className="px-4 py-2 rounded-lg bg-cyan-950 hover:bg-cyan-900 border border-cyan-500/50 text-cyan-300 text-xs font-bold transition-all shadow-[0_0_12px_rgba(34,211,238,0.3)] flex items-center space-x-2"
          >
            <GitMerge className="w-4 h-4" />
            <span>Generate DAG Plan</span>
          </button>
          {plan && (
            <button
              onClick={handleExecutePlan}
              disabled={isExecuting}
              className="px-4 py-2 rounded-lg bg-emerald-950 hover:bg-emerald-900 border border-emerald-500/50 text-emerald-300 text-xs font-bold transition-all shadow-[0_0_12px_rgba(16,185,129,0.3)] flex items-center space-x-2 disabled:opacity-50"
            >
              <Play className="w-4 h-4" />
              <span>{isExecuting ? 'Executing Waves...' : 'Execute DAG Plan'}</span>
            </button>
          )}
        </div>
      </div>

      {/* DAG Execution Waves & Nodes Grid */}
      {plan ? (
        <div className="space-y-4">
          <div className="flex items-center justify-between text-xs text-gray-400 border-b border-white/5 pb-2">
            <div>Plan ID: <code className="text-cyan-300">{plan.planId}</code></div>
            <div>Status: <span className="font-bold text-white uppercase">{plan.status}</span></div>
            <div>Total Waves: <span className="text-cyan-300">{plan.executionOrder.length}</span></div>
          </div>

          <div className="space-y-3">
            {plan.executionOrder.map((waveNodeIds, waveIdx) => (
              <div key={waveIdx} className="p-3.5 bg-black/50 border border-white/10 rounded-xl space-y-2">
                <div className="flex items-center justify-between text-xs font-bold text-gray-400 uppercase tracking-widest border-b border-white/5 pb-1">
                  <span>Wave {waveIdx + 1} (Parallel Batch)</span>
                  <span className="text-[10px] text-cyan-400">{waveNodeIds.length} tool nodes</span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                  {waveNodeIds.map(nodeId => {
                    const node = plan.nodes[nodeId];
                    if (!node) return null;
                    const isSelected = selectedNode?.id === node.id;

                    return (
                      <div
                        key={node.id}
                        onClick={() => setSelectedNode(node)}
                        className={`p-3 rounded-lg border transition-all cursor-pointer flex flex-col justify-between space-y-2 ${
                          isSelected
                            ? 'bg-cyan-950/40 border-cyan-500 shadow-[0_0_15px_rgba(34,211,238,0.3)]'
                            : 'bg-[#040710]/80 border-white/10 hover:border-cyan-500/40'
                        }`}
                      >
                        <div className="flex items-start justify-between">
                          <div>
                            <div className="text-xs font-bold text-white">{node.name}</div>
                            <div className="text-[10px] text-cyan-400 font-mono mt-0.5">{node.toolId}</div>
                          </div>
                          <div>{getNodeStatusBadge(node.status)}</div>
                        </div>

                        <p className="text-[11px] text-gray-400 font-sans line-clamp-2">
                          {node.description}
                        </p>

                        <div className="flex items-center justify-between text-[10px] text-gray-400 pt-2 border-t border-white/5">
                          <span>Deps: {node.dependencies.length > 0 ? node.dependencies.join(', ') : 'None'}</span>
                          {node.executionTimeMs && <span className="text-emerald-400">{node.executionTimeMs}ms</span>}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>

          {/* Node Inspector Drawer */}
          {selectedNode && (
            <div className="p-4 bg-black/80 border border-cyan-500/40 rounded-xl space-y-3">
              <div className="flex items-center justify-between border-b border-white/10 pb-2">
                <div className="flex items-center space-x-2">
                  <Terminal className="w-4 h-4 text-cyan-400" />
                  <span className="text-xs font-bold text-cyan-300">Node Inspector: {selectedNode.name}</span>
                </div>
                <button onClick={() => setSelectedNode(null)} className="text-gray-400 hover:text-white text-xs">Close</button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs font-mono">
                <div>
                  <div className="text-gray-400 mb-1">Input Arguments:</div>
                  <pre className="p-2.5 rounded bg-[#03050c] border border-white/10 text-cyan-200 text-[11px] overflow-x-auto">
                    {JSON.stringify(selectedNode.inputArguments, null, 2)}
                  </pre>
                </div>

                <div>
                  <div className="text-gray-400 mb-1">Output Result / Diagnostics:</div>
                  <pre className="p-2.5 rounded bg-[#03050c] border border-white/10 text-emerald-300 text-[11px] overflow-x-auto max-h-40">
                    {selectedNode.outputResult ? JSON.stringify(selectedNode.outputResult, null, 2) : selectedNode.errorDetails || 'Awaiting execution...'}
                  </pre>
                </div>
              </div>
            </div>
          )}
        </div>
      ) : (
        <div className="p-12 text-center bg-black/40 border border-white/5 rounded-xl space-y-3">
          <GitMerge className="w-8 h-8 text-cyan-400/50 mx-auto animate-pulse" />
          <div className="text-xs font-bold text-gray-300 uppercase tracking-widest">No Active DAG Plan</div>
          <p className="text-xs text-gray-500 max-w-md mx-auto">
            Click "Generate DAG Plan" above to decompose the complex prompt into topological parallel execution waves.
          </p>
        </div>
      )}
    </div>
  );
};
