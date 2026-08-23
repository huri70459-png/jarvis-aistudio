import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  X,
  BookOpen,
  Zap,
  Mic,
  ShieldCheck,
  Cpu,
  Database,
  Terminal,
  Activity,
  Search,
  Sparkles,
  Network,
  Users,
  Lock,
  Radio,
  FileText,
  ChevronRight,
  Code2,
  CheckCircle2,
  AlertTriangle,
  ArrowRight,
  Server
} from 'lucide-react';
import { JarvisSettings } from '../types';
import { playSoundEffect } from '../utils/soundEffects';

interface UserDeveloperGuideModalProps {
  isOpen: boolean;
  onClose: () => void;
  settings: JarvisSettings;
  soundEnabled: boolean;
}

type GuideTab = 'QUICK_START' | 'VOICE_COMMANDS' | 'ARCHITECTURE';

interface VoiceCommandRef {
  id: string;
  commandPattern: string;
  category: 'SYSTEM' | 'BROWSER' | 'MEMORY' | 'OS' | 'SECURITY';
  intent: string;
  securityTier: 'TIER_1_SAFE' | 'TIER_2_ADMIN' | 'TIER_3_CRITICAL';
  targetSubAgent: string;
  description: string;
  examplePrompt: string;
}

const VOICE_COMMAND_DATABASE: VoiceCommandRef[] = [
  {
    id: 'cmd_1',
    commandPattern: 'Jarvis, show system metrics / run diagnostics',
    category: 'SYSTEM',
    intent: 'SYSTEM_DIAGNOSTIC',
    securityTier: 'TIER_1_SAFE',
    targetSubAgent: 'MANAGER',
    description: 'Queries microkernel telemetry, CPU load average, memory footprint, and thread health.',
    examplePrompt: 'Jarvis, give me a full system diagnostic report'
  },
  {
    id: 'cmd_2',
    commandPattern: 'Start listening / Enable microphone capture',
    category: 'SYSTEM',
    intent: 'VOICE_PIPELINE_ACTIVATE',
    securityTier: 'TIER_1_SAFE',
    targetSubAgent: 'EDGE_VAD_PIPELINE',
    description: 'Initializes 16kHz PCM audio stream with Silero VAD and real-time oscilloscope visualizer.',
    examplePrompt: 'Activate voice recognition pipeline'
  },
  {
    id: 'cmd_3',
    commandPattern: 'Simulate barge-in / Interrupt speech',
    category: 'SYSTEM',
    intent: 'FULL_DUPLEX_BARGE_IN',
    securityTier: 'TIER_1_SAFE',
    targetSubAgent: 'EDGE_VOICE_ENGINE',
    description: 'Triggers sub-15ms voice audio ducking and halts active TTS synthesis.',
    examplePrompt: 'Jarvis, stop talking and listen to this command'
  },
  {
    id: 'cmd_4',
    commandPattern: 'Search web / Find articles on [topic]',
    category: 'BROWSER',
    intent: 'BROWSER_ACTION',
    securityTier: 'TIER_1_SAFE',
    targetSubAgent: 'DATA_RETRIEVER',
    description: 'Executes semantic web search, extracts structured content, and updates knowledge graph.',
    examplePrompt: 'Can you search for Korean thriller movies similar to Mercy for None'
  },
  {
    id: 'cmd_5',
    commandPattern: 'Inspect foveated vision / Capture DOM accessibility tree',
    category: 'BROWSER',
    intent: 'FOVEATED_AX_INSPECT',
    securityTier: 'TIER_1_SAFE',
    targetSubAgent: 'DATA_RETRIEVER',
    description: 'Analyzes active browser DOM elements, ARIA roles, and calculates screen density coordinates.',
    examplePrompt: 'Inspect active browser viewport accessibility tree'
  },
  {
    id: 'cmd_6',
    commandPattern: 'Consolidate memory / Save session episodic state',
    category: 'MEMORY',
    intent: 'MEMORY_CONSOLIDATE',
    securityTier: 'TIER_1_SAFE',
    targetSubAgent: 'REFLECTIVE_CRITIC',
    description: 'Consolidates working memory into persistent IndexedDB episodic logs with 16-dim vectors.',
    examplePrompt: 'Consolidate neural diagnostic session memory'
  },
  {
    id: 'cmd_7',
    commandPattern: 'Export memory snapshot / Download vector index',
    category: 'MEMORY',
    intent: 'MEMORY_EXPORT',
    securityTier: 'TIER_1_SAFE',
    targetSubAgent: 'REFLECTIVE_CRITIC',
    description: 'Batch-exports IndexedDB episodic logs and vector embeddings into downloadable JSON file.',
    examplePrompt: 'Export complete memory snapshot file'
  },
  {
    id: 'cmd_8',
    commandPattern: 'Clear memory / Purge episodic database',
    category: 'MEMORY',
    intent: 'MEMORY_PURGE',
    securityTier: 'TIER_2_ADMIN',
    targetSubAgent: 'SECURITY_REVIEWER',
    description: 'Purges all LocalStorage and IndexedDB episodic records with cryptographic audit log.',
    examplePrompt: 'Purge all persistent memory stores'
  },
  {
    id: 'cmd_9',
    commandPattern: 'Execute terminal command / Run shell script [command]',
    category: 'OS',
    intent: 'OS_ACTUATOR_EXECUTE',
    securityTier: 'TIER_2_ADMIN',
    targetSubAgent: 'CODE_WRITER',
    description: 'Sends command to native OS shell bridge subject to OPA policy gate approval.',
    examplePrompt: 'Run uptime command on local shell bridge'
  },
  {
    id: 'cmd_10',
    commandPattern: 'Dispatch sub-agent swarm / Solve multi-step task [objective]',
    category: 'OS',
    intent: 'SWARM_ORCHESTRATE',
    securityTier: 'TIER_2_ADMIN',
    targetSubAgent: 'MANAGER',
    description: 'Spawns manager, retriever, code writer, critic, and reviewer sub-agents in parallel.',
    examplePrompt: 'Dispatch sub-agent swarm to refactor memory engine'
  },
  {
    id: 'cmd_11',
    commandPattern: 'Evaluate OPA policy / Verify zero-trust access',
    category: 'SECURITY',
    intent: 'OPA_POLICY_EVAL',
    securityTier: 'TIER_1_SAFE',
    targetSubAgent: 'SECURITY_REVIEWER',
    description: 'Validates request payload against Rego access control rules and 3-of-5 Guardian Consensus.',
    examplePrompt: 'Evaluate OPA workflow policy for administrative execute action'
  },
  {
    id: 'cmd_12',
    commandPattern: 'Trigger emergency halt / Freeze all agents',
    category: 'SECURITY',
    intent: 'EMERGENCY_HALT',
    securityTier: 'TIER_3_CRITICAL',
    targetSubAgent: 'SECURITY_REVIEWER',
    description: 'Immediate system-wide kill switch: cancels pending sub-agent routines and freezes actuators.',
    examplePrompt: 'Halt system immediately'
  }
];

