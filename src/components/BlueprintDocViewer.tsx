import React, { useState, useRef, useEffect } from 'react';
import {
  AUDIT_ITEMS,
  ARCHITECTURAL_TIERS,
  TECH_STACK,
  ROADMAP_PHASES,
  IRON_LAWS,
  DISASTER_RECOVERY_ITEMS,
  BLUEPRINT_META
} from '../data/blueprintData';
import {
  FileText,
  AlertTriangle,
  Layers,
  Cpu,
  ShieldCheck,
  CheckCircle2,
  ArrowRight,
  Database,
  Terminal,
  Shield,
  Sparkles,
  Activity,
  Globe,
  Lock,
  Server,
  Zap,
  Sliders,
  X,
  ChevronRight,
  Info,
  Check,
  Flame,
  Radio,
  Download,
  FileDown,
  Printer
} from 'lucide-react';
import { downloadFile, exportCardToPrintPdf } from '../utils/cardExporter';
import { playSoundEffect } from '../utils/soundEffects';

export interface ArchitectureNode {
  id: string;
  label: string;
  sublabel: string;
  tier: string;
  tierNumber: number;
  tab: 'TOPOLOGY' | 'DEEPDIVE' | 'STACK' | 'AUDIT' | 'ROADMAP';
  targetElementId: string;
  icon: 'Shield' | 'Cpu' | 'Radio' | 'Zap' | 'Database' | 'ShieldCheck' | 'Lock' | 'Terminal' | 'Activity';
  color: 'rose' | 'amber' | 'cyan' | 'purple' | 'emerald';
  latency: string;
  costImpact: string;
  tech: string;
  role: string;
  protocolSpec: string;
  failSafeMechanism: string;
  auditRefId?: string;
}

