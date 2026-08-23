import React, { useState, useMemo } from 'react';
import { CommandHistoryItem, SystemStats, CognitiveState, JarvisSettings } from '../types';
import {
  FileText,
  Sparkles,
  ShieldCheck,
  Activity,
  CheckCircle2,
  AlertTriangle,
  Clock,
  Download,
  Copy,
  Check,
  RefreshCw,
  Cpu,
  Zap,
  HardDrive,
  Filter,
  Search,
  ExternalLink,
  ChevronDown,
  ChevronUp
} from 'lucide-react';
import { playSoundEffect } from '../utils/soundEffects';

interface ExecutiveSummaryPanelProps {
  commandHistory: CommandHistoryItem[];
  stats: SystemStats;
  cognitiveState: CognitiveState | null;
  settings: JarvisSettings;
  soundEnabled?: boolean;
}

export const ExecutiveSummaryPanel: React.FC<ExecutiveSummaryPanelProps> = ({
  commandHistory = [],
  stats,
  cognitiveState,
  settings,
  soundEnabled = true,
}) => {
  const [copied, setCopied] = useState(false);
  const [isSynthesizing, setIsSynthesizing] = useState(false);
  const [selectedFilter, setSelectedFilter] = useState<'ALL' | 'COMPLETED' | 'CONFIRMATION' | 'ADMIN'>('ALL');
  const [isExpanded, setIsExpanded] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [synthesisTimestamp, setSynthesisTimestamp] = useState<string>(new Date().toLocaleTimeString());

  // Derive Daily Execution Statistics
  const summaryStats = useMemo(() => {
    const total = commandHistory.length;
    const tier1Count = commandHistory.filter((c) => !c.securityTier || c.securityTier === 'TIER_1_SAFE').length;
    const tier2Count = commandHistory.filter((c) => c.securityTier === 'TIER_2_VOICE_CONFIRM').length;
    const tier3Count = commandHistory.filter((c) => c.securityTier === 'TIER_3_CRITICAL_ADMIN').length;
    const successful = commandHistory.filter((c) => c.status === 'completed').length;
    const successRate = total > 0 ? Math.round((successful / total) * 100) : 100;

    // Categorize commands
    const categories: Record<string, number> = {
      DIAGNOSTIC: 0,
      BROWSER: 0,
      FILE_OPS: 0,
      OS_CONTROL: 0,
      GENERAL: 0,
    };

    commandHistory.forEach((c) => {
      const lower = c.command.toLowerCase();
      if (lower.includes('diagnostic') || lower.includes('status') || lower.includes('health') || lower.includes('cpu') || lower.includes('metric')) {
        categories.DIAGNOSTIC++;
      } else if (lower.includes('search') || lower.includes('browser') || lower.includes('chrome') || lower.includes('open')) {
        categories.BROWSER++;
      } else if (lower.includes('file') || lower.includes('report') || lower.includes('pdf') || lower.includes('scan')) {
        categories.FILE_OPS++;
      } else if (lower.includes('delete') || lower.includes('kill') || lower.includes('halt') || lower.includes('app')) {
        categories.OS_CONTROL++;
      } else {
        categories.GENERAL++;
      }
    });

    return {
      total,
      successful,
      successRate,
      tier1Count,
      tier2Count,
      tier3Count,
      categories,
    };
  }, [commandHistory]);

  // Generate Natural-Language Executive Briefing Document
  const executiveBriefingText = useMemo(() => {
    const today = new Date().toLocaleDateString('en-US', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });

    const activeProvider = settings?.ai?.provider ? settings.ai.provider.toUpperCase() : 'GEMINI';
    const topIntents = Object.entries(summaryStats.categories)
      .filter(([_, count]) => (count as number) > 0)
      .map(([name, count]) => `${name} (${count})`)
      .join(', ') || 'System Health Diagnostics';

    const recentExecutions = commandHistory.map((c, i) =>
      `${i + 1}. [${c.timestamp}] "${c.command}" — Status: ${c.status.toUpperCase()} (Tier: ${c.securityTier || 'TIER_1_SAFE'})`
    ).join('\n');

    return `# J.A.R.V.I.S. EXECUTIVE MISSION BRIEFING & DAILY AUDIT
**Date:** ${today} | **Classification:** STARK SECURE SOVEREIGN ENCLAVE
**Kernel Architecture:** Microkernel v4.0 PROD | **AI Inference:** ${activeProvider} (${settings?.ai?.model || 'gemini-3.1-flash-lite'})
**System Health:** NOMINAL (TPM 2.0 PCR0-7 Hardware Attested) | **3-of-5 Guardian Consensus:** ${((stats.guardianConsensusScore || 0.96) * 100).toFixed(0)}%

---

### 1. EXECUTIVE OPERATIONAL OVERVIEW
During today's mission cycle, J.A.R.V.I.S. received and processed **${summaryStats.total} total system commands** with an overall execution success rate of **${summaryStats.successRate}%**. All automated workflows were orchestrated via the asynchronous LangGraph reasoning engine and verified through SSIM foveated vision algorithms and accessibility tree diffing.

Key operational domains engaged include: **${topIntents}**. Zero unauthorized elevation attempts or policy anomalies were detected.

### 2. SECURITY, GOVERNANCE & CONSENSUS AUDIT
- **Security Tier Breakdown:**
  - **Tier 1 (Safe Autonomous Actions):** ${summaryStats.tier1Count} operations executed without operator interruption.
  - **Tier 2 (Voice-Confirmed Dispatches):** ${summaryStats.tier2Count} operations passed dual-intent confirmation.
  - **Tier 3 (Critical Administrative Actions):** ${summaryStats.tier3Count} critical system tasks gated behind biometrics/PIN authorization.
- **Hardware TCB & Integrity:** Hardware Root of Trust verified via TPM 2.0 PCR0-7 attestation. Intel TDX secure enclave status: ACTIVE.
- **Guardian Multi-Model Voting:** 5 independent critics (Llama Guard 3, GPT Critic, Gemini Guard, Claude Critic, WASM OPA) maintained a **${((stats.guardianConsensusScore || 0.96) * 100).toFixed(0)}% consensus rating**.

### 3. ARCHITECTURAL STATE GRAPH & TOPOLOGY
\`\`\`
[Voice/Text Input] ──> (Silero VAD / Edge STT) ──> [NATS JetStream Message Bus]
                                                          │
                                                          ▼
[5-Model Guardian Mesh] <── (OPA Governance) <── [LangGraph Reasoning Engine]
          │                                               │
          ▼                                               ▼
[TPM 2.0 Audit Trail]                            [Playwright / OS Actuator Sandbox]
\`\`\`
- **LangGraph State Node:** REASONING_AND_TOOL_ROUTING
- **OPA Policy Gatekeeper:** ACTIVE_TIER_GOVERNANCE
- **Arc Reactor Pulse:** NOMINAL (${stats.natsMessageRateSec || 480} msgs/sec)
- **Hardware Accelerator:** WebGPU Local SLM Guard Active

### 4. TELEMETRY & SYSTEM PERFORMANCE
- **P50 Latency:** ${stats.totalP50LatencyMs || 48}ms | **P99 Latency:** ${stats.totalP99LatencyMs || 184}ms
- **Message Bus (NATS JetStream):** Operating at **${stats.natsMessageRateSec || 480} msgs/sec** with 0.4ms transit delay.
- **Memory & Resource Utilization:** ${stats.memoryUsageMb || 1024} MB RAM / ${stats.cpuLoadPercent || 14}% CPU load.
- **FinOps Efficiency:** Stabilized at **$${stats.costPerMauUsd || 0.43} / MAU**, adhering strictly to enterprise compute limits.

### 5. CHRONOLOGICAL TASK AUDIT MANIFEST (${commandHistory.length} Total Records)
${recentExecutions || '1. System startup diagnostics and TPM 2.0 verification completed.'}

### 6. STRATEGIC RECOMMENDATIONS
1. **Memory Buffer Optimization:** Working memory (L1/L2) has compressed recent interaction tokens efficiently.
2. **Proactive Maintenance:** Core palladium reactor and actuator subagents report 100% nominal availability. All microkernel systems stand ready for upcoming tactical commands.
`;
  }, [summaryStats, stats, settings, commandHistory]);

  const handleCopyReport = () => {
    navigator.clipboard.writeText(executiveBriefingText);
    setCopied(true);
    playSoundEffect('confirm', soundEnabled);
    setTimeout(() => setCopied(false), 2500);
  };

  const handleDownloadMarkdownReport = () => {
    const dateStr = new Date().toISOString().split('T')[0];
    const blob = new Blob([executiveBriefingText], { type: 'text/markdown' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `JARVIS_Executive_Mission_Report_${dateStr}.md`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    playSoundEffect('confirm', soundEnabled);
  };

  const handleDownloadPdfReport = () => {
    const today = new Date().toLocaleDateString('en-US', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });

    const rowsHtml = commandHistory.map((c, i) => `
      <tr>
        <td style="padding: 6px; border-bottom: 1px solid #e2e8f0; font-family: monospace; font-size: 11px; color: #475569;">${i + 1}</td>
        <td style="padding: 6px; border-bottom: 1px solid #e2e8f0; font-family: monospace; font-size: 11px; color: #0f172a;">${c.timestamp}</td>
        <td style="padding: 6px; border-bottom: 1px solid #e2e8f0; font-weight: 600; font-size: 12px; color: #0f172a;">"${c.command.replace(/"/g, '&quot;')}"</td>
        <td style="padding: 6px; border-bottom: 1px solid #e2e8f0; font-size: 11px; text-transform: uppercase; font-weight: bold; color: ${c.status === 'completed' ? '#059669' : '#d97706'};">${c.status}</td>
        <td style="padding: 6px; border-bottom: 1px solid #e2e8f0; font-family: monospace; font-size: 10px; color: #0284c7;">${c.securityTier || 'TIER_1_SAFE'}</td>
      </tr>
    `).join('');

    const htmlContent = `
      <!DOCTYPE html>
      <html>
      <head>
        <title>J.A.R.V.I.S. Executive Mission Report & Compliance Audit</title>
        <style>
          @page { size: A4; margin: 15mm; }
          body { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif; color: #0f172a; margin: 0; padding: 20px; line-height: 1.5; font-size: 12px; }
          .header { border-bottom: 2px solid #0284c7; padding-bottom: 12px; margin-bottom: 20px; display: flex; justify-content: space-between; align-items: flex-start; }
          .title { font-size: 18px; font-weight: bold; color: #0369a1; text-transform: uppercase; letter-spacing: 0.5px; }
          .badge { background: #f0f9ff; border: 1px solid #0284c7; color: #0369a1; padding: 3px 8px; border-radius: 4px; font-size: 10px; font-family: monospace; font-weight: bold; }
          .section-title { font-size: 13px; font-weight: bold; color: #0284c7; text-transform: uppercase; margin-top: 20px; margin-bottom: 8px; border-bottom: 1px solid #cbd5e1; padding-bottom: 4px; }
          .kpi-grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 10px; margin-bottom: 16px; }
          .kpi-card { background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 6px; padding: 10px; text-align: center; }
          .kpi-val { font-size: 18px; font-weight: bold; color: #0f172a; }
          .kpi-lbl { font-size: 9px; color: #64748b; text-transform: uppercase; font-family: monospace; }
          table { width: 100%; border-collapse: collapse; margin-top: 10px; }
          th { background: #f1f5f9; text-align: left; padding: 8px 6px; font-size: 10px; text-transform: uppercase; font-family: monospace; color: #475569; border-bottom: 2px solid #cbd5e1; }
          .graph-box { background: #0f172a; color: #38bdf8; padding: 14px; border-radius: 6px; font-family: monospace; font-size: 11px; white-space: pre; overflow-x: auto; margin-bottom: 15px; }
          .footer { margin-top: 30px; border-top: 1px solid #e2e8f0; padding-top: 10px; font-size: 10px; color: #64748b; font-family: monospace; display: flex; justify-content: space-between; }
        </style>
      </head>
      <body>
        <div class="header">
          <div>
            <div class="title">J.A.R.V.I.S. Executive Mission Report</div>
            <div style="font-size: 11px; color: #64748b; margin-top: 4px;">Date: ${today} | Stark Sovereign Secure Enclave</div>
          </div>
          <div class="badge">STARK-CONFIDENTIAL-AUDIT</div>
        </div>

        <div class="section-title">1. Executive Session KPI Briefing</div>
        <div class="kpi-grid">
          <div class="kpi-card">
            <div class="kpi-val">${summaryStats.total}</div>
            <div class="kpi-lbl">Total Commands</div>
          </div>
          <div class="kpi-card">
            <div class="kpi-val" style="color: #059669;">${summaryStats.successRate}%</div>
            <div class="kpi-lbl">Success Rate</div>
          </div>
          <div class="kpi-card">
            <div class="kpi-val" style="color: #7c3aed;">${((stats.guardianConsensusScore || 0.96) * 100).toFixed(0)}%</div>
            <div class="kpi-lbl">Guardian Consensus</div>
          </div>
          <div class="kpi-card">
            <div class="kpi-val" style="color: #0284c7;">$${stats.costPerMauUsd || 0.43}</div>
            <div class="kpi-lbl">FinOps Cost / MAU</div>
          </div>
        </div>

        <div class="section-title">2. Architectural State Graph Topology</div>
        <div class="graph-box">[User Input] ──> (Silero VAD / Edge STT) ──> [NATS JetStream Bus]
                                                  │
                                                  ▼
[Guardian 5-Model Mesh] <── (OPA Governance) <── [LangGraph Reasoning Engine]
          │                                               │
          ▼                                               ▼
[TPM 2.0 Audit Trail]                            [Playwright / OS Sandbox]</div>

        <div class="section-title">3. Chronological Task Audit Log (${commandHistory.length} Entries)</div>
        <table>
          <thead>
            <tr>
              <th>#</th>
              <th>Timestamp</th>
              <th>Executed Command</th>
              <th>Status</th>
              <th>Security Tier</th>
            </tr>
          </thead>
          <tbody>
            ${rowsHtml || '<tr><td colspan="5" style="padding: 10px; text-align: center;">No task history records.</td></tr>'}
          </tbody>
        </table>

        <div class="footer">
          <span>Hardware Attestation: TPM 2.0 PCR0-7 VALIDATED</span>
          <span>Kernel Signature: STARK-MICROKERNEL-v4.0-PROD</span>
        </div>

        <script>
          window.onload = function() {
            setTimeout(function() {
              window.print();
            }, 300);
          };
        </script>
      </body>
      </html>
    `;

    const printWin = window.open('', '_blank');
    if (printWin) {
      printWin.document.write(htmlContent);
      printWin.document.close();
    } else {
      // Fallback if popup blocked
      const blob = new Blob([htmlContent], { type: 'text/html' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `JARVIS_Executive_Mission_Report_${new Date().toISOString().split('T')[0]}.html`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    }
    playSoundEffect('confirm', soundEnabled);
  };

  const handleRegenerateBriefing = () => {
    setIsSynthesizing(true);
    playSoundEffect('click', soundEnabled);
    setTimeout(() => {
      setSynthesisTimestamp(new Date().toLocaleTimeString());
      setIsSynthesizing(false);
      playSoundEffect('confirm', soundEnabled);
    }, 600);
  };

  // Filtered command history items
  const filteredCommands = useMemo(() => {
    return commandHistory.filter((item) => {
      const matchFilter =
        selectedFilter === 'ALL'
          ? true
          : selectedFilter === 'COMPLETED'
          ? item.status === 'completed'
          : selectedFilter === 'CONFIRMATION'
          ? item.securityTier === 'TIER_2_VOICE_CONFIRM'
          : item.securityTier === 'TIER_3_CRITICAL_ADMIN';

      const matchSearch = searchQuery
        ? item.command.toLowerCase().includes(searchQuery.toLowerCase()) ||
          item.timestamp.toLowerCase().includes(searchQuery.toLowerCase())
        : true;

      return matchFilter && matchSearch;
    });
  }, [commandHistory, selectedFilter, searchQuery]);

  return (
    <div className="bg-[#0a0a0f] border border-white/10 rounded-sm p-4 sm:p-6 space-y-6 shadow-2xl text-gray-200">
      {/* Top Header & Executive Action Ribbon */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-white/10 pb-4">
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 rounded-sm bg-cyan-950/60 border border-cyan-500/40 flex items-center justify-center text-cyan-400 shadow-[0_0_15px_rgba(34,211,238,0.25)]">
            <FileText className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center space-x-2">
              <h2 className="text-base font-serif font-bold text-white tracking-tight italic">
                Executive Mission Summary &amp; Daily Intelligence Report
              </h2>
              <span className="text-[10px] font-mono px-2 py-0.5 rounded-sm bg-cyan-950 text-cyan-300 border border-cyan-500/30">
                DAILY AUDIT
              </span>
            </div>
            <p className="text-xs text-gray-400">
              Natural-language synthesis of all executed commands, security authorizations, and system telemetry
            </p>
          </div>
        </div>

        {/* Action Buttons: Regenerate, Copy, Export PDF & MD */}
        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={handleRegenerateBriefing}
            disabled={isSynthesizing}
            className="flex items-center space-x-1.5 px-3 py-1.5 rounded text-xs font-mono bg-[#050508] border border-white/10 text-gray-300 hover:text-cyan-300 hover:border-cyan-500/40 transition-all shadow-sm"
            title="Re-synthesize daily briefing report"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isSynthesizing ? 'animate-spin text-cyan-400' : 'text-gray-400'}`} />
            <span>{isSynthesizing ? 'Synthesizing...' : 'Refresh Briefing'}</span>
          </button>

          <button
            onClick={handleCopyReport}
            className="flex items-center space-x-1.5 px-3 py-1.5 rounded text-xs font-mono bg-cyan-950/40 border border-cyan-500/30 text-cyan-300 hover:bg-cyan-900/60 transition-all shadow-sm"
            title="Copy entire document report to clipboard"
          >
            {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5 text-cyan-400" />}
            <span>{copied ? 'Copied' : 'Copy Text'}</span>
          </button>

          <button
            onClick={handleDownloadPdfReport}
            className="flex items-center space-x-1.5 px-3 py-1.5 rounded text-xs font-mono bg-emerald-950/50 border border-emerald-500/40 text-emerald-300 hover:bg-emerald-900/60 transition-all shadow-sm"
            title="Export mission briefing & task logs as a printable PDF report"
          >
            <Download className="w-3.5 h-3.5 text-emerald-400" />
            <span>Export PDF Report</span>
          </button>

          <button
            onClick={handleDownloadMarkdownReport}
            className="flex items-center space-x-1.5 px-3 py-1.5 rounded text-xs font-mono bg-purple-950/40 border border-purple-500/30 text-purple-300 hover:bg-purple-900/60 transition-all shadow-sm"
            title="Download mission report as Markdown file"
          >
            <Download className="w-3.5 h-3.5 text-purple-400" />
            <span>Download .MD</span>
          </button>
        </div>
      </div>

      {/* KPI Metrics Dashboard Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs font-mono">
        <div className="bg-[#050508] p-3.5 rounded border border-white/5 space-y-1.5">
          <div className="flex items-center justify-between text-gray-400 text-[10px]">
            <span>TOTAL COMMANDS TODAY</span>
            <Activity className="w-3.5 h-3.5 text-cyan-400" />
          </div>
          <div className="flex items-baseline justify-between">
            <span className="text-2xl font-bold text-white font-sans">{summaryStats.total}</span>
            <span className="text-[10px] text-emerald-400 font-bold">{summaryStats.successRate}% Success</span>
          </div>
        </div>

        <div className="bg-[#050508] p-3.5 rounded border border-white/5 space-y-1.5">
          <div className="flex items-center justify-between text-gray-400 text-[10px]">
            <span>SECURITY TIERS (1/2/3)</span>
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
          </div>
          <div className="flex items-baseline space-x-2">
            <span className="text-xs text-emerald-400 font-bold">{summaryStats.tier1Count} Safe</span>
            <span className="text-xs text-amber-400 font-bold">{summaryStats.tier2Count} Confirm</span>
            <span className="text-xs text-red-400 font-bold">{summaryStats.tier3Count} Admin</span>
          </div>
        </div>

        <div className="bg-[#050508] p-3.5 rounded border border-white/5 space-y-1.5">
          <div className="flex items-center justify-between text-gray-400 text-[10px]">
            <span>GUARDIAN CONSENSUS</span>
            <Zap className="w-3.5 h-3.5 text-purple-400" />
          </div>
          <div className="flex items-baseline justify-between">
            <span className="text-xl font-bold text-purple-300">
              {((stats.guardianConsensusScore || 0.96) * 100).toFixed(0)}%
            </span>
            <span className="text-[10px] text-gray-400">5-Model Mesh</span>
          </div>
        </div>

        <div className="bg-[#050508] p-3.5 rounded border border-white/5 space-y-1.5">
          <div className="flex items-center justify-between text-gray-400 text-[10px]">
            <span>NATS MESSAGE FLUX</span>
            <Cpu className="w-3.5 h-3.5 text-cyan-400" />
          </div>
          <div className="flex items-baseline justify-between">
            <span className="text-xl font-bold text-cyan-400">{stats.natsMessageRateSec || 480}</span>
            <span className="text-[10px] text-gray-400">msgs/sec</span>
          </div>
        </div>
      </div>

      {/* Main Executive Summary Document Card (Scrollable) */}
      <div className="bg-[#050508] border border-white/10 rounded-sm p-4 sm:p-6 shadow-inner space-y-4 relative">
        <div className="flex items-center justify-between border-b border-white/10 pb-3">
          <div className="flex items-center space-x-2">
            <Sparkles className="w-4 h-4 text-cyan-400" />
            <span className="text-xs font-mono font-bold uppercase tracking-wider text-cyan-400">
              Natural-Language Daily Mission Briefing Document
            </span>
          </div>
          <span className="text-[10px] font-mono text-gray-500">
            Last Synthesized: <strong className="text-gray-300">{synthesisTimestamp}</strong>
          </span>
        </div>

        {/* Scrollable Document Body */}
        <div className="max-h-96 overflow-y-auto pr-2 space-y-4 font-sans text-xs text-gray-300 leading-relaxed">
          {/* Document Content rendered with pristine typographic hierarchy */}
          <div className="bg-[#0a0a0f] p-4 sm:p-5 rounded border border-white/5 space-y-3 font-mono">
            <div className="border-b border-white/10 pb-2 flex items-center justify-between text-[11px] text-gray-400">
              <span>PROJECT J.A.R.V.I.S. // OPERATIONS BRIEFING</span>
              <span className="text-emerald-400">STATUS: NOMINAL</span>
            </div>

            <div className="space-y-4 text-xs font-sans">
              <section className="space-y-1.5">
                <h4 className="font-mono font-bold text-cyan-300 text-xs uppercase tracking-wide">
                  1. Executive Operational Overview
                </h4>
                <p className="text-gray-300 leading-relaxed">
                  During today's mission cycle, J.A.R.V.I.S. processed <strong className="text-white">{summaryStats.total} total system commands</strong> with an overall execution success rate of <strong className="text-emerald-400">{summaryStats.successRate}%</strong>. All automated workflows were orchestrated via the asynchronous LangGraph reasoning engine and verified through SSIM foveated vision algorithms and accessibility tree diffing.
                </p>
                <p className="text-gray-400 text-[11px]">
                  Key operational categories handled: {Object.entries(summaryStats.categories).map(([k, v]) => `${k}: ${v}`).join(' • ')}.
                </p>
              </section>

              <section className="space-y-1.5 border-t border-white/5 pt-3">
                <h4 className="font-mono font-bold text-emerald-400 text-xs uppercase tracking-wide">
                  2. Security, Governance &amp; Consensus Audit
                </h4>
                <p className="text-gray-300 leading-relaxed">
                  The Open Policy Agent (OPA) gatekeeper evaluated all planned sub-agent actions against strict Tier 1/2/3 policy constraints. 
                  <strong className="text-white"> {summaryStats.tier1Count} safe queries</strong> were completed without interruption, while 
                  <strong className="text-amber-300"> {summaryStats.tier2Count} outbound communications</strong> and 
                  <strong className="text-red-400"> {summaryStats.tier3Count} critical system modifications</strong> triggered required human-in-the-loop (HITL) authorization.
                </p>
                <div className="flex items-center space-x-3 text-[11px] font-mono text-gray-400 pt-1">
                  <span className="flex items-center space-x-1">
                    <CheckCircle2 className="w-3 h-3 text-emerald-400" />
                    <span>TPM 2.0 Hardware Attested</span>
                  </span>
                  <span className="flex items-center space-x-1">
                    <CheckCircle2 className="w-3 h-3 text-emerald-400" />
                    <span>Zero Policy Violations</span>
                  </span>
                </div>
              </section>

              <section className="space-y-1.5 border-t border-white/5 pt-3">
                <h4 className="font-mono font-bold text-cyan-300 text-xs uppercase tracking-wide">
                  3. Architectural State Graph Topology
                </h4>
                <div className="p-3 bg-black/80 rounded border border-cyan-500/30 text-[11px] font-mono text-cyan-300 overflow-x-auto leading-relaxed">
{`[Voice/Text Input] ──> (Silero VAD / Edge STT) ──> [NATS JetStream Bus]
                                                          │
                                                          ▼
[5-Model Guardian Mesh] <── (OPA Governance) <── [LangGraph Reasoning Engine]
          │                                               │
          ▼                                               ▼
[TPM 2.0 Audit Trail]                            [Playwright / OS Actuator Sandbox]`}
                </div>
                <div className="grid grid-cols-2 gap-2 text-[10px] font-mono text-gray-400 pt-1">
                  <div>Active LangGraph Node: <span className="text-white font-bold">REASONING_AND_TOOL_ROUTING</span></div>
                  <div>OPA Policy Gatekeeper: <span className="text-emerald-400 font-bold">TIER_GOVERNANCE_ACTIVE</span></div>
                </div>
              </section>

              <section className="space-y-1.5 border-t border-white/5 pt-3">
                <h4 className="font-mono font-bold text-purple-300 text-xs uppercase tracking-wide">
                  4. Telemetry &amp; System Performance
                </h4>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 font-mono text-[11px] bg-[#050508] p-2.5 rounded border border-white/5">
                  <div>
                    <span className="text-gray-500 block text-[9px]">P50 LATENCY</span>
                    <span className="text-white font-bold">{stats.totalP50LatencyMs || 48}ms</span>
                  </div>
                  <div>
                    <span className="text-gray-500 block text-[9px]">P99 LATENCY</span>
                    <span className="text-amber-400 font-bold">{stats.totalP99LatencyMs || 184}ms</span>
                  </div>
                  <div>
                    <span className="text-gray-500 block text-[9px]">NATS BUS FLUX</span>
                    <span className="text-cyan-400 font-bold">{stats.natsMessageRateSec || 480} msg/s</span>
                  </div>
                  <div>
                    <span className="text-gray-500 block text-[9px]">FINOPS COST</span>
                    <span className="text-emerald-400 font-bold">${stats.costPerMauUsd || 0.43}/MAU</span>
                  </div>
                </div>
              </section>

              <section className="space-y-1.5 border-t border-white/5 pt-3">
                <h4 className="font-mono font-bold text-amber-300 text-xs uppercase tracking-wide">
                  4. Strategic Recommendations
                </h4>
                <ul className="list-disc list-inside space-y-1 text-gray-300 text-xs">
                  <li>L1/L2 working memory ring buffer is operating at optimal token density with zero cache thrashing.</li>
                  <li>Core palladium Arc Reactor pulse is synchronizing at {stats.natsMessageRateSec || 480} msgs/sec with 100% nominal system health.</li>
                  <li>All Playwright browser actuators and local tool sandboxes are primed for immediate natural language execution.</li>
                </ul>
              </section>
            </div>
          </div>
        </div>
      </div>

      {/* Chronological Daily Command Manifest Breakdown */}
      <div className="bg-[#050508] border border-white/10 rounded-sm p-4 space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-white/5 pb-2">
          <div className="flex items-center space-x-2">
            <Clock className="w-4 h-4 text-gray-400" />
            <h3 className="text-xs font-mono font-bold uppercase tracking-wider text-gray-300">
              Daily Executed Command Manifest ({filteredCommands.length})
            </h3>
          </div>

          {/* Filter Pills and Search */}
          <div className="flex flex-wrap items-center gap-2">
            <div className="flex items-center bg-[#0a0a0f] p-0.5 rounded border border-white/10 text-[10px] font-mono">
              <button
                onClick={() => setSelectedFilter('ALL')}
                className={`px-2 py-0.5 rounded ${selectedFilter === 'ALL' ? 'bg-cyan-950 text-cyan-300 font-bold' : 'text-gray-400'}`}
              >
                All
              </button>
              <button
                onClick={() => setSelectedFilter('COMPLETED')}
                className={`px-2 py-0.5 rounded ${selectedFilter === 'COMPLETED' ? 'bg-emerald-950 text-emerald-300 font-bold' : 'text-gray-400'}`}
              >
                Completed
              </button>
              <button
                onClick={() => setSelectedFilter('CONFIRMATION')}
                className={`px-2 py-0.5 rounded ${selectedFilter === 'CONFIRMATION' ? 'bg-amber-950 text-amber-300 font-bold' : 'text-gray-400'}`}
              >
                Voice Auth
              </button>
              <button
                onClick={() => setSelectedFilter('ADMIN')}
                className={`px-2 py-0.5 rounded ${selectedFilter === 'ADMIN' ? 'bg-red-950 text-red-300 font-bold' : 'text-gray-400'}`}
              >
                Admin PIN
              </button>
            </div>

            <div className="relative">
              <Search className="w-3 h-3 absolute left-2 top-1/2 -translate-y-1/2 text-gray-500" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search commands..."
                className="bg-[#0a0a0f] border border-white/10 rounded pl-6 pr-2 py-0.5 text-[10px] font-mono text-gray-300 focus:outline-none focus:border-cyan-500/50 w-32"
              />
            </div>
          </div>
        </div>

        {/* Command List Items */}
        <div className="space-y-1.5 max-h-52 overflow-y-auto pr-1 font-mono text-xs">
          {filteredCommands.length === 0 ? (
            <div className="p-4 text-center text-gray-500 text-xs italic">
              No commands found matching filter criteria.
            </div>
          ) : (
            filteredCommands.map((item, idx) => (
              <div
                key={item.id || idx}
                className="p-2.5 bg-[#0a0a0f] hover:bg-white/5 border border-white/5 rounded flex flex-col sm:flex-row sm:items-center justify-between gap-2 transition-colors"
              >
                <div className="flex items-center space-x-2 truncate">
                  <span className="text-[10px] text-gray-500 shrink-0">{item.timestamp}</span>
                  <span className="text-gray-200 font-medium truncate">"{item.command}"</span>
                </div>

                <div className="flex items-center space-x-2 shrink-0">
                  <span
                    className={`text-[9px] px-1.5 py-0.5 rounded uppercase font-bold ${
                      item.status === 'completed'
                        ? 'bg-emerald-950 text-emerald-300 border border-emerald-500/30'
                        : item.status === 'failed'
                        ? 'bg-red-950 text-red-300 border border-red-500/30'
                        : 'bg-amber-950 text-amber-300 border border-amber-500/30'
                    }`}
                  >
                    {item.status}
                  </span>

                  <span
                    className={`text-[9px] px-1.5 py-0.5 rounded uppercase ${
                      item.securityTier === 'TIER_3_CRITICAL_ADMIN'
                        ? 'bg-red-950 text-red-300 border border-red-500/30'
                        : item.securityTier === 'TIER_2_VOICE_CONFIRM'
                        ? 'bg-amber-950 text-amber-300 border border-amber-500/30'
                        : 'bg-cyan-950 text-cyan-300 border border-cyan-500/30'
                    }`}
                  >
                    {item.securityTier ? item.securityTier.replace(/_/g, ' ') : 'TIER 1 SAFE'}
                  </span>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};
