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
  Check,
  ShieldAlert,
  Network,
  Code,
  Volume2,
  Lock,
  Brain,
  Wrench
} from 'lucide-react';
import { playSoundEffect } from '../utils/soundEffects';

interface StrategicResearchMatrixPanelProps {
  soundEnabled?: boolean;
}

export const StrategicResearchMatrixPanel: React.FC<StrategicResearchMatrixPanelProps> = ({ soundEnabled = true }) => {
  const [copied, setCopied] = useState(false);
  const [activeSubTab, setActiveSubTab] = useState<'LANDSCAPE' | 'MATRIX' | 'ROADMAP' | 'PRIORITIZATION' | 'UPGRADES'>('UPGRADES');
  const [selectedUpgradeId, setSelectedUpgradeId] = useState<string | null>('upg_1');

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

  const strategicUpgrades = [
    {
      id: 'upg_1',
      title: 'VSCode & JetBrains Agent Protocol Bridge',
      target: 'Cursor / CodeX Desktop',
      category: 'IDE Integration',
      description: 'Replicates Cursor\'s native advantage by establishing an ultra-low latency JSON-RPC socket connection between J.A.R.V.I.S. and VSCode/JetBrains extensions.',
      advantage: 'Allows direct, real-time tracking of active viewports, AST traversal, search indexing, and keyboard action interceptors. Eradicates the context-switching gap.',
      blueprint: '1. Establish local JSON-RPC socket server inside Node backend.\n2. Bundle standard .vsix/plugin client that subscribes to code changes, selections, and execution states.\n3. Implement a dual-pane sync engine mapping edits seamlessly between container and physical editor.',
      impact: 'Zero context switching. Multi-file complex edits complete in real-time inside the user\'s workspace with compiler-feedback loop integration.',
      feasibility: 4,
      impactRating: 5,
      uxRating: 5,
      effort: 'Medium-High',
    },
    {
      id: 'upg_2',
      title: 'Dynamic Multi-Server MCP Gateway & Broker',
      target: 'Claude Desktop App',
      category: 'Tool Interoperability',
      description: 'Standardizes J.A.R.V.I.S. tool usage via the Model Context Protocol (MCP), supporting hot-swappable tool discovery and dynamic, secure MCP server orchestration.',
      advantage: 'Unlocks thousands of community-built MCP servers (Slack, GitHub, databases, local file trees) with absolute plug-and-play compliance.',
      blueprint: '1. Build an active MCP Client conforming to the latest draft schema.\n2. Spin up local MCP sub-processes via secure, transient sandboxed runtimes on-demand.\n3. Auto-generate LLM tool schemas dynamically from MCP JSON metadata.',
      impact: 'Eliminates custom API connector coding. Over 300+ existing open-source MCP tools are instantly usable by the reasoning core.',
      feasibility: 5,
      impactRating: 5,
      uxRating: 4,
      effort: 'Medium',
    },
    {
      id: 'upg_3',
      title: 'Block-Based Shell UX & OTA Collaborative Runbooks',
      target: 'Warp.dev',
      category: 'Terminal Interface',
      description: 'Upgrades the traditional linear text terminal streams to independent, visually isolated and fully semantic AI-driven output blocks.',
      advantage: 'Allows developers to copy command states, share secure encrypted web links to command histories, auto-convert error outputs to scripts, and run collaborative shell sharing.',
      blueprint: '1. Parse stdout/stderr bytes in real-time to detect boundaries and isolate executions.\n2. Build an SVG/HTML container grid overlay giving discrete states (success, pending, error) to each command.\n3. Integrate an over-the-air sync service to distribute runbooks to team members securely.',
      impact: 'Command tracing is 100% structured. Decreases shell analysis cognitive load and simplifies sharing terminal environments by 70%.',
      feasibility: 4,
      impactRating: 4,
      uxRating: 5,
      effort: 'Medium',
    },
    {
      id: 'upg_4',
      title: 'DOM-Reflective Visual Computer Use Engine with SSIM Rollbacks',
      target: 'Claude Desktop App',
      category: 'OS & GUI Automation',
      description: 'Upgrades Claude Desktop\'s screenshot-clicking loop with a hybrid model combining Structural Similarity (SSIM) visual checking and native accessibility tree inspections.',
      advantage: 'Solves the catastrophic error-loop issue of modern desktop automation by verifying structural consistency before and after actions, triggering auto-rollback upon anomaly.',
      blueprint: '1. Take fast display capture frames and perform SSIM comparison to verify layout states.\n2. Query the accessibility layer (AXAPI/UI Automation) for accurate coordinate maps instead of blind pixel estimation.\n3. Implement a micro-transactional rollback handler that reverts system changes if visual regression is detected.',
      impact: 'Raises success rates of complex web/desktop task loops from 62% to 94%. Eliminates destructive misclicks.',
      feasibility: 3,
      impactRating: 5,
      uxRating: 5,
      effort: 'High',
    },
    {
      id: 'upg_5',
      title: 'WebGPU Local Predictive Action & Command Synthesizer',
      target: 'Warp.dev & Cursor',
      category: 'Neural Predictive UX',
      description: 'Runs an ultra-compact 1B/3B ONNX Small Language Model (SLM) directly in the client browser using WebGPU, forecasting terminal lines, macro runs, and user inputs.',
      advantage: 'Provides Cursor-style shadow inline text completions and Warp-style prediction blocks with sub-10ms response times, operating entirely offline without token cost.',
      blueprint: '1. Compile dynamic local history, folder state, and recent git diffs into a small attention token window.\n2. Run an on-device ONNX Runtime session leveraging native WebGPU hardware acceleration.\n3. Render inline non-intrusive shadow-completions that are accepted on Tab.',
      impact: 'CLI workflow speed increases by 45%. Zero backend latency, zero API costs, total offline security.',
      feasibility: 4,
      impactRating: 4,
      uxRating: 5,
      effort: 'Medium-High',
    },
    {
      id: 'upg_6',
      title: 'Ultra-Fluid Full-Duplex WebRTC Voice Barge-In Engine',
      target: 'Competitive Leap (Warp/Claude/Cursor Gap)',
      category: 'Voice Core',
      description: 'Achieves a conversational, zero-latency full-duplex speech environment by pairing WebRTC media channels with optimized local Voice Activity Detection (VAD).',
      advantage: 'Enables genuine speech interruption ("barge-in") by stopping system TTS output immediately at the hardware line as soon as the user starts talking.',
      blueprint: '1. Implement low-latency audio capture using WebRTC Audio Worklets.\n2. Run a lightweight WebAssembly VAD model (Silero) in a separate worker thread to minimize UI thread blocking.\n3. Trigger instant interrupt signals to active TTS nodes, lowering the audio feedback loop under 150ms.',
      impact: 'Human-to-agent speech interface feels completely natural, erasing the conversational awkwardness of turn-based voice models.',
      feasibility: 5,
      impactRating: 5,
      uxRating: 5,
      effort: 'Medium',
    },
    {
      id: 'upg_7',
      title: 'Adversarial Multi-Model Guardian Consensus Gate',
      target: 'Universal Security Gap',
      category: 'Zero-Trust Governance',
      description: 'Introduces a multi-engine voting system backed by static OPA policy rules to review and validate any administrative-level (Tier 3) shell commands or file operations.',
      advantage: 'Provides absolute security against prompt injection, malicious supply-chain packages, and erroneous AI-generated scripts that would threaten local machine integrity.',
      blueprint: '1. Intercept high-tier commands at the OPA security layer.\n2. Dispatch concurrent analyses to three diverse models (e.g., Gemini, local SLM, Claude API) with adversarial system instructions to find threats.\n3. Block execution and request physical confirmation/OTP if consensus fails (<3 out of 5 safe votes).',
      impact: '100% fail-safe protection. Eliminates risk of automated terminal loops destroying systems or leaking private files.',
      feasibility: 5,
      impactRating: 5,
      uxRating: 4,
      effort: 'Medium',
    },
    {
      id: 'upg_8',
      title: 'Vectorized AST Dependency Graph-RAG Repo Indexer',
      target: 'Cursor / CodeX Desktop',
      category: 'Cognitive Code Awareness',
      description: 'Builds a complete logical graph of the developer\'s repository by merging Abstract Syntax Tree (AST) structure analysis with vectorized semantic embeddings.',
      advantage: 'Supercharges simple context files. J.A.R.V.I.S. understands deep call hierarchies, class inheritances, and variable definitions across multiple files simultaneously.',
      blueprint: '1. Parse repository files into standard AST node maps (using Tree-sitter or TypeScript compiler APIs).\n2. Create node and edge entities (class, method, caller, module) inside an active in-memory network graph.\n3. Query the graph to populate context lists with topological dependencies whenever files are edited.',
      impact: 'Enables error-free systemic refactoring across huge codebases without breaking dependencies or missing import statements.',
      feasibility: 4,
      impactRating: 5,
      uxRating: 4,
      effort: 'High',
    },
    {
      id: 'upg_9',
      title: 'Micro-Container Sandbox with Self-Healing Code Loops',
      target: 'Cursor & Claude Desktop',
      category: 'Robust Execution Core',
      description: 'Launches throwaway WebAssembly/micro-VM sandboxes (Firecracker/V8) for running compilers, tests, and active scripts before promoting modifications to the host.',
      advantage: 'Ensures code changes are guaranteed to compile, lint, and pass test suites, running iterative self-healing loops to automatically fix any build errors.',
      blueprint: '1. Intercept compiler/test actions and execute within isolated container runtimes.\n2. Capture terminal standard error streams, parse compile issues, and feed back into the self-correction engine.\n3. Only apply final modifications to the developer\'s host file system once build checks pass.',
      impact: 'Eliminates broken states. Ensures that the local environment is never left in an uncompilable or corrupted state.',
      feasibility: 4,
      impactRating: 5,
      uxRating: 5,
      effort: 'High',
    },
    {
      id: 'upg_10',
      title: 'Dynamic Neural Acoustic DSP Noise Cancellator',
      target: 'Universal Voice Gap',
      category: 'Audio Hardware Sync',
      description: 'Integrates hardware-accelerated digital signal processing (DSP) inside the Web Audio API to actively isolate the user\'s voice from complex room acoustics.',
      advantage: 'Prunes out background keyboard click noise, fan hums, music, and other voices, delivering clean speech frames directly to the Speech-to-Text transcriber.',
      blueprint: '1. Intercept media stream loops via custom AudioContext nodes.\n2. Deploy a localized digital bandpass filter subtracting fan sounds and room echo patterns.\n3. Apply a fast gating algorithm that silences keyboard key click signatures in the audio buffer.',
      impact: 'Increases voice-command accuracy by 38% in noisy shared workspaces, allowing quiet whisper-commands to be processed flawlessly.',
      feasibility: 5,
      impactRating: 4,
      uxRating: 5,
      effort: 'Low-Medium',
    }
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

---

## 4. The 10 Highest-Impact Strategic Upgrades & Improvements
These 10 upgrades target the key advantages of Warp.dev, Claude Desktop, and Cursor (CodeX Desktop), establishing J.A.R.V.I.S. as the industry-leading unified cognitive environment.

1. **VSCode & JetBrains Agent Protocol Bridge** (Cursor / CodeX Benchmark)
   - Establish local JSON-RPC socket server inside Node backend. Sync active viewports, AST, and terminal outputs. Eradicates the context-switching gap.
2. **Dynamic Multi-Server MCP Gateway & Broker** (Claude Desktop Benchmark)
   - Standardize J.A.R.V.I.S. tool usage via the Model Context Protocol (MCP), supporting dynamic hot-swappable tool discovery.
3. **Block-Based Shell UX & OTA Collaborative Runbooks** (Warp.dev Benchmark)
   - Upgrade character-based terminals to independent, semantic visual output blocks with OTA runbook sharing.
4. **DOM-Reflective Visual Computer Use Engine with SSIM Rollbacks** (Claude Desktop Benchmark)
   - Combine playwright DOM trees with structural similarity (SSIM) visual calculations to verify layouts and trigger self-healing rollbacks.
5. **WebGPU Local Predictive Action & Command Synthesizer** (Warp.dev & Cursor Benchmark)
   - Run ultra-compact 1B/3B ONNX model directly in the browser via WebGPU, forecasting terminal commands under 10ms.
6. **Ultra-Fluid Full-Duplex WebRTC Voice Barge-In Engine** (Warp/Claude/Cursor Voice Leap)
   - Stream voice via WebRTC + WebAssembly Silero VAD to enable zero-latency interrupt barge-in.
7. **Adversarial Multi-Model Guardian Consensus Gate** (Universal Security Gap)
   - Route Tier 3 administrative actions through a 3-of-5 voting consensus of diverse LLMs and static OPA policies.
8. **Vectorized AST Dependency Graph-RAG Repo Indexer** (Cursor Benchmark)
   - Build complete code call hierarchies, inheritance, and dependency structures into a high-performance semantic graph-RAG index.
9. **Micro-Container Sandbox with Self-Healing Code Loops** (Robust Execution Benchmark)
   - Run lints, compilers, and tests inside throwaway sandboxes, correcting failures automatically before committing edits.
10. **Dynamic Neural Acoustic DSP Noise Cancellator** (Universal Voice Gap)
    - Active real-time suppression of room fan hum, keyboard click sounds, and room echo using Web Audio DSP nodes.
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

  const handleDownloadExecutionBlueprint = () => {
    let blueprintMd = `# J.A.R.V.I.S. Enterprise Execution Blueprint: Target-Benchmark Upgrades\n`;
    blueprintMd += `**Classification:** EYES ONLY // Principal Engineering Authority  \n`;
    blueprintMd += `**Target Benchmarks:** Warp.dev, Claude Desktop App, Cursor / CodeX Desktop  \n`;
    blueprintMd += `**Status:** Approved for Implementation Roadmap (V5-V6)\n\n`;
    blueprintMd += `This document serves as the formal production-grade architectural specification and execution blueprint for the **10 Highest-Impact Strategic Upgrades** designed to elevate J.A.R.V.I.S. above competing developer-centric AI environments.\n\n`;
    
    strategicUpgrades.forEach((u, index) => {
      blueprintMd += `## ${index + 1}. ${u.title}\n`;
      blueprintMd += `* **Target Benchmark:** ${u.target}\n`;
      blueprintMd += `* **Category:** ${u.category}\n`;
      blueprintMd += `* **Strategic Lever:** ${u.description}\n`;
      blueprintMd += `* **Competitive Gap & Leverage:** ${u.advantage}\n`;
      blueprintMd += `### Core Engineering & Execution Strategy\n`;
      blueprintMd += `${u.blueprint}\n\n`;
      blueprintMd += `### Target KPI Impact & Metrics Deliverables\n`;
      blueprintMd += `* **Projected Outcome:** ${u.impact}\n`;
      blueprintMd += `* **Feasibility Rating:** ${u.feasibility}/5\n`;
      blueprintMd += `* **Competitive Impact Rating:** ${u.impactRating}/5\n`;
      blueprintMd += `* **UX/Functional Rating:** ${u.uxRating}/5\n`;
      blueprintMd += `* **Implementation Effort:** ${u.effort}\n\n`;
      blueprintMd += `---\n\n`;
    });

    const blob = new Blob([blueprintMd], { type: 'text/markdown' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `JARVIS_Enterprise_Execution_Blueprint_2026.md`;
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
          onClick={() => { setActiveSubTab('UPGRADES'); playSoundEffect('click', soundEnabled); }}
          className={`px-3 py-1.5 rounded transition-all ${activeSubTab === 'UPGRADES' ? 'bg-cyan-950 text-cyan-300 border border-cyan-500/50 font-bold' : 'text-gray-400 hover:text-white'}`}
        >
          ⚡ Target-Benchmark Upgrades (10)
        </button>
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

      {/* TAB 0: TARGET-BENCHMARK UPGRADES */}
      {activeSubTab === 'UPGRADES' && (
        <div className="space-y-4 animate-in fade-in duration-200">
          <div className="bg-cyan-950/15 border border-cyan-500/20 p-4 rounded-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="space-y-1">
              <span className="text-cyan-400 font-mono font-bold uppercase tracking-wider flex items-center gap-2 text-xs">
                <Zap className="w-4 h-4 text-cyan-400 animate-pulse" />
                Target-Benchmark Strategic Upgrade Blueprint (2026 Edition)
              </span>
              <p className="text-gray-300 text-xs font-sans leading-relaxed">
                A researched roadmap of the 10 highest-impact improvements designed to systematically surpass competitor architectures: <strong className="text-cyan-300">Warp.dev</strong>, <strong className="text-purple-300">Claude Desktop</strong>, and <strong className="text-emerald-300">Cursor / CodeX</strong>.
              </p>
            </div>
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 shrink-0">
              <div className="text-right font-mono text-[10px] bg-cyan-950/40 border border-cyan-500/30 px-3 py-1.5 rounded-sm">
                <span className="text-gray-400">TARGET BENCHMARKS:</span>
                <div className="text-white font-bold mt-0.5">WARP • CLAUDE • CURSOR</div>
              </div>
              <button
                onClick={handleDownloadExecutionBlueprint}
                className="px-3 py-2 rounded-sm bg-cyan-950/80 hover:bg-cyan-900 border border-cyan-500/50 text-cyan-300 text-xs font-mono flex items-center justify-center gap-1.5 transition-all shadow-[0_0_10px_rgba(6,182,212,0.25)] hover:scale-102 active:scale-98 cursor-pointer"
                title="Download Enterprise Execution Blueprint (.md)"
              >
                <Download className="w-3.5 h-3.5" />
                <span className="font-bold">Export Blueprint (.md)</span>
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
            {/* List Column (Left) */}
            <div className="lg:col-span-5 xl:col-span-4 space-y-2 max-h-[580px] overflow-y-auto pr-1">
              {strategicUpgrades.map((u, i) => {
                const isActive = u.id === selectedUpgradeId;
                return (
                  <button
                    key={u.id}
                    onClick={() => { setSelectedUpgradeId(u.id); playSoundEffect('click', soundEnabled); }}
                    className={`w-full text-left p-3 rounded-sm border transition-all duration-150 flex items-start gap-3 relative cursor-pointer ${
                      isActive 
                        ? 'bg-cyan-950/40 border-cyan-500/50 text-white shadow-[0_0_15px_rgba(6,182,212,0.1)]' 
                        : 'bg-[#050508] border-white/5 text-gray-400 hover:text-white hover:border-white/10 hover:bg-white/5'
                    }`}
                  >
                    {isActive && (
                      <div className="absolute left-0 top-0 bottom-0 w-1 bg-cyan-500 rounded-l-sm" />
                    )}
                    <span className="font-mono text-[10px] bg-white/5 text-cyan-400 px-1.5 py-0.5 rounded-sm mt-0.5 shrink-0 font-bold">
                      {String(i + 1).padStart(2, '0')}
                    </span>
                    <div className="space-y-1 min-w-0">
                      <div className="flex items-center justify-between gap-2">
                        <span className={`font-mono text-xs font-bold truncate ${isActive ? 'text-white' : 'text-gray-300'}`}>
                          {u.title}
                        </span>
                      </div>
                      <p className="text-[10px] text-gray-400 font-sans line-clamp-1">
                        {u.description}
                      </p>
                      <div className="flex items-center gap-1.5 mt-1">
                        <span className="text-[9px] font-mono px-1.5 py-0.5 rounded-sm bg-[#0a0a0f] text-cyan-300 border border-cyan-500/20">
                          {u.target}
                        </span>
                        <span className="text-[9px] font-mono px-1.5 py-0.5 rounded-sm bg-[#0a0a0f] text-purple-300 border border-purple-500/20">
                          {u.category}
                        </span>
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Spec-Viewer Column (Right) */}
            <div className="lg:col-span-7 xl:col-span-8 bg-[#050508] border border-white/10 rounded-sm p-5 space-y-5 flex flex-col justify-between">
              {(() => {
                const u = strategicUpgrades.find(item => item.id === selectedUpgradeId) || strategicUpgrades[0];
                return (
                  <div className="space-y-5 animate-in fade-in duration-300">
                    {/* Header Spec */}
                    <div className="border-b border-white/10 pb-4 space-y-2">
                      <div className="flex flex-wrap items-center justify-between gap-2 font-mono">
                        <span className="text-[10px] text-cyan-400 bg-cyan-950/40 border border-cyan-500/30 px-2 py-0.5 rounded-sm font-bold tracking-widest">
                          UPGRADE PROTOCOL SPECIFICATION
                        </span>
                        <div className="flex items-center gap-2">
                          <span className="text-[10px] text-gray-400">TARGET BENCHMARK:</span>
                          <span className="text-[10px] text-yellow-300 font-bold bg-yellow-950/40 border border-yellow-500/30 px-2 py-0.5 rounded-sm">
                            {u.target}
                          </span>
                        </div>
                      </div>
                      <h3 className="text-base font-serif font-bold text-white italic tracking-tight">
                        {u.title}
                      </h3>
                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-2 font-mono text-[10px]">
                        <div className="bg-[#0a0a0f] p-2 rounded-sm border border-white/5">
                          <span className="text-gray-500 block text-[9px] uppercase">Category</span>
                          <span className="text-purple-300 font-bold">{u.category}</span>
                        </div>
                        <div className="bg-[#0a0a0f] p-2 rounded-sm border border-white/5">
                          <span className="text-gray-500 block text-[9px] uppercase">Implementation Effort</span>
                          <span className="text-yellow-300 font-bold">{u.effort}</span>
                        </div>
                        <div className="bg-[#0a0a0f] p-2 rounded-sm border border-white/5">
                          <span className="text-gray-500 block text-[9px] uppercase">System Feasibility</span>
                          <span className="text-cyan-300 font-bold">{u.feasibility}/5</span>
                        </div>
                        <div className="bg-[#0a0a0f] p-2 rounded-sm border border-white/5">
                          <span className="text-gray-500 block text-[9px] uppercase">Strategic Impact</span>
                          <span className="text-emerald-300 font-bold">{(u.impactRating * 20)}% Elev</span>
                        </div>
                      </div>
                    </div>

                    {/* Problem Statement / Competitor Gap */}
                    <div className="space-y-1.5">
                      <h4 className="text-xs font-mono font-bold text-cyan-400 flex items-center gap-1.5 uppercase">
                        <ShieldAlert className="w-3.5 h-3.5 text-cyan-400 shrink-0" />
                        Competitive Advantage &amp; Gap Analysis
                      </h4>
                      <p className="text-gray-300 text-xs font-sans leading-relaxed bg-[#0a0a0f] p-3 rounded-sm border border-white/5">
                        <strong className="text-white block mb-1">Strategic Lever:</strong>
                        {u.advantage}
                      </p>
                    </div>

                    {/* Strategy / Blueprint */}
                    <div className="space-y-1.5">
                      <h4 className="text-xs font-mono font-bold text-purple-400 flex items-center gap-1.5 uppercase">
                        <Wrench className="w-3.5 h-3.5 text-purple-400 shrink-0" />
                        Core Engineering &amp; Execution Strategy
                      </h4>
                      <div className="bg-[#0a0a0f] p-3 rounded-sm border border-white/5 text-[11px] font-mono text-gray-300 whitespace-pre-line leading-relaxed">
                        {u.blueprint}
                      </div>
                    </div>

                    {/* Expected Metrics Output */}
                    <div className="space-y-1.5">
                      <h4 className="text-xs font-mono font-bold text-emerald-400 flex items-center gap-1.5 uppercase">
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                        Target KPI Impact &amp; Metrics Deliverables
                      </h4>
                      <div className="bg-emerald-950/15 border border-emerald-500/20 p-3 rounded-sm flex items-center gap-3">
                        <div className="w-6 h-6 rounded-sm bg-emerald-950 text-emerald-400 border border-emerald-500/30 flex items-center justify-center shrink-0">
                          <Activity className="w-3.5 h-3.5" />
                        </div>
                        <p className="text-xs font-mono text-emerald-300 font-bold">
                          {u.impact}
                        </p>
                      </div>
                    </div>

                    {/* Scorecard Visual Level Indicator */}
                    <div className="border-t border-white/10 pt-4 grid grid-cols-1 sm:grid-cols-3 gap-3 font-mono text-[10px]">
                      <div className="space-y-1 bg-[#0a0a0f] p-2 rounded border border-white/5">
                        <span className="text-gray-500 block uppercase">Feasibility Rating</span>
                        <div className="flex items-center gap-1 text-cyan-400 font-bold mt-0.5">
                          <span>{u.feasibility}/5</span>
                          <span className="text-cyan-500 font-normal">
                            {"█".repeat(u.feasibility)}{"░".repeat(5 - u.feasibility)}
                          </span>
                        </div>
                      </div>
                      <div className="space-y-1 bg-[#0a0a0f] p-2 rounded border border-white/5">
                        <span className="text-gray-500 block uppercase">Competitive Impact</span>
                        <div className="flex items-center gap-1 text-emerald-400 font-bold mt-0.5">
                          <span>{u.impactRating}/5</span>
                          <span className="text-emerald-500 font-normal">
                            {"█".repeat(u.impactRating)}{"░".repeat(5 - u.impactRating)}
                          </span>
                        </div>
                      </div>
                      <div className="space-y-1 bg-[#0a0a0f] p-2 rounded border border-white/5">
                        <span className="text-gray-500 block uppercase">UX &amp; Functional Value</span>
                        <div className="flex items-center gap-1 text-purple-400 font-bold mt-0.5">
                          <span>{u.uxRating}/5</span>
                          <span className="text-purple-500 font-normal">
                            {"█".repeat(u.uxRating)}{"░".repeat(5 - u.uxRating)}
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })()}
            </div>
          </div>
        </div>
      )}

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
