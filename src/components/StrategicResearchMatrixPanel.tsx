import React, { useState } from 'react';
import { 
  Sparkles, 
  ShieldCheck, 
  Zap, 
  Activity, 
  BarChart3, 
  Layers, 
  CheckCircle2, 
  Globe, 
  Cpu, 
  Terminal, 
  ArrowRight,
  Download,
  Copy,
  Check
} from 'lucide-react';
import { playSoundEffect } from '../utils/soundEffects';

interface StrategicResearchMatrixPanelProps {
  soundEnabled?: boolean;
}

export const StrategicResearchMatrixPanel: React.FC<StrategicResearchMatrixPanelProps> = ({ soundEnabled = true }) => {
  const [copied, setCopied] = useState(false);
  const [activeSubTab, setActiveSubTab] = useState<'LANDSCAPE' | 'MATRIX' | 'ROADMAP' | 'PRIORITIZATION'>('MATRIX');

  const matrixData = [
    {
      metric: 'Voice Command Latency',
      jarvis: '< 180ms TTFB (Edge VAD + WebRTC)',
      warp: 'N/A (Primarily Text / CLI Input)',
      claude: '800ms - 1.5s (Cloud Round-Trip)',
      codex: '1.2s - 2.0s (IDE Text-Centric)',
    },
    {
      metric: 'Agentic Reasoning',
      jarvis: 'Dual-Loop LangGraph FSM + 7B ONNX Router',
      warp: 'Single-Pass Block AI / Basic Agent Loop',
      claude: 'Advanced Multi-Step Tool Orchestration',
      codex: 'Repository-Wide AST / Code Agent',
    },
    {
      metric: 'Tool Execution',
      jarvis: 'Sandboxed MicroVM Actuators + SSIM Vision',
      warp: 'Terminal Shell Execution (Local CLI)',
      claude: 'Computer Use API + MCP Standard Servers',
      codex: 'Terminal Runner + IDE File Modifier',
    },
    {
      metric: 'Workflow Reliability',
      jarvis: '3-of-5 Guardian Consensus + Self-Healing FSM',
      warp: 'Manual Review / Interactive Prompt Approval',
      claude: 'Iterative Reflection with User Prompts',
      codex: 'Compiler Test Feedback Loops',
    },
    {
      metric: 'Security / Guardrails',
      jarvis: 'Hardware TPM 2.0 + OPA Tier 1/2/3 Gates',
      warp: 'Local User Sandbox & OS Permissions',
      claude: 'Anthropic Cloud Safety Filters',
      codex: 'GitHub / IDE Sandboxing',
    },
  ];

  const roadmapMvps = [
    {
      stage: 'MVP 1',
      title: 'Voice Pipeline Optimization',
      focus: 'Sub-100ms WebRTC voice stream buffering, neural VAD tuning, and offline edge speech fallback.',
      feasibility: 5,
      impact: 4,
      uxValue: 5,
      sprint: 'Sprint 1 (Weeks 1–2)',
    },
    {
      stage: 'MVP 2',
      title: 'Adaptive Agentic Reasoning',
      focus: 'Dynamic subagent swarming with reflective self-correction loops and long-term episodic vector memory.',
      feasibility: 4,
      impact: 5,
      uxValue: 5,
      sprint: 'Sprint 2 (Weeks 3–5)',
    },
    {
      stage: 'MVP 3',
      title: 'Robust Tool Orchestration',
      focus: 'Universal Model Context Protocol (MCP) client bridge enabling seamless plugin and tool discovery.',
      feasibility: 4,
      impact: 5,
      uxValue: 4,
      sprint: 'Sprint 3 (Weeks 6–8)',
    },
    {
      stage: 'MVP 4',
      title: 'Secure Workflow Governance',
      focus: 'Policy-as-code hardening (OPA) with hardware-attested multi-sig approval tokens for Tier 3 actions.',
      feasibility: 5,
      impact: 5,
      uxValue: 4,
      sprint: 'Sprint 4 (Weeks 9–11)',
    },
    {
      stage: 'MVP 5',
      title: 'Self-Healing Automation',
      focus: 'SSIM foveated vision feedback loops with automatic atomic rollback upon UI regression or exception.',
      feasibility: 3,
      impact: 5,
      uxValue: 5,
      sprint: 'Sprint 5 (Weeks 12–14)',
    },
  ];

  const fullReportMarkdown = `# J.A.R.V.I.S. vs. Industry Competitors: Strategic Research & Roadmap
**Classification:** STARK SECURE SOVEREIGN ENCLAVE | **Date:** August 2026
**Systems Evaluated:** J.A.R.V.I.S. v4.0 PROD, Warp.dev, Claude Desktop App, Codex App

---

## 1. Executive Competitive Landscape (2025–2026)
### J.A.R.V.I.S. (Project J.A.R.V.I.S. v4.0 PROD)
- **Strengths:** Sub-180ms edge voice barge-in pipeline, 3-of-5 Guardian multi-model consensus, rigorous 3-tier security gate (OPA + biometric/voice confirmation), microkernel sandboxed actuators.
- **Weaknesses:** Requires specialized local/cloud runtime configuration for full OS actuator control; niche single-purpose UI layout compared to general IDEs.
- **Unique Differentiators:** Real-time full-duplex voice barge-in with acoustic echo cancellation, multi-model consensus adversarial voting, and hardware root of trust (TPM 2.0 / TDX).

### Warp.dev
- **Strengths:** Blazing fast native Rust terminal UX, block-based UI, team workflows, robust autocomplete, integrated Warp AI code generation.
- **Weaknesses:** Limited to CLI terminal environment; weaker GUI cross-app agentic orchestration; restricted voice command support.
- **Unique Differentiators:** Collaborative terminal blocks and shared team runbooks natively embedded in the shell.

### Claude Desktop App
- **Strengths:** State-of-the-art multimodal reasoning (Claude 3.5 Sonnet), Model Context Protocol (MCP) for versatile tool connectivity, computer use capabilities (desktop automation via screenshots and clicks).
- **Weaknesses:** Cloud-dependent execution latency; no native local edge audio barge-in pipeline; higher token operational costs.
- **Unique Differentiators:** MCP universal tool server standard and highly natural conversational reasoning across diverse unstructured tasks.

### Codex App / AI IDE Agents
- **Strengths:** Deep repository awareness, multi-file code refactoring, inline test generation and linting.
- **Weaknesses:** Narrowly scoped to source code repositories; lacks system-wide OS macro actuators and real-time voice perception pipelines.
- **Unique Differentiators:** Fine-grained AST code manipulation and deterministic compiler feedback loops.

---

## 2. Comparative Evaluation Matrix
| Evaluation Metric | J.A.R.V.I.S. v4.0 | Warp.dev | Claude Desktop App | Codex App |
| :--- | :--- | :--- | :--- | :--- |
| **Voice Command Latency** | < 180ms TTFB (Edge VAD + WebRTC) | N/A (Primarily Text / CLI Input) | 800ms - 1.5s (Cloud Round-Trip) | 1.2s - 2.0s (IDE Text-Centric) |
| **Agentic Reasoning** | Dual-Loop LangGraph FSM + 7B ONNX Router | Single-Pass Block AI / Basic Agent Loop | Advanced Multi-Step Tool Orchestration | Repository-Wide AST / Code Agent |
| **Tool Execution** | Sandboxed MicroVM Actuators + SSIM Vision | Terminal Shell Execution (Local CLI) | Computer Use API + MCP Standard Servers | Terminal Runner + IDE File Modifier |
| **Workflow Reliability** | 3-of-5 Guardian Consensus + Self-Healing FSM | Manual Review / Interactive Prompt Approval | Iterative Reflection with User Prompts | Compiler Test Feedback Loops |
| **Security / Guardrails** | Hardware TPM 2.0 + OPA Tier 1/2/3 Gates | Local User Sandbox & OS Permissions | Anthropic Cloud Safety Filters | GitHub / IDE Sandboxing |

---

## 3. Prioritized 5-Stage MVP Roadmap
| MVP Stage & Focus | Feasibility (1-5) | Competitive Impact (1-5) | UX Value (1-5) | Target Sprint |
| :--- | :---: | :---: | :---: | :--- |
| **MVP 1: Voice Pipeline Optimization** | 5 | 4 | 5 | Sprint 1 (Weeks 1–2) |
| **MVP 2: Adaptive Agentic Reasoning** | 4 | 5 | 5 | Sprint 2 (Weeks 3–5) |
| **MVP 3: Robust Tool Orchestration** | 4 | 5 | 4 | Sprint 3 (Weeks 6–8) |
| **MVP 4: Secure Workflow Governance** | 5 | 5 | 4 | Sprint 4 (Weeks 9–11) |
| **MVP 5: Self-Healing Automation** | 3 | 5 | 5 | Sprint 5 (Weeks 12–14) |
`;

  const handleCopyReport = () => {
    navigator.clipboard.writeText(fullReportMarkdown);
    setCopied(true);
    playSoundEffect('confirm', soundEnabled);
    setTimeout(() => setCopied(false), 2500);
  };

  const handleDownloadReport = () => {
    const blob = new Blob([fullReportMarkdown], { type: 'text/markdown' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `JARVIS_Strategic_Research_Roadmap_2026.md`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    playSoundEffect('confirm', soundEnabled);
  };

  return (
    <div className="bg-[#0a0a0f] border border-white/10 rounded-sm p-4 sm:p-6 space-y-6 shadow-2xl text-gray-200">
      {/* Header & Export Ribbon */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-white/10 pb-4">
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 rounded-sm bg-purple-950/60 border border-purple-500/40 flex items-center justify-center text-purple-400 shadow-[0_0_15px_rgba(168,85,247,0.25)]">
            <Sparkles className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center space-x-2">
              <h2 className="text-base font-serif font-bold text-white tracking-tight italic">
                Strategic Research &amp; Competitive Intelligence Matrix
              </h2>
              <span className="text-[10px] font-mono px-2 py-0.5 rounded-sm bg-purple-950 text-purple-300 border border-purple-500/30">
                2026 BENCHMARK
              </span>
            </div>
            <p className="text-xs text-gray-400">
              Comparative analysis of J.A.R.V.I.S. vs. Warp.dev, Claude Desktop, and Codex App with 5-Stage MVP Roadmap
            </p>
          </div>
        </div>

        <div className="flex items-center space-x-2">
          <button
            onClick={handleCopyReport}
            className="flex items-center space-x-1.5 px-3 py-1.5 rounded text-xs font-mono bg-cyan-950/40 border border-cyan-500/30 text-cyan-300 hover:bg-cyan-900/60 transition-all shadow-sm"
          >
            {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5 text-cyan-400" />}
            <span>{copied ? 'Copied Markdown' : 'Copy Report'}</span>
          </button>
          <button
            onClick={handleDownloadReport}
            className="flex items-center space-x-1.5 px-3 py-1.5 rounded text-xs font-mono bg-purple-950/40 border border-purple-500/30 text-purple-300 hover:bg-purple-900/60 transition-all shadow-sm"
          >
            <Download className="w-3.5 h-3.5 text-purple-400" />
            <span>Download .MD</span>
          </button>
        </div>
      </div>

      {/* Sub-Tab Navigation */}
      <div className="flex flex-wrap gap-1 bg-[#050508] p-1.5 rounded-sm border border-white/5 font-mono text-xs">
        <button
          onClick={() => { setActiveSubTab('MATRIX'); playSoundEffect('click', soundEnabled); }}
          className={`px-3 py-1.5 rounded transition-all ${activeSubTab === 'MATRIX' ? 'bg-purple-950 text-purple-300 border border-purple-500/50 font-bold' : 'text-gray-400 hover:text-white'}`}
        >
          Competitive Comparison Matrix
        </button>
        <button
          onClick={() => { setActiveSubTab('LANDSCAPE'); playSoundEffect('click', soundEnabled); }}
          className={`px-3 py-1.5 rounded transition-all ${activeSubTab === 'LANDSCAPE' ? 'bg-purple-950 text-purple-300 border border-purple-500/50 font-bold' : 'text-gray-400 hover:text-white'}`}
        >
          Strengths, Weaknesses &amp; Differentiators
        </button>
        <button
          onClick={() => { setActiveSubTab('ROADMAP'); playSoundEffect('click', soundEnabled); }}
          className={`px-3 py-1.5 rounded transition-all ${activeSubTab === 'ROADMAP' ? 'bg-purple-950 text-purple-300 border border-purple-500/50 font-bold' : 'text-gray-400 hover:text-white'}`}
        >
          5-Stage MVP Roadmap
        </button>
        <button
          onClick={() => { setActiveSubTab('PRIORITIZATION'); playSoundEffect('click', soundEnabled); }}
          className={`px-3 py-1.5 rounded transition-all ${activeSubTab === 'PRIORITIZATION' ? 'bg-purple-950 text-purple-300 border border-purple-500/50 font-bold' : 'text-gray-400 hover:text-white'}`}
        >
          Scoring &amp; Prioritization
        </button>
      </div>

      {/* TAB 1: COMPARISON MATRIX */}
      {activeSubTab === 'MATRIX' && (
        <div className="space-y-4 font-mono text-xs animate-in fade-in duration-200">
          <div className="bg-[#050508] p-4 rounded border border-white/5 space-y-2">
            <span className="text-cyan-400 font-bold uppercase tracking-wider block text-xs">
              System Capabilities Matrix: J.A.R.V.I.S. vs. Competitors
            </span>
            <p className="text-gray-300 text-xs font-sans leading-relaxed">
              Direct feature comparison across voice latency, reasoning depth, tool execution, workflow reliability, and security guardrails.
            </p>
          </div>

          <div className="overflow-x-auto border border-white/10 rounded">
            <table className="w-full text-left border-collapse text-[11px] font-mono">
              <thead>
                <tr className="bg-[#050508] text-gray-400 border-b border-white/10">
                  <th className="p-3">Evaluation Metric</th>
                  <th className="p-3 text-cyan-300">J.A.R.V.I.S. v4.0 PROD</th>
                  <th className="p-3 text-gray-300">Warp.dev</th>
                  <th className="p-3 text-gray-300">Claude Desktop</th>
                  <th className="p-3 text-gray-300">Codex App</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5 text-gray-300">
                {matrixData.map((row, idx) => (
                  <tr key={idx} className="hover:bg-white/5 transition-colors">
                    <td className="p-3 font-bold text-white">{row.metric}</td>
                    <td className="p-3 text-cyan-300 bg-cyan-950/20 font-bold">{row.jarvis}</td>
                    <td className="p-3 text-gray-300">{row.warp}</td>
                    <td className="p-3 text-purple-300">{row.claude}</td>
                    <td className="p-3 text-emerald-300">{row.codex}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 2: LANDSCAPE STRENGTHS / WEAKNESSES */}
      {activeSubTab === 'LANDSCAPE' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 font-sans text-xs animate-in fade-in duration-200">
          {/* J.A.R.V.I.S. */}
          <div className="bg-[#050508] border border-cyan-500/40 rounded p-4 space-y-3 shadow-lg">
            <div className="flex items-center justify-between border-b border-white/10 pb-2 font-mono">
              <span className="font-bold text-cyan-400">PROJECT J.A.R.V.I.S. v4.0</span>
              <span className="text-[10px] bg-cyan-950 text-cyan-300 px-2 py-0.5 rounded border border-cyan-500/30">Sovereign Enclave</span>
            </div>
            <div className="space-y-2 text-gray-300">
              <p><strong className="text-white">Strengths:</strong> Sub-180ms edge voice barge-in pipeline, 3-of-5 Guardian multi-model consensus, rigorous 3-tier security gate (OPA + biometric/voice confirmation), microkernel sandboxed actuators.</p>
              <p><strong className="text-white">Weaknesses:</strong> Requires specialized local/cloud runtime configuration for full OS actuator control; niche single-purpose UI layout compared to general IDEs.</p>
              <p><strong className="text-cyan-300">Unique Differentiators:</strong> Real-time full-duplex voice barge-in with acoustic echo cancellation, multi-model consensus adversarial voting, and hardware root of trust (TPM 2.0 / TDX).</p>
            </div>
          </div>

          {/* Warp.dev */}
          <div className="bg-[#050508] border border-white/10 rounded p-4 space-y-3">
            <div className="flex items-center justify-between border-b border-white/10 pb-2 font-mono">
              <span className="font-bold text-gray-200">WARP.DEV</span>
              <span className="text-[10px] bg-gray-900 text-gray-300 px-2 py-0.5 rounded border border-white/10">Cloud-Native Terminal</span>
            </div>
            <div className="space-y-2 text-gray-300">
              <p><strong className="text-white">Strengths:</strong> Blazing fast native Rust terminal UX, block-based UI, team workflows, robust autocomplete, integrated Warp AI code generation.</p>
              <p><strong className="text-white">Weaknesses:</strong> Limited to CLI terminal environment; weaker GUI cross-app agentic orchestration; restricted voice command support.</p>
              <p><strong className="text-purple-300">Unique Differentiators:</strong> Collaborative terminal blocks and shared team runbooks natively embedded in the shell.</p>
            </div>
          </div>

          {/* Claude Desktop */}
          <div className="bg-[#050508] border border-white/10 rounded p-4 space-y-3">
            <div className="flex items-center justify-between border-b border-white/10 pb-2 font-mono">
              <span className="font-bold text-gray-200">CLAUDE DESKTOP APP</span>
              <span className="text-[10px] bg-purple-950 text-purple-300 px-2 py-0.5 rounded border border-purple-500/30">Anthropic Multimodal</span>
            </div>
            <div className="space-y-2 text-gray-300">
              <p><strong className="text-white">Strengths:</strong> State-of-the-art multimodal reasoning (Claude 3.5 Sonnet), Model Context Protocol (MCP) for versatile tool connectivity, computer use capabilities (desktop automation).</p>
              <p><strong className="text-white">Weaknesses:</strong> Cloud-dependent execution latency; no native local edge audio barge-in pipeline; higher token operational costs.</p>
              <p><strong className="text-purple-300">Unique Differentiators:</strong> MCP universal tool server standard and highly natural conversational reasoning across diverse unstructured tasks.</p>
            </div>
          </div>

          {/* Codex App */}
          <div className="bg-[#050508] border border-white/10 rounded p-4 space-y-3">
            <div className="flex items-center justify-between border-b border-white/10 pb-2 font-mono">
              <span className="font-bold text-gray-200">CODEX APP / AI IDEs</span>
              <span className="text-[10px] bg-emerald-950 text-emerald-300 px-2 py-0.5 rounded border border-emerald-500/30">Code-Centric Agent</span>
            </div>
            <div className="space-y-2 text-gray-300">
              <p><strong className="text-white">Strengths:</strong> Deep repository awareness, multi-file code refactoring, inline test generation and linting.</p>
              <p><strong className="text-white">Weaknesses:</strong> Narrowly scoped to source code repositories; lacks system-wide OS macro actuators and real-time voice perception pipelines.</p>
              <p><strong className="text-emerald-300">Unique Differentiators:</strong> Fine-grained AST code manipulation and deterministic compiler feedback loops.</p>
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: 5-STAGE MVP ROADMAP */}
      {activeSubTab === 'ROADMAP' && (
        <div className="space-y-4 font-sans text-xs animate-in fade-in duration-200">
          <div className="bg-[#050508] p-4 rounded border border-white/5 space-y-2">
            <span className="text-purple-400 font-bold uppercase tracking-wider block font-mono text-xs">
              J.A.R.V.I.S. 5-Stage Strategic MVP Roadmap (Design + Execution)
            </span>
            <p className="text-gray-300 text-xs leading-relaxed">
              Targeted feature expansions designed to surpass competitor limitations in voice latency, reasoning flexibility, tool orchestration, and self-healing automation.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-5 gap-3">
            {roadmapMvps.map((mvp, idx) => (
              <div key={idx} className="bg-[#050508] border border-white/10 rounded p-3 space-y-2.5 flex flex-col justify-between">
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between font-mono">
                    <span className="text-xs font-bold text-purple-300 bg-purple-950 px-2 py-0.5 rounded border border-purple-500/30">
                      {mvp.stage}
                    </span>
                    <span className="text-[10px] text-gray-400">{mvp.sprint}</span>
                  </div>
                  <h4 className="font-bold text-white text-xs font-serif italic mt-1">{mvp.title}</h4>
                  <p className="text-[11px] text-gray-300 leading-relaxed">{mvp.focus}</p>
                </div>

                <div className="border-t border-white/5 pt-2 grid grid-cols-3 gap-1 text-center font-mono text-[10px]">
                  <div className="bg-[#0a0a0f] p-1 rounded">
                    <span className="text-gray-500 block text-[9px]">FEAS</span>
                    <span className="text-cyan-300 font-bold">{mvp.feasibility}/5</span>
                  </div>
                  <div className="bg-[#0a0a0f] p-1 rounded">
                    <span className="text-gray-500 block text-[9px]">IMP</span>
                    <span className="text-emerald-300 font-bold">{mvp.impact}/5</span>
                  </div>
                  <div className="bg-[#0a0a0f] p-1 rounded">
                    <span className="text-gray-500 block text-[9px]">UX</span>
                    <span className="text-purple-300 font-bold">{mvp.uxValue}/5</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 4: PRIORITIZATION TABLE */}
      {activeSubTab === 'PRIORITIZATION' && (
        <div className="space-y-4 font-mono text-xs animate-in fade-in duration-200">
          <div className="bg-[#050508] p-4 rounded border border-white/5 space-y-2">
            <span className="text-emerald-400 font-bold uppercase tracking-wider block text-xs">
              Prioritized Roadmap &amp; Scoring Matrix
            </span>
            <p className="text-gray-300 text-xs font-sans leading-relaxed">
              Scored on 1–5 scale across feasibility, competitive impact, and UX value for immediate pitch deck and executive integration.
            </p>
          </div>

          <div className="overflow-x-auto border border-white/10 rounded">
            <table className="w-full text-left border-collapse text-[11px] font-mono">
              <thead>
                <tr className="bg-[#050508] text-gray-400 border-b border-white/10">
                  <th className="p-3">MVP Stage &amp; Core Focus</th>
                  <th className="p-3 text-cyan-300 text-center">Feasibility (1-5)</th>
                  <th className="p-3 text-emerald-300 text-center">Competitive Impact (1-5)</th>
                  <th className="p-3 text-purple-300 text-center">UX Value (1-5)</th>
                  <th className="p-3 text-gray-300">Sprint Recommendation</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5 text-gray-300">
                {roadmapMvps.map((m, idx) => (
                  <tr key={idx} className="hover:bg-white/5 transition-colors">
                    <td className="p-3">
                      <div className="font-bold text-white">{m.stage}: {m.title}</div>
                      <div className="text-[10px] text-gray-400 font-sans mt-0.5">{m.focus}</div>
                    </td>
                    <td className="p-3 text-cyan-300 text-center font-bold">{m.feasibility}/5</td>
                    <td className="p-3 text-emerald-300 text-center font-bold">{m.impact}/5</td>
                    <td className="p-3 text-purple-300 text-center font-bold">{m.uxValue}/5</td>
                    <td className="p-3 text-gray-200 font-bold">{m.sprint}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};
