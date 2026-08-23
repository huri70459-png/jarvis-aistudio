import React, { useState } from 'react';
import { UserMacro, SecurityTierLevel } from '../types';
import { playSoundEffect } from '../utils/soundEffects';
import {
  Zap,
  Activity,
  Shield,
  Globe,
  Trash,
  Cpu,
  Layers,
  Sparkles,
  Terminal,
  Play,
  Star,
  Plus,
  Search,
  CheckCircle2,
  AlertTriangle,
  RotateCcw,
  Download,
  Upload,
  ChevronDown,
  ChevronUp,
  Flame,
  Clock,
  Settings2,
  X,
  Copy,
  Check
} from 'lucide-react';

interface MacrosDrawerTabProps {
  macros: UserMacro[];
  onExecuteMacro: (macro: UserMacro) => void;
  onSaveMacro: (macro: UserMacro) => void;
  onDeleteMacro: (id: string) => void;
  onToggleFavorite: (id: string) => void;
  onResetDefaultMacros: () => void;
  soundEnabled: boolean;
  isProcessing?: boolean;
}

export const INITIAL_DEFAULT_MACROS: UserMacro[] = [
  {
    id: 'macro_sys_check',
    title: 'Perform Full System Diagnostic',
    description: 'Executes comprehensive health check across CPU, Memory Heap, NATS JetStream bus, and TPM 2.0 attestation.',
    category: 'DIAGNOSTIC',
    primaryCommand: 'Jarvis, run system diagnostics and check server memory.',
    steps: [
      'Query CPU & V8 Memory Heap status',
      'Ping NATS JetStream distributed event bus',
      'Validate TPM 2.0 PCR0-7 hardware attestation hash'
    ],
    securityTier: 'TIER_1_SAFE',
    icon: 'Cpu',
    color: 'cyan',
    isFavorite: true,
    isCustom: false,
    executionCount: 14
  },
  {
    id: 'macro_web_research',
    title: 'Deep Web Autonomous Research',
    description: 'Launches headless Playwright browser to research papers on Autonomous Microkernel AI Agents and summarize insights.',
    category: 'RESEARCH',
    primaryCommand: 'Search latest advancements in Autonomous Microkernel AI Agents and summarize key findings',
    steps: [
      'Launch Playwright headless browser instance',
      'Scrape arXiv & IEEE research papers on multi-agent consensus',
      'Synthesize executive abstract with citation references'
    ],
    securityTier: 'TIER_1_SAFE',
    icon: 'Globe',
    color: 'purple',
    isFavorite: true,
    isCustom: false,
    executionCount: 9
  },
  {
    id: 'macro_exec_briefing',
    title: 'Executive Morning Briefing & Summary',
    description: 'Aggregates P50/P99 latency metrics, budget guardrails ($0.43/MAU), and compiles a live voice status report.',
    category: 'AUTOMATION',
    primaryCommand: 'Jarvis, generate executive morning briefing and system status report.',
    steps: [
      'Collect real-time OTel P50 and P99 latency bounds',
      'Calculate current cost-per-intent via Infracost model',
      'Synthesize natural language executive dispatch'
    ],
    securityTier: 'TIER_1_SAFE',
    icon: 'Sparkles',
    color: 'emerald',
    isFavorite: true,
    isCustom: false,
    executionCount: 22
  },
  {
    id: 'macro_storage_cleanup',
    title: 'Sandbox Storage Cleanup & Memory Trim',
    description: 'Purges temporary audit logs, cleans Docker scratch disks, and trims inactive sub-agent worker threads.',
    category: 'MAINTENANCE',
    primaryCommand: 'Execute root cleanup: rm -rf /var/log/audit/staging_temp and trim worker memory',
    steps: [
      'Enforce Tier 3 Administrator authorization check',
      'Scrub ephemeral sandbox staging volumes',
      'Force garbage collection on idle worker threads'
    ],
    securityTier: 'TIER_3_CRITICAL_ADMIN',
    icon: 'Trash',
    color: 'amber',
    isFavorite: false,
    isCustom: false,
    executionCount: 5
  },
  {
    id: 'macro_security_lockdown',
    title: 'Zero-Trust Security Mesh Lockdown',
    description: 'Initiates 3-of-5 Guardian Consensus evaluation, verifies SPIFFE/SPIRE certificates, and enforces OPA strict filtering.',
    category: 'SECURITY',
    primaryCommand: 'Enforce Tier 3 security mesh lockdown and verify TPM 2.0 PCR attestation across all nodes',
    steps: [
      'Trigger 3-of-5 Guardian multi-model consensus vote',
      'Rotate mTLS SPIFFE/SPIRE service mesh certificates',
      'Lock down Linux Seccomp-BPF kernel syscall filters'
    ],
    securityTier: 'TIER_3_CRITICAL_ADMIN',
    icon: 'Shield',
    color: 'rose',
    isFavorite: false,
    isCustom: false,
    executionCount: 8
  },
  {
    id: 'macro_latency_benchmark',
    title: 'Benchmark Cognitive & Actuator Throughput',
    description: 'Stress-tests edge OpenWakeWord TTFB, ONNX 7B Router Pareto classification, and Playwright SSIM diff accuracy.',
    category: 'DIAGNOSTIC',
    primaryCommand: 'Jarvis, benchmark voice pipeline latency, LangGraph FSM transitions, and tool-calling throughput.',
    steps: [
      'Inject 1,000 synthetic wake word audio frames',
      'Measure ONNX 7B QLoRA inference latency (<8ms)',
      'Benchmark Playwright red-bounding box SSIM diff score'
    ],
    securityTier: 'TIER_1_SAFE',
    icon: 'Activity',
    color: 'cyan',
    isFavorite: false,
    isCustom: false,
    executionCount: 11
  }
];