export const UserDeveloperGuideModal: React.FC<UserDeveloperGuideModalProps> = ({
  isOpen,
  onClose,
  settings,
  soundEnabled,
}) => {
  const [activeTab, setActiveTab] = useState<GuideTab>('QUICK_START');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('ALL');
  const [activeArchNode, setActiveArchNode] = useState<'VOICE' | 'COGNITIVE' | 'OPA'>('VOICE');

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isOpen) {
        playSoundEffect('click', soundEnabled);
        onClose();
      }
    };
    if (isOpen) {
      window.addEventListener('keydown', handleKeyDown);
    }
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, onClose, soundEnabled]);

  if (!isOpen) return null;

  const filteredVoiceCommands = VOICE_COMMAND_DATABASE.filter((cmd) => {
    const matchesCategory = selectedCategory === 'ALL' || cmd.category === selectedCategory;
    const matchesSearch =
      cmd.commandPattern.toLowerCase().includes(searchQuery.toLowerCase()) ||
      cmd.intent.toLowerCase().includes(searchQuery.toLowerCase()) ||
      cmd.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
      cmd.examplePrompt.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-3 md:p-6 bg-black/85 backdrop-blur-md">
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 15 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 15 }}
          transition={{ type: 'spring', stiffness: 320, damping: 28 }}
          className="relative w-full max-w-5xl h-[90vh] max-h-[820px] bg-[#070913] border border-cyan-500/30 rounded-2xl shadow-2xl overflow-hidden text-gray-200 flex flex-col"
        >
          {/* Header */}
          <div className="flex items-center justify-between px-6 py-4 bg-[#0b0f1d] border-b border-white/10 shrink-0">
            <div className="flex items-center space-x-3">
              <div className="p-2.5 rounded-xl bg-cyan-500/10 border border-cyan-500/30 text-cyan-400 shadow-[0_0_15px_rgba(34,211,238,0.2)]">
                <BookOpen className="w-5 h-5" />
              </div>
              <div>
                <div className="flex items-center space-x-2">
                  <h2 className="text-lg font-mono font-bold tracking-wider text-white uppercase">
                    User &amp; Developer Guide
                  </h2>
                  <span className="px-2 py-0.5 rounded text-[10px] font-mono bg-cyan-950 border border-cyan-500/40 text-cyan-300">
                    J.A.R.V.I.S. v4.0 PROD
                  </span>
                </div>
                <p className="text-xs font-mono text-gray-400">
                  Comprehensive Manual // Quick Start, Voice Commands &amp; Architecture Matrix
                </p>
              </div>
            </div>

            <button
              onClick={() => {
                playSoundEffect('click', soundEnabled);
                onClose();
              }}
              className="p-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-gray-400 hover:text-white transition-all border border-white/10 focus-visible:ring-2 focus-visible:ring-cyan-400 focus-visible:outline-none"
              aria-label="Close User & Developer Guide Modal"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Navigation Sub-Tabs */}
          <div className="flex items-center px-6 py-2.5 bg-[#080b16] border-b border-white/10 space-x-2 shrink-0 font-mono text-xs">
            <button
              onClick={() => {
                setActiveTab('QUICK_START');
                playSoundEffect('click', soundEnabled);
              }}
              className={`flex items-center space-x-2 px-3.5 py-1.5 rounded transition-all ${
                activeTab === 'QUICK_START'
                  ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/40 shadow-[0_0_10px_rgba(34,211,238,0.2)]'
                  : 'text-gray-400 hover:text-gray-200 hover:bg-white/5'
              }`}
            >
              <Zap className="w-3.5 h-3.5 text-cyan-400" />
              <span>1. Quick Start Guide</span>
            </button>

            <button
              onClick={() => {
                setActiveTab('VOICE_COMMANDS');
                playSoundEffect('click', soundEnabled);
              }}
              className={`flex items-center space-x-2 px-3.5 py-1.5 rounded transition-all ${
                activeTab === 'VOICE_COMMANDS'
                  ? 'bg-purple-500/20 text-purple-300 border border-purple-500/40 shadow-[0_0_10px_rgba(168,85,247,0.2)]'
                  : 'text-gray-400 hover:text-gray-200 hover:bg-white/5'
              }`}
            >
              <Mic className="w-3.5 h-3.5 text-purple-400" />
              <span>2. Voice Command Reference</span>
            </button>

            <button
              onClick={() => {
                setActiveTab('ARCHITECTURE');
                playSoundEffect('click', soundEnabled);
              }}
              className={`flex items-center space-x-2 px-3.5 py-1.5 rounded transition-all ${
                activeTab === 'ARCHITECTURE'
                  ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 shadow-[0_0_10px_rgba(16,185,129,0.2)]'
                  : 'text-gray-400 hover:text-gray-200 hover:bg-white/5'
              }`}
            >
              <Network className="w-3.5 h-3.5 text-emerald-400" />
              <span>3. Architecture Overview</span>
            </button>
          </div>

          {/* Modal Content Scrollable Container */}
          <div className="flex-1 overflow-y-auto p-6 font-mono space-y-6">
            {/* TAB 1: QUICK START GUIDE */}
            {activeTab === 'QUICK_START' && (
              <div className="space-y-6">
                <div className="p-4 rounded-xl bg-cyan-950/40 border border-cyan-500/30 flex items-start space-x-3">
                  <Sparkles className="w-5 h-5 text-cyan-400 shrink-0 mt-0.5" />
                  <div className="text-xs leading-relaxed text-gray-300">
                    <span className="font-bold text-cyan-300 block mb-1">Welcome to J.A.R.V.I.S. Command Core v4.0</span>
                    J.A.R.V.I.S is an enterprise-grade autonomous AI assistant engineered with edge voice perception, sub-agent swarm orchestration, vector topology memory, and Open Policy Agent (OPA) governance. Follow this quick start workflow to get up and running in under 2 minutes.
                  </div>
                </div>

                {/* Step Timeline Grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {/* Step 1 */}
                  <div className="p-4 rounded-xl bg-[#0b0e1b] border border-white/10 relative overflow-hidden group hover:border-cyan-500/40 transition-all">
                    <div className="flex items-center justify-between mb-2">
                      <span className="px-2 py-0.5 rounded bg-cyan-950 text-cyan-300 text-[10px] font-bold border border-cyan-500/30">
                        STEP 1
                      </span>
                      <Mic className="w-4 h-4 text-cyan-400" />
                    </div>
                    <h3 className="text-sm font-bold text-white mb-1">Enable Edge Voice &amp; Oscilloscope</h3>
                    <p className="text-xs text-gray-400 leading-relaxed">
                      Click <span className="text-cyan-300 font-bold">MVP 1: EDGE VAD</span> in the header or click <span className="text-cyan-300 font-bold">Start Listening</span>. Speak into your microphone to view the real-time 16kHz PCM audio waveform visualizer and spectral Voice Activity Detection.
                    </p>
                  </div>

                  {/* Step 2 */}
                  <div className="p-4 rounded-xl bg-[#0b0e1b] border border-white/10 relative overflow-hidden group hover:border-purple-500/40 transition-all">
                    <div className="flex items-center justify-between mb-2">
                      <span className="px-2 py-0.5 rounded bg-purple-950 text-purple-300 text-[10px] font-bold border border-purple-500/30">
                        STEP 2
                      </span>
                      <Terminal className="w-4 h-4 text-purple-400" />
                    </div>
                    <h3 className="text-sm font-bold text-white mb-1">Smart Command Bar &amp; Autocomplete</h3>
                    <p className="text-xs text-gray-400 leading-relaxed">
                      Press <code className="px-1 py-0.5 rounded bg-black border border-white/10 text-cyan-300">Ctrl + K</code> to focus the command input. Type prompts or use <code className="px-1 py-0.5 rounded bg-black border border-white/10 text-purple-300">ArrowUp / Down</code> and <code className="px-1 py-0.5 rounded bg-black border border-white/10 text-purple-300">Tab</code> to auto-fill favorited (<span className="text-amber-400">★</span>) routines.
                    </p>
                  </div>

                  {/* Step 3 */}
                  <div className="p-4 rounded-xl bg-[#0b0e1b] border border-white/10 relative overflow-hidden group hover:border-emerald-500/40 transition-all">
                    <div className="flex items-center justify-between mb-2">
                      <span className="px-2 py-0.5 rounded bg-emerald-950 text-emerald-300 text-[10px] font-bold border border-emerald-500/30">
                        STEP 3
                      </span>
                      <Users className="w-4 h-4 text-emerald-400" />
                    </div>
                    <h3 className="text-sm font-bold text-white mb-1">Sub-Agent Swarm Orchestration</h3>
                    <p className="text-xs text-gray-400 leading-relaxed">
                      Submit multi-step tasks to trigger the Sub-Agent Swarm. Monitor task breakdown across <span className="text-emerald-300">MANAGER</span>, <span className="text-emerald-300">DATA_RETRIEVER</span>, <span className="text-emerald-300">CODE_WRITER</span>, and <span className="text-emerald-300">SECURITY_REVIEWER</span> alongside the Load Radar Chart.
                    </p>
                  </div>

                  {/* Step 4 */}
                  <div className="p-4 rounded-xl bg-[#0b0e1b] border border-white/10 relative overflow-hidden group hover:border-amber-500/40 transition-all">
                    <div className="flex items-center justify-between mb-2">
                      <span className="px-2 py-0.5 rounded bg-amber-950 text-amber-300 text-[10px] font-bold border border-amber-500/30">
                        STEP 4
                      </span>
                      <Database className="w-4 h-4 text-amber-400" />
                    </div>
                    <h3 className="text-sm font-bold text-white mb-1">Vector Topology &amp; Snapshot Export</h3>
                    <p className="text-xs text-gray-400 leading-relaxed">
                      Open <span className="text-indigo-300 font-bold">MVP 5: MEMORY</span> to view episodic records in IndexedDB. Switch to the <span className="text-indigo-300 font-bold">Vector Node-Link Graph</span> to inspect 16-dim cosine similarity vectors or click <span className="text-emerald-400 font-bold">Export Memory Snapshot</span> to archive JSON data.
                    </p>
                  </div>
                </div>

                {/* Developer Configuration & API Key Setup */}
                <div className="p-4 rounded-xl bg-[#080a14] border border-white/10 space-y-3">
                  <h3 className="text-xs font-bold text-cyan-400 uppercase flex items-center space-x-2">
                    <Code2 className="w-4 h-4 text-cyan-400" />
                    <span>Developer Configuration &amp; Environment Setup</span>
                  </h3>
                  <div className="text-xs text-gray-300 leading-relaxed space-y-2">
                    <p>
                      J.A.R.V.I.S runs server-side with zero browser key exposure. Modify environment keys in <code className="text-cyan-300 bg-black/60 px-1 py-0.5 rounded">.env.example</code> or open the <code className="text-cyan-300 bg-black/60 px-1 py-0.5 rounded">Settings (Alt+S)</code> modal to switch providers:
                    </p>
                    <div className="bg-[#020307] p-3 rounded border border-white/10 text-[11px] font-mono text-cyan-300 space-y-1">
                      <div><span className="text-gray-500"># Server-side Gemini API Key (Required for full-stack proxying)</span></div>
                      <div>GEMINI_API_KEY=your_gemini_api_key_here</div>
                      <div><span className="text-gray-500"># Optional Custom AI Provider Configurations</span></div>
                      <div>AI_PROVIDER=gemini <span className="text-gray-500"># Options: gemini | openai | anthropic | ollama | local_slm</span></div>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* TAB 2: VOICE COMMAND REFERENCE TABLE */}
            {activeTab === 'VOICE_COMMANDS' && (
              <div className="space-y-4">
                {/* Search & Category Filter Bar */}
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 bg-[#0b0e1b] p-3 rounded-xl border border-white/10">
                  <div className="relative flex-1">
                    <Search className="w-4 h-4 text-gray-400 absolute left-3 top-2.5" />
                    <input
                      type="text"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder="Filter voice commands by prompt, category, or intent..."
                      className="w-full pl-9 pr-3 py-1.5 bg-[#050711] border border-white/10 rounded text-xs text-white focus:outline-none focus:border-cyan-500/60"
                    />
                  </div>

                  {/* Category Pills */}
                  <div className="flex flex-wrap gap-1 text-[11px]">
                    {['ALL', 'SYSTEM', 'BROWSER', 'MEMORY', 'OS', 'SECURITY'].map((cat) => (
                      <button
                        key={cat}
                        onClick={() => {
                          setSelectedCategory(cat);
                          playSoundEffect('click', soundEnabled);
                        }}
                        className={`px-2.5 py-1 rounded transition-all ${
                          selectedCategory === cat
                            ? 'bg-purple-950 border border-purple-500/50 text-purple-300 font-bold'
                            : 'bg-[#050711] border border-white/5 text-gray-400 hover:text-white'
                        }`}
                      >
                        {cat}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Voice Commands Reference Table */}
                <div className="border border-white/10 rounded-xl overflow-hidden bg-[#050711]">
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-xs">
                      <thead className="bg-[#0c0f1d] border-b border-white/10 text-gray-300 uppercase text-[10px]">
                        <tr>
                          <th className="py-2.5 px-3">Command Pattern &amp; Example Prompt</th>
                          <th className="py-2.5 px-3">Intent &amp; Target</th>
                          <th className="py-2.5 px-3">Security Tier</th>
                          <th className="py-2.5 px-3">Subsystem Description</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-white/5">
                        {filteredVoiceCommands.length > 0 ? (
                          filteredVoiceCommands.map((cmd) => (
                            <tr key={cmd.id} className="hover:bg-white/[0.02] transition-colors">
                              <td className="py-2.5 px-3">
                                <div className="font-bold text-white mb-0.5">{cmd.commandPattern}</div>
                                <div className="text-[10px] text-cyan-300 italic">e.g. "{cmd.examplePrompt}"</div>
                              </td>

                              <td className="py-2.5 px-3">
                                <span className="px-1.5 py-0.5 rounded bg-cyan-950 text-cyan-300 border border-cyan-500/30 text-[10px] font-bold block w-fit mb-1">
                                  {cmd.intent}
                                </span>
                                <span className="text-[10px] text-purple-400 flex items-center space-x-1">
                                  <Users className="w-3 h-3" />
                                  <span>{cmd.targetSubAgent}</span>
                                </span>
                              </td>

                              <td className="py-2.5 px-3">
                                <span
                                  className={`px-2 py-0.5 rounded text-[10px] font-bold border inline-flex items-center space-x-1 ${
                                    cmd.securityTier === 'TIER_1_SAFE'
                                      ? 'bg-emerald-950 text-emerald-300 border-emerald-500/40'
                                      : cmd.securityTier === 'TIER_2_ADMIN'
                                      ? 'bg-amber-950 text-amber-300 border-amber-500/40'
                                      : 'bg-red-950 text-red-300 border-red-500/40'
                                  }`}
                                >
                                  <ShieldCheck className="w-3 h-3" />
                                  <span>{cmd.securityTier}</span>
                                </span>
                              </td>

                              <td className="py-2.5 px-3 text-gray-300 leading-relaxed text-[11px]">
                                {cmd.description}
                              </td>
                            </tr>
                          ))
                        ) : (
                          <tr>
                            <td colSpan={4} className="py-8 text-center text-gray-500">
                              No voice commands found matching search filter.
                            </td>
                          </tr>
                        )}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            )}

            {/* TAB 3: ARCHITECTURE OVERVIEW DIAGRAM */}
            {activeTab === 'ARCHITECTURE' && (
              <div className="space-y-6">
                <div className="p-3 rounded-xl bg-emerald-950/30 border border-emerald-500/30 flex items-center justify-between text-xs text-gray-300">
                  <div className="flex items-center space-x-2">
                    <Network className="w-4 h-4 text-emerald-400" />
                    <span>
                      Interactive End-to-End Pipeline Matrix: <strong className="text-white">Edge Voice $\to$ Cognitive Agent Swarm $\to$ OPA Governance Gate</strong>
                    </span>
                  </div>
                  <span className="text-[10px] text-emerald-400">Click layers to inspect payload specs</span>
                </div>

                {/* SVG Pipeline Architecture Diagram */}
                <div className="bg-[#03050c] border border-white/10 rounded-xl p-4 relative overflow-hidden">
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    {/* Layer 1: Edge Voice Pipeline */}
                    <div
                      onClick={() => {
                        setActiveArchNode('VOICE');
                        playSoundEffect('click', soundEnabled);
                      }}
                      className={`p-4 rounded-xl border cursor-pointer transition-all ${
                        activeArchNode === 'VOICE'
                          ? 'bg-purple-950/40 border-purple-500 shadow-[0_0_20px_rgba(168,85,247,0.3)]'
                          : 'bg-[#080b18] border-white/10 hover:border-purple-500/40'
                      }`}
                    >
                      <div className="flex items-center justify-between mb-3 border-b border-white/10 pb-2">
                        <span className="text-xs font-bold text-purple-300 uppercase flex items-center space-x-1.5">
                          <Mic className="w-4 h-4 text-purple-400" />
                          <span>1. Edge Voice Pipeline</span>
                        </span>
                        <span className="text-[10px] px-1.5 py-0.5 rounded bg-purple-950 text-purple-300 border border-purple-500/40">
                          &lt;15ms
                        </span>
                      </div>

                      <ul className="text-[11px] text-gray-300 space-y-1.5 list-disc list-inside">
                        <li>16kHz PCM Audio Stream Capture</li>
                        <li>Silero-Inspired Spectral VAD</li>
                        <li>Full-Duplex Barge-In Interruption</li>
                        <li>Streaming STT Token Buffer</li>
                      </ul>
                    </div>

                    {/* Layer 2: Cognitive Agent Core */}
                    <div
                      onClick={() => {
                        setActiveArchNode('COGNITIVE');
                        playSoundEffect('click', soundEnabled);
                      }}
                      className={`p-4 rounded-xl border cursor-pointer transition-all ${
                        activeArchNode === 'COGNITIVE'
                          ? 'bg-cyan-950/40 border-cyan-500 shadow-[0_0_20px_rgba(34,211,238,0.3)]'
                          : 'bg-[#080b18] border-white/10 hover:border-cyan-500/40'
                      }`}
                    >
                      <div className="flex items-center justify-between mb-3 border-b border-white/10 pb-2">
                        <span className="text-xs font-bold text-cyan-300 uppercase flex items-center space-x-1.5">
                          <Cpu className="w-4 h-4 text-cyan-400" />
                          <span>2. Cognitive Agent Core</span>
                        </span>
                        <span className="text-[10px] px-1.5 py-0.5 rounded bg-cyan-950 text-cyan-300 border border-cyan-500/40">
                          Swarm Orchestration
                        </span>
                      </div>

                      <ul className="text-[11px] text-gray-300 space-y-1.5 list-disc list-inside">
                        <li>Dual-Loop LangGraph FSM Reasoning</li>
                        <li>Sub-Agent Swarm (Manager/Code/Critic)</li>
                        <li>Vector Topology Graph (16-dim Cosine)</li>
                        <li>IndexedDB Episodic Storage</li>
                      </ul>
                    </div>

                    {/* Layer 3: OPA Governance Layer */}
                    <div
                      onClick={() => {
                        setActiveArchNode('OPA');
                        playSoundEffect('click', soundEnabled);
                      }}
                      className={`p-4 rounded-xl border cursor-pointer transition-all ${
                        activeArchNode === 'OPA'
                          ? 'bg-emerald-950/40 border-emerald-500 shadow-[0_0_20px_rgba(16,185,129,0.3)]'
                          : 'bg-[#080b18] border-white/10 hover:border-emerald-500/40'
                      }`}
                    >
                      <div className="flex items-center justify-between mb-3 border-b border-white/10 pb-2">
                        <span className="text-xs font-bold text-emerald-300 uppercase flex items-center space-x-1.5">
                          <ShieldCheck className="w-4 h-4 text-emerald-400" />
                          <span>3. OPA Governance Layer</span>
                        </span>
                        <span className="text-[10px] px-1.5 py-0.5 rounded bg-emerald-950 text-emerald-300 border border-emerald-500/40">
                          Zero-Trust
                        </span>
                      </div>

                      <ul className="text-[11px] text-gray-300 space-y-1.5 list-disc list-inside">
                        <li>Open Policy Agent (OPA) PDP / PEP</li>
                        <li>Rego Fine-Grained Rules Engine</li>
                        <li>3-of-5 Guardian Consensus Gate</li>
                        <li>TPM 2.0 / TDX Cryptographic Audit</li>
                      </ul>
                    </div>
                  </div>
                </div>

                {/* Layer Inspector Detail Card */}
                <div className="bg-[#070a16] border border-white/10 rounded-xl p-4 text-xs space-y-3">
                  {activeArchNode === 'VOICE' && (
                    <div className="space-y-2">
                      <div className="flex items-center space-x-2 text-purple-300 font-bold">
                        <Radio className="w-4 h-4 text-purple-400" />
                        <span>Layer Specifications: Edge Voice Perception &amp; Barge-In</span>
                      </div>
                      <p className="text-gray-300 leading-relaxed">
                        Processes continuous 16kHz PCM raw audio chunks in web worker threads. Uses spectral centroid calculation and energy thresholds to detect speech in real time. When voice energy exceeds noise threshold during agent speech output, the system triggers sub-15ms barge-in interruption.
                      </p>
                      <div className="bg-[#020307] p-2.5 rounded border border-white/10 text-[11px] font-mono text-purple-300">
                        <code>{`// Audio Processing Contract
{
  sampleRate: 16000,
  frameSize: 512,
  bargeInLatencyMs: 14.2,
  vadConfidence: 0.96,
  status: "SPEECH_DETECTED"
}`}</code>
                      </div>
                    </div>
                  )}

                  {activeArchNode === 'COGNITIVE' && (
                    <div className="space-y-2">
                      <div className="flex items-center space-x-2 text-cyan-300 font-bold">
                        <Cpu className="w-4 h-4 text-cyan-400" />
                        <span>Layer Specifications: Multi-Agent Swarm &amp; Vector Topology</span>
                      </div>
                      <p className="text-gray-300 leading-relaxed">
                        Receives streaming transcripts and routes them through a dual-loop Finite State Machine (FSM). The Manager Sub-Agent decomposes multi-modal objectives into distinct sub-tasks, executing them concurrently across specialized workers while maintaining 16-dimensional vector similarity graphs in IndexedDB.
                      </p>
                      <div className="bg-[#020307] p-2.5 rounded border border-white/10 text-[11px] font-mono text-cyan-300">
                        <code>{`// Cognitive State Routing Contract
{
  swarmAgents: ["MANAGER", "DATA_RETRIEVER", "CODE_WRITER", "REFLECTIVE_CRITIC"],
  vectorSimilarityMetric: "COSINE_SIMILARITY",
  storageTier: "INDEXED_DB",
  avgExecutionLatencyMs: 124
}`}</code>
                      </div>
                    </div>
                  )}

                  {activeArchNode === 'OPA' && (
                    <div className="space-y-2">
                      <div className="flex items-center space-x-2 text-emerald-300 font-bold">
                        <ShieldCheck className="w-4 h-4 text-emerald-400" />
                        <span>Layer Specifications: Open Policy Agent (OPA) &amp; Guardian Gate</span>
                      </div>
                      <p className="text-gray-300 leading-relaxed">
                        Every actuator command (shell execution, memory purge, file modification) must pass through the OPA Policy Enforcement Point (PEP). The Rego engine evaluates user roles and security tiers. High-privilege tasks require 3-of-5 Guardian Consensus before execution.
                      </p>
                      <div className="bg-[#020307] p-2.5 rounded border border-white/10 text-[11px] font-mono text-emerald-300">
                        <code>{`// Rego Governance Policy Rule
package jarvis.authz

default allow = false

allow {
    input.securityTier == "TIER_1_SAFE"
}
allow {
    input.securityTier == "TIER_2_ADMIN"
    input.guardianConsensusCount >= 3
}`}</code>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>

          {/* Footer Bar */}
          <div className="px-6 py-3 bg-[#0a0d1a] border-t border-white/10 flex items-center justify-between font-mono text-xs text-gray-400 shrink-0">
            <div className="flex items-center space-x-2">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
              <span>J.A.R.V.I.S. Microkernel v4.0 Online</span>
            </div>
            <button
              type="button"
              onClick={() => {
                playSoundEffect('click', soundEnabled);
                onClose();
              }}
              className="px-4 py-1.5 rounded bg-cyan-950 hover:bg-cyan-900 border border-cyan-500/40 text-cyan-300 font-bold transition-all focus-visible:ring-2 focus-visible:ring-cyan-400 focus-visible:outline-none"
              aria-label="Done and close User Developer Guide"
            >
              Close Guide
            </button>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};