export const ARCHITECTURE_NODES: ArchitectureNode[] = [
  {
    id: 'node_silicon',
    label: 'Hardware Root of Trust',
    sublabel: 'TPM 2.0 & Intel TDX',
    tier: 'Tier -1: Hardware Security Enclave',
    tierNumber: -1,
    tab: 'TOPOLOGY',
    targetElementId: 'tier-section--1',
    icon: 'Shield',
    color: 'rose',
    latency: '< 1ms Hardware Bound',
    costImpact: '$0.00 (Fixed Silicon)',
    tech: 'Nuvoton TPM / Intel TDX / Apple SEP',
    role: 'Hardware-enforced measured boot (PCR0-7) and cryptographically attested memory encryption.',
    protocolSpec: 'tpm2_quote --key-handle=0x81010002 --pcr-list=sha256:0,1,2,7 --signature=pcr_sig.bin',
    failSafeMechanism: 'Immediate kernel panic and refusal to boot if PCR measurement hash diverges.',
    auditRefId: 'audit-2'
  },
  {
    id: 'node_hypervisor',
    label: 'MicroVM Sandbox',
    sublabel: 'gVisor & Firecracker',
    tier: 'Tier 0: Hypervisor & Kernel Isolation',
    tierNumber: 0,
    tab: 'TOPOLOGY',
    targetElementId: 'tier-section-0',
    icon: 'Lock',
    color: 'amber',
    latency: '1ms - 3ms',
    costImpact: '$0.01 / MAU',
    tech: 'Rust MicroVM / gVisor Userland / Seccomp-BPF',
    role: 'Isolated ephemeral process containment preventing host root compromises and arbitrary sysadmin access.',
    protocolSpec: 'runsc run --network=isolated --security-opt=seccomp=strict_allowlist.json',
    failSafeMechanism: 'Instant container kill via eBPF Falco upon unauthorized syscall attempt.',
    auditRefId: 'audit-2'
  },
  {
    id: 'node_perception',
    label: 'Edge Audio DSP & EPD',
    sublabel: 'OpenWakeWord & Deepgram',
    tier: 'Tier 1: Edge Runtime (Rust + WASM)',
    tierNumber: 1,
    tab: 'DEEPDIVE',
    targetElementId: 'deepdive-perception',
    icon: 'Radio',
    color: 'cyan',
    latency: '< 180ms TTFB (P99)',
    costImpact: '$0.07 / MAU',
    tech: 'OpenWakeWord (C++) + Deepgram Nova-2 + macOS AX API',
    role: 'Continuous on-device wake-word detection ("Jarvis") and duplex WebSocket speech-to-text with Endpoint Detection.',
    protocolSpec: 'wss://api.deepgram.com/v1/listen?encoding=linear16&sample_rate=16000&endpointing=100',
    failSafeMechanism: 'Local on-device Whisper.cpp fallback if cloud WebSocket experiences >100ms jitter.',
    auditRefId: 'audit-1'
  },
  {
    id: 'node_router',
    label: 'ONNX 7B Intent Router',
    sublabel: 'Pareto Cost-Latency Gate',
    tier: 'Tier 2: Cognitive Services',
    tierNumber: 2,
    tab: 'TOPOLOGY',
    targetElementId: 'tier-section-2',
    icon: 'Zap',
    color: 'cyan',
    latency: '< 8ms (P99)',
    costImpact: '$0.01 / MAU',
    tech: 'Custom 7B QLoRA + ONNX Runtime (C++)',
    role: 'Deterministic JSON schema intent routing and model selection without Python GIL deadlocks.',
    protocolSpec: 'onnxruntime.InferenceSession("jarvis_router_7b_qlora.onnx", providers=["CUDAExecutionProvider"])',
    failSafeMechanism: 'Pre-warmed memory resident pool with fallback to fast regex grammar rules.',
    auditRefId: 'audit-4'
  },
  {
    id: 'node_planner',
    label: 'LangGraph Cognitive Core',
    sublabel: 'Qwen2.5-32B & Dual Memory',
    tier: 'Tier 2: Cognitive Services',
    tierNumber: 2,
    tab: 'DEEPDIVE',
    targetElementId: 'deepdive-cognitive',
    icon: 'Database',
    color: 'purple',
    latency: '40ms - 80ms (P99)',
    costImpact: '$0.12 / MAU',
    tech: 'Qwen2.5-32B AWQ + Qdrant Vector + Neo4j Graph + Redis CRDT',
    role: 'Cyclic state machine task planner with episodic recall and procedural skill traversal.',
    protocolSpec: 'StateGraph(CognitiveState) -> PlannerNode -> ToolSelectorNode -> ConsensusNode',
    failSafeMechanism: 'Speculative decoding with early verification exit and max 3-attempt cycle limit.',
    auditRefId: 'audit-3'
  },
  {
    id: 'node_guardian',
    label: '3-of-5 Consensus Guardian',
    sublabel: 'Multi-Model Security Mesh',
    tier: 'Tier 2: Cognitive Services',
    tierNumber: 2,
    tab: 'TOPOLOGY',
    targetElementId: 'tier-section-2',
    icon: 'ShieldCheck',
    color: 'emerald',
    latency: '15ms (Parallel gRPC)',
    costImpact: '$0.01 / MAU',
    tech: 'Llama Guard 3 + GPT-4o-mini + Haiku + Gemini + Rego Rules',
    role: '5 independent critic models vote on action proposals. Requires >= 3 approvals to prevent single-model jailbreaks.',
    protocolSpec: 'rpc EvaluateConsensus(ActionProposal) returns (ConsensusVerdict { approve_votes: 4, score: 0.96 })',
    failSafeMechanism: 'Defaults to strict BLOCK if consensus score drops below 60% agreement.',
    auditRefId: 'audit-2'
  },
  {
    id: 'node_security',
    label: 'OPA Policy Mesh & HITL',
    sublabel: 'Tier 1 / 2 / 3 Access Gate',
    tier: 'Tier 2: Cognitive Services',
    tierNumber: 2,
    tab: 'DEEPDIVE',
    targetElementId: 'deepdive-security',
    icon: 'Lock',
    color: 'amber',
    latency: '< 2ms Policy Evaluation',
    costImpact: '$0.01 / MAU',
    tech: 'OPA Styra DAS + SPIFFE/SPIRE + Voice Confirmation & PIN Gate',
    role: 'Enforces human-in-the-loop (HITL) confirmation for Tier 2 actions and biometric PIN for Tier 3 root operations.',
    protocolSpec: 'package jarvis.authz \n default allow = false \n allow { input.action.tier == "TIER_1_SAFE" }',
    failSafeMechanism: 'Fail-closed posture: all unclassified actions default to Tier 3 Admin PIN requirement.',
    auditRefId: 'audit-2'
  },
  {
    id: 'node_actuator',
    label: 'Sandboxed Actuator Engine',
    sublabel: 'Playwright & SSIM Vision',
    tier: 'Tier 3: Sandboxed Execution',
    tierNumber: 3,
    tab: 'TOPOLOGY',
    targetElementId: 'tier-section-3',
    icon: 'Terminal',
    color: 'purple',
    latency: '25ms (Deterministic)',
    costImpact: '$0.05 / MAU',
    tech: 'Playwright Headful Engine + SSIM Vision Diff + macOS AX Tree',
    role: 'Executes OS and web interactions with red-bounding-box visual targeting and pre/post state verification.',
    protocolSpec: 'await page.locator(selector).highlight({ color: "#ef4444" }).click() && verifySSIM()',
    failSafeMechanism: 'Automatic atomic transaction rollback if SSIM structural similarity score < 0.90.',
    auditRefId: 'audit-1'
  },
  {
    id: 'node_telemetry',
    label: 'Observability & FinOps',
    sublabel: 'OpenTelemetry & FlagD',
    tier: 'Tier 4: Observability Plane',
    tierNumber: 4,
    tab: 'STACK',
    targetElementId: 'stack-finops',
    icon: 'Activity',
    color: 'cyan',
    latency: 'Real-time (< 5ms)',
    costImpact: '$0.03 / MAU',
    tech: 'OpenTelemetry + Prometheus + Infracost + FlagD Guardrails',
    role: 'Tracks P50/P99 latency curves and enforces automated budget caps ($0.43/MAU target).',
    protocolSpec: 'otel.metric("jarvis_latency_p99").record(48.2, {"tier": "Tier_2_Cognitive"})',
    failSafeMechanism: 'Automated progressive model downgrade if daily spending velocity exceeds threshold.',
    auditRefId: 'audit-4'
  }
];