export const MacrosDrawerTab: React.FC<MacrosDrawerTabProps> = ({
  macros,
  onExecuteMacro,
  onSaveMacro,
  onDeleteMacro,
  onToggleFavorite,
  onResetDefaultMacros,
  soundEnabled,
  isProcessing = false
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('ALL');
  const [expandedMacroId, setExpandedMacroId] = useState<string | null>(null);
  const [executingMacroId, setExecutingMacroId] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  // Modal State for Creating / Editing Macro
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingMacro, setEditingMacro] = useState<UserMacro | null>(null);

  // Form fields
  const [formTitle, setFormTitle] = useState('');
  const [formDescription, setFormDescription] = useState('');
  const [formCategory, setFormCategory] = useState<UserMacro['category']>('DIAGNOSTIC');
  const [formPrimaryCommand, setFormPrimaryCommand] = useState('');
  const [formSteps, setFormSteps] = useState<string[]>(['']);
  const [formSecurityTier, setFormSecurityTier] = useState<SecurityTierLevel>('TIER_1_SAFE');
  const [formColor, setFormColor] = useState<UserMacro['color']>('cyan');
  const [formIcon, setFormIcon] = useState<UserMacro['icon']>('Zap');

  // Filtered macros
  const filteredMacros = macros.filter((macro) => {
    const matchesSearch =
      macro.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      macro.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
      macro.primaryCommand.toLowerCase().includes(searchQuery.toLowerCase());

    if (!matchesSearch) return false;

    if (selectedCategory === 'ALL') return true;
    if (selectedCategory === 'FAVORITES') return macro.isFavorite;
    return macro.category === selectedCategory;
  });

  const handleOpenCreateModal = () => {
    playSoundEffect('click', soundEnabled);
    setEditingMacro(null);
    setFormTitle('');
    setFormDescription('');
    setFormCategory('AUTOMATION');
    setFormPrimaryCommand('');
    setFormSteps(['Step 1: Initialize autonomous sub-agent', 'Step 2: Execute command pipeline']);
    setFormSecurityTier('TIER_1_SAFE');
    setFormColor('cyan');
    setFormIcon('Zap');
    setIsModalOpen(true);
  };

  const handleOpenEditModal = (macro: UserMacro) => {
    playSoundEffect('click', soundEnabled);
    setEditingMacro(macro);
    setFormTitle(macro.title);
    setFormDescription(macro.description);
    setFormCategory(macro.category);
    setFormPrimaryCommand(macro.primaryCommand);
    setFormSteps(macro.steps.length > 0 ? [...macro.steps] : ['']);
    setFormSecurityTier(macro.securityTier);
    setFormColor(macro.color);
    setFormIcon(macro.icon);
    setIsModalOpen(true);
  };

  const handleSaveModal = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formTitle.trim() || !formPrimaryCommand.trim()) return;

    const cleanedSteps = formSteps.filter((s) => s.trim().length > 0);

    const macroToSave: UserMacro = {
      id: editingMacro ? editingMacro.id : `macro_custom_${Date.now()}`,
      title: formTitle.trim(),
      description: formDescription.trim() || 'Custom multi-step workflow macro.',
      category: formCategory,
      primaryCommand: formPrimaryCommand.trim(),
      steps: cleanedSteps.length > 0 ? cleanedSteps : [formPrimaryCommand.trim()],
      securityTier: formSecurityTier,
      icon: formIcon,
      color: formColor,
      isFavorite: editingMacro ? editingMacro.isFavorite : false,
      isCustom: editingMacro ? editingMacro.isCustom ?? true : true,
      executionCount: editingMacro ? editingMacro.executionCount ?? 0 : 0
    };

    playSoundEffect('confirm', soundEnabled);
    onSaveMacro(macroToSave);
    setIsModalOpen(false);
  };

  const handleExecute = (macro: UserMacro) => {
    playSoundEffect('macro_execute', soundEnabled);
    setExecutingMacroId(macro.id);
    onExecuteMacro(macro);
    setTimeout(() => {
      setExecutingMacroId(null);
    }, 2000);
  };

  const handleCopyCommand = (macro: UserMacro) => {
    navigator.clipboard.writeText(macro.primaryCommand);
    setCopiedId(macro.id);
    playSoundEffect('click', soundEnabled);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const handleExportJSON = () => {
    const dataStr = 'data:text/json;charset=utf-8,' + encodeURIComponent(JSON.stringify(macros, null, 2));
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute('href', dataStr);
    downloadAnchor.setAttribute('download', `jarvis_macros_export_${Date.now()}.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
    playSoundEffect('confirm', soundEnabled);
  };

  // Helper for rendering icons
  const renderMacroIcon = (iconName: UserMacro['icon'], className: string) => {
    switch (iconName) {
      case 'Cpu':
        return <Cpu className={className} />;
      case 'Globe':
        return <Globe className={className} />;
      case 'Sparkles':
        return <Sparkles className={className} />;
      case 'Trash':
        return <Trash className={className} />;
      case 'Shield':
        return <Shield className={className} />;
      case 'Activity':
        return <Activity className={className} />;
      case 'Layers':
        return <Layers className={className} />;
      case 'Terminal':
        return <Terminal className={className} />;
      case 'Zap':
      default:
        return <Zap className={className} />;
    }
  };

  const getColorClasses = (color: UserMacro['color']) => {
    switch (color) {
      case 'purple':
        return {
          badge: 'bg-purple-950/80 text-purple-300 border-purple-500/40',
          border: 'border-purple-500/30 hover:border-purple-400',
          bgGlow: 'hover:shadow-[0_0_20px_rgba(168,85,247,0.2)]',
          iconText: 'text-purple-400',
          button: 'bg-purple-600 hover:bg-purple-500 text-white shadow-[0_0_15px_rgba(168,85,247,0.4)]'
        };
      case 'emerald':
        return {
          badge: 'bg-emerald-950/80 text-emerald-300 border-emerald-500/40',
          border: 'border-emerald-500/30 hover:border-emerald-400',
          bgGlow: 'hover:shadow-[0_0_20px_rgba(16,185,129,0.2)]',
          iconText: 'text-emerald-400',
          button: 'bg-emerald-600 hover:bg-emerald-500 text-white shadow-[0_0_15px_rgba(16,185,129,0.4)]'
        };
      case 'amber':
        return {
          badge: 'bg-amber-950/80 text-amber-300 border-amber-500/40',
          border: 'border-amber-500/30 hover:border-amber-400',
          bgGlow: 'hover:shadow-[0_0_20px_rgba(245,158,11,0.2)]',
          iconText: 'text-amber-400',
          button: 'bg-amber-600 hover:bg-amber-500 text-white shadow-[0_0_15px_rgba(245,158,11,0.4)]'
        };
      case 'rose':
        return {
          badge: 'bg-rose-950/80 text-rose-300 border-rose-500/40',
          border: 'border-rose-500/30 hover:border-rose-400',
          bgGlow: 'hover:shadow-[0_0_20px_rgba(244,63,94,0.2)]',
          iconText: 'text-rose-400',
          button: 'bg-rose-600 hover:bg-rose-500 text-white shadow-[0_0_15px_rgba(244,63,94,0.4)]'
        };
      case 'cyan':
      default:
        return {
          badge: 'bg-cyan-950/80 text-cyan-300 border-cyan-500/40',
          border: 'border-cyan-500/30 hover:border-cyan-400',
          bgGlow: 'hover:shadow-[0_0_20px_rgba(34,211,238,0.2)]',
          iconText: 'text-cyan-400',
          button: 'bg-cyan-600 hover:bg-cyan-500 text-white shadow-[0_0_15px_rgba(34,211,238,0.4)]'
        };
    }
  };

  return (
    <div className="space-y-5 font-mono text-xs">
      {/* Header Info & Action Controls */}
      <div className="bg-[#0a0a0f] border border-white/10 rounded-sm p-4 space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-white/5 pb-3">
          <div className="flex items-center space-x-2">
            <Zap className="w-4 h-4 text-cyan-400 animate-pulse" />
            <h3 className="text-sm font-bold uppercase tracking-wider text-white">
              Multi-Step Command Macros
            </h3>
            <span className="text-[10px] bg-cyan-950 text-cyan-300 border border-cyan-500/30 px-2 py-0.5 rounded-full">
              {macros.length} Loaded
            </span>
          </div>

          <div className="flex items-center space-x-2">
            <button
              onClick={handleOpenCreateModal}
              className="flex items-center space-x-1.5 px-3 py-1.5 rounded-sm bg-cyan-600 hover:bg-cyan-500 text-white font-bold transition-all shadow-[0_0_15px_rgba(34,211,238,0.3)] hover:scale-105 active:scale-95"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>New Macro</span>
            </button>

            <button
              onClick={handleExportJSON}
              title="Export Macros as JSON"
              className="p-1.5 bg-[#050508] border border-white/10 hover:border-white/30 text-gray-400 hover:text-white rounded-sm transition-all"
            >
              <Download className="w-3.5 h-3.5" />
            </button>

            <button
              onClick={() => {
                if (window.confirm('Reset all macros back to default factory presets?')) {
                  onResetDefaultMacros();
                  playSoundEffect('confirm', soundEnabled);
                }
              }}
              title="Reset to Factory Presets"
              className="p-1.5 bg-[#050508] border border-white/10 hover:border-amber-500/40 text-gray-400 hover:text-amber-300 rounded-sm transition-all"
            >
              <RotateCcw className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        <p className="text-[11px] text-gray-400 font-sans leading-relaxed">
          Execute sequenced autonomous workflows with one click. Macros chain together perception, 3-of-5 consensus verification, OPA security enforcement, and sandboxed tool-calling.
        </p>

        {/* Search Bar & Category Filter Pills */}
        <div className="space-y-2 pt-1">
          <div className="relative">
            <Search className="w-3.5 h-3.5 text-gray-500 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search macros by title, keyword, or action prompt..."
              className="w-full bg-[#050508] border border-white/10 rounded-sm pl-8 pr-8 py-1.5 text-xs text-white placeholder-gray-500 focus:outline-none focus:border-cyan-400 transition-colors"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-gray-500 hover:text-white text-xs"
              >
                ✕
              </button>
            )}
          </div>

          {/* Category Filter Pills */}
          <div className="flex flex-wrap items-center gap-1.5">
            {[
              { id: 'ALL', label: 'All Macros' },
              { id: 'FAVORITES', label: '⭐ Favorites' },
              { id: 'DIAGNOSTIC', label: '⚡ Diagnostic' },
              { id: 'RESEARCH', label: '🌐 Research' },
              { id: 'AUTOMATION', label: '🤖 Automation' },
              { id: 'SECURITY', label: '🛡️ Security' },
              { id: 'MAINTENANCE', label: '🧹 Maintenance' },
              { id: 'CUSTOM', label: '✨ Custom' }
            ].map((cat) => (
              <button
                key={cat.id}
                onClick={() => {
                  playSoundEffect('click', soundEnabled);
                  setSelectedCategory(cat.id);
                }}
                className={`px-2.5 py-1 rounded-sm text-[10px] transition-all ${
                  selectedCategory === cat.id
                    ? 'bg-cyan-950 text-cyan-300 border border-cyan-500/50 font-bold shadow-[0_0_8px_rgba(34,211,238,0.2)]'
                    : 'bg-[#050508] text-gray-400 border border-white/5 hover:text-white hover:border-white/20'
                }`}
              >
                {cat.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* List of Macro Cards */}
      <div className="space-y-3">
        {filteredMacros.length === 0 ? (
          <div className="bg-[#0a0a0f] border border-dashed border-white/10 rounded-sm p-8 text-center space-y-3">
            <Zap className="w-8 h-8 text-gray-600 mx-auto" />
            <p className="text-gray-400 text-xs">No macros matched the selected criteria.</p>
            <button
              onClick={() => {
                setSearchQuery('');
                setSelectedCategory('ALL');
              }}
              className="text-cyan-400 underline text-xs hover:text-cyan-300"
            >
              Clear search and show all macros
            </button>
          </div>
        ) : (
          filteredMacros.map((macro) => {
            const styles = getColorClasses(macro.color);
            const isExpanded = expandedMacroId === macro.id;
            const isRunning = executingMacroId === macro.id;

            return (
              <div
                key={macro.id}
                className={`bg-[#0a0a0f] border rounded-sm p-4 transition-all duration-200 ${styles.border} ${styles.bgGlow} ${
                  isRunning ? 'ring-2 ring-cyan-400 bg-cyan-950/20' : ''
                }`}
              >
                {/* Card Header Row */}
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-start space-x-3">
                    <div className={`p-2 rounded-sm bg-[#050508] border border-white/10 shrink-0 ${styles.iconText}`}>
                      {renderMacroIcon(macro.icon, 'w-4 h-4')}
                    </div>

                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="text-white font-bold text-xs tracking-tight">
                          {macro.title}
                        </span>

                        {/* Security Tier Badge */}
                        <span
                          className={`text-[9px] px-1.5 py-0.2 rounded-sm uppercase font-bold border ${
                            macro.securityTier === 'TIER_3_CRITICAL_ADMIN'
                              ? 'bg-red-950 text-red-300 border-red-500/40'
                              : macro.securityTier === 'TIER_2_VOICE_CONFIRM'
                              ? 'bg-amber-950 text-amber-300 border-amber-500/40'
                              : 'bg-emerald-950 text-emerald-300 border-emerald-500/40'
                          }`}
                        >
                          {macro.securityTier.replace(/_/g, ' ')}
                        </span>

                        {/* Category badge */}
                        <span className={`text-[9px] px-1.5 py-0.2 rounded-sm uppercase border ${styles.badge}`}>
                          {macro.category}
                        </span>

                        {macro.isCustom && (
                          <span className="text-[9px] px-1.5 py-0.2 rounded-sm bg-purple-950 text-purple-300 border border-purple-500/40">
                            Custom
                          </span>
                        )}
                      </div>

                      <p className="text-[11px] text-gray-400 font-sans leading-relaxed">
                        {macro.description}
                      </p>
                    </div>
                  </div>

                  {/* Top Right Favorite & Edit Actions */}
                  <div className="flex items-center space-x-1 shrink-0">
                    <button
                      onClick={() => onToggleFavorite(macro.id)}
                      title={macro.isFavorite ? 'Remove from favorites' : 'Add to favorites'}
                      className={`p-1.5 rounded transition-colors ${
                        macro.isFavorite ? 'text-amber-400 hover:text-amber-300' : 'text-gray-600 hover:text-gray-300'
                      }`}
                    >
                      <Star className={`w-3.5 h-3.5 ${macro.isFavorite ? 'fill-amber-400' : ''}`} />
                    </button>

                    {macro.isCustom && (
                      <>
                        <button
                          onClick={() => handleOpenEditModal(macro)}
                          title="Edit Custom Macro"
                          className="p-1.5 text-gray-500 hover:text-white transition-colors"
                        >
                          <Settings2 className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => {
                            if (window.confirm(`Delete custom macro "${macro.title}"?`)) {
                              onDeleteMacro(macro.id);
                              playSoundEffect('deny', soundEnabled);
                            }
                          }}
                          title="Delete Macro"
                          className="p-1.5 text-gray-500 hover:text-red-400 transition-colors"
                        >
                          <Trash className="w-3.5 h-3.5" />
                        </button>
                      </>
                    )}
                  </div>
                </div>

                {/* Primary Execution Command Banner */}
                <div className="mt-3 bg-[#050508] border border-white/5 rounded-sm p-2.5 flex items-center justify-between gap-2">
                  <div className="flex items-center space-x-2 overflow-hidden">
                    <Terminal className="w-3.5 h-3.5 text-gray-500 shrink-0" />
                    <span className="text-[11px] text-gray-300 font-mono truncate select-all">
                      {macro.primaryCommand}
                    </span>
                  </div>

                  <div className="flex items-center space-x-1 shrink-0">
                    <button
                      onClick={() => handleCopyCommand(macro)}
                      title="Copy command to clipboard"
                      className="p-1 text-gray-500 hover:text-gray-300 transition-colors"
                    >
                      {copiedId === macro.id ? (
                        <Check className="w-3.5 h-3.5 text-emerald-400" />
                      ) : (
                        <Copy className="w-3.5 h-3.5" />
                      )}
                    </button>

                    {/* Quick Run Macro Button */}
                    <button
                      onClick={() => handleExecute(macro)}
                      disabled={isProcessing}
                      className={`flex items-center space-x-1.5 px-3 py-1 rounded-sm text-xs font-bold transition-all ${
                        isRunning
                          ? 'bg-cyan-500 text-black animate-pulse'
                          : `${styles.button} hover:scale-105 active:scale-95`
                      } ${isProcessing ? 'opacity-50 cursor-not-allowed' : ''}`}
                    >
                      <Play className="w-3 h-3 fill-current" />
                      <span>{isRunning ? 'Running...' : 'Run Macro'}</span>
                    </button>
                  </div>
                </div>

                {/* Multi-step Sub-tasks Sequence */}
                {macro.steps && macro.steps.length > 0 && (
                  <div className="mt-2.5 pt-2 border-t border-white/5 space-y-2">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-1.5 text-[10px] text-gray-400">
                        <Layers className="w-3 h-3 text-cyan-400" />
                        <span>Chained Steps: <strong className="text-white">{macro.steps.length}</strong></span>
                        {macro.executionCount !== undefined && macro.executionCount > 0 && (
                          <span className="text-gray-500 ml-2">
                            • Executed {macro.executionCount}x
                          </span>
                        )}
                      </div>

                      <button
                        onClick={() => {
                          setExpandedMacroId(isExpanded ? null : macro.id);
                          playSoundEffect('click', soundEnabled);
                        }}
                        className="text-[10px] text-cyan-400 hover:text-cyan-300 flex items-center space-x-1"
                      >
                        <span>{isExpanded ? 'Hide Steps' : 'Inspect Steps'}</span>
                        {isExpanded ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />}
                      </button>
                    </div>

                    {isExpanded && (
                      <div className="space-y-1.5 bg-[#050508] p-2.5 rounded-sm border border-white/5 animate-in fade-in duration-200">
                        {macro.steps.map((step, idx) => (
                          <div key={idx} className="flex items-start space-x-2 text-[11px] font-sans text-gray-300">
                            <span className="w-4 h-4 rounded bg-cyan-950 text-cyan-300 border border-cyan-500/40 text-[9px] font-mono flex items-center justify-center font-bold shrink-0 mt-0.5">
                              {idx + 1}
                            </span>
                            <span className="flex-1">{step}</span>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>

      {/* CREATE / EDIT MACRO MODAL */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-md p-4">
          <div className="bg-[#0a0a0f] border border-cyan-500/40 rounded-sm w-full max-w-lg p-6 shadow-2xl space-y-5 animate-in zoom-in-95 duration-200">
            <div className="flex items-center justify-between border-b border-white/10 pb-3">
              <div className="flex items-center space-x-2">
                <Zap className="w-4 h-4 text-cyan-400" />
                <h3 className="text-sm font-bold uppercase tracking-wider text-white">
                  {editingMacro ? 'Edit Custom Macro' : 'Create Quick-Access Macro'}
                </h3>
              </div>
              <button
                onClick={() => setIsModalOpen(false)}
                className="text-gray-400 hover:text-white p-1"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSaveModal} className="space-y-4 font-mono text-xs">
              {/* Macro Name */}
              <div className="space-y-1">
                <label className="text-gray-400 uppercase text-[10px] font-bold block">
                  Macro Title *
                </label>
                <input
                  type="text"
                  required
                  value={formTitle}
                  onChange={(e) => setFormTitle(e.target.value)}
                  placeholder="e.g. Morning Server Audit"
                  className="w-full bg-[#050508] border border-white/10 rounded-sm p-2 text-white focus:outline-none focus:border-cyan-400"
                />
              </div>

              {/* Description */}
              <div className="space-y-1">
                <label className="text-gray-400 uppercase text-[10px] font-bold block">
                  Description
                </label>
                <input
                  type="text"
                  value={formDescription}
                  onChange={(e) => setFormDescription(e.target.value)}
                  placeholder="e.g. Scans server health and reports memory usage."
                  className="w-full bg-[#050508] border border-white/10 rounded-sm p-2 text-white focus:outline-none focus:border-cyan-400 font-sans"
                />
              </div>

              {/* Primary Command Prompt */}
              <div className="space-y-1">
                <label className="text-cyan-400 uppercase text-[10px] font-bold block">
                  Primary Command Prompt (Sent to JARVIS) *
                </label>
                <textarea
                  required
                  rows={2}
                  value={formPrimaryCommand}
                  onChange={(e) => setFormPrimaryCommand(e.target.value)}
                  placeholder="e.g. Jarvis, run full system diagnostics and check server memory."
                  className="w-full bg-[#050508] border border-cyan-500/30 rounded-sm p-2 text-white focus:outline-none focus:border-cyan-400 leading-relaxed"
                />
              </div>

              {/* Multi-step Sub-tasks Editor */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <label className="text-gray-400 uppercase text-[10px] font-bold block">
                    Sequenced Sub-Steps ({formSteps.length})
                  </label>
                  <button
                    type="button"
                    onClick={() => setFormSteps([...formSteps, ''])}
                    className="text-[10px] text-cyan-400 hover:text-cyan-300 flex items-center space-x-1"
                  >
                    <Plus className="w-3 h-3" />
                    <span>Add Step</span>
                  </button>
                </div>

                <div className="space-y-1.5 max-h-32 overflow-y-auto pr-1">
                  {formSteps.map((step, idx) => (
                    <div key={idx} className="flex items-center space-x-2">
                      <span className="w-4 h-4 rounded bg-cyan-950 text-cyan-300 border border-cyan-500/40 text-[9px] flex items-center justify-center font-bold shrink-0">
                        {idx + 1}
                      </span>
                      <input
                        type="text"
                        value={step}
                        onChange={(e) => {
                          const updated = [...formSteps];
                          updated[idx] = e.target.value;
                          setFormSteps(updated);
                        }}
                        placeholder={`Sub-step ${idx + 1} description`}
                        className="flex-1 bg-[#050508] border border-white/10 rounded-sm px-2 py-1 text-xs text-white focus:outline-none focus:border-cyan-400"
                      />
                      {formSteps.length > 1 && (
                        <button
                          type="button"
                          onClick={() => {
                            const updated = formSteps.filter((_, i) => i !== idx);
                            setFormSteps(updated);
                          }}
                          className="text-gray-500 hover:text-red-400 p-1"
                        >
                          ✕
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              </div>

              {/* Category, Security Tier, and Color Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {/* Category */}
                <div className="space-y-1">
                  <label className="text-gray-400 uppercase text-[10px] font-bold block">
                    Category
                  </label>
                  <select
                    value={formCategory}
                    onChange={(e) => setFormCategory(e.target.value as UserMacro['category'])}
                    className="w-full bg-[#050508] border border-white/10 rounded-sm p-1.5 text-white focus:outline-none focus:border-cyan-400"
                  >
                    <option value="DIAGNOSTIC">Diagnostic</option>
                    <option value="RESEARCH">Research</option>
                    <option value="AUTOMATION">Automation</option>
                    <option value="SECURITY">Security</option>
                    <option value="MAINTENANCE">Maintenance</option>
                    <option value="CUSTOM">Custom</option>
                  </select>
                </div>

                {/* Security Tier */}
                <div className="space-y-1">
                  <label className="text-gray-400 uppercase text-[10px] font-bold block">
                    Security Tier
                  </label>
                  <select
                    value={formSecurityTier}
                    onChange={(e) => setFormSecurityTier(e.target.value as SecurityTierLevel)}
                    className="w-full bg-[#050508] border border-white/10 rounded-sm p-1.5 text-white focus:outline-none focus:border-cyan-400"
                  >
                    <option value="TIER_1_SAFE">Tier 1: Safe (Auto-approve)</option>
                    <option value="TIER_2_VOICE_CONFIRM">Tier 2: Voice Confirm</option>
                    <option value="TIER_3_CRITICAL_ADMIN">Tier 3: Admin PIN (Critical)</option>
                  </select>
                </div>

                {/* Color Accent */}
                <div className="space-y-1">
                  <label className="text-gray-400 uppercase text-[10px] font-bold block">
                    Accent Color
                  </label>
                  <select
                    value={formColor}
                    onChange={(e) => setFormColor(e.target.value as UserMacro['color'])}
                    className="w-full bg-[#050508] border border-white/10 rounded-sm p-1.5 text-white focus:outline-none focus:border-cyan-400"
                  >
                    <option value="cyan">Cyan Glow</option>
                    <option value="purple">Purple Glow</option>
                    <option value="emerald">Emerald Glow</option>
                    <option value="amber">Amber Glow</option>
                    <option value="rose">Rose Glow</option>
                  </select>
                </div>
              </div>

              {/* Modal Buttons */}
              <div className="flex items-center justify-end space-x-3 pt-3 border-t border-white/10">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-3 py-1.5 bg-[#050508] border border-white/10 text-gray-400 hover:text-white rounded-sm"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-1.5 bg-cyan-600 hover:bg-cyan-500 text-white font-bold rounded-sm shadow-[0_0_15px_rgba(34,211,238,0.3)] transition-all"
                >
                  {editingMacro ? 'Save Changes' : 'Save Macro'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
