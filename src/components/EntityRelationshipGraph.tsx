import React, { useState, useMemo } from 'react';
import { CognitiveState, CommandHistoryItem } from '../types';
import {
  Network,
  Database,
  CheckCircle2,
  Terminal,
  Cpu,
  Shield,
  Layers,
  Sparkles,
  Search,
  Filter,
  Eye,
  Zap,
  Activity,
  ArrowRight,
  Info,
  Clock,
  Radio,
  FileCode
} from 'lucide-react';

export type EntityCategory = 'MEMORY' | 'TASK' | 'COMMAND';

export interface GraphNode {
  id: string;
  name: string;
  category: EntityCategory;
  type: string;
  description: string;
  x: number;
  y: number;
  status?: 'active' | 'synced' | 'pending' | 'completed' | 'verified' | 'cached';
  confidence?: number;
  metadata?: Record<string, any>;
  connectedIds: string[];
}

export interface GraphEdge {
  id: string;
  from: string;
  to: string;
  relationship: string;
  type: 'data_flow' | 'dependency' | 'validation' | 'execution' | 'policy_guard';
  animated?: boolean;
}

interface EntityRelationshipGraphProps {
  state: CognitiveState | null;
  history?: CommandHistoryItem[];
  isProcessing?: boolean;
}

export const EntityRelationshipGraph: React.FC<EntityRelationshipGraphProps> = ({
  state,
  history = [],
  isProcessing = false
}) => {
  const [selectedNodeId, setSelectedNodeId] = useState<string | null>('mem_l1_context');
  const [categoryFilter, setCategoryFilter] = useState<'ALL' | EntityCategory>('ALL');
  const [searchQuery, setSearchQuery] = useState('');
  const [isSimulatingFlux, setIsSimulatingFlux] = useState(true);

  // Dynamic graph nodes & edges synthesized from current cognitive state & memory hierarchy
  const { nodes, edges } = useMemo(() => {
    const rawNodes: GraphNode[] = [
      // === 1. MEMORIES (L1 Working Memory, Session Context, User Preferences) ===
      {
        id: 'mem_l1_context',
        name: 'L1 Working Memory',
        category: 'MEMORY',
        type: 'Active Session Ring Buffer',
        description: 'Sub-millisecond in-memory cache holding active turn dialogues, active window metadata, and temporal anchors.',
        x: 100,
        y: 110,
        status: isProcessing ? 'active' : 'synced',
        confidence: 0.99,
        metadata: {
          sessionId: state?.sessionId || 'jarvis_primary_session',
          cachedTurns: 10,
          tokenFootprint: '1.4k tokens',
          activeWindow: state?.activeWindow || 'Desktop Workspace'
        },
        connectedIds: ['task_intent_router', 'cmd_nats_bus', 'mem_user_pref']
      },
      {
        id: 'mem_user_pref',
        name: 'Persona & Preferences',
        category: 'MEMORY',
        type: 'Persistent Vector Store',
        description: 'Encodes British butler persona directives, speech synthesis cadence preferences, and security scopes.',
        x: 100,
        y: 270,
        status: 'synced',
        confidence: 1.0,
        metadata: {
          voiceCadence: '1.05x pitch: 0.95',
          securityTierDefault: 'TIER_1_SAFE',
          hotkeysConfigured: 7
        },
        connectedIds: ['mem_l1_context', 'task_langgraph_planner']
      },
      {
        id: 'mem_audit_history',
        name: 'Telemetry & Command History',
        category: 'MEMORY',
        type: 'Local Ledger (config.json)',
        description: 'Persistent audit records of historical queries, verification SSIM metrics, and operator approvals.',
        x: 100,
        y: 430,
        status: 'cached',
        confidence: 0.98,
        metadata: {
          totalHistoryEntries: history.length,
          lastExecuted: history[0]?.command || 'System Diagnostic Check'
        },
        connectedIds: ['cmd_opa_mesh', 'task_verification']
      },

      // === 2. TASKS & INTENT PLANS ===
      {
        id: 'task_intent_router',
        name: 'Semantic Intent Router',
        category: 'TASK',
        type: '7B ONNX Semantic Classifier',
        description: `Classifies user requests into OS, Browser, Diagnostic, or File Operations under 8ms latency. Active Intent: [${state?.intent || 'SYSTEM_DIAGNOSTIC'}].`,
        x: 390,
        y: 110,
        status: isProcessing ? 'active' : 'completed',
        confidence: state?.confidence || 0.98,
        metadata: {
          activeIntent: state?.intent || 'SYSTEM_DIAGNOSTIC',
          routerLatency: '7ms',
          onnxRuntime: 'WebAssembly SIMD'
        },
        connectedIds: ['mem_l1_context', 'task_langgraph_planner', 'cmd_nats_bus']
      },
      {
        id: 'task_langgraph_planner',
        name: 'LangGraph Reasoning Planner',
        category: 'TASK',
        type: 'Multi-Agent State Machine',
        description: `Orchestrates sequential and parallel sub-agent action graphs with rollback readiness. Active steps: ${state?.taskQueue?.length || 1}.`,
        x: 390,
        y: 270,
        status: isProcessing ? 'active' : 'completed',
        confidence: 0.96,
        metadata: {
          activePlanSteps: state?.taskQueue?.length || 1,
          fsmState: state?.currentNode || 'EXECUTION',
          reasoningTurns: state?.reasoningChain?.length || 4
        },
        connectedIds: ['task_intent_router', 'cmd_guardian_mesh', 'cmd_playwright_actuator', 'cmd_os_shell']
      },
      {
        id: 'task_verification',
        name: 'SSIM & AX Tree Diff Verification',
        category: 'TASK',
        type: 'Foveated Vision Verifier',
        description: 'Validates visual GUI changes and accessibility tree mutations against expected post-conditions.',
        x: 390,
        y: 430,
        status: 'verified',
        confidence: 0.99,
        metadata: {
          ssimScore: '0.988',
          axDiffMatches: true,
          rollbackAvailable: true
        },
        connectedIds: ['task_langgraph_planner', 'cmd_playwright_actuator', 'mem_audit_history']
      },

      // === 3. COMMANDS, TOOLS & ACTUATORS ===
      {
        id: 'cmd_nats_bus',
        name: 'NATS JetStream Bus',
        category: 'COMMAND',
        type: 'Sub-millisecond Microkernel Broker',
        description: 'Dispatches high-frequency asynchronous events, telemetry pulses, and audio packets at 480+ msgs/sec.',
        x: 680,
        y: 80,
        status: 'active',
        confidence: 1.0,
        metadata: {
          throughput: '480 msgs/sec',
          transitLatency: '0.4ms',
          activeSubagents: 5
        },
        connectedIds: ['mem_l1_context', 'task_intent_router', 'cmd_guardian_mesh']
      },
      {
        id: 'cmd_guardian_mesh',
        name: '3-of-5 Guardian Consensus',
        category: 'COMMAND',
        type: 'Multi-Model Consensus & TCB',
        description: 'Parallel voting cluster (Llama Guard, GPT Critic, Gemini Guard) preventing hallucinations & unauthorized elevation.',
        x: 680,
        y: 210,
        status: 'verified',
        confidence: state?.guardianConsensus?.consensusScore || 0.98,
        metadata: {
          verdict: state?.guardianConsensus?.verdict || 'APPROVE',
          score: `${((state?.guardianConsensus?.consensusScore || 0.98) * 100).toFixed(0)}%`,
          tcbMeasurement: 'TPM 2.0 / TDX Verified'
        },
        connectedIds: ['task_langgraph_planner', 'cmd_opa_mesh']
      },
      {
        id: 'cmd_opa_mesh',
        name: 'OPA Security Gatekeeper',
        category: 'COMMAND',
        type: 'Open Policy Agent Enforcer',
        description: `Enforces strict Tier 1 Safe, Tier 2 Voice Confirm, and Tier 3 Admin PIN security policies. Active: [${state?.securityStatus?.tier || 'TIER_1_SAFE'}].`,
        x: 680,
        y: 340,
        status: state?.securityStatus?.requiresConfirmation ? 'pending' : 'verified',
        confidence: 1.0,
        metadata: {
          policyTier: state?.securityStatus?.tier || 'TIER_1_SAFE',
          requiresConfirmation: state?.securityStatus?.requiresConfirmation || false
        },
        connectedIds: ['cmd_guardian_mesh', 'cmd_os_shell', 'mem_audit_history']
      },
      {
        id: 'cmd_playwright_actuator',
        name: 'Browser & OS Actuators',
        category: 'COMMAND',
        type: 'Headful Playwright & CDP Runner',
        description: 'Executes direct mouse clicks, accessibility tree navigation, form completions, and sandbox tool scripts.',
        x: 680,
        y: 470,
        status: state?.currentNode === 'EXECUTION' ? 'active' : 'completed',
        confidence: 0.97,
        metadata: {
          targetApp: state?.taskQueue?.[0]?.targetApp || 'Playwright Headful Browser',
          activeSelector: state?.taskQueue?.[0]?.commandOrSelector || "page.click('#btn-execute')",
          sandboxIsolated: true
        },
        connectedIds: ['task_langgraph_planner', 'task_verification']
      }
    ];

    const rawEdges: GraphEdge[] = [
      { id: 'e1', from: 'mem_l1_context', to: 'task_intent_router', relationship: 'Feeds Prompt Context', type: 'data_flow', animated: true },
      { id: 'e2', from: 'mem_user_pref', to: 'task_langgraph_planner', relationship: 'Applies Persona / Rules', type: 'policy_guard' },
      { id: 'e3', from: 'task_intent_router', to: 'task_langgraph_planner', relationship: 'Dispatches Classified Intent', type: 'data_flow', animated: true },
      { id: 'e4', from: 'cmd_nats_bus', to: 'task_intent_router', relationship: 'Streams Audio Tokens', type: 'data_flow', animated: true },
      { id: 'e5', from: 'task_langgraph_planner', to: 'cmd_guardian_mesh', relationship: 'Submits Action Plan for Voting', type: 'validation', animated: true },
      { id: 'e6', from: 'cmd_guardian_mesh', to: 'cmd_opa_mesh', relationship: 'Transmits 3-of-5 Consensus', type: 'validation' },
      { id: 'e7', from: 'cmd_opa_mesh', to: 'cmd_playwright_actuator', relationship: 'Authorizes Execution Token', type: 'policy_guard' },
      { id: 'e8', from: 'task_langgraph_planner', to: 'cmd_playwright_actuator', relationship: 'Sends Command Payload', type: 'execution', animated: true },
      { id: 'e9', from: 'cmd_playwright_actuator', to: 'task_verification', relationship: 'Emits Screenshot & AX Diff', type: 'data_flow' },
      { id: 'e10', from: 'task_verification', to: 'mem_audit_history', relationship: 'Logs Verified Execution Proof', type: 'data_flow' },
      { id: 'e11', from: 'cmd_nats_bus', to: 'mem_l1_context', relationship: 'Synchronizes State Heartbeat', type: 'data_flow' }
    ];

    return { nodes: rawNodes, edges: rawEdges };
  }, [state, history, isProcessing]);

  // Filtered nodes
  const filteredNodes = useMemo(() => {
    return nodes.filter((n) => {
      const matchCat = categoryFilter === 'ALL' || n.category === categoryFilter;
      const matchSearch = searchQuery
        ? n.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
          n.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
          n.type.toLowerCase().includes(searchQuery.toLowerCase())
        : true;
      return matchCat && matchSearch;
    });
  }, [nodes, categoryFilter, searchQuery]);

  const selectedNode = useMemo(() => {
    return nodes.find((n) => n.id === selectedNodeId) || nodes[0];
  }, [nodes, selectedNodeId]);

  // Connected edges for the selected node
  const connectedEdges = useMemo(() => {
    if (!selectedNodeId) return [];
    return edges.filter((e) => e.from === selectedNodeId || e.to === selectedNodeId);
  }, [edges, selectedNodeId]);

  // Helper for color coding categories
  const getCategoryColor = (cat: EntityCategory) => {
    switch (cat) {
      case 'MEMORY':
        return {
          stroke: '#06b6d4', // Cyan
          fill: '#083344',
          glow: 'rgba(6, 182, 212, 0.5)',
          badge: 'bg-cyan-950 text-cyan-300 border-cyan-500/40',
          text: 'text-cyan-400'
        };
      case 'TASK':
        return {
          stroke: '#a855f7', // Purple
          fill: '#3b0764',
          glow: 'rgba(168, 85, 247, 0.5)',
          badge: 'bg-purple-950 text-purple-300 border-purple-500/40',
          text: 'text-purple-400'
        };
      case 'COMMAND':
        return {
          stroke: '#10b981', // Emerald
          fill: '#022c22',
          glow: 'rgba(16, 185, 129, 0.5)',
          badge: 'bg-emerald-950 text-emerald-300 border-emerald-500/40',
          text: 'text-emerald-400'
        };
    }
  };

  return (
    <div className="bg-[#0a0a0f] border border-white/10 rounded-sm p-4 sm:p-5 space-y-4 shadow-2xl text-gray-200 font-sans">
      {/* Header & Category Filter Bar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 border-b border-white/10 pb-3">
        <div className="flex items-center space-x-2.5">
          <div className="w-8 h-8 rounded-sm bg-purple-950/60 border border-purple-500/40 flex items-center justify-center text-purple-400 shadow-[0_0_12px_rgba(168,85,247,0.3)]">
            <Network className="w-4 h-4" />
          </div>
          <div>
            <div className="flex items-center space-x-2">
              <h3 className="text-xs font-mono font-bold uppercase tracking-wider text-purple-400">
                Cognitive Entity Relationship Graph (SVG)
              </h3>
              <span className="text-[10px] font-mono px-2 py-0.2 rounded-sm bg-purple-950 text-purple-300 border border-purple-500/30">
                Memories ↔ Tasks ↔ Commands
              </span>
            </div>
            <p className="text-[11px] text-gray-400">
              Interactive topological mapping of connected memories, LangGraph reasoning tasks, and system command actuators
            </p>
          </div>
        </div>

        {/* Action Controls & Filters */}
        <div className="flex flex-wrap items-center gap-2">
          {/* Category Tabs */}
          <div className="flex items-center bg-[#050508] p-1 rounded border border-white/10 text-xs font-mono">
            <button
              onClick={() => setCategoryFilter('ALL')}
              className={`px-2.5 py-1 rounded-sm transition-all ${
                categoryFilter === 'ALL' ? 'bg-purple-950 text-purple-300 font-bold border border-purple-500/40' : 'text-gray-400 hover:text-white'
              }`}
            >
              All ({nodes.length})
            </button>
            <button
              onClick={() => setCategoryFilter('MEMORY')}
              className={`px-2 py-1 rounded-sm transition-all ${
                categoryFilter === 'MEMORY' ? 'bg-cyan-950 text-cyan-300 font-bold border border-cyan-500/40' : 'text-gray-400 hover:text-white'
              }`}
            >
              Memories (3)
            </button>
            <button
              onClick={() => setCategoryFilter('TASK')}
              className={`px-2 py-1 rounded-sm transition-all ${
                categoryFilter === 'TASK' ? 'bg-purple-950 text-purple-300 font-bold border border-purple-500/40' : 'text-gray-400 hover:text-white'
              }`}
            >
              Tasks (3)
            </button>
            <button
              onClick={() => setCategoryFilter('COMMAND')}
              className={`px-2 py-1 rounded-sm transition-all ${
                categoryFilter === 'COMMAND' ? 'bg-emerald-950 text-emerald-300 font-bold border border-emerald-500/40' : 'text-gray-400 hover:text-white'
              }`}
            >
              Commands (4)
            </button>
          </div>

          {/* Search Box */}
          <div className="relative">
            <Search className="w-3.5 h-3.5 absolute left-2.5 top-1/2 -translate-y-1/2 text-gray-500" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search entities..."
              className="bg-[#050508] border border-white/10 rounded-sm pl-8 pr-3 py-1 text-xs font-mono text-gray-200 placeholder-gray-500 focus:outline-none focus:border-purple-500/50 w-36 sm:w-44"
            />
          </div>
        </div>
      </div>

      {/* Main SVG Graph Canvas Area + Inspector Side-Sheet */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* SVG Canvas Container */}
        <div className="lg:col-span-2 bg-[#050508] border border-white/10 rounded-sm p-2 relative overflow-hidden flex flex-col items-center justify-center min-h-[460px]">
          {/* Subtle Grid Lines in SVG Background */}
          <svg
            viewBox="0 0 800 540"
            className="w-full h-auto select-none"
            style={{ minHeight: '440px' }}
          >
            <defs>
              {/* Background Grid Pattern */}
              <pattern id="entity-grid" width="40" height="40" patternUnits="userSpaceOnUse">
                <path d="M 40 0 L 0 0 0 40" fill="none" stroke="rgba(255, 255, 255, 0.03)" strokeWidth="1" />
                <circle cx="40" cy="40" r="1" fill="rgba(34, 211, 238, 0.15)" />
              </pattern>

              {/* Glowing Filters for SVG */}
              <filter id="glow-cyan" x="-20%" y="-20%" width="140%" height="140%">
                <feGaussianBlur stdDeviation="3" result="blur" />
                <feMerge>
                  <feMergeNode in="blur" />
                  <feMergeNode in="SourceGraphic" />
                </feMerge>
              </filter>
              <filter id="glow-purple" x="-20%" y="-20%" width="140%" height="140%">
                <feGaussianBlur stdDeviation="3" result="blur" />
                <feMerge>
                  <feMergeNode in="blur" />
                  <feMergeNode in="SourceGraphic" />
                </feMerge>
              </filter>
              <filter id="glow-emerald" x="-20%" y="-20%" width="140%" height="140%">
                <feGaussianBlur stdDeviation="3" result="blur" />
                <feMerge>
                  <feMergeNode in="blur" />
                  <feMergeNode in="SourceGraphic" />
                </feMerge>
              </filter>

              {/* Markers for Directed Edges */}
              <marker id="arrow-cyan" viewBox="0 0 10 10" refX="24" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
                <path d="M 0 1 L 10 5 L 0 9 z" fill="#06b6d4" />
              </marker>
              <marker id="arrow-purple" viewBox="0 0 10 10" refX="24" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
                <path d="M 0 1 L 10 5 L 0 9 z" fill="#a855f7" />
              </marker>
              <marker id="arrow-emerald" viewBox="0 0 10 10" refX="24" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
                <path d="M 0 1 L 10 5 L 0 9 z" fill="#10b981" />
              </marker>
              <marker id="arrow-default" viewBox="0 0 10 10" refX="24" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
                <path d="M 0 1 L 10 5 L 0 9 z" fill="#64748b" />
              </marker>
            </defs>

            {/* Grid Pattern Background */}
            <rect width="100%" height="100%" fill="url(#entity-grid)" />

            {/* Stage Column Labels */}
            <g opacity="0.6" className="font-mono text-[10px] uppercase tracking-widest fill-gray-400">
              <text x="100" y="30" textAnchor="middle">Layer 1: Memories</text>
              <text x="390" y="30" textAnchor="middle">Layer 2: Tasks &amp; Intent</text>
              <text x="680" y="30" textAnchor="middle">Layer 3: Commands &amp; Actuators</text>
              <line x1="245" y1="20" x2="245" y2="520" stroke="rgba(255,255,255,0.06)" strokeDasharray="4 4" />
              <line x1="535" y1="20" x2="535" y2="520" stroke="rgba(255,255,255,0.06)" strokeDasharray="4 4" />
            </g>

            {/* 1. RENDER EDGES / CONNECTING RELATIONSHIPS */}
            {edges.map((edge) => {
              const fromNode = nodes.find((n) => n.id === edge.from);
              const toNode = nodes.find((n) => n.id === edge.to);
              if (!fromNode || !toNode) return null;

              const isConnectedToSelected = selectedNodeId === edge.from || selectedNodeId === edge.to;
              const isDimmed = selectedNodeId && !isConnectedToSelected;

              // Compute smooth bezier curve
              const dx = toNode.x - fromNode.x;
              const dy = toNode.y - fromNode.y;
              const cx1 = fromNode.x + dx * 0.45;
              const cy1 = fromNode.y;
              const cx2 = fromNode.x + dx * 0.55;
              const cy2 = toNode.y;
              const pathData = `M ${fromNode.x} ${fromNode.y} C ${cx1} ${cy1}, ${cx2} ${cy2}, ${toNode.x} ${toNode.y}`;

              const midX = (fromNode.x + toNode.x) / 2;
              const midY = (fromNode.y + toNode.y) / 2;

              let strokeColor = 'rgba(100, 116, 139, 0.4)';
              let marker = 'url(#arrow-default)';

              if (edge.type === 'policy_guard') {
                strokeColor = isConnectedToSelected ? '#f59e0b' : 'rgba(245, 158, 11, 0.6)';
              } else if (edge.type === 'validation') {
                strokeColor = isConnectedToSelected ? '#10b981' : 'rgba(16, 185, 129, 0.6)';
                marker = 'url(#arrow-emerald)';
              } else if (edge.type === 'execution') {
                strokeColor = isConnectedToSelected ? '#a855f7' : 'rgba(168, 85, 247, 0.6)';
                marker = 'url(#arrow-purple)';
              } else if (edge.type === 'data_flow') {
                strokeColor = isConnectedToSelected ? '#06b6d4' : 'rgba(6, 182, 212, 0.5)';
                marker = 'url(#arrow-cyan)';
              }

              return (
                <g key={edge.id} opacity={isDimmed ? 0.25 : 1.0} className="transition-opacity duration-300">
                  <path
                    d={pathData}
                    fill="none"
                    stroke={strokeColor}
                    strokeWidth={isConnectedToSelected ? 2.5 : 1.5}
                    markerEnd={marker}
                    className={edge.animated ? 'stroke-dash-pulse' : ''}
                    strokeDasharray={edge.animated ? '6 4' : undefined}
                  />

                  {/* Relationship Label Pill (on hover or selected) */}
                  {isConnectedToSelected && (
                    <g transform={`translate(${midX}, ${midY})`}>
                      <rect
                        x="-55"
                        y="-10"
                        width="110"
                        height="20"
                        rx="10"
                        fill="#0a0a0f"
                        stroke={strokeColor}
                        strokeWidth="1"
                        opacity="0.95"
                      />
                      <text
                        x="0"
                        y="3"
                        textAnchor="middle"
                        fill="#f8fafc"
                        fontSize="8.5"
                        fontFamily="monospace"
                        fontWeight="bold"
                      >
                        {edge.relationship}
                      </text>
                    </g>
                  )}
                </g>
              );
            })}

            {/* 2. RENDER NODES */}
            {filteredNodes.map((node) => {
              const isSelected = selectedNodeId === node.id;
              const isConnected = selectedNode?.connectedIds?.includes(node.id) || isSelected;
              const colors = getCategoryColor(node.category);

              return (
                <g
                  key={node.id}
                  transform={`translate(${node.x}, ${node.y})`}
                  onClick={() => setSelectedNodeId(node.id)}
                  className="cursor-pointer group"
                >
                  {/* Outer Pulsing Aura when selected */}
                  {isSelected && (
                    <circle
                      r="36"
                      fill="none"
                      stroke={colors.stroke}
                      strokeWidth="2"
                      strokeDasharray="4 3"
                      className="animate-spin-slow"
                      opacity="0.8"
                    />
                  )}

                  {/* Node Outer Ring & Base */}
                  <circle
                    r={isSelected ? 26 : 22}
                    fill="#0a0a0f"
                    stroke={colors.stroke}
                    strokeWidth={isSelected ? 2.5 : 1.5}
                    style={{
                      filter: isSelected ? `drop-shadow(0 0 10px ${colors.glow})` : undefined
                    }}
                    className="transition-all duration-200 group-hover:scale-110"
                  />

                  {/* Inner Node Core */}
                  <circle
                    r={isSelected ? 16 : 13}
                    fill={colors.fill}
                    stroke="rgba(255,255,255,0.2)"
                    strokeWidth="1"
                  />

                  {/* Category Center Glyph / Abbreviation */}
                  <text
                    x="0"
                    y="3.5"
                    textAnchor="middle"
                    fill="#ffffff"
                    fontSize={isSelected ? '10' : '9'}
                    fontFamily="monospace"
                    fontWeight="bold"
                  >
                    {node.category === 'MEMORY' ? 'MEM' : node.category === 'TASK' ? 'TASK' : 'CMD'}
                  </text>

                  {/* Title Label Below Node */}
                  <g transform="translate(0, 36)">
                    <rect
                      x="-65"
                      y="-8"
                      width="130"
                      height="16"
                      rx="3"
                      fill="#050508"
                      stroke={isSelected ? colors.stroke : 'rgba(255,255,255,0.1)'}
                      strokeWidth={isSelected ? '1.5' : '1'}
                      opacity="0.9"
                    />
                    <text
                      x="0"
                      y="3.5"
                      textAnchor="middle"
                      fill={isSelected ? '#ffffff' : '#cbd5e1'}
                      fontSize="9"
                      fontFamily="monospace"
                      fontWeight={isSelected ? 'bold' : 'normal'}
                    >
                      {node.name.length > 20 ? node.name.slice(0, 19) + '…' : node.name}
                    </text>
                  </g>

                  {/* Active Status Pip */}
                  {node.status === 'active' && (
                    <circle
                      cx="16"
                      cy="-16"
                      r="4"
                      fill="#22c55e"
                      stroke="#050508"
                      strokeWidth="1.5"
                      className="animate-ping"
                    />
                  )}
                </g>
              );
            })}
          </svg>

          {/* Quick HUD Legend */}
          <div className="absolute bottom-2 left-3 flex flex-wrap items-center gap-3 bg-[#0a0a0f]/90 border border-white/10 px-3 py-1.5 rounded-sm text-[10px] font-mono backdrop-blur-md">
            <div className="flex items-center space-x-1.5">
              <span className="w-2 h-2 rounded-full bg-cyan-400" />
              <span className="text-gray-300">Memory Buffer</span>
            </div>
            <div className="flex items-center space-x-1.5">
              <span className="w-2 h-2 rounded-full bg-purple-400" />
              <span className="text-gray-300">LangGraph Task</span>
            </div>
            <div className="flex items-center space-x-1.5">
              <span className="w-2 h-2 rounded-full bg-emerald-400" />
              <span className="text-gray-300">System Command</span>
            </div>
          </div>
        </div>

        {/* Selected Entity Detailed Inspector Sheet */}
        <div className="bg-[#050508] border border-white/10 rounded-sm p-4 flex flex-col justify-between space-y-4">
          <div className="space-y-3">
            {/* Top Node Badge */}
            <div className="flex items-center justify-between border-b border-white/10 pb-2.5">
              <div className="flex items-center space-x-2">
                <span className={`text-[10px] font-mono font-bold px-2 py-0.5 rounded-sm border ${getCategoryColor(selectedNode.category).badge}`}>
                  {selectedNode.category} ENTITY
                </span>
                <span className="text-xs font-mono text-gray-400">#{selectedNode.id}</span>
              </div>
              {selectedNode.confidence && (
                <span className="text-[10px] font-mono text-emerald-400 font-bold">
                  {(selectedNode.confidence * 100).toFixed(0)}% CONFIDENCE
                </span>
              )}
            </div>

            {/* Entity Name & Sub-Type */}
            <div>
              <h4 className="text-sm font-bold text-white font-mono">{selectedNode.name}</h4>
              <p className="text-[11px] text-cyan-400 font-mono mt-0.5">{selectedNode.type}</p>
            </div>

            {/* Description Card */}
            <div className="bg-[#0a0a0f] p-3 rounded border border-white/5 space-y-1.5">
              <span className="text-[10px] font-mono uppercase tracking-wider text-gray-500 block">
                Functional Specification
              </span>
              <p className="text-xs text-gray-300 leading-relaxed font-sans">
                {selectedNode.description}
              </p>
            </div>

            {/* Metadata Properties */}
            {selectedNode.metadata && (
              <div className="space-y-1.5 font-mono text-[11px]">
                <span className="text-[10px] uppercase tracking-wider text-gray-500 block">
                  Runtime Attributes
                </span>
                <div className="bg-[#0a0a0f] p-2.5 rounded border border-white/5 space-y-1.5">
                  {Object.entries(selectedNode.metadata).map(([key, val]) => (
                    <div key={key} className="flex items-center justify-between text-xs">
                      <span className="text-gray-400">{key}:</span>
                      <span className="text-white font-semibold">{String(val)}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Connected Relationship Manifest */}
            <div className="space-y-1.5 font-mono text-[11px]">
              <span className="text-[10px] uppercase tracking-wider text-gray-500 block">
                Active Connections ({connectedEdges.length})
              </span>
              <div className="space-y-1 max-h-36 overflow-y-auto pr-1">
                {connectedEdges.map((edge) => {
                  const isOutgoing = edge.from === selectedNode.id;
                  const otherNode = nodes.find((n) => n.id === (isOutgoing ? edge.to : edge.from));
                  return (
                    <button
                      key={edge.id}
                      onClick={() => otherNode && setSelectedNodeId(otherNode.id)}
                      className="w-full text-left p-1.5 bg-[#0a0a0f] hover:bg-white/5 border border-white/5 rounded flex items-center justify-between transition-colors"
                    >
                      <div className="flex items-center space-x-1.5 truncate">
                        <ArrowRight className={`w-3 h-3 ${isOutgoing ? 'text-cyan-400' : 'text-purple-400 rotate-180'} shrink-0`} />
                        <span className="text-gray-300 truncate">{otherNode?.name}</span>
                      </div>
                      <span className="text-[9px] text-gray-500 shrink-0 ml-1">{edge.relationship}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Quick Action Hint */}
          <div className="pt-2 border-t border-white/5 text-[10px] font-mono text-gray-500 flex items-center justify-between">
            <span>Click any node or relationship link to inspect</span>
            <span className="text-purple-400">Active Mesh Synced</span>
          </div>
        </div>
      </div>
    </div>
  );
};