export const BlueprintDocViewer: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'TOPOLOGY' | 'AUDIT' | 'DEEPDIVE' | 'STACK' | 'ROADMAP' | 'IRON_LAWS'>('TOPOLOGY');
  const [selectedNodeId, setSelectedNodeId] = useState<string | null>('node_perception');
  const [highlightedSectionId, setHighlightedSectionId] = useState<string | null>('deepdive-perception');

  const selectedNode = ARCHITECTURE_NODES.find((n) => n.id === selectedNodeId) || ARCHITECTURE_NODES[0];

  // Handle clicking a node on the interactive diagram
  const handleNodeClick = (node: ArchitectureNode) => {
    setSelectedNodeId(node.id);
    setActiveTab(node.tab);
    setHighlightedSectionId(node.targetElementId);

    // Smooth scroll to the target element if visible
    setTimeout(() => {
      const element = document.getElementById(node.targetElementId);
      if (element) {
        element.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
    }, 100);
  };

  const getNodeColorClasses = (color: ArchitectureNode['color'], isSelected: boolean) => {
    switch (color) {
      case 'rose':
        return {
          bg: isSelected ? 'bg-rose-950/90 border-rose-400 shadow-[0_0_20px_rgba(244,63,94,0.4)]' : 'bg-[#050508] border-rose-500/30 hover:border-rose-400',
          text: 'text-rose-400',
          badge: 'bg-rose-950 text-rose-300 border-rose-500/40',
          indicator: 'bg-rose-400'
        };
      case 'amber':
        return {
          bg: isSelected ? 'bg-amber-950/90 border-amber-400 shadow-[0_0_20px_rgba(245,158,11,0.4)]' : 'bg-[#050508] border-amber-500/30 hover:border-amber-400',
          text: 'text-amber-400',
          badge: 'bg-amber-950 text-amber-300 border-amber-500/40',
          indicator: 'bg-amber-400'
        };
      case 'purple':
        return {
          bg: isSelected ? 'bg-purple-950/90 border-purple-400 shadow-[0_0_20px_rgba(168,85,247,0.4)]' : 'bg-[#050508] border-purple-500/30 hover:border-purple-400',
          text: 'text-purple-400',
          badge: 'bg-purple-950 text-purple-300 border-purple-500/40',
          indicator: 'bg-purple-400'
        };
      case 'emerald':
        return {
          bg: isSelected ? 'bg-emerald-950/90 border-emerald-400 shadow-[0_0_20px_rgba(16,185,129,0.4)]' : 'bg-[#050508] border-emerald-500/30 hover:border-emerald-400',
          text: 'text-emerald-400',
          badge: 'bg-emerald-950 text-emerald-300 border-emerald-500/40',
          indicator: 'bg-emerald-400'
        };
      case 'cyan':
      default:
        return {
          bg: isSelected ? 'bg-cyan-950/90 border-cyan-400 shadow-[0_0_20px_rgba(34,211,238,0.4)]' : 'bg-[#050508] border-cyan-500/30 hover:border-cyan-400',
          text: 'text-cyan-400',
          badge: 'bg-cyan-950 text-cyan-300 border-cyan-500/40',
          indicator: 'bg-cyan-400'
        };
    }
  };

  const renderIcon = (iconName: ArchitectureNode['icon'], className: string) => {
    switch (iconName) {
      case 'Shield':
        return <Shield className={className} />;
      case 'Cpu':
        return <Cpu className={className} />;
      case 'Radio':
        return <Radio className={className} />;
      case 'Zap':
        return <Zap className={className} />;
      case 'Database':
        return <Database className={className} />;
      case 'ShieldCheck':
        return <ShieldCheck className={className} />;
      case 'Lock':
        return <Lock className={className} />;
      case 'Terminal':
        return <Terminal className={className} />;
      case 'Activity':
      default:
        return <Activity className={className} />;
    }
  };

  return (
    <div className="bg-[#0a0a0f] border border-white/10 rounded-sm p-4 sm:p-6 shadow-2xl space-y-6">
      {/* Blueprint Header */}
      <div className="border-b border-white/10 pb-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <div className="flex flex-wrap items-center gap-2 mb-1.5 font-mono text-xs">
            <span className="px-2 py-0.5 rounded-sm bg-cyan-950 text-cyan-300 border border-cyan-500/40 text-[10px] font-bold">
              {BLUEPRINT_META.classification}
            </span>
            <span className="text-[10px] bg-emerald-950 text-emerald-300 border border-emerald-500/30 px-2 py-0.5 rounded-sm">
              {BLUEPRINT_META.status}
            </span>
            <span className="text-gray-400 text-[11px]">Target: {BLUEPRINT_META.targetCostPerMau} • P50: {BLUEPRINT_META.targetP50Latency}</span>
          </div>
          <h2 className="text-xl sm:text-2xl font-serif text-white tracking-tight italic">
            {BLUEPRINT_META.title}
          </h2>
          <p className="text-xs text-gray-400 font-sans mt-0.5">
            Interactive Architecture &amp; Microkernel Specification with Clickable Topology Nodes
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {/* Quick Export Controls */}
          <div className="flex items-center space-x-2">
            <button
              onClick={() => {
                playSoundEffect('confirm', true);
                const fullSpecMd = `# ${BLUEPRINT_META.title}
Classification: ${BLUEPRINT_META.classification}
Status: ${BLUEPRINT_META.status}
Target Latency: ${BLUEPRINT_META.targetP50Latency}
Target Cost: ${BLUEPRINT_META.targetCostPerMau}

## Part I: Strategic Architectural Audit Matrix
${AUDIT_ITEMS.map((item, idx) => `### ${idx + 1}. ${item.category}
- Monolithic Flaw: ${item.v1MonolithicApproach}
- Risk / Tech Debt: ${item.riskAndTechnicalDebt}
- Sovereign Microkernel Solution: ${item.v2MicrokernelSolution}
- Architectural Benefit: ${item.architecturalBenefit}
`).join('\n')}

## Part II: 4-Tier Topology Architecture
${ARCHITECTURAL_TIERS.map(t => `### Tier ${t.tierNumber}: ${t.name}
- Location: ${t.location}
- Latency Bound: ${t.latency}
- Key Components:
${t.keyComponents.map(c => `  * ${c.title} (${c.tech}): ${c.role}`).join('\n')}
`).join('\n')}

## Part III: Technology Stack Selection
${TECH_STACK.map(s => `### ${s.layer}
- Production Stack: ${s.technology}
- Rationale: ${s.rationale}
- Cost Impact: ${s.costImpactMau} / MAU
- Performance Benefit: ${s.performanceBenefit}
`).join('\n')}

## Part IV: Non-Negotiable Iron Laws
${IRON_LAWS.map(l => `### ${l.lawNumber}: ${l.title}
- Principle: ${l.principle}
- Implementation: ${l.implementation}
`).join('\n')}
`;
                downloadFile(fullSpecMd, `JARVIS_Blueprint_Full_Spec_${Date.now()}.md`, 'text/markdown');
              }}
              className="px-3 py-1.5 rounded-sm bg-emerald-950/80 hover:bg-emerald-900 border border-emerald-500/50 text-emerald-300 text-xs font-mono flex items-center space-x-1.5 transition-all shadow-[0_0_10px_rgba(16,185,129,0.25)]"
              title="Download Entire Architectural Blueprint (.md)"
            >
              <Download className="w-3.5 h-3.5" />
              <span className="font-bold">Download Full Spec (.md)</span>
            </button>

            <button
              onClick={() => {
                playSoundEffect('click', true);
                exportCardToPrintPdf({
                  cardTitle: BLUEPRINT_META.title,
                  securityTier: 'TIER_1_SAFE',
                  customData: {
                    meta: BLUEPRINT_META,
                    tiers: ARCHITECTURAL_TIERS,
                    stack: TECH_STACK,
                    ironLaws: IRON_LAWS
                  }
                });
              }}
              className="p-1.5 rounded-sm bg-black/60 hover:bg-black/80 border border-white/10 text-gray-300 hover:text-white text-xs transition-all"
              title="Print / Save Blueprint as PDF"
            >
              <Printer className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* Tab Navigation Switcher */}
          <div className="flex flex-wrap gap-1 bg-[#050508] p-1.5 rounded-sm border border-white/5 text-xs font-mono">
          <button
            onClick={() => setActiveTab('TOPOLOGY')}
            className={`px-3 py-1.5 rounded-sm transition-all ${
              activeTab === 'TOPOLOGY' ? 'bg-cyan-950 text-cyan-300 border border-cyan-500/50 font-bold shadow-[0_0_10px_rgba(34,211,238,0.2)]' : 'text-gray-400 hover:text-gray-200'
            }`}
          >
            Part II: 4-Tier Topology
          </button>
          <button
            onClick={() => setActiveTab('DEEPDIVE')}
            className={`px-3 py-1.5 rounded-sm transition-all ${
              activeTab === 'DEEPDIVE' ? 'bg-cyan-950 text-cyan-300 border border-cyan-500/50 font-bold shadow-[0_0_10px_rgba(34,211,238,0.2)]' : 'text-gray-400 hover:text-gray-200'
            }`}
          >
            Component Deep-Dives
          </button>
          <button
            onClick={() => setActiveTab('AUDIT')}
            className={`px-3 py-1.5 rounded-sm transition-all ${
              activeTab === 'AUDIT' ? 'bg-cyan-950 text-cyan-300 border border-cyan-500/50 font-bold shadow-[0_0_10px_rgba(34,211,238,0.2)]' : 'text-gray-400 hover:text-gray-200'
            }`}
          >
            Part I: Audit Matrix
          </button>
          <button
            onClick={() => setActiveTab('STACK')}
            className={`px-3 py-1.5 rounded-sm transition-all ${
              activeTab === 'STACK' ? 'bg-cyan-950 text-cyan-300 border border-cyan-500/50 font-bold shadow-[0_0_10px_rgba(34,211,238,0.2)]' : 'text-gray-400 hover:text-gray-200'
            }`}
          >
            Tech Stack Matrix
          </button>
          <button
            onClick={() => setActiveTab('IRON_LAWS')}
            className={`px-3 py-1.5 rounded-sm transition-all ${
              activeTab === 'IRON_LAWS' ? 'bg-cyan-950 text-cyan-300 border border-cyan-500/50 font-bold shadow-[0_0_10px_rgba(34,211,238,0.2)]' : 'text-gray-400 hover:text-gray-200'
            }`}
          >
            Iron Laws &amp; DR
          </button>
          <button
            onClick={() => setActiveTab('ROADMAP')}
            className={`px-3 py-1.5 rounded-sm transition-all ${
              activeTab === 'ROADMAP' ? 'bg-cyan-950 text-cyan-300 border border-cyan-500/50 font-bold shadow-[0_0_10px_rgba(34,211,238,0.2)]' : 'text-gray-400 hover:text-gray-200'
            }`}
          >
            Roadmap (W1-34)
          </button>
        </div>
      </div>
      </div>

      {/* ========================================================================= */}
      {/* INTERACTIVE ARCHITECTURE TOPOLOGY MAP (CLICKABLE NODES EXPLORER) */}
      {/* ========================================================================= */}
      <section className="bg-[#050508] border border-cyan-500/30 rounded-sm p-4 space-y-4 shadow-xl">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-white/5 pb-2.5">
          <div className="flex items-center space-x-2">
            <Sparkles className="w-4 h-4 text-cyan-400 animate-pulse" />
            <h3 className="text-xs font-mono font-bold uppercase tracking-widest text-cyan-300">
              Interactive Microkernel Topology Map (Click Any Node To Inspect)
            </h3>
          </div>

          <div className="flex items-center space-x-2 text-[10px] font-mono text-gray-400">
            <span>Active Focus:</span>
            <span className="text-cyan-400 font-bold bg-cyan-950/80 px-2 py-0.5 rounded border border-cyan-500/30">
              {selectedNode.label}
            </span>
          </div>
        </div>

        {/* Clickable Node Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-9 gap-2 font-mono text-xs">
          {ARCHITECTURE_NODES.map((node, idx) => {
            const isSelected = selectedNodeId === node.id;
            const style = getNodeColorClasses(node.color, isSelected);

            return (
              <button
                key={node.id}
                onClick={() => handleNodeClick(node)}
                className={`flex flex-col items-center justify-between p-2.5 rounded-sm border transition-all text-center group cursor-pointer ${
                  style.bg
                } ${isSelected ? 'scale-105 z-10 ring-1 ring-cyan-400' : 'hover:scale-102 opacity-80 hover:opacity-100'}`}
                title={`Click to inspect ${node.label} (${node.tier})`}
              >
                <div className="flex items-center justify-between w-full mb-1">
                  <span className="text-[9px] font-bold text-gray-500">#{idx + 1}</span>
                  <div className={`w-2 h-2 rounded-full ${style.indicator} ${isSelected ? 'animate-ping' : ''}`} />
                </div>

                <div className={`p-1.5 rounded bg-[#0a0a0f] border border-white/10 my-1 ${style.text}`}>
                  {renderIcon(node.icon, 'w-4 h-4')}
                </div>

                <span className="text-[10px] font-bold text-white leading-tight tracking-tight line-clamp-2 mt-1">
                  {node.label}
                </span>

                <span className="text-[9px] text-gray-400 truncate w-full mt-0.5">
                  {node.sublabel}
                </span>

                <span className="text-[8px] text-emerald-400 mt-1.5 font-bold">
                  {node.latency}
                </span>
              </button>
            );
          })}
        </div>

        {/* Selected Node Interactive Inspector Banner */}
        {selectedNode && (
          <div className="bg-[#0a0a0f] border border-cyan-500/40 rounded-sm p-4 space-y-3 animate-in fade-in duration-200">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 border-b border-white/5 pb-2.5">
              <div className="flex items-center space-x-3">
                <div className={`p-2 rounded-sm bg-[#050508] border border-white/10 ${getNodeColorClasses(selectedNode.color, true).text}`}>
                  {renderIcon(selectedNode.icon, 'w-5 h-5')}
                </div>
                <div>
                  <div className="flex items-center space-x-2">
                    <span className="text-white font-bold text-sm font-mono">{selectedNode.label}</span>
                    <span className={`text-[10px] px-2 py-0.2 rounded font-mono font-bold border ${getNodeColorClasses(selectedNode.color, true).badge}`}>
                      {selectedNode.tier}
                    </span>
                  </div>
                  <p className="text-xs text-gray-300 font-sans mt-0.5">{selectedNode.role}</p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2 text-xs font-mono">
                <div className="bg-[#050508] px-2.5 py-1 rounded border border-white/10">
                  <span className="text-gray-500 text-[10px]">LATENCY: </span>
                  <span className="text-emerald-400 font-bold">{selectedNode.latency}</span>
                </div>
                <div className="bg-[#050508] px-2.5 py-1 rounded border border-white/10">
                  <span className="text-gray-500 text-[10px]">COST: </span>
                  <span className="text-cyan-400 font-bold">{selectedNode.costImpact}</span>
                </div>
              </div>
            </div>

            {/* Spec Details Strip */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs font-mono">
              <div className="bg-[#050508] p-3 rounded border border-white/5 space-y-1">
                <span className="text-cyan-400 font-bold block text-[10px] uppercase">
                  Wire Protocol &amp; Implementation Code:
                </span>
                <pre className="text-gray-300 text-[11px] overflow-x-auto p-1.5 bg-black/40 rounded border border-white/5 font-mono">
                  {selectedNode.protocolSpec}
                </pre>
              </div>

              <div className="bg-[#050508] p-3 rounded border border-white/5 space-y-1">
                <span className="text-amber-400 font-bold block text-[10px] uppercase">
                  Automated Fail-Safe &amp; Recovery:
                </span>
                <p className="text-gray-300 text-[11px] font-sans leading-relaxed">
                  {selectedNode.failSafeMechanism}
                </p>
                <div className="pt-1 flex items-center justify-between text-[10px] text-gray-400">
                  <span>Stack: <strong className="text-white">{selectedNode.tech}</strong></span>
                  <button
                    onClick={() => {
                      setActiveTab(selectedNode.tab);
                      setHighlightedSectionId(selectedNode.targetElementId);
                    }}
                    className="text-cyan-400 hover:text-cyan-300 underline flex items-center space-x-1"
                  >
                    <span>View in {selectedNode.tab} tab</span>
                    <ChevronRight className="w-3 h-3" />
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
      </section>

      {/* ========================================================================= */}
      {/* TAB 1: 4-TIER TOPOLOGY SPECIFICATION */}
      {/* ========================================================================= */}
      {activeTab === 'TOPOLOGY' && (
        <div className="space-y-6">
          <div className="bg-[#050508] border border-white/5 p-4 rounded-sm space-y-3">
            <span className="font-semibold text-cyan-400 text-xs uppercase tracking-widest block font-mono">
              Distributed Microkernel Architecture (The Enterprise Standard)
            </span>
            <p className="text-xs text-gray-300 leading-relaxed font-sans">
              Decoupled into 6 architectural tiers communicating via NATS JetStream event bus. Low-level kernel isolation and hardware attestation run asynchronously from high-level cognitive planners, guaranteeing non-blocking sensory reflexes.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {ARCHITECTURAL_TIERS.map((tier) => {
              const isSectionHighlighted = highlightedSectionId === `tier-section-${tier.tierNumber}`;

              return (
                <div
                  key={tier.tierNumber}
                  id={`tier-section-${tier.tierNumber}`}
                  className={`bg-[#050508] border rounded-sm p-4 space-y-3 transition-all duration-300 ${
                    isSectionHighlighted
                      ? 'border-cyan-400 ring-2 ring-cyan-500/50 shadow-[0_0_25px_rgba(34,211,238,0.3)]'
                      : 'border-white/5 hover:border-white/20'
                  }`}
                >
                  <div className="flex items-center justify-between border-b border-white/5 pb-2 font-mono">
                    <div className="flex items-center space-x-2">
                      <span className="w-6 h-6 rounded-full bg-cyan-950 border border-cyan-400 text-cyan-300 flex items-center justify-center font-bold text-xs">
                        {tier.tierNumber}
                      </span>
                      <span className="font-bold text-gray-200 text-xs">{tier.name}</span>
                    </div>
                    <div className="flex items-center space-x-2">
                      <span className="text-[10px] text-gray-400">{tier.location}</span>
                      <span className="text-[10px] text-emerald-400 bg-emerald-950/60 px-2 py-0.5 rounded-sm border border-emerald-500/30">
                        {tier.latency}
                      </span>
                    </div>
                  </div>

                  <div className="space-y-2">
                    {tier.keyComponents.map((comp, idx) => (
                      <div
                        key={idx}
                        className="bg-[#0a0a0f] p-2.5 rounded-sm border border-white/5 space-y-1 hover:border-cyan-500/30 transition-colors"
                      >
                        <div className="flex items-center justify-between font-mono text-xs">
                          <span className="font-bold text-cyan-300 flex items-center space-x-1">
                            <span className="w-1.5 h-1.5 rounded-full bg-cyan-400" />
                            <span>{comp.title}</span>
                          </span>
                          <span className="text-[10px] text-gray-400 bg-[#050508] px-1.5 py-0.5 rounded-sm border border-white/5">
                            {comp.tech}
                          </span>
                        </div>
                        <p className="text-[11px] text-gray-300 font-sans leading-relaxed">{comp.role}</p>
                      </div>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* TAB 2: COMPONENT DEEP-DIVES */}
      {/* ========================================================================= */}
      {activeTab === 'DEEPDIVE' && (
        <div className="space-y-4 font-mono text-xs">
          {/* Deepdive 1: Perception */}
          <div
            id="deepdive-perception"
            className={`bg-[#050508] border rounded-sm p-4 space-y-3 transition-all duration-300 ${
              highlightedSectionId === 'deepdive-perception'
                ? 'border-cyan-400 ring-2 ring-cyan-500/50 shadow-[0_0_25px_rgba(34,211,238,0.3)]'
                : 'border-white/5'
            }`}
          >
            <div className="flex items-center justify-between border-b border-white/5 pb-2">
              <h3 className="text-sm font-bold text-cyan-400 flex items-center space-x-2">
                <Radio className="w-4 h-4 text-cyan-400" />
                <span>A. Perception Tier &amp; Low-Latency Streaming (&lt;180ms TTFB)</span>
              </h3>
              <span className="text-[10px] text-emerald-400 bg-emerald-950 px-2 py-0.5 rounded border border-emerald-500/30">
                P99 &lt; 180ms Bound
              </span>
            </div>

            <div className="space-y-2 text-gray-300 text-xs font-sans leading-relaxed">
              <p>
                <strong>OpenWakeWord (C++/WASM):</strong> Dedicated low-power thread running locally on the CPU edge. Listens continuously for "Jarvis" wake-word triggers without sending ambient background audio to external cloud servers.
              </p>
              <p>
                <strong>Endpoint Detection (EPD) STT Pipeline:</strong> Uses WebSocket duplex streams (Deepgram Nova-2 / Groq Whisper) to transcribe word-by-word. Audio streams terminate automatically upon detected speech pauses, reducing end-to-end user latency by 50%.
              </p>
              <p>
                <strong>AX Accessibility API over Screenshot Vision:</strong> Extracts native OS Accessibility (DOM/AX) trees in &lt;15ms, eliminating 2,000ms image parsing delays and vision token costs.
              </p>
            </div>
          </div>

          {/* Deepdive 2: Cognitive Core */}
          <div
            id="deepdive-cognitive"
            className={`bg-[#050508] border rounded-sm p-4 space-y-3 transition-all duration-300 ${
              highlightedSectionId === 'deepdive-cognitive'
                ? 'border-purple-400 ring-2 ring-purple-500/50 shadow-[0_0_25px_rgba(168,85,247,0.3)]'
                : 'border-white/5'
            }`}
          >
            <div className="flex items-center justify-between border-b border-white/5 pb-2">
              <h3 className="text-sm font-bold text-purple-300 flex items-center space-x-2">
                <Database className="w-4 h-4 text-purple-400" />
                <span>B. Cognitive Core (LangGraph Cyclic FSM &amp; Dual Memory)</span>
              </h3>
              <span className="text-[10px] text-purple-300 bg-purple-950 px-2 py-0.5 rounded border border-purple-500/30">
                Sub-4ms Active Memory Sync
              </span>
            </div>

            <div className="space-y-2 text-gray-300 text-xs font-sans leading-relaxed">
              <p>
                <strong>State Graph Architecture:</strong> Instead of fragile monolithic LLM calls, we construct cyclic graph nodes: Perception Node &rarr; Intent Router &rarr; Planner Node &rarr; 3-of-5 Guardian Node &rarr; OPA Security Node &rarr; Actuator Node.
              </p>
              <p>
                <strong>Dual Memory Coherence Strategy:</strong> Episodic Memory stored in Qdrant Vector Store for past conversational recall; Procedural Memory stored in Neo4j Graph DB for step-by-step task execution knowledge; Working Memory in Redis Active-Active CRDTs.
              </p>
            </div>
          </div>

          {/* Deepdive 3: Security Policy Mesh */}
          <div
            id="deepdive-security"
            className={`bg-[#050508] border rounded-sm p-4 space-y-3 transition-all duration-300 ${
              highlightedSectionId === 'deepdive-security'
                ? 'border-amber-400 ring-2 ring-amber-500/50 shadow-[0_0_25px_rgba(245,158,11,0.3)]'
                : 'border-white/5'
            }`}
          >
            <div className="flex items-center justify-between border-b border-white/5 pb-2">
              <h3 className="text-sm font-bold text-amber-300 flex items-center space-x-2">
                <ShieldCheck className="w-4 h-4 text-amber-400" />
                <span>C. OPA Security Policy Mesh &amp; Permission Tiers</span>
              </h3>
              <span className="text-[10px] text-amber-300 bg-amber-950 px-2 py-0.5 rounded border border-amber-500/30">
                Zero-Trust Hardware Attestation
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
              <div className="bg-[#0a0a0f] p-3 rounded border border-emerald-500/30 space-y-1">
                <span className="text-emerald-400 font-bold block text-[11px]">Tier 1 (Safe):</span>
                <p className="text-gray-300 text-[11px] font-sans">
                  Open application, web search, system telemetry diagnostics. Auto-approved without user interruption.
                </p>
              </div>
              <div className="bg-[#0a0a0f] p-3 rounded border border-amber-500/30 space-y-1">
                <span className="text-amber-400 font-bold block text-[11px]">Tier 2 (Destructive / Outbound):</span>
                <p className="text-gray-300 text-[11px] font-sans">
                  Send email, write files, workspace scripts. Gated by Human-In-The-Loop (HITL) Voice Confirmation.
                </p>
              </div>
              <div className="bg-[#0a0a0f] p-3 rounded border border-red-500/30 space-y-1">
                <span className="text-red-400 font-bold block text-[11px]">Tier 3 (Critical Admin):</span>
                <p className="text-gray-300 text-[11px] font-sans">
                  Shell execution, file deletion, system shutdown. Gated by Biometric PIN authorization in Docker sandbox.
                </p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* TAB 3: AUDIT MATRIX */}
      {/* ========================================================================= */}
      {activeTab === 'AUDIT' && (
        <div className="space-y-4">
          <div className="bg-amber-950/20 border border-amber-500/30 p-4 rounded-sm text-xs space-y-1">
            <span className="font-bold text-amber-300 flex items-center space-x-1">
              <AlertTriangle className="w-4 h-4 text-amber-400" />
              <span>Architectural Audit &amp; Critique of Monolithic V1 Blueprint:</span>
            </span>
            <p className="text-gray-300 leading-relaxed font-sans">
              Before reconstruction, we identified structural flaws in Version 1.0. Relying on a monolithic synchronous agent created single points of failure, vision latency bottlenecks, privilege escalation risks, and thread deadlocks.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-4">
            {AUDIT_ITEMS.map((item) => (
              <div key={item.id} className="bg-[#050508] border border-white/5 rounded-sm p-4 space-y-3 font-mono text-xs">
                <div className="flex items-center justify-between border-b border-white/5 pb-2">
                  <span className="font-bold text-cyan-400 text-sm">{item.category}</span>
                  <span className="text-[10px] text-emerald-400 bg-emerald-950/60 border border-emerald-500/40 px-2 py-0.5 rounded-sm">
                    RECONSTRUCTED IN V4.0
                  </span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
                  {/* Flaw */}
                  <div className="bg-red-950/20 border border-red-500/30 p-3 rounded-sm space-y-1">
                    <span className="text-red-400 font-bold block text-[11px]">Level 1 Flaw &amp; Risk:</span>
                    <p className="text-gray-300 text-[11px] font-sans leading-relaxed">{item.v1MonolithicApproach}</p>
                    <p className="text-red-300/80 text-[10px] italic">Impact: {item.riskAndTechnicalDebt}</p>
                  </div>

                  {/* Solution */}
                  <div className="bg-emerald-950/20 border border-emerald-500/30 p-3 rounded-sm space-y-1">
                    <span className="text-emerald-400 font-bold block text-[11px]">Microkernel Reconstruction:</span>
                    <p className="text-gray-300 text-[11px] font-sans leading-relaxed">{item.v2MicrokernelSolution}</p>
                    <p className="text-emerald-300/80 text-[10px] italic">Benefit: {item.architecturalBenefit}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* TAB 4: TECH STACK MATRIX */}
      {/* ========================================================================= */}
      {activeTab === 'STACK' && (
        <div className="space-y-4">
          <div className="overflow-x-auto border border-white/5 rounded-sm">
            <table className="w-full text-left font-mono text-xs">
              <thead className="bg-[#050508] text-gray-300 border-b border-white/5">
                <tr>
                  <th className="p-3">Layer</th>
                  <th className="p-3">Technology</th>
                  <th className="p-3">Rationale &amp; Architecture</th>
                  <th className="p-3">Cost / MAU</th>
                  <th className="p-3">Performance Benefit</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5 bg-[#0a0a0f]">
                {TECH_STACK.map((item, idx) => (
                  <tr key={idx} className="hover:bg-[#050508] transition-colors">
                    <td className="p-3 font-bold text-cyan-400">{item.layer}</td>
                    <td className="p-3 font-bold text-gray-200">{item.technology}</td>
                    <td className="p-3 text-gray-300 font-sans text-xs">{item.rationale}</td>
                    <td className="p-3 text-gray-400">{item.costImpactMau}</td>
                    <td className="p-3 text-emerald-400 font-bold">{item.performanceBenefit}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* TAB 5: IRON LAWS & DISASTER RECOVERY */}
      {/* ========================================================================= */}
      {activeTab === 'IRON_LAWS' && (
        <div className="space-y-6 font-mono text-xs">
          {/* Iron Laws Grid */}
          <div className="space-y-3">
            <h3 className="text-sm font-bold text-cyan-400 uppercase tracking-wider flex items-center space-x-2">
              <Shield className="w-4 h-4 text-cyan-400" />
              <span>The 4 Iron Laws of Project J.A.R.V.I.S.</span>
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {IRON_LAWS.map((law) => (
                <div key={law.lawNumber} className="bg-[#050508] border border-white/5 rounded-sm p-4 space-y-2">
                  <div className="flex items-center justify-between border-b border-white/5 pb-1.5">
                    <span className="text-cyan-400 font-bold text-xs">{law.lawNumber}: {law.title}</span>
                  </div>
                  <p className="text-gray-300 font-sans text-xs leading-relaxed">{law.principle}</p>
                  <p className="text-[11px] text-emerald-400 font-mono">
                    <strong>Implementation:</strong> {law.implementation}
                  </p>
                </div>
              ))}
            </div>
          </div>

          {/* Disaster Recovery Matrix */}
          <div className="space-y-3 pt-4 border-t border-white/5">
            <h3 className="text-sm font-bold text-amber-400 uppercase tracking-wider flex items-center space-x-2">
              <AlertTriangle className="w-4 h-4 text-amber-400" />
              <span>Disaster Recovery &amp; Failure Mode SLAs</span>
            </h3>

            <div className="overflow-x-auto border border-white/5 rounded-sm">
              <table className="w-full text-left font-mono text-xs">
                <thead className="bg-[#050508] text-gray-300 border-b border-white/5">
                  <tr>
                    <th className="p-3">Failure Mode</th>
                    <th className="p-3">RTO (Recovery Time)</th>
                    <th className="p-3">RPO (Data Loss Limit)</th>
                    <th className="p-3">Detection &amp; Self-Healing</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5 bg-[#0a0a0f]">
                  {DISASTER_RECOVERY_ITEMS.map((item, idx) => (
                    <tr key={idx} className="hover:bg-[#050508] transition-colors">
                      <td className="p-3 font-bold text-amber-300">{item.failureMode}</td>
                      <td className="p-3 font-bold text-cyan-400">{item.rto}</td>
                      <td className="p-3 text-emerald-400">{item.rpo}</td>
                      <td className="p-3 text-gray-300 font-sans text-xs">{item.detectionMechanism}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* TAB 6: ROADMAP */}
      {/* ========================================================================= */}
      {activeTab === 'ROADMAP' && (
        <div className="space-y-4 font-mono text-xs">
          <div className="grid grid-cols-1 gap-4">
            {ROADMAP_PHASES.map((phase) => (
              <div key={phase.phase} className="bg-[#050508] border border-white/5 rounded-sm p-4 space-y-3">
                <div className="flex items-center justify-between border-b border-white/5 pb-2">
                  <div className="flex items-center space-x-2">
                    <span className="font-bold text-cyan-400">{phase.title}</span>
                    <span className="text-[10px] text-gray-500">({phase.timeframe})</span>
                  </div>
                  <span
                    className={`text-[10px] px-2 py-0.5 rounded-sm font-bold uppercase ${
                      phase.status === 'completed'
                        ? 'bg-emerald-950/60 text-emerald-300 border border-emerald-500/40'
                        : phase.status === 'in_progress'
                        ? 'bg-amber-950/60 text-amber-300 border border-amber-500/40'
                        : 'bg-[#0a0a0f] text-gray-400 border border-white/5'
                    }`}
                  >
                    {phase.status.replace(/_/g, ' ')}
                  </span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
                  <div>
                    <span className="text-gray-400 font-bold block mb-1">Key Milestones:</span>
                    <ul className="list-disc list-inside space-y-1 text-gray-300 font-sans">
                      {phase.milestones.map((m, i) => (
                        <li key={i}>{m}</li>
                      ))}
                    </ul>
                  </div>
                  <div>
                    <span className="text-gray-400 font-bold block mb-1">Target Deliverables:</span>
                    <ul className="list-disc list-inside space-y-1 text-emerald-300 font-sans">
                      {phase.deliverables.map((d, i) => (
                        <li key={i}>{d}</li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
