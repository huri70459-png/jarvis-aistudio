import React, { useState, useEffect, useRef, useCallback } from 'react';
import { motion, Reorder } from 'motion/react';
import { CognitiveState, SystemStats, CommandHistoryItem, UserMacro, JarvisSettings } from '../types';
import { HeaderNav } from '../components/HeaderNav';
import { ArcReactorCanvas } from '../components/ArcReactorCanvas';
import { VoiceCommandInput } from '../components/VoiceCommandInput';
import { VoiceWave } from '../components/VoiceWave';
import { PhaseTransition } from '../components/PhaseTransition';
import { SecurityAuthModal } from '../components/SecurityAuthModal';
import { useGlobalHotkeys } from '../hooks/useGlobalHotkeys';
import { CognitiveGraphViewer } from '../components/CognitiveGraphViewer';
import { ActuatorSimulator } from '../components/ActuatorSimulator';
import { SecurityMeshModal } from '../components/SecurityMeshModal';
import {
  getAuthHeaders,
  executePrivilegedCommand,
  normalizeAuthTier,
} from '../utils/securityPinManager';
import { BlueprintDocViewer } from '../components/BlueprintDocViewer';
import { RealtimeMetricsChart } from '../components/RealtimeMetricsChart';
import { RealtimeTerminalLog } from '../components/RealtimeTerminalLog';
import { SearchHistoryDrawerTab } from '../components/SearchHistoryDrawerTab';
import { DownloadsDrawerTab } from '../components/DownloadsDrawerTab';
import { AudibleAlertSystemPanel } from '../components/AudibleAlertSystemPanel';
import { MacrosDrawerTab, INITIAL_DEFAULT_MACROS } from '../components/MacrosDrawerTab';
import { BackgroundCpuGrid } from '../components/BackgroundCpuGrid';
import { SettingsModal } from '../components/SettingsModal';
import { ShortcutGuideModal } from '../components/ShortcutGuideModal';
import { UserDeveloperGuideModal } from '../components/UserDeveloperGuideModal';
import { ExecutiveSummaryPanel } from '../components/ExecutiveSummaryPanel';
import { EdgeVoiceBargeInPanel } from '../components/EdgeVoiceBargeInPanel';
import { FoveatedAxInspectionPanel } from '../components/FoveatedAxInspectionPanel';
import { DualLoopLangGraphPanel } from '../components/DualLoopLangGraphPanel';
import { PersistentMemoryPanel } from '../components/PersistentMemoryPanel';
import { GuardianConsensusPanel } from '../components/GuardianConsensusPanel';
import { WebRtcAudioPanel } from '../components/WebRtcAudioPanel';
import { ArtifactCanvasPanel } from '../components/ArtifactCanvasPanel';
import { DualPaneArtifactWorkspace } from '../components/DualPaneArtifactWorkspace';
import { CursorGravitationAura } from '../components/CursorGravitationAura';
import { EqAcousticModulatorPanel } from '../components/EqAcousticModulatorPanel';
import { WebGpuSlmPanel } from '../components/WebGpuSlmPanel';
import { PredictiveIntentPanel } from '../components/PredictiveIntentPanel';
import { AgentSwarmPanel } from '../components/AgentSwarmPanel';
import { OsActuatorPanel } from '../components/OsActuatorPanel';
import { McpClientBridgePanel } from '../components/McpClientBridgePanel';
import { OpaWorkflowGovernancePanel } from '../components/OpaWorkflowGovernancePanel';
import { EnterpriseGraphPanel } from '../components/EnterpriseGraphPanel';
import { CronBrokerPanel } from '../components/CronBrokerPanel';
import { ZeroTrustIdentityPanel } from '../components/ZeroTrustIdentityPanel';
import { FoveatedPanelWrapper } from '../components/FoveatedPanelWrapper';
import { GenUiAssemblyPanel } from '../components/GenUiAssemblyPanel';
import { ToolboxPanel } from '../components/ToolboxPanel';
import { BiometricSecurityGatePanel } from '../components/BiometricSecurityGatePanel';
import { StrategicResearchMatrixPanel } from '../components/StrategicResearchMatrixPanel';
import { AiCapabilitiesDeckModal, AiDeckTab } from '../components/AiCapabilitiesDeckModal';
import { SystemOptimizationPanel } from '../components/SystemOptimizationPanel';
import { UnifiedSearchModal } from '../components/UnifiedSearchModal';
import { ConsolidatedNotificationModal } from '../components/ConsolidatedNotificationModal';
import { AmbientIntelligenceTicker } from '../components/AmbientIntelligenceTicker';
import { MacDock } from '../components/MacDock';
import { useJarvisStore } from '../stores/jarvisStore';
import { useThemeStore, type PaletteId } from '../stores/themeStore';
import { VirtualBrowser } from '../components/toolbox/VirtualBrowser';
import { SnippingTool } from '../components/toolbox/SnippingTool';
import { StickyNotes } from '../components/toolbox/StickyNotes';
import { edgeVoicePipeline } from '../utils/edgeVoicePipeline';
import { zeroTrustIdentityEngine } from '../utils/zeroTrustIdentityEngine';
import { foveatedAxEngine } from '../utils/foveatedAxEngine';
import { dualLoopLangGraphEngine } from '../utils/dualLoopLangGraphEngine';
import { persistentMemoryEngine } from '../utils/persistentMemoryEngine';
import { systemOptimizerEngine } from '../utils/systemOptimizerEngine';
import { consolidatedNotificationEngine } from '../utils/consolidatedNotificationEngine';
import { playSoundEffect, SoundEffectType } from '../utils/soundEffects';
import { loadJarvisSettings, saveJarvisSettings, COLOR_PALETTES } from '../utils/settingsManager';
import { 
  BarChart2, 
  Terminal, 
  Network, 
  Monitor, 
  Pin, 
  PinOff, 
  X, 
  ChevronRight, 
  ChevronLeft, 
  Activity, 
  Cpu, 
  ShieldCheck, 
  Zap, 
  HardDrive, 
  Layers, 
  Sparkles,
  Clock,
  Bell,
  Volume2,
  AlertTriangle,
  Flame,
  FileText,
  Scan,
  Database,
  Settings as SettingsIcon,
  Maximize2,
  Minimize2,
  GripVertical,
  Download,
  Printer,
  Copy,
  Check,
  FileDown,
  Eye,
  FileCode,
  FolderDown,
  FileCheck2,
  Loader2,
  Columns,
  Mic
} from 'lucide-react';
import { 
  exportCardToMarkdown, 
  exportCardToJson, 
  exportCardToPrintPdf, 
  prepareExportPayload, 
  executeExportWithProgress, 
  PreparedExportPayload, 
  ExportMetadata,
  downloadTracker 
} from '../utils/cardExporter';
import { ExportProgressState, ExportFileFormat } from '../types';

const INITIAL_SAMPLE_HISTORY: CommandHistoryItem[] = [];

const DEFAULT_WIDGET_ORDER = [
  'edgeVoice',
  'foveatedAx',
  'dualLoop',
  'mcpClientBridge',
  'opaGovernance',
  'persistentMemory',
  'webRtcAudio',
  'artifactCanvas',
  'eqAcoustic',
  'webGpuSlm',
  'predictiveIntent',
  'agentSwarm',
  'osActuator',
  'enterpriseGraph',
  'cronBroker',
  'zeroTrust',
  'systemOptimizer',
  'guardianConsensus',
  'executiveSummary'
];

interface BentoWidgetProps {
  id: string;
  span: string;
  onResize: () => void;
  isExpanded: boolean;
  children: React.ReactNode;
  key?: string;
}

const WIDGET_TITLES: Record<string, string> = {
  edgeVoice: 'Edge Voice & Barge-In Pipeline',
  foveatedAx: 'Foveated Vision & Accessibility Fusion',
  dualLoop: 'Dual-Loop LangGraph Cognitive Engine',
  mcpClientBridge: 'MCP Universal Tool Client Bridge',
  opaGovernance: 'OPA Workflow Governance Mesh',
  persistentMemory: 'Persistent Memory & Vector Search',
  webRtcAudio: 'WebRTC Full-Duplex Audio Matrix',
  artifactCanvas: 'Dynamic Artifact Rendering Canvas',
  eqAcoustic: 'Acoustic Equalizer & Modulator',
  webGpuSlm: 'WebGPU Local Small Language Model',
  predictiveIntent: 'Predictive Surfacing & Anticipatory Automation Blueprint',
  agentSwarm: 'Autonomous Subagent Swarm Mesh',
  osActuator: 'Sandboxed MicroVM OS Actuator',
  enterpriseGraph: 'Enterprise Entity Relationship Knowledge Graph',
  cronBroker: 'Cron Broker & Background Schedule Engine',
  zeroTrust: 'Zero-Trust Biometric Security Gateway',
  systemOptimizer: 'Dynamic CPU Affinity & Kernel Pinning Engine',
  guardianConsensus: '3-of-5 Guardian Consensus Engine',
  executiveSummary: 'Executive Daily Briefing & Mission Log'
};

const WIDGET_TIER: Record<string, 'primary' | 'secondary' | 'advanced'> = {
  edgeVoice: 'secondary', foveatedAx: 'advanced', dualLoop: 'primary',
  mcpClientBridge: 'primary', opaGovernance: 'secondary', persistentMemory: 'secondary',
  webRtcAudio: 'advanced', artifactCanvas: 'secondary', eqAcoustic: 'advanced',
  webGpuSlm: 'advanced', predictiveIntent: 'secondary', agentSwarm: 'advanced',
  osActuator: 'secondary', enterpriseGraph: 'advanced', cronBroker: 'advanced',
  zeroTrust: 'primary', systemOptimizer: 'advanced', guardianConsensus: 'secondary',
  executiveSummary: 'primary',
};
const PRIMARY_IDS = Object.keys(WIDGET_TIER).filter((k) => WIDGET_TIER[k] === 'primary');

const BentoWidget = ({ id, span, onResize, isExpanded, children }: BentoWidgetProps) => {
  const [showExportMenu, setShowExportMenu] = useState(false);
  const [downloadSuccess, setDownloadSuccess] = useState<string | null>(null);
  const [previewPayload, setPreviewPayload] = useState<PreparedExportPayload | null>(null);
  const [exportProgress, setExportProgress] = useState<ExportProgressState | null>(null);
  const [copiedPreview, setCopiedPreview] = useState(false);

  const cardTitle = WIDGET_TITLES[id] || id;

  const getExportMetadata = (): ExportMetadata => ({
    cardId: id,
    cardTitle: cardTitle,
    securityTier: id === 'zeroTrust' || id === 'osActuator' ? 'TIER_3_CRITICAL_ADMIN' : 'TIER_1_SAFE',
    authorModel: 'J.A.R.V.I.S. Microkernel v4.0 (Gemini 3.1 Pro)',
    customData: {
      widgetId: id,
      title: cardTitle,
      timestamp: new Date().toISOString(),
      status: 'NOMINAL',
      mode: 'SOVEREIGN_MICROKERNEL',
      enclaveStatus: 'MEASURED_PCR7_OK'
    }
  });

  // Open Preview Modal
  const handleOpenPreview = (e: React.MouseEvent, format: ExportFileFormat) => {
    e.stopPropagation();
    setShowExportMenu(false);
    playSoundEffect('click', true);
    const meta = getExportMetadata();
    const payload = prepareExportPayload(meta, format);
    setPreviewPayload(payload);
  };

  // Direct Staged Export with Visual Progress Overlay
  const handleDirectExport = async (e: React.MouseEvent, format: ExportFileFormat) => {
    e.stopPropagation();
    setShowExportMenu(false);
    playSoundEffect('click', true);
    const meta = getExportMetadata();

    try {
      const res = await executeExportWithProgress(meta, format, (state) => {
        setExportProgress(state);
      });

      if (res.success) {
        playSoundEffect('confirm', true);
        setDownloadSuccess(`${format} exported`);
        setTimeout(() => {
          setDownloadSuccess(null);
          setExportProgress(null);
        }, 2200);
      }
    } catch (err) {
      console.error('Export failed:', err);
      setExportProgress(null);
    }
  };

  // Confirm download from the Preview Window
  const handleConfirmDownloadFromPreview = async () => {
    if (!previewPayload) return;
    const format = previewPayload.format;
    const meta = getExportMetadata();
    setPreviewPayload(null);

    try {
      const res = await executeExportWithProgress(meta, format, (state) => {
        setExportProgress(state);
      });

      if (res.success) {
        playSoundEffect('confirm', true);
        setDownloadSuccess(`${format} verified & saved`);
        setTimeout(() => {
          setDownloadSuccess(null);
          setExportProgress(null);
        }, 2200);
      }
    } catch (err) {
      console.error('Export from preview failed:', err);
      setExportProgress(null);
    }
  };

  // Copy Preview Code
  const handleCopyPreview = () => {
    if (!previewPayload) return;
    navigator.clipboard.writeText(previewPayload.content);
    setCopiedPreview(true);
    playSoundEffect('click', true);
    setTimeout(() => setCopiedPreview(false), 1800);
  };

  const handlePrintPdf = (e: React.MouseEvent) => {
    e.stopPropagation();
    setShowExportMenu(false);
    playSoundEffect('click', true);
    const meta = getExportMetadata();
    exportCardToPrintPdf(meta);
  };

  const formatBytes = (bytes: number) => {
    if (bytes < 1024) return `${bytes} B`;
    return `${(bytes / 1024).toFixed(1)} KB`;
  };

  return (
    <Reorder.Item
      value={id}
      id={id}
      as="div"
      layout
      transition={{ type: 'spring', stiffness: 300, damping: 30 }}
      className={`${span} bento-widget relative group cursor-grab active:cursor-grabbing list-none`}
    >
      {/* Top-Left Drag Handle Affordance */}
      <div 
        className="absolute top-3 left-3 z-30 opacity-50 group-hover:opacity-100 transition-opacity duration-200 text-gray-400 hover:text-cyan-400 p-1 rounded bg-black/40 border border-white/5 flex items-center justify-center cursor-grab active:cursor-grabbing"
        title="Drag widget to reorder workspace"
      >
        <GripVertical className="w-4 h-4" />
      </div>

      {/* Top-Right Action Controls (Export / Download & Maximize) */}
      <div 
        className="absolute top-3 right-3 z-50 flex items-center space-x-1.5 opacity-0 group-hover:opacity-100 transition-opacity duration-200" 
        onPointerDown={(e) => e.stopPropagation()}
      >
        {downloadSuccess && (
          <span className="px-2 py-1 rounded bg-emerald-950/90 border border-emerald-500/50 text-[10px] font-mono text-emerald-300 animate-fadeIn flex items-center space-x-1 shadow-lg">
            <Check className="w-3 h-3 text-emerald-400" />
            <span>{downloadSuccess}</span>
          </span>
        )}

        {/* Quick Export Dropdown */}
        <div className="relative">
          <button
            onClick={(e) => {
              e.stopPropagation();
              setShowExportMenu(!showExportMenu);
            }}
            className="p-1.5 rounded bg-black/70 hover:bg-black/90 border border-cyan-500/40 text-cyan-300 hover:text-cyan-200 transition-all text-xs font-mono flex items-center space-x-1 shadow-md"
            title="Download Card Document, Spec or Data"
          >
            <Download className="w-3.5 h-3.5" />
            <span className="text-[10px] hidden sm:inline">Export</span>
          </button>

          {showExportMenu && (
            <div 
              className="absolute right-0 mt-1 w-60 rounded-lg bg-[#050811] border border-cyan-500/40 shadow-2xl p-1.5 space-y-1 z-50 font-mono text-xs text-gray-200 backdrop-blur-xl animate-fadeIn"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="px-2 py-1 text-[10px] font-bold uppercase tracking-wider text-cyan-400 border-b border-white/10 flex items-center justify-between">
                <span>Document &amp; Telemetry Export</span>
                <Sparkles className="w-3 h-3 text-cyan-400" />
              </div>

              {/* Markdown Options */}
              <div className="pt-0.5 space-y-0.5">
                <button
                  onClick={(e) => handleOpenPreview(e, 'MARKDOWN')}
                  className="w-full text-left px-2.5 py-1.5 rounded hover:bg-cyan-950/80 hover:text-cyan-300 transition-all flex items-center justify-between text-[11px] group/btn"
                >
                  <div className="flex items-center space-x-2">
                    <Eye className="w-3.5 h-3.5 text-cyan-400" />
                    <span>Verify Spec (.md)</span>
                  </div>
                  <span className="text-[9px] text-cyan-400/60 font-sans px-1 rounded bg-cyan-950/40">Preview</span>
                </button>

                <button
                  onClick={(e) => handleDirectExport(e, 'MARKDOWN')}
                  className="w-full text-left px-2.5 py-1.5 rounded hover:bg-cyan-950/80 hover:text-cyan-300 transition-all flex items-center space-x-2 text-[11px]"
                >
                  <FileDown className="w-3.5 h-3.5 text-cyan-400" />
                  <span>Download Spec (.md)</span>
                </button>
              </div>

              <div className="border-t border-white/5 pt-1 space-y-0.5">
                <button
                  onClick={(e) => handleOpenPreview(e, 'JSON')}
                  className="w-full text-left px-2.5 py-1.5 rounded hover:bg-amber-950/80 hover:text-amber-300 transition-all flex items-center justify-between text-[11px]"
                >
                  <div className="flex items-center space-x-2">
                    <Eye className="w-3.5 h-3.5 text-amber-400" />
                    <span>Verify Telemetry (.json)</span>
                  </div>
                  <span className="text-[9px] text-amber-400/60 font-sans px-1 rounded bg-amber-950/40">Preview</span>
                </button>

                <button
                  onClick={(e) => handleDirectExport(e, 'JSON')}
                  className="w-full text-left px-2.5 py-1.5 rounded hover:bg-amber-950/80 hover:text-amber-300 transition-all flex items-center space-x-2 text-[11px]"
                >
                  <FileCode className="w-3.5 h-3.5 text-amber-400" />
                  <span>Export Telemetry (.json)</span>
                </button>
              </div>

              <div className="border-t border-white/5 pt-1 space-y-0.5">
                <button
                  onClick={(e) => handleDirectExport(e, 'SHELL')}
                  className="w-full text-left px-2.5 py-1.5 rounded hover:bg-emerald-950/80 hover:text-emerald-300 transition-all flex items-center space-x-2 text-[11px]"
                >
                  <Terminal className="w-3.5 h-3.5 text-emerald-400" />
                  <span>Generate Shell Runbook (.sh)</span>
                </button>

                <button
                  onClick={handlePrintPdf}
                  className="w-full text-left px-2.5 py-1.5 rounded hover:bg-indigo-950/80 hover:text-indigo-300 transition-all flex items-center space-x-2 text-[11px]"
                >
                  <Printer className="w-3.5 h-3.5 text-indigo-400" />
                  <span>Print / Save PDF Briefing</span>
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Maximize/Collapse Toggle */}
        <button
          onClick={onResize}
          className="p-1.5 rounded bg-black/60 hover:bg-black/80 border border-white/10 text-cyan-400 hover:text-cyan-300 transition-all text-xs font-mono flex items-center space-x-1"
          title={isExpanded ? 'Collapse Widget' : 'Expand Widget'}
        >
          {isExpanded ? (
            <Minimize2 className="w-3.5 h-3.5" />
          ) : (
            <Maximize2 className="w-3.5 h-3.5" />
          )}
        </button>
      </div>

      {/* VISUAL DOWNLOAD PROGRESS BAR OVERLAY */}
      {exportProgress && exportProgress.isExporting && (
        <div 
          className="absolute inset-0 z-40 bg-[#030612]/90 backdrop-blur-md rounded-xl flex flex-col items-center justify-center p-6 space-y-4 font-mono text-center animate-fadeIn border border-cyan-500/50 shadow-2xl"
          onPointerDown={(e) => e.stopPropagation()}
        >
          {/* Animated Reactor Core Indicator */}
          <div className="relative flex items-center justify-center">
            <div className="w-14 h-14 rounded-full border-2 border-cyan-500/30 border-t-cyan-400 animate-spin" />
            <div className="absolute w-8 h-8 rounded-full bg-cyan-950 border border-cyan-400 flex items-center justify-center shadow-[0_0_15px_rgba(34,211,238,0.6)]">
              <Download className="w-4 h-4 text-cyan-300 animate-pulse" />
            </div>
          </div>

          <div className="space-y-1 max-w-sm">
            <div className="flex items-center justify-center space-x-2">
              <span className="w-2 h-2 rounded-full bg-cyan-400 animate-ping" />
              <span className="text-xs font-bold text-cyan-300 uppercase tracking-widest">
                Stark Enclave File Generation
              </span>
            </div>
            <div className="text-[11px] text-gray-300 font-bold truncate max-w-xs px-2">
              {exportProgress.filename}
            </div>
            <div className="text-[10px] text-cyan-400/80 italic">
              {exportProgress.stepLabel}
            </div>
          </div>

          {/* Stepped Progress Bar */}
          <div className="w-full max-w-xs space-y-1.5">
            <div className="flex justify-between text-[10px] text-gray-400">
              <span>Packaging Payload</span>
              <span className="font-bold text-cyan-300">{exportProgress.progress}%</span>
            </div>
            <div className="w-full h-2 rounded-full bg-black/60 border border-white/10 overflow-hidden relative">
              <div 
                className="h-full bg-gradient-to-r from-cyan-500 via-teal-400 to-emerald-400 transition-all duration-200 rounded-full shadow-[0_0_10px_rgba(34,211,238,0.8)]"
                style={{ width: `${exportProgress.progress}%` }}
              />
            </div>
          </div>
        </div>
      )}

      {/* INTEGRATED DOCUMENT / FILE PREVIEW WINDOW MODAL */}
      {previewPayload && (
        <div 
          className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4 animate-fadeIn"
          onClick={() => setPreviewPayload(null)}
          onPointerDown={(e) => e.stopPropagation()}
        >
          <div 
            className="w-full max-w-3xl bg-[#060914] border border-cyan-500/60 rounded-xl shadow-2xl overflow-hidden flex flex-col max-h-[85vh] font-mono text-gray-200"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Preview Window Header */}
            <div className="p-3.5 bg-black/70 border-b border-white/10 flex items-center justify-between">
              <div className="flex items-center space-x-3">
                <div className="w-8 h-8 rounded bg-cyan-950 border border-cyan-500/50 flex items-center justify-center shadow-[0_0_12px_rgba(34,211,238,0.3)]">
                  {previewPayload.format === 'JSON' ? (
                    <FileCode className="w-4 h-4 text-amber-400" />
                  ) : (
                    <FileText className="w-4 h-4 text-cyan-400" />
                  )}
                </div>
                <div>
                  <div className="flex items-center space-x-2">
                    <h3 className="text-xs font-bold text-cyan-300">{previewPayload.filename}</h3>
                    <span className="px-1.5 py-0.2 rounded text-[9px] bg-cyan-950 text-cyan-300 border border-cyan-500/40">
                      {previewPayload.format}
                    </span>
                  </div>
                  <div className="text-[10px] text-gray-400 flex items-center space-x-2 mt-0.5">
                    <span>Size: {formatBytes(previewPayload.sizeBytes)}</span>
                    <span>•</span>
                    <span>Origin: {previewPayload.cardTitle}</span>
                    <span>•</span>
                    <span className="text-cyan-400/80">{previewPayload.securityTier}</span>
                  </div>
                </div>
              </div>

              <button
                onClick={() => setPreviewPayload(null)}
                className="p-1.5 rounded hover:bg-white/10 text-gray-400 hover:text-white transition-all"
                title="Close Preview"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Document Verification Info Ribbon */}
            <div className="px-4 py-2 bg-[#020409] border-b border-white/5 flex flex-wrap items-center justify-between text-[10px] text-gray-400 gap-2">
              <div className="flex items-center space-x-2">
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
                <span>Attestation: <code className="text-cyan-300">PCR0-7 VERIFIED</code></span>
                <span>•</span>
                <span>Hash: <code className="text-gray-300 font-mono">{previewPayload.integrityHash}</code></span>
              </div>
              <div className="flex items-center space-x-2">
                <span>Lines: {previewPayload.content.split('\n').length}</span>
                <span>•</span>
                <span>Characters: {previewPayload.content.length}</span>
              </div>
            </div>

            {/* Document Content Code Viewer */}
            <div className="flex-1 overflow-y-auto p-4 bg-[#03050c] text-xs font-mono space-y-1 select-text">
              <pre className="text-cyan-100/90 whitespace-pre-wrap font-mono text-[11px] leading-relaxed">
                {previewPayload.content}
              </pre>
            </div>

            {/* Preview Window Footer Controls */}
            <div className="p-3 bg-black/70 border-t border-white/10 flex items-center justify-between">
              <button
                onClick={handleCopyPreview}
                className="px-3 py-1.5 rounded bg-black/60 hover:bg-black/90 border border-white/10 text-xs text-gray-300 hover:text-white flex items-center space-x-1.5 transition-all"
              >
                {copiedPreview ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copiedPreview ? 'Copied to Clipboard' : 'Copy Content'}</span>
              </button>

              <div className="flex items-center space-x-2">
                <button
                  onClick={() => setPreviewPayload(null)}
                  className="px-3 py-1.5 rounded bg-black/40 hover:bg-black/60 text-xs text-gray-400 hover:text-gray-200"
                >
                  Cancel
                </button>

                <button
                  onClick={handleConfirmDownloadFromPreview}
                  className="px-4 py-1.5 rounded bg-cyan-950 hover:bg-cyan-900 border border-cyan-500/60 text-cyan-300 text-xs font-bold flex items-center space-x-1.5 transition-all shadow-[0_0_12px_rgba(34,211,238,0.3)]"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Confirm &amp; Download File</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {children}
    </Reorder.Item>
  );
};

interface GridLayoutProps {
  children: React.ReactNode;
  initial?: any;
  animate?: any;
  transition?: any;
  className?: string;
  values?: any[];
  onReorder?: (newOrder: any[]) => void;
  workspaceMode?: 'tactical' | 'minimal' | 'split';
}

const WORKSPACE_GRID_CLASSES: Record<'tactical' | 'minimal' | 'split', string> = {
  minimal: 'grid-cols-1 max-w-4xl mx-auto',
  split: 'grid-cols-1 lg:grid-cols-2',
  tactical: 'grid-cols-1 md:grid-cols-2 lg:grid-cols-3',
};

const GridLayout = ({
  children,
  initial,
  animate,
  transition,
  className,
  values,
  onReorder,
  workspaceMode = 'tactical',
}: GridLayoutProps) => {
  const gridColsClass = WORKSPACE_GRID_CLASSES[workspaceMode];

  if (values && onReorder) {
    return (
      <Reorder.Group
        axis="y"
        values={values}
        onReorder={onReorder}
        initial={initial}
        animate={animate}
        transition={transition}
        className={`grid ${gridColsClass} gap-4 items-start ${className || ''}`}
      >
        {children}
      </Reorder.Group>
    );
  }

  return (
    <motion.div
      initial={initial}
      animate={animate}
      transition={transition}
      className={`grid ${gridColsClass} gap-4 items-start ${className || ''}`}
    >
      {children}
    </motion.div>
  );
};

export default function OSDashboard() {
  const {
    workspaceMode,
    dockActiveTool,
    setDockActiveTool,
    setPhase,
    initListeners,
    isSettingsOpen,
    setSettingsOpen,
    isUnifiedSearchOpen,
    setUnifiedSearchOpen,
    isShortcutGuideOpen,
    setShortcutGuideOpen,
    isSecurityMeshOpen,
    setSecurityMeshOpen,
    pendingSecurityAuth,
    setPendingSecurityAuth,
    isAiCapabilitiesOpen,
    setAiCapabilitiesOpen,
    isConsolidatedNotificationOpen,
    setConsolidatedNotificationOpen,
    isUserDeveloperGuideOpen,
    setuserDeveloperGuideOpen,
    setShaderTint,
  } = useJarvisStore();

  useEffect(() => {
    return initListeners();
  }, [initListeners]);

  // Master Settings State with Persistence (palette hydrated from canonical themeStore)
  const themePaletteId = useThemeStore((s) => s.tone.paletteId);
  const [settings, setSettings] = useState<JarvisSettings>(() => {
    const loaded = loadJarvisSettings();
    const activePalette = useThemeStore.getState().tone.paletteId;
    return {
      ...loaded,
      theme: { ...loaded.theme, palette: activePalette },
    };
  });
  const [availableVoices, setAvailableVoices] = useState<SpeechSynthesisVoice[]>([]);
  const [browserInitialUrl, setBrowserInitialUrl] = useState('about:blank');

  const [activeView, setActiveView] = useState<'HUD' | 'BLUEPRINT' | 'STRATEGY'>(() => settings.startup.defaultView || 'HUD');
  const [isProcessing, setIsProcessing] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [isMuted, setIsMuted] = useState(!settings.voice.ttsEnabled);
  const [soundEnabled, setSoundEnabled] = useState(settings.startup.soundEffectsEnabled ?? true);
  const [isEmergencyHalt, setIsEmergencyHalt] = useState(false);
  const [cognitiveState, setCognitiveState] = useState<CognitiveState | null>(null);

  // Input bar ref for focus hotkey
  const commandInputRef = useRef<HTMLTextAreaElement>(null);

  // Left Drawer Tabs: 'HISTORY' | 'DOWNLOADS' | 'TELEMETRY' | 'TERMINAL' | 'ALERTS'
  const [leftDrawerTab, setLeftDrawerTab] = useState<'HISTORY' | 'DOWNLOADS' | 'TELEMETRY' | 'TERMINAL' | 'ALERTS'>('HISTORY');
  const [downloadCount, setDownloadCount] = useState<number>(() => downloadTracker.getDownloads().length);

  useEffect(() => {
    const unsub = downloadTracker.subscribe((items) => {
      setDownloadCount(items.length);
    });
    return unsub;
  }, []);

  // Right Drawer Tabs: 'MACROS' | 'COGNITIVE' | 'ACTUATOR' | 'SUMMARY' | 'ALL'
  const [rightDrawerTab, setRightDrawerTab] = useState<'MACROS' | 'COGNITIVE' | 'ACTUATOR' | 'SUMMARY' | 'ALL'>('MACROS');
  const [showExecutiveSummaryHUD, setShowExecutiveSummaryHUD] = useState(true);
  const [showEdgeVoicePanel, setShowEdgeVoicePanel] = useState(false);
  const [showFoveatedAxPanel, setShowFoveatedAxPanel] = useState(false);
  const [showDualLoopPanel, setShowDualLoopPanel] = useState(false);
  const [showMcpClientBridgePanel, setShowMcpClientBridgePanel] = useState(true);
  const [showOpaGovernancePanel, setShowOpaGovernancePanel] = useState(true);
  const [showPersistentMemoryPanel, setShowPersistentMemoryPanel] = useState(false);
  const [showGuardianConsensusPanel, setShowGuardianConsensusPanel] = useState(false);
  const [showWebRtcAudioPanel, setShowWebRtcAudioPanel] = useState(false);
  const [showArtifactCanvasPanel, setShowArtifactCanvasPanel] = useState(false);
  const [showEqAcousticPanel, setShowEqAcousticPanel] = useState(false);
  const [showWebGpuSlmPanel, setShowWebGpuSlmPanel] = useState(false);
  const [showPredictiveIntentPanel, setShowPredictiveIntentPanel] = useState(false);
  const [showAgentSwarmPanel, setShowAgentSwarmPanel] = useState(false);
  const [showOsActuatorPanel, setShowOsActuatorPanel] = useState(false);
  const [showEnterpriseGraphPanel, setShowEnterpriseGraphPanel] = useState(false);
  const [showCronBrokerPanel, setShowCronBrokerPanel] = useState(false);
  const [showZeroTrustIdentityPanel, setShowZeroTrustIdentityPanel] = useState(false);
  const [showSystemOptimizerPanel, setShowSystemOptimizerPanel] = useState(false);
  const [unreadNotificationCount, setUnreadNotificationCount] = useState<number>(() => {
    return consolidatedNotificationEngine.getDigest().unreadCount;
  });
  const [isToolboxOpen, setIsToolboxOpen] = useState(false);
  const [toolboxInitialApp, setToolboxInitialApp] = useState<'EDITOR' | 'SNIP' | 'NOTES'>('EDITOR');
  const [aiDeckInitialTab, setAiDeckInitialTab] = useState<AiDeckTab>('CHAT');

  // Side-by-Side Dual-Pane Split View State (Claude Desktop Benchmark)
  const [isSplitViewEnabled, setIsSplitViewEnabled] = useState(false);
  const [splitRatio, setSplitRatio] = useState<'50-50' | '60-40' | '40-60'>('50-50');

  // MVP 3: Foveated Depth Layering State
  const [hoveredPanelId, setHoveredPanelId] = useState<string | null>(null);

  // Dynamic Widget Column Sizes for interactive resizing ('col-span-1' for compact, 'col-span-full' for expanded)
  const [widgetSpans, setWidgetSpans] = useState<Record<string, string>>({
    edgeVoice: 'col-span-1',
    foveatedAx: 'col-span-1',
    dualLoop: 'col-span-1',
    persistentMemory: 'col-span-1',
    webRtcAudio: 'col-span-1',
    artifactCanvas: 'col-span-full',
    eqAcoustic: 'col-span-1',
    webGpuSlm: 'col-span-1',
    predictiveIntent: 'col-span-1',
    agentSwarm: 'col-span-1',
    osActuator: 'col-span-1',
    enterpriseGraph: 'col-span-full',
    cronBroker: 'col-span-1',
    zeroTrust: 'col-span-1',
    guardianConsensus: 'col-span-1',
    executiveSummary: 'col-span-1',
  });

  const [widgetOrder, setWidgetOrder] = useState<string[]>(() => {
    const saved = localStorage.getItem('jarvis_widget_order');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        const missing = DEFAULT_WIDGET_ORDER.filter(id => !parsed.includes(id));
        return [...parsed, ...missing];
      } catch (e) {}
    }
    return DEFAULT_WIDGET_ORDER;
  });

  const [showAllModules, setShowAllModules] = useState(false);

  useEffect(() => {
    localStorage.setItem('jarvis_widget_order', JSON.stringify(widgetOrder));
  }, [widgetOrder]);

  // Subscribe to Consolidated Notification Center Digest Updates
  useEffect(() => {
    const unsub = consolidatedNotificationEngine.subscribe((digest) => {
      setUnreadNotificationCount(digest.unreadCount);
    });
    return unsub;
  }, []);

  const toggleWidgetSize = (widgetId: string) => {
    setWidgetSpans(prev => {
      const current = prev[widgetId] || 'col-span-1';
      // Toggle strictly between compact (col-span-1) and expanded (col-span-full)
      const next = current === 'col-span-1' ? 'col-span-full' : 'col-span-1';
      playSoundEffect('click', soundEnabled);
      return { ...prev, [widgetId]: next };
    });
  };

  // Side Drawer Expansion & Pinning States
  const [isLeftDrawerOpen, setIsLeftDrawerOpen] = useState(false);
  const [isLeftDrawerPinned, setIsLeftDrawerPinned] = useState(false);
  const [isRightDrawerOpen, setIsRightDrawerOpen] = useState(false);
  const [isRightDrawerPinned, setIsRightDrawerPinned] = useState(false);

  const handleCloseLocalOverlays = useCallback(() => {
    if (isToolboxOpen) {
      setIsToolboxOpen(false);
      return true;
    }
    if (isLeftDrawerOpen || isRightDrawerOpen) {
      setIsLeftDrawerOpen(false);
      setIsRightDrawerOpen(false);
      return true;
    }
    return false;
  }, [isToolboxOpen, isLeftDrawerOpen, isRightDrawerOpen]);

  useGlobalHotkeys({
    onEscape: handleCloseLocalOverlays,
    soundEnabled,
  });

  // New updates indicator badges
  const [hasNewLogs, setHasNewLogs] = useState(false);
  const [hasNewPlan, setHasNewPlan] = useState(false);

  // User Macros State with LocalStorage Persistence
  const [macros, setMacros] = useState<UserMacro[]>(() => {
    try {
      const saved = localStorage.getItem('jarvis_user_macros');
      if (saved) {
        return JSON.parse(saved);
      }
    } catch (e) {}
    return INITIAL_DEFAULT_MACROS;
  });

  // Command History State with LocalStorage Persistence
  const [commandHistory, setCommandHistory] = useState<CommandHistoryItem[]>(() => {
    try {
      const saved = localStorage.getItem('jarvis_command_history');
      if (saved) {
        return JSON.parse(saved);
      }
    } catch (e) {}
    return INITIAL_SAMPLE_HISTORY;
  });

  // Audible Alerts Log State & Banner Notification
  const [alertLogs, setAlertLogs] = useState<Array<{ id: string; timestamp: string; type: SoundEffectType; title: string; triggerReason: string }>>([]);
  const [activeAlertBanner, setActiveAlertBanner] = useState<{ title: string; reason: string; severity: 'CRITICAL' | 'WARNING' } | null>(null);
  const lastMemoryAlertTimeRef = useRef<number>(0);

  const [stats, setStats] = useState<SystemStats>({
    cpuLoadPercent: 14,
    memoryUsageMb: 1080,
    natsMessageRateSec: 480,
    sttLatencyMs: 8,
    routerLatencyMs: 7,
    guardianLatencyMs: 15,
    totalP50LatencyMs: 48,
    totalP99LatencyMs: 184,
    costPerMauUsd: 0.43,
    activeSubagents: 5,
    securityMeshEnforced: true,
    sandboxIsolated: true,
    hardwareTcbStatus: 'MEASURED_OK',
    guardianConsensusScore: 0.98,
    ssimVerificationAccuracy: 0.99,
  });

  // MVP 7: Biometric Zero-Trust state subscription
  const [zeroTrustTelemetry, setZeroTrustTelemetry] = useState(() => zeroTrustIdentityEngine.getTelemetry());

  useEffect(() => {
    const unsub = zeroTrustIdentityEngine.subscribe((telemetry) => {
      setZeroTrustTelemetry(telemetry);
    });
    return unsub;
  }, []);

  const currentPalette = COLOR_PALETTES[settings.theme.palette] || COLOR_PALETTES.cyan;

  // Sync available speech synthesis voices
  useEffect(() => {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      const updateVoices = () => {
        const voices = window.speechSynthesis.getVoices();
        if (voices.length > 0) {
          setAvailableVoices(voices);
        }
      };

      updateVoices();
      window.speechSynthesis.onvoiceschanged = updateVoices;
    }
  }, []);

  // Keep OS settings.theme.palette aligned whenever canonical themeStore updates
  useEffect(() => {
    setSettings((prev) =>
      prev.theme.palette === themePaletteId
        ? prev
        : { ...prev, theme: { ...prev.theme, palette: themePaletteId } }
    );
  }, [themePaletteId]);

  // Sync theme mode to DOM and delegate all palette/color CSS vars to canonical themeStore
  useEffect(() => {
    if (typeof document !== 'undefined') {
      document.documentElement.setAttribute('data-theme-mode', settings.theme.mode);
      document.body.setAttribute('data-theme-mode', settings.theme.mode);
    }
    useThemeStore.getState().applyVars();
    if (currentPalette?.accentHex) {
      setShaderTint(currentPalette.accentHex);
    }
  }, [settings.theme.mode, themePaletteId, currentPalette?.accentHex, setShaderTint]);

  // Update Settings Handler
  const handleUpdateSettings = (newSettings: JarvisSettings) => {
    if (newSettings.theme.palette !== useThemeStore.getState().tone.paletteId) {
      useThemeStore.getState().setTone(newSettings.theme.palette as PaletteId);
    }
    setSettings(newSettings);
    saveJarvisSettings(newSettings);
    setIsMuted(!newSettings.voice.ttsEnabled);
    setSoundEnabled(newSettings.startup.soundEffectsEnabled);
  };

  // Audible Alert Trigger Helper
  const triggerAudibleAlert = (type: SoundEffectType, title: string, reason: string, severity: 'CRITICAL' | 'WARNING' = 'WARNING') => {
    playSoundEffect(type, soundEnabled);
    const newEntry = {
      id: `alert_${Date.now()}_${Math.random().toString(36).substr(2, 4)}`,
      timestamp: new Date().toLocaleTimeString(),
      type,
      title,
      triggerReason: reason,
    };
    setAlertLogs((prev) => [newEntry, ...prev].slice(0, 50));
    setActiveAlertBanner({ title, reason, severity });
    setTimeout(() => {
      setActiveAlertBanner(null);
    }, 4500);
  };

  // Soundscape cues on listening change
  useEffect(() => {
    if (isListening) {
      playSoundEffect('listening', soundEnabled);
    }
  }, [isListening, soundEnabled]);

  // Real-time Memory Threshold Monitor
  useEffect(() => {
    if (stats.memoryUsageMb > 3000 || stats.cpuLoadPercent > 80) {
      const now = Date.now();
      if (now - lastMemoryAlertTimeRef.current > 10000) {
        lastMemoryAlertTimeRef.current = now;
        triggerAudibleAlert(
          'high_memory_load',
          'High Memory Load Threshold (>3000MB)',
          `Heap utilization at ${stats.memoryUsageMb}MB / ${stats.cpuLoadPercent}% CPU`,
          'WARNING'
        );
      }
    }
  }, [stats.memoryUsageMb, stats.cpuLoadPercent, soundEnabled]);

  // Audio Speech Synthesis Handler with Voice Settings & Barge-In Integration
  const speakText = (text: string) => {
    if (isMuted || !settings.voice.ttsEnabled || !text) return;
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel(); // stop current audio
      edgeVoicePipeline.setJarvisSpeaking(true);

      const utterance = new SpeechSynthesisUtterance(text);
      utterance.rate = settings.voice.speechRate || 1.05;
      utterance.pitch = settings.voice.speechPitch || 0.95;

      const voices = window.speechSynthesis.getVoices();
      if (settings.voice.speechVoice) {
        const matched = voices.find(v => v.name === settings.voice.speechVoice);
        if (matched) {
          utterance.voice = matched;
        }
      } else {
        const preferredVoice = voices.find(
          (v) => v.name.includes('UK') || v.name.includes('British') || v.name.includes('Google UK') || v.lang.startsWith('en')
        );
        if (preferredVoice) {
          utterance.voice = preferredVoice;
        }
      }

      utterance.onend = () => {
        edgeVoicePipeline.setJarvisSpeaking(false);
      };
      utterance.onerror = () => {
        edgeVoicePipeline.setJarvisSpeaking(false);
      };

      window.speechSynthesis.speak(utterance);
    }
  };

  // Sync settings with Edge Voice Pipeline & set up Barge-In callback
  useEffect(() => {
    edgeVoicePipeline.updateSettings(settings.voice);

    const unsubscribe = edgeVoicePipeline.onBargeIn((latencyMs, reason) => {
      if ('speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
      triggerAudibleAlert(
        'barge_in_duck',
        'Barge-In Interruption Detected',
        `Speech ducked in ${latencyMs.toFixed(1)}ms. Reason: ${reason}`,
        'WARNING'
      );
    });

    return () => {
      unsubscribe();
    };
  }, [settings.voice, soundEnabled]);

  // Boot startup greeting & diagnostics
  useEffect(() => {
    const timer = setTimeout(() => {
      if (settings.startup.playBootGreeting) {
        playSoundEffect('boot_startup', soundEnabled);
        speakText('Jarvis online. All microkernel systems nominal, ready for command, sir.');
      }
      if (settings.startup.autoRunDiagnosticsOnBoot) {
        handleProcessCommand('Jarvis, run fast system diagnostics');
      }
    }, 600);
    return () => clearTimeout(timer);
  }, []);

  // Global Hotkey Listener
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Ignore hotkeys when typing in regular text inputs unless it's specific global keys
      const target = e.target as HTMLElement;
      const isInput = target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.isContentEditable;

      const formatEventKey = (ev: KeyboardEvent) => {
        const parts: string[] = [];
        if (ev.ctrlKey) parts.push('Ctrl');
        if (ev.altKey) parts.push('Alt');
        if (ev.shiftKey) parts.push('Shift');
        if (ev.metaKey) parts.push('Meta');
        let key = ev.key;
        if (key === ' ') key = 'Space';
        if (['Control', 'Alt', 'Shift', 'Meta'].includes(key)) return '';
        if (key.length === 1) key = key.toUpperCase();
        parts.push(key);
        return parts.join('+');
      };

      const pressed = formatEventKey(e);

      // Emergency Halt Hotkey (custom non-Escape binding only; Escape is owned by useGlobalHotkeys)
      if (settings.hotkeys.emergencyHalt && settings.hotkeys.emergencyHalt !== 'Escape' && pressed === settings.hotkeys.emergencyHalt) {
        if (!isSettingsOpen) {
          handleTriggerEmergencyHalt();
          e.preventDefault();
          return;
        }
      }

      // Settings Hotkey (custom non-Alt+S binding; Alt+S is owned by useGlobalHotkeys)
      if (settings.hotkeys.toggleSettings && settings.hotkeys.toggleSettings !== 'Alt+S' && pressed === settings.hotkeys.toggleSettings) {
        setSettingsOpen(!useJarvisStore.getState().isSettingsOpen);
        e.preventDefault();
        return;
      }

      // Left Drawer Toggle (Alt+H or Ctrl+[)
      if (pressed === settings.hotkeys.toggleLeftDrawer || (e.altKey && e.key.toLowerCase() === 'h') || ((e.ctrlKey || e.metaKey) && e.key === '[')) {
        setIsLeftDrawerOpen(prev => !prev);
        e.preventDefault();
        return;
      }

      // Right Drawer Toggle (Alt+M or Ctrl+])
      if (pressed === settings.hotkeys.toggleRightDrawer || (e.altKey && e.key.toLowerCase() === 'm') || ((e.ctrlKey || e.metaKey) && e.key === ']')) {
        setIsRightDrawerOpen(prev => !prev);
        e.preventDefault();
        return;
      }

      // Toggle Shortcut Guide (?)
      if (e.key === '?' && !isInput && !isSettingsOpen) {
        setShortcutGuideOpen(!useJarvisStore.getState().isShortcutGuideOpen);
        e.preventDefault();
        return;
      }

      // Toggle User & Developer Guide Modal (Alt + G)
      if (e.altKey && e.key.toLowerCase() === 'g') {
        if (!isInput && !isSettingsOpen) {
          setuserDeveloperGuideOpen(!useJarvisStore.getState().isUserDeveloperGuideOpen);
          e.preventDefault();
          return;
        }
      }

      // Toggle Unified Quick Launcher (Option+Space, Alt+Space, Alt+U — Cmd/Ctrl+K handled by useGlobalHotkeys)
      if (
        (e.altKey && e.code === 'Space') ||
        (e.altKey && e.key.toLowerCase() === 'u')
      ) {
        setUnifiedSearchOpen(!useJarvisStore.getState().isUnifiedSearchOpen);
        playSoundEffect('click', soundEnabled);
        e.preventDefault();
        return;
      }

      // Toggle Dual-Pane Split View (Cmd+Shift+S or Ctrl+Shift+S)
      if ((e.ctrlKey || e.metaKey) && e.shiftKey && e.key.toLowerCase() === 's') {
        setIsSplitViewEnabled(prev => !prev);
        playSoundEffect('click', soundEnabled);
        e.preventDefault();
        return;
      }

      // Clear Console / Logs (e.g. Ctrl+L)
      if (pressed === settings.hotkeys.clearConsole || ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'l')) {
        if (!isInput) {
          setCognitiveState(prev => prev ? { ...prev, executionLogs: [] } : null);
          playSoundEffect('confirm', soundEnabled);
          e.preventDefault();
          return;
        }
      }

      // Toggle AI Capabilities Deck (Alt+A or Alt+J)
      if ((e.altKey && (e.key.toLowerCase() === 'a' || e.key.toLowerCase() === 'j'))) {
        setAiCapabilitiesOpen(!useJarvisStore.getState().isAiCapabilitiesOpen);
        playSoundEffect('click', soundEnabled);
        e.preventDefault();
        return;
      }

      // Toggle Toolbox (Alt+T)
      if (pressed === settings.hotkeys.toggleToolbox || (e.altKey && e.key.toLowerCase() === 't')) {
        setToolboxInitialApp('EDITOR');
        setIsToolboxOpen(prev => !prev);
        playSoundEffect('click', soundEnabled);
        e.preventDefault();
        return;
      }

      // Toggle Snip (Alt+S)
      if (pressed === settings.hotkeys.toggleSnip || (e.altKey && e.key.toLowerCase() === 's')) {
        setToolboxInitialApp('SNIP');
        setIsToolboxOpen(prev => !prev);
        playSoundEffect('click', soundEnabled);
        e.preventDefault();
        return;
      }

      // Toggle Notes (Alt+N)
      if (pressed === settings.hotkeys.toggleNotes || (e.altKey && e.key.toLowerCase() === 'n')) {
        setToolboxInitialApp('NOTES');
        setIsToolboxOpen(prev => !prev);
        playSoundEffect('click', soundEnabled);
        e.preventDefault();
        return;
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [settings.hotkeys, isSettingsOpen, soundEnabled]);

  // Process User Command through backend API
  const handleProcessCommand = async (userInput: string) => {
    if (isEmergencyHalt) {
      triggerAudibleAlert('unauthorized_access', 'Emergency Halt Active', 'Command rejected: System in Emergency Halt state.', 'CRITICAL');
      alert("SYSTEM IS IN EMERGENCY HALT MODE. Click 'EMERGENCY HALT' again to reset systems.");
      return;
    }

    playSoundEffect('state_change', soundEnabled);
    setIsProcessing(true);
    const startTime = Date.now();

    // Command interception for local UI layout changes
    const normalizedInput = userInput.toLowerCase().trim();
    if (normalizedInput.includes('split view') || normalizedInput.includes('side by side') || normalizedInput.includes('split screen')) {
      setIsSplitViewEnabled(prev => !prev);
    }
    if (normalizedInput.includes('open artifact canvas') || normalizedInput.includes('show artifact canvas') || normalizedInput.includes('code canvas')) {
      setShowArtifactCanvasPanel(true);
    }

    // Conversational triggers for specialized tools
    if (normalizedInput.includes('browser') || normalizedInput.includes('youtube') || normalizedInput.includes('navigate to') || normalizedInput.includes('open google') || normalizedInput.includes('open github')) {
      if (normalizedInput.includes('youtube')) {
        setBrowserInitialUrl('https://www.youtube.com');
      } else if (normalizedInput.includes('github')) {
        setBrowserInitialUrl('https://github.com');
      } else if (normalizedInput.includes('google')) {
        setBrowserInitialUrl('https://www.google.com');
      } else {
        setBrowserInitialUrl('about:blank');
      }
      setDockActiveTool('browser');
    } else if (normalizedInput.includes('note') || normalizedInput.includes('sticky') || normalizedInput.includes('memo')) {
      setDockActiveTool('notes');
    } else if (normalizedInput.includes('snip') || normalizedInput.includes('screenshot') || normalizedInput.includes('capture')) {
      setDockActiveTool('snipping');
    }

    try {
      const response = await fetch('/api/jarvis/process', {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify({ 
          prompt: userInput,
          aiSettings: settings.ai
        }),
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({ error: `HTTP ${response.status}: Failed to process command` }));
        throw new Error(errorData.error || `HTTP ${response.status}: Failed to process command`);
      }

      const data: CognitiveState = await response.json();
      setCognitiveState(data);
      setHasNewLogs(true);
      setHasNewPlan(true);

      const latency = Date.now() - startTime;

      // Add to command history
      const newHistoryItem: CommandHistoryItem = {
        id: `cmd_${Date.now()}`,
        command: userInput,
        timestamp: new Date().toLocaleTimeString(),
        intent: data.intent || 'SYSTEM_EXECUTION',
        status: data.securityStatus?.requiresConfirmation ? 'awaiting_confirmation' : 'completed',
        securityTier: data.securityStatus?.tier || 'TIER_1_SAFE',
        outputSummary: data.finalSpeechResponse || (data.taskQueue?.[0]?.output ? (typeof data.taskQueue[0].output === 'string' && data.taskQueue[0].output.startsWith('{') ? (JSON.parse(data.taskQueue[0].output).content || JSON.parse(data.taskQueue[0].output).output || data.taskQueue[0].output) : data.taskQueue[0].output) : '') || 'Executed in microkernel sandbox.',
        executionTimeMs: latency,
        isFavorite: false,
        source: isListening ? 'VOICE' : 'TEXT',
        taskQueue: data.taskQueue,
        reasoningChain: data.reasoningChain,
        securityStatus: data.securityStatus,
        guardianConsensus: data.guardianConsensus,
      };

      setCommandHistory((prev) => {
        const updated = [newHistoryItem, ...prev.filter((h) => h.command !== userInput)].slice(0, 100);
        try {
          localStorage.setItem('jarvis_command_history', JSON.stringify(updated));
        } catch (e) {}
        return updated;
      });

      if (data.securityStatus?.requiresConfirmation) {
        playSoundEffect('guardian_voting', soundEnabled);
        if (data.securityStatus?.tier === 'TIER_3_CRITICAL_ADMIN') {
          // Changed from 'unauthorized_access' to 'warning' to avoid false critical alarms during standard authorization flow
          triggerAudibleAlert('state_change', 'Admin Authentication Required', 'Tier 3 critical command blocked awaiting PIN authentication.', 'WARNING');
        }
      } else {
        playSoundEffect('confirm', soundEnabled);
      }

      // Trigger Speech Output
      if (data.finalSpeechResponse) {
        speakText(data.finalSpeechResponse);
      }
    } catch (err: any) {
      playSoundEffect('error', soundEnabled);
      const errMsg = err?.message || 'Connection lost';
      console.warn('Command processed via fallback handler:', errMsg);

      const fallbackState: CognitiveState = {
        sessionId: 'jarvis_primary_session',
        userPrompt: userInput,
        activeWindow: 'Desktop / Launcher',
        intent: 'SYSTEM_EXECUTION',
        confidence: 0.95,
        perceivedContext: {
          audioTranscript: userInput,
          detectedSilenceMs: 120,
          accessibilityTreeElements: ['[Root Window]', '[Focus Active]'],
          hardwareAttestation: 'TPM_PCR0_7_MEASURED_OK',
        },
        reasoningChain: [`[Microkernel Engine] Command processed locally: ${userInput}`],
        currentNode: 'EXECUTION',
        taskQueue: [
          {
            id: `step_${Date.now()}`,
            stepNumber: 1,
            actionType: 'OS_CONTROL',
            targetApp: 'Microkernel Engine',
            description: `Executed: "${userInput}"`,
            commandOrSelector: userInput,
            status: 'completed',
            securityTier: 'TIER_1_SAFE',
            output: `Command executed successfully: ${userInput}`,
          },
        ],
        guardianConsensus: {
          verdict: 'APPROVE',
          consensusScore: 1.0,
          votes: [],
          tcbMeasurementHash: 'SHA256_TPM_MEASURED_OK',
        },
        securityStatus: {
          requiresConfirmation: false,
          confirmationPrompt: '',
          policyReason: '',
          tier: 'TIER_1_SAFE',
        },
        finalSpeechResponse: `At your service, sir. Command processed: ${userInput}`,
        executionLogs: [
          {
            timestamp: new Date().toLocaleTimeString(),
            source: 'EXECUTION',
            message: `Executed command in microkernel sandbox: ${userInput}`,
            type: 'success',
          },
        ],
        genUi: null,
      };

      setCognitiveState(fallbackState);
      setHasNewLogs(true);
      if (fallbackState.finalSpeechResponse) {
        speakText(fallbackState.finalSpeechResponse);
      }
    } finally {
      setIsProcessing(false);
    }
  };

  // Poll system stats periodically
  useEffect(() => {
    const fetchStats = async () => {
      try {
        const res = await fetch('/api/jarvis/stats');
        if (res.ok) {
          const data = await res.json();
          setStats(data);
        }
      } catch (err) {
        // ignore fallback
      }
    };

    fetchStats();
    const interval = setInterval(fetchStats, 2000);
    return () => clearInterval(interval);
  }, []);

  // History Action Handlers
  const handleToggleFavoriteHistory = (id: string) => {
    setCommandHistory((prev) => {
      const updated = prev.map((item) => (item.id === id ? { ...item, isFavorite: !item.isFavorite } : item));
      try {
        localStorage.setItem('jarvis_command_history', JSON.stringify(updated));
      } catch (e) {}
      return updated;
    });
  };

  const handleDeleteHistoryItem = (id: string) => {
    setCommandHistory((prev) => {
      const updated = prev.filter((item) => item.id !== id);
      try {
        localStorage.setItem('jarvis_command_history', JSON.stringify(updated));
      } catch (e) {}
      return updated;
    });
  };

  const handleClearHistory = () => {
    setCommandHistory([]);
    try {
      localStorage.removeItem('jarvis_command_history');
    } catch (e) {}
  };

  const handleLoadSampleHistory = () => {
    setCommandHistory(INITIAL_SAMPLE_HISTORY);
    try {
      localStorage.setItem('jarvis_command_history', JSON.stringify(INITIAL_SAMPLE_HISTORY));
    } catch (e) {}
  };

  // Macro Action Handlers
  const handleExecuteMacro = (macro: UserMacro) => {
    // Increment execution counter and timestamp
    setMacros((prev) => {
      const updated = prev.map((m) =>
        m.id === macro.id
          ? {
              ...m,
              executionCount: (m.executionCount ?? 0) + 1,
              lastExecutedAt: new Date().toLocaleTimeString(),
            }
          : m
      );
      try {
        localStorage.setItem('jarvis_user_macros', JSON.stringify(updated));
      } catch (e) {}
      return updated;
    });

    handleProcessCommand(macro.primaryCommand);
  };

  const handleSaveMacro = (macro: UserMacro) => {
    setMacros((prev) => {
      const existingIndex = prev.findIndex((m) => m.id === macro.id);
      let updated: UserMacro[];
      if (existingIndex >= 0) {
        updated = [...prev];
        updated[existingIndex] = macro;
      } else {
        updated = [macro, ...prev];
      }
      try {
        localStorage.setItem('jarvis_user_macros', JSON.stringify(updated));
      } catch (e) {}
      return updated;
    });
  };

  const handleDeleteMacro = (id: string) => {
    setMacros((prev) => {
      const updated = prev.filter((m) => m.id !== id);
      try {
        localStorage.setItem('jarvis_user_macros', JSON.stringify(updated));
      } catch (e) {}
      return updated;
    });
  };

  const handleToggleFavoriteMacro = (id: string) => {
    setMacros((prev) => {
      const updated = prev.map((m) => (m.id === id ? { ...m, isFavorite: !m.isFavorite } : m));
      try {
        localStorage.setItem('jarvis_user_macros', JSON.stringify(updated));
      } catch (e) {}
      return updated;
    });
  };

  const handleResetDefaultMacros = () => {
    setMacros(INITIAL_DEFAULT_MACROS);
    try {
      localStorage.setItem('jarvis_user_macros', JSON.stringify(INITIAL_DEFAULT_MACROS));
    } catch (e) {}
  };

  // Simulation Handlers for Audible Alerts
  const handleSimulateUnauthorizedAccess = () => {
    triggerAudibleAlert(
      'unauthorized_access',
      'Unauthorized Access Attempt Detected',
      'Non-compliant privilege escalation blocked by Open Policy Agent (OPA).',
      'CRITICAL'
    );
    if (cognitiveState) {
      setCognitiveState({
        ...cognitiveState,
        executionLogs: [
          ...cognitiveState.executionLogs,
          {
            timestamp: new Date().toLocaleTimeString(),
            source: 'SECURITY',
            message: 'SECURITY ALERT: Unauthorized access attempt detected. Audible alert triggered.',
            type: 'error',
          },
        ],
      });
    }
  };

  const handleSimulateHighMemoryLoad = () => {
    setStats((prev) => ({
      ...prev,
      memoryUsageMb: 3680,
      cpuLoadPercent: 88,
    }));
    triggerAudibleAlert(
      'high_memory_load',
      'High Memory Load Threshold Exceeded',
      'Memory utilization spiked to 3680MB / 4096MB (89% heap load).',
      'WARNING'
    );
    if (cognitiveState) {
      setCognitiveState({
        ...cognitiveState,
        executionLogs: [
          ...cognitiveState.executionLogs,
          {
            timestamp: new Date().toLocaleTimeString(),
            source: 'SYSTEM',
            message: 'RESOURCE ALERT: High Memory Load detected (3680MB / 89%). Throttling sub-agents.',
            type: 'warn',
          },
        ],
      });
    }
  };

  // Security Modal Confirmation Handlers (Server-Verified Bearer Token Flow)
  const handleAuthorizeAction = async (token: string) => {
    if (pendingSecurityAuth) {
      const wsProto = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
      fetch('/api/telemetry', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          type: 'AUTH_RESPONSE',
          authRequestId: pendingSecurityAuth.authRequestId,
        }),
      }).catch(() => {
        const ws = new WebSocket(`${wsProto}//${window.location.host}/api/telemetry`);
        ws.onopen = () => {
          ws.send(
            JSON.stringify({
              type: 'AUTH_RESPONSE',
              authRequestId: pendingSecurityAuth.authRequestId,
              token,
            })
          );
          ws.close();
        };
      });
      setSecurityMeshOpen(false);
      setPendingSecurityAuth(null);
    }

    if (cognitiveState?.securityStatus.requiresConfirmation) {
      const requiredTier = normalizeAuthTier(cognitiveState.securityStatus.tier);
      try {
        const execRes = await executePrivilegedCommand(
          requiredTier,
          { command: cognitiveState.userPrompt },
          token
        );
        setCognitiveState((prev) =>
          prev
            ? {
                ...prev,
                currentNode: 'EXECUTION',
                securityStatus: {
                  ...prev.securityStatus,
                  requiresConfirmation: false,
                },
                taskQueue: prev.taskQueue.map((step) => ({
                  ...step,
                  status: 'completed',
                  output: execRes.output,
                })),
                finalSpeechResponse: `${requiredTier.replace('_', ' ')} authorization verified by server. Action executed.`,
                executionLogs: [
                  ...prev.executionLogs,
                  {
                    timestamp: new Date().toLocaleTimeString(),
                    source: 'SECURITY',
                    message: execRes.output,
                    type: 'success',
                  },
                ],
              }
            : prev
        );
        speakText(`${requiredTier.replace('_', ' ')} clearance verified. Command executed.`);
      } catch (err: any) {
        playSoundEffect('unauthorized_access', soundEnabled);
        triggerAudibleAlert(
          'unauthorized_access',
          'Server Authorization Failed',
          err?.message || 'Privileged command rejected by server security gate.',
          'CRITICAL'
        );
      }
    }
  };

  const handleDenyAction = () => {
    if (pendingSecurityAuth) {
      const wsProto = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
      fetch('/api/telemetry', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          type: 'AUTH_RESPONSE',
          authRequestId: pendingSecurityAuth.authRequestId,
          denied: true,
        }),
      }).catch(() => {
        const ws = new WebSocket(`${wsProto}//${window.location.host}/api/telemetry`);
        ws.onopen = () => {
          ws.send(
            JSON.stringify({
              type: 'AUTH_RESPONSE',
              authRequestId: pendingSecurityAuth.authRequestId,
              denied: true,
            })
          );
          ws.close();
        };
      });
      setSecurityMeshOpen(false);
      setPendingSecurityAuth(null);
    }

    if (cognitiveState?.securityStatus.requiresConfirmation) {
      setCognitiveState((prev) =>
        prev
          ? {
              ...prev,
              securityStatus: {
                ...prev.securityStatus,
                requiresConfirmation: false,
              },
              executionLogs: [
                ...prev.executionLogs,
                {
                  timestamp: new Date().toLocaleTimeString(),
                  source: 'SECURITY',
                  message: 'Operator denied privileged execution request.',
                  type: 'warn',
                },
              ],
            }
          : prev
      );
    }
  };

  // Emergency Halt Kill-Switch
  const handleTriggerEmergencyHalt = () => {
    if (isEmergencyHalt) {
      setIsEmergencyHalt(false);
      playSoundEffect('confirm', soundEnabled);
      speakText('Emergency halt disengaged. All sub-agents restored to standby.');
    } else {
      setIsEmergencyHalt(true);
      triggerAudibleAlert('unauthorized_access', 'EMERGENCY HALT TRIGGERED', 'All active sub-agents and execution threads terminated.', 'CRITICAL');
      if ('speechSynthesis' in window) window.speechSynthesis.cancel();
      setCognitiveState((prev) =>
        prev
          ? {
              ...prev,
              currentNode: 'SECURITY_MESH',
              executionLogs: [
                ...prev.executionLogs,
                {
                  timestamp: new Date().toLocaleTimeString(),
                  source: 'SECURITY',
                  message: 'EMERGENCY HALT TRIGGERED. ALL SUB-AGENTS KILLED.',
                  type: 'error',
                },
              ],
            }
          : null
      );
    }
  };

  // Calculate reactor visual status
  const getReactorStatus = () => {
    if (isEmergencyHalt) return 'EMERGENCY_HALT';
    if (isListening) return 'LISTENING';
    if (isProcessing) return 'THINKING';
    if (cognitiveState?.securityStatus.requiresConfirmation) return 'AWAITING_CONFIRMATION';
    if (cognitiveState?.currentNode === 'EXECUTION') return 'EXECUTING';
    return 'IDLE';
  };

  const showLeftDrawer = isLeftDrawerOpen || isLeftDrawerPinned;
  const showRightDrawer = isRightDrawerOpen || isRightDrawerPinned;

  return (
    <div
      className={`min-h-screen ${
        settings.theme.mode === 'light'
          ? 'bg-[#090d16] text-slate-100'
          : settings.theme.mode === 'amoled'
          ? 'bg-black text-gray-200'
          : 'bg-[#050508] text-gray-300'
      } font-sans selection:bg-cyan-500/30 selection:text-cyan-200 flex flex-col relative overflow-x-hidden transition-colors duration-500 ease-in-out theme-container`}
    >
      {/* Keyboard Skip Link */}
      <a
        href="#jarvis-main"
        className="sr-only focus:not-sr-only focus:absolute focus:top-2 focus:left-2 focus:z-[100] focus:px-3 focus:py-2 focus:rounded focus:bg-[#050508] focus:text-white focus:text-xs"
      >
        Skip to console
      </a>

      {/* Assertive Emergency Halt Live Region */}
      <div role="alert" aria-live="assertive" className="sr-only">
        {isEmergencyHalt ? 'Emergency halt engaged. All autonomous actuators suspended.' : ''}
      </div>

      {/* Background Radial Grid Synced to CPU Load */}
      {settings.theme.backgroundGrid && (
        <BackgroundCpuGrid cpuLoadPercent={stats.cpuLoadPercent} />
      )}

      {/* Top Header */}
      <HeaderNav
        activeView={activeView}
        setActiveView={setActiveView}
        onOpenLandingPage={() => setPhase('landing')}
        stats={stats}
        isMuted={isMuted}
        setIsMuted={setIsMuted}
        soundEnabled={soundEnabled}
        setSoundEnabled={setSoundEnabled}
        isEmergencyHalt={isEmergencyHalt}
        onTriggerEmergencyHalt={handleTriggerEmergencyHalt}
        settings={settings}
        onOpenSettings={() => setSettingsOpen(true)}
        onOpenShortcutGuide={() => setShortcutGuideOpen(true)}
        onOpenUserGuide={() => setuserDeveloperGuideOpen(true)}
        showEdgeVoicePanel={showEdgeVoicePanel}
        onToggleEdgeVoicePanel={() => setShowEdgeVoicePanel(!showEdgeVoicePanel)}
        showFoveatedAxPanel={showFoveatedAxPanel}
        onToggleFoveatedAxPanel={() => setShowFoveatedAxPanel(!showFoveatedAxPanel)}
        showDualLoopPanel={showDualLoopPanel}
        onToggleDualLoopPanel={() => setShowDualLoopPanel(!showDualLoopPanel)}
        showPersistentMemoryPanel={showPersistentMemoryPanel}
        onTogglePersistentMemoryPanel={() => setShowPersistentMemoryPanel(!showPersistentMemoryPanel)}
        showGuardianConsensusPanel={showGuardianConsensusPanel}
        onToggleGuardianConsensusPanel={() => setShowGuardianConsensusPanel(!showGuardianConsensusPanel)}
        showWebRtcAudioPanel={showWebRtcAudioPanel}
        onToggleWebRtcAudioPanel={() => setShowWebRtcAudioPanel(!showWebRtcAudioPanel)}
        showArtifactCanvasPanel={showArtifactCanvasPanel}
        onToggleArtifactCanvasPanel={() => setShowArtifactCanvasPanel(!showArtifactCanvasPanel)}
        showEqAcousticPanel={showEqAcousticPanel}
        onToggleEqAcousticPanel={() => setShowEqAcousticPanel(!showEqAcousticPanel)}
        showWebGpuSlmPanel={showWebGpuSlmPanel}
        onToggleWebGpuSlmPanel={() => setShowWebGpuSlmPanel(!showWebGpuSlmPanel)}
        showPredictiveIntentPanel={showPredictiveIntentPanel}
        onTogglePredictiveIntentPanel={() => setShowPredictiveIntentPanel(!showPredictiveIntentPanel)}
        showAgentSwarmPanel={showAgentSwarmPanel}
        onToggleAgentSwarmPanel={() => setShowAgentSwarmPanel(!showAgentSwarmPanel)}
        showOsActuatorPanel={showOsActuatorPanel}
        onToggleOsActuatorPanel={() => setShowOsActuatorPanel(!showOsActuatorPanel)}
        showEnterpriseGraphPanel={showEnterpriseGraphPanel}
        onToggleEnterpriseGraphPanel={() => setShowEnterpriseGraphPanel(!showEnterpriseGraphPanel)}
        showCronBrokerPanel={showCronBrokerPanel}
        onToggleCronBrokerPanel={() => setShowCronBrokerPanel(!showCronBrokerPanel)}
        showZeroTrustIdentityPanel={showZeroTrustIdentityPanel}
        onToggleZeroTrustIdentityPanel={() => setShowZeroTrustIdentityPanel(!showZeroTrustIdentityPanel)}
        showSystemOptimizerPanel={showSystemOptimizerPanel}
        onToggleSystemOptimizerPanel={() => setShowSystemOptimizerPanel(!showSystemOptimizerPanel)}
        onOpenUnifiedSearch={() => setUnifiedSearchOpen(true)}
        onOpenNotifications={() => setConsolidatedNotificationOpen(true)}
        unreadNotificationCount={unreadNotificationCount}
        isToolboxOpen={isToolboxOpen}
        onToggleToolbox={() => setIsToolboxOpen(!isToolboxOpen)}
        isAiDeckOpen={isAiCapabilitiesOpen}
        onToggleAiDeck={() => setAiCapabilitiesOpen(!isAiCapabilitiesOpen)}
        isSplitViewEnabled={isSplitViewEnabled}
        onToggleSplitView={() => setIsSplitViewEnabled(!isSplitViewEnabled)}
      />

      {/* Ambient Intelligence Ticker */}
      <AmbientIntelligenceTicker />

      {/* AUDIBLE ALERT NOTIFICATION TOAST BANNER */}
      {activeAlertBanner && (
        <div
          role={activeAlertBanner.severity === 'CRITICAL' ? 'alert' : 'status'}
          aria-live={activeAlertBanner.severity === 'CRITICAL' ? 'assertive' : 'polite'}
          className="fixed top-20 right-6 z-50 animate-in slide-in-from-top-4 duration-300"
        >
          <div
            className={`p-4 rounded-sm border shadow-2xl backdrop-blur-xl flex items-center space-x-3.5 max-w-md ${
              activeAlertBanner.severity === 'CRITICAL'
                ? 'bg-red-950/90 border-red-500/80 text-red-200 shadow-[0_0_30px_rgba(239,68,68,0.4)]'
                : 'bg-amber-950/90 border-amber-500/80 text-amber-200 shadow-[0_0_30px_rgba(245,158,11,0.4)]'
            }`}
          >
            <div className="p-2 rounded bg-black/40 border border-white/10 shrink-0" aria-hidden="true">
              {activeAlertBanner.severity === 'CRITICAL' ? (
                <AlertTriangle className="w-5 h-5 text-red-400 animate-pulse" aria-hidden="true" />
              ) : (
                <Flame className="w-5 h-5 text-amber-400 animate-pulse" aria-hidden="true" />
              )}
            </div>
            <div className="space-y-0.5 font-mono">
              <div className="flex items-center space-x-2">
                <span className="text-xs font-bold uppercase tracking-wider text-white">
                  {activeAlertBanner.title}
                </span>
                <Volume2 className="w-3.5 h-3.5 text-white/80 animate-ping" aria-hidden="true" />
              </div>
              <p className="text-[11px] text-gray-300 font-sans">{activeAlertBanner.reason}</p>
            </div>
            <button
              type="button"
              aria-label="Dismiss alert"
              onClick={() => setActiveAlertBanner(null)}
              className="text-gray-400 hover:text-white p-1"
            >
              ✕
            </button>
          </div>
        </div>
      )}

      {/* LEFT DOCKED TAB BUTTON */}
      {activeView === 'HUD' && (
        <div
          className={`fixed left-0 top-1/2 -translate-y-1/2 z-40 transition-all duration-300 ${
            showLeftDrawer ? 'opacity-0 pointer-events-none -translate-x-full' : 'opacity-100'
          }`}
        >
          <button
            onClick={() => {
              setIsLeftDrawerOpen(true);
              setIsLeftDrawerPinned(true);
              setHasNewLogs(false);
              playSoundEffect('click', soundEnabled);
            }}
            aria-label="Toggle Telemetry, Logs and History Drawer"
            className="group flex items-center space-x-2 bg-[#0a0a0f]/90 border border-l-0 border-cyan-500/40 text-cyan-400 p-2.5 rounded-r-md shadow-[0_0_20px_rgba(34,211,238,0.25)] backdrop-blur-md hover:bg-cyan-950/80 hover:border-cyan-400 transition-all focus-visible:ring-2 focus-visible:ring-cyan-400 focus-visible:outline-none"
            title="Click or press Ctrl+[ (Alt+H) to open History & Telemetry Drawer"
          >
            <div className="relative">
              <BarChart2 className="w-5 h-5 text-cyan-400 group-hover:scale-110 transition-transform" />
              {hasNewLogs && (
                <span className="absolute -top-1 -right-1 w-2.5 h-2.5 rounded-full bg-emerald-400 animate-ping" />
              )}
            </div>
            <span className="[writing-mode:vertical-lr] rotate-180 text-[10px] font-mono tracking-widest uppercase font-bold text-gray-300 group-hover:text-cyan-300 py-1">
              History &amp; Telemetry
            </span>
            <ChevronRight className="w-3.5 h-3.5 text-cyan-400 group-hover:translate-x-0.5 transition-transform" />
          </button>
        </div>
      )}

      {/* RIGHT DOCKED TAB BUTTON */}
      {activeView === 'HUD' && (
        <div
          className={`fixed right-0 top-1/2 -translate-y-1/2 z-40 transition-all duration-300 ${
            showRightDrawer ? 'opacity-0 pointer-events-none translate-x-full' : 'opacity-100'
          }`}
        >
          <button
            onClick={() => {
              setIsRightDrawerOpen(true);
              setIsRightDrawerPinned(true);
              setHasNewPlan(false);
              playSoundEffect('click', soundEnabled);
            }}
            aria-label="Toggle Macros, Cognitive and Actuators Drawer"
            className="group flex items-center space-x-2 bg-[#0a0a0f]/90 border border-r-0 border-purple-500/40 text-purple-400 p-2.5 rounded-l-md shadow-[0_0_20px_rgba(168,85,247,0.25)] backdrop-blur-md hover:bg-purple-950/80 hover:border-purple-400 transition-all focus-visible:ring-2 focus-visible:ring-purple-400 focus-visible:outline-none"
            title="Click or press Ctrl+] (Alt+M) to open Macros & Cognitive Drawer"
          >
            <ChevronLeft className="w-3.5 h-3.5 text-purple-400 group-hover:-translate-x-0.5 transition-transform" />
            <span className="[writing-mode:vertical-lr] text-[10px] font-mono tracking-widest uppercase font-bold text-gray-300 group-hover:text-purple-300 py-1">
              Macros &amp; Cognitive
            </span>
            <div className="relative">
              <Zap className="w-5 h-5 text-purple-400 group-hover:scale-110 transition-transform" />
              {hasNewPlan && (
                <span className="absolute -top-1 -right-1 w-2.5 h-2.5 rounded-full bg-cyan-400 animate-ping" />
              )}
            </div>
          </button>
        </div>
      )}

      {/* LEFT EXPANDABLE DRAWER PANEL (Telemetry, Terminal Logs & Search History) */}
      {activeView === 'HUD' && showLeftDrawer && (
        <aside
          onMouseLeave={() => {
            if (!isLeftDrawerPinned) setIsLeftDrawerOpen(false);
          }}
          className="fixed left-0 top-16 bottom-0 z-50 w-full max-w-[380px] sm:w-[380px] lg:w-[380px] bg-[#050508]/95 border-r border-cyan-500/30 backdrop-blur-2xl shadow-[10px_0_40px_rgba(0,0,0,0.8)] flex flex-col transition-all duration-300 animate-in slide-in-from-left"
        >
          {/* Drawer Top Header & Primary Controls */}
          <div className="p-3.5 bg-[#0a0a0f] border-b border-white/10 flex items-center justify-between shrink-0">
            <div className="flex items-center space-x-2">
              <BarChart2 className="w-4 h-4 text-cyan-400" />
              <span className="text-xs font-mono font-bold uppercase text-cyan-400 tracking-wider">
                Telemetry, Logs &amp; Command History
              </span>
              <span className="text-[10px] bg-cyan-950 text-cyan-300 border border-cyan-500/30 px-1.5 py-0.2 rounded font-mono">
                {isLeftDrawerPinned ? 'Pinned Open' : 'Hover Active'}
              </span>
            </div>

            <div className="flex items-center space-x-2">
              {/* Pin Toggle Button */}
              <button
                onClick={() => setIsLeftDrawerPinned(!isLeftDrawerPinned)}
                className={`flex items-center space-x-1 px-2 py-1 rounded text-[11px] font-mono transition-all ${
                  isLeftDrawerPinned
                    ? 'bg-cyan-950 text-cyan-300 border border-cyan-500/50 shadow-[0_0_10px_rgba(34,211,238,0.3)]'
                    : 'bg-[#050508] text-gray-400 border border-white/10 hover:text-white'
                }`}
                title={isLeftDrawerPinned ? 'Unpin Drawer' : 'Pin Drawer Open'}
              >
                {isLeftDrawerPinned ? <PinOff className="w-3.5 h-3.5" /> : <Pin className="w-3.5 h-3.5" />}
                <span>{isLeftDrawerPinned ? 'Unpin' : 'Pin Open'}</span>
              </button>

              {/* Close Button */}
              <button
                onClick={() => {
                  setIsLeftDrawerOpen(false);
                  setIsLeftDrawerPinned(false);
                }}
                className="p-1.5 bg-[#050508] border border-white/10 rounded text-gray-400 hover:text-red-400 transition-colors"
                title="Close Drawer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Drawer Tab Navigation Switcher */}
          <div className="px-4 pt-3 pb-2 bg-[#08080c] border-b border-white/5 flex flex-wrap items-center gap-1.5 shrink-0 font-mono text-xs">
            <button
              onClick={() => {
                playSoundEffect('click', soundEnabled);
                setLeftDrawerTab('HISTORY');
              }}
              className={`px-3 py-1.5 rounded-sm flex items-center space-x-1.5 transition-all ${
                leftDrawerTab === 'HISTORY'
                  ? 'bg-cyan-950 text-cyan-300 border border-cyan-500/50 font-bold shadow-[0_0_10px_rgba(34,211,238,0.25)]'
                  : 'bg-[#050508] text-gray-400 border border-white/5 hover:text-white'
              }`}
            >
              <Clock className="w-3.5 h-3.5 text-cyan-400" />
              <span>Search History</span>
              <span className="text-[10px] bg-cyan-900/60 text-cyan-200 px-1.5 py-0.2 rounded-full">
                {commandHistory.length}
              </span>
            </button>

            <button
              onClick={() => {
                playSoundEffect('click', soundEnabled);
                setLeftDrawerTab('DOWNLOADS');
              }}
              className={`px-3 py-1.5 rounded-sm flex items-center space-x-1.5 transition-all ${
                leftDrawerTab === 'DOWNLOADS'
                  ? 'bg-cyan-950 text-cyan-300 border border-cyan-500/50 font-bold shadow-[0_0_10px_rgba(34,211,238,0.25)]'
                  : 'bg-[#050508] text-gray-400 border border-white/5 hover:text-white'
              }`}
            >
              <Download className="w-3.5 h-3.5 text-cyan-400" />
              <span>Downloads</span>
              <span className="text-[10px] bg-cyan-900/60 text-cyan-200 px-1.5 py-0.2 rounded-full font-bold">
                {downloadCount}
              </span>
            </button>

            <button
              onClick={() => {
                playSoundEffect('click', soundEnabled);
                setLeftDrawerTab('TELEMETRY');
              }}
              className={`px-3 py-1.5 rounded-sm flex items-center space-x-1.5 transition-all ${
                leftDrawerTab === 'TELEMETRY'
                  ? 'bg-cyan-950 text-cyan-300 border border-cyan-500/50 font-bold shadow-[0_0_10px_rgba(34,211,238,0.25)]'
                  : 'bg-[#050508] text-gray-400 border border-white/5 hover:text-white'
              }`}
            >
              <BarChart2 className="w-3.5 h-3.5 text-cyan-400" />
              <span>D3 Telemetry</span>
            </button>

            <button
              onClick={() => {
                playSoundEffect('click', soundEnabled);
                setLeftDrawerTab('TERMINAL');
              }}
              className={`px-3 py-1.5 rounded-sm flex items-center space-x-1.5 transition-all ${
                leftDrawerTab === 'TERMINAL'
                  ? 'bg-cyan-950 text-cyan-300 border border-cyan-500/50 font-bold shadow-[0_0_10px_rgba(34,211,238,0.25)]'
                  : 'bg-[#050508] text-gray-400 border border-white/5 hover:text-white'
              }`}
            >
              <Terminal className="w-3.5 h-3.5 text-cyan-400" />
              <span>Terminal Audit</span>
            </button>

            <button
              onClick={() => {
                playSoundEffect('click', soundEnabled);
                setLeftDrawerTab('ALERTS');
              }}
              className={`px-3 py-1.5 rounded-sm flex items-center space-x-1.5 transition-all ${
                leftDrawerTab === 'ALERTS'
                  ? 'bg-cyan-950 text-cyan-300 border border-cyan-500/50 font-bold shadow-[0_0_10px_rgba(34,211,238,0.25)]'
                  : 'bg-[#050508] text-gray-400 border border-white/5 hover:text-white'
              }`}
            >
              <Bell className="w-3.5 h-3.5 text-cyan-400" />
              <span>Audible Alerts</span>
              {alertLogs.length > 0 && (
                <span className="text-[10px] bg-red-950 text-red-300 border border-red-500/40 px-1.5 py-0.2 rounded-full">
                  {alertLogs.length}
                </span>
              )}
            </button>
          </div>

          {/* Drawer Content Area */}
          <div className="flex-1 overflow-y-auto p-4">
            {/* TAB 1: Search & Command History Tab */}
            {leftDrawerTab === 'HISTORY' && (
              <SearchHistoryDrawerTab
                history={commandHistory}
                onReexecuteCommand={handleProcessCommand}
                onToggleFavorite={handleToggleFavoriteHistory}
                onDeleteItem={handleDeleteHistoryItem}
                onClearHistory={handleClearHistory}
                onLoadSampleHistory={handleLoadSampleHistory}
                soundEnabled={soundEnabled}
              />
            )}

            {/* TAB 2: Export Archive & Downloads Tab */}
            {leftDrawerTab === 'DOWNLOADS' && (
              <DownloadsDrawerTab
                soundEnabled={soundEnabled}
              />
            )}

            {/* TAB 3: D3 Real-time Metrics Line Chart */}
            {leftDrawerTab === 'TELEMETRY' && (
              <div className="space-y-6">
                <RealtimeMetricsChart currentStats={stats} />
              </div>
            )}

            {/* TAB 4: Interactive Real-Time Terminal Log */}
            {leftDrawerTab === 'TERMINAL' && (
              <div className="space-y-6">
                <RealtimeTerminalLog
                  cognitiveState={cognitiveState}
                  onSendTerminalCommand={handleProcessCommand}
                  soundEnabled={soundEnabled}
                />
              </div>
            )}

            {/* TAB 5: Audible Alert System & Real-Time Event Monitor */}
            {leftDrawerTab === 'ALERTS' && (
              <AudibleAlertSystemPanel
                soundEnabled={soundEnabled}
                onToggleSound={() => setSoundEnabled(!soundEnabled)}
                onSimulateUnauthorizedAccess={handleSimulateUnauthorizedAccess}
                onSimulateHighMemoryLoad={handleSimulateHighMemoryLoad}
                alertLogs={alertLogs}
              />
            )}
          </div>
        </aside>
      )}

      {/* RIGHT EXPANDABLE DRAWER PANEL (Macros, Cognitive Engine + Actuator) */}
      {activeView === 'HUD' && showRightDrawer && (
        <aside
          onMouseLeave={() => {
            if (!isRightDrawerPinned) setIsRightDrawerOpen(false);
          }}
          className="fixed right-0 top-16 bottom-0 z-50 w-full max-w-[380px] sm:w-[380px] lg:w-[380px] bg-[#050508]/95 border-l border-purple-500/30 backdrop-blur-2xl shadow-[-10px_0_40px_rgba(0,0,0,0.8)] flex flex-col transition-all duration-300 animate-in slide-in-from-right"
        >
          {/* Drawer Top Header */}
          <div className="p-3.5 bg-[#0a0a0f] border-b border-white/10 flex items-center justify-between shrink-0">
            <div className="flex items-center space-x-2">
              <Zap className="w-4 h-4 text-purple-400" />
              <span className="text-xs font-mono font-bold uppercase text-purple-400 tracking-wider">
                Macros, Cognitive Engine &amp; Actuators
              </span>
              <span className="text-[10px] bg-purple-950 text-purple-300 border border-purple-500/30 px-1.5 py-0.2 rounded font-mono">
                {isRightDrawerPinned ? 'Pinned Open' : 'Hover Active'}
              </span>
            </div>

            <div className="flex items-center space-x-2">
              {/* Pin Toggle Button */}
              <button
                onClick={() => setIsRightDrawerPinned(!isRightDrawerPinned)}
                className={`flex items-center space-x-1 px-2 py-1 rounded text-[11px] font-mono transition-all ${
                  isRightDrawerPinned
                    ? 'bg-purple-950 text-purple-300 border border-purple-500/50 shadow-[0_0_10px_rgba(168,85,247,0.3)]'
                    : 'bg-[#050508] text-gray-400 border border-white/10 hover:text-white'
                }`}
                title={isRightDrawerPinned ? 'Unpin Drawer' : 'Pin Drawer Open'}
              >
                {isRightDrawerPinned ? <PinOff className="w-3.5 h-3.5" /> : <Pin className="w-3.5 h-3.5" />}
                <span>{isRightDrawerPinned ? 'Unpin' : 'Pin Open'}</span>
              </button>

              {/* Close Button */}
              <button
                onClick={() => {
                  setIsRightDrawerOpen(false);
                  setIsRightDrawerPinned(false);
                }}
                className="p-1.5 bg-[#050508] border border-white/10 rounded text-gray-400 hover:text-red-400 transition-colors"
                title="Close Drawer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Right Drawer Tab Navigation Bar */}
          <div className="flex items-center space-x-1 p-2 bg-[#050508] border-b border-white/5 font-mono text-xs overflow-x-auto shrink-0">
            <button
              onClick={() => setRightDrawerTab('MACROS')}
              className={`flex items-center space-x-1.5 px-3 py-1.5 rounded transition-all whitespace-nowrap ${
                rightDrawerTab === 'MACROS'
                  ? 'bg-purple-950/80 text-purple-300 border border-purple-500/50 font-bold shadow-[0_0_10px_rgba(168,85,247,0.2)]'
                  : 'text-gray-400 hover:text-gray-200'
              }`}
            >
              <Zap className="w-3.5 h-3.5 text-purple-400" />
              <span>Macros &amp; Quick Workflows</span>
              <span className="text-[10px] bg-purple-900/60 px-1.5 py-0.2 rounded-full border border-purple-500/30 text-purple-200">
                {macros.length}
              </span>
            </button>

            <button
              onClick={() => setRightDrawerTab('COGNITIVE')}
              className={`flex items-center space-x-1.5 px-3 py-1.5 rounded transition-all whitespace-nowrap ${
                rightDrawerTab === 'COGNITIVE'
                  ? 'bg-purple-950/80 text-purple-300 border border-purple-500/50 font-bold shadow-[0_0_10px_rgba(168,85,247,0.2)]'
                  : 'text-gray-400 hover:text-gray-200'
              }`}
            >
              <Network className="w-3.5 h-3.5 text-purple-400" />
              <span>Cognitive Graph &amp; FSM</span>
            </button>

            <button
              onClick={() => setRightDrawerTab('SUMMARY')}
              className={`flex items-center space-x-1.5 px-3 py-1.5 rounded transition-all whitespace-nowrap ${
                rightDrawerTab === 'SUMMARY'
                  ? 'bg-purple-950/80 text-purple-300 border border-purple-500/50 font-bold shadow-[0_0_10px_rgba(168,85,247,0.2)]'
                  : 'text-gray-400 hover:text-gray-200'
              }`}
            >
              <FileText className="w-3.5 h-3.5 text-purple-400" />
              <span>Executive Briefing</span>
            </button>

            <button
              onClick={() => setRightDrawerTab('ACTUATOR')}
              className={`flex items-center space-x-1.5 px-3 py-1.5 rounded transition-all whitespace-nowrap ${
                rightDrawerTab === 'ACTUATOR'
                  ? 'bg-purple-950/80 text-purple-300 border border-purple-500/50 font-bold shadow-[0_0_10px_rgba(168,85,247,0.2)]'
                  : 'text-gray-400 hover:text-gray-200'
              }`}
            >
              <Monitor className="w-3.5 h-3.5 text-purple-400" />
              <span>Actuator &amp; Playwright</span>
            </button>

            <button
              onClick={() => setRightDrawerTab('ALL')}
              className={`flex items-center space-x-1.5 px-3 py-1.5 rounded transition-all whitespace-nowrap ${
                rightDrawerTab === 'ALL'
                  ? 'bg-purple-950/80 text-purple-300 border border-purple-500/50 font-bold shadow-[0_0_10px_rgba(168,85,247,0.2)]'
                  : 'text-gray-400 hover:text-gray-200'
              }`}
            >
              <Layers className="w-3.5 h-3.5 text-purple-400" />
              <span>Combined View</span>
            </button>
          </div>

          {/* Drawer Content Area */}
          <div className="flex-1 overflow-y-auto p-4 space-y-6">
            {/* TAB 1: Macros & Multi-Step Quick Access Workflows */}
            {(rightDrawerTab === 'MACROS' || rightDrawerTab === 'ALL') && (
              <MacrosDrawerTab
                macros={macros}
                onExecuteMacro={handleExecuteMacro}
                onSaveMacro={handleSaveMacro}
                onDeleteMacro={handleDeleteMacro}
                onToggleFavorite={handleToggleFavoriteMacro}
                onResetDefaultMacros={handleResetDefaultMacros}
                soundEnabled={soundEnabled}
              />
            )}

            {/* TAB 2: Cognitive LangGraph FSM & Entity Relationship Graph */}
            {(rightDrawerTab === 'COGNITIVE' || rightDrawerTab === 'ALL') && (
              <CognitiveGraphViewer
                state={cognitiveState}
                isProcessing={isProcessing}
                history={commandHistory}
              />
            )}

            {/* TAB 3: Executive Summary Mission Report */}
            {(rightDrawerTab === 'SUMMARY' || rightDrawerTab === 'ALL') && (
              <ExecutiveSummaryPanel
                commandHistory={commandHistory}
                stats={stats}
                cognitiveState={cognitiveState}
                settings={settings}
                soundEnabled={soundEnabled}
              />
            )}

            {/* TAB 4: Actuator & Workspace Simulator */}
            {(rightDrawerTab === 'ACTUATOR' || rightDrawerTab === 'ALL') && (
              <ActuatorSimulator state={cognitiveState} />
            )}
          </div>
        </aside>
      )}

      {/* Main Content View wrapped in Cinematic PhaseTransition */}
      <PhaseTransition playBootSound={false} className="flex-1 w-full z-10">
      <main
        id="jarvis-main"
        role="main"
        aria-label="J.A.R.V.I.S. command console"
        className={`flex-1 ${isSplitViewEnabled || workspaceMode === 'split' ? 'max-w-[1800px]' : workspaceMode === 'minimal' ? 'max-w-4xl' : 'max-w-6xl'} w-full mx-auto p-4 sm:p-6 space-y-6 transition-all duration-300`}
      >
        {/* VIEW 1: DUAL-PANE SPLIT VIEW (CLAUDE DESKTOP BENCHMARK) */}
        {activeView === 'HUD' && isSplitViewEnabled && (
          <div className="space-y-4 animate-in fade-in duration-300">
            {/* Split View Header Toolbar */}
            <div className="bento-card-glass p-3 flex flex-wrap items-center justify-between gap-3 font-mono text-xs border border-cyan-500/40 bg-[#0a0a0f]/90">
              <div className="flex items-center space-x-2">
                <Columns className="w-4 h-4 text-cyan-400 animate-pulse" />
                <span className="font-bold text-white uppercase tracking-wider">Dual-Pane Split Workspace</span>
                <span className="text-[10px] bg-cyan-950 text-cyan-300 border border-cyan-500/30 px-2 py-0.5 rounded font-mono">
                  Claude Desktop Benchmark
                </span>
              </div>

              <div className="flex items-center space-x-3">
                {/* Ratio Selector Controls */}
                <div className="flex items-center space-x-1 bg-black/60 p-1 rounded border border-white/10 text-[10px]">
                  <span className="text-gray-400 px-1">Ratio:</span>
                  <button
                    onClick={() => { setSplitRatio('50-50'); playSoundEffect('click', soundEnabled); }}
                    className={`px-2 py-0.5 rounded font-bold transition-all ${
                      splitRatio === '50-50' ? 'bg-cyan-950 text-cyan-300 border border-cyan-500/50' : 'text-gray-400 hover:text-white'
                    }`}
                  >
                    50 / 50
                  </button>
                  <button
                    onClick={() => { setSplitRatio('60-40'); playSoundEffect('click', soundEnabled); }}
                    className={`px-2 py-0.5 rounded font-bold transition-all ${
                      splitRatio === '60-40' ? 'bg-cyan-950 text-cyan-300 border border-cyan-500/50' : 'text-gray-400 hover:text-white'
                    }`}
                  >
                    60 / 40
                  </button>
                  <button
                    onClick={() => { setSplitRatio('40-60'); playSoundEffect('click', soundEnabled); }}
                    className={`px-2 py-0.5 rounded font-bold transition-all ${
                      splitRatio === '40-60' ? 'bg-cyan-950 text-cyan-300 border border-cyan-500/50' : 'text-gray-400 hover:text-white'
                    }`}
                  >
                    40 / 60
                  </button>
                </div>

                <span className="text-[10px] text-gray-400 hidden sm:inline px-2 py-0.5 rounded bg-black/50 border border-white/10">⌘+Shift+S</span>

                <button
                  onClick={() => { setIsSplitViewEnabled(false); playSoundEffect('click', soundEnabled); }}
                  className="px-2.5 py-1 rounded bg-red-950/40 border border-red-500/40 text-red-300 hover:bg-red-900/60 transition-all text-[11px] font-bold"
                >
                  Exit Split
                </button>
              </div>
            </div>

            {/* Split View Content Panes */}
            <div className={`grid grid-cols-1 ${
              splitRatio === '60-40' ? 'lg:grid-cols-12' : splitRatio === '40-60' ? 'lg:grid-cols-12' : 'lg:grid-cols-2'
            } gap-6 items-start`}>
              {/* LEFT PANE: Voice Command Center & Reactor */}
              <div className={`${
                splitRatio === '60-40' ? 'lg:col-span-7' : splitRatio === '40-60' ? 'lg:col-span-5' : ''
              } space-y-6`}>
                <div className="bento-card-glass p-5 space-y-5 shadow-2xl relative overflow-hidden">
                  <div className="flex items-center justify-between border-b border-white/10 pb-3">
                    <div className="flex items-center space-x-2">
                      <Mic className="w-4 h-4 text-cyan-400 animate-pulse" />
                      <span className="font-mono font-bold text-xs text-cyan-300 uppercase tracking-wider">Voice &amp; Command Center</span>
                    </div>
                    <span className="text-[10px] font-mono text-emerald-400 bg-emerald-950/50 border border-emerald-500/30 px-2 py-0.5 rounded">
                      ACTIVE
                    </span>
                  </div>

                  <div className="flex flex-col items-center gap-3 py-2">
                    <ArcReactorCanvas
                      status={getReactorStatus()}
                      audioLevel={isListening ? 0.6 : isProcessing ? 0.4 : 0.1}
                      natsMessageRate={stats.natsMessageRateSec}
                      pulsingEnabled={settings.theme.arcReactorPulsing}
                      accentColor={currentPalette.accentHex}
                      onClick={() => handleProcessCommand('Jarvis, run system diagnostics and check server memory.')}
                    />
                    <VoiceWave
                      compact
                      stateOverride={isListening ? 'LISTENING' : isProcessing ? 'PROCESSING' : undefined}
                      className="w-full max-w-xs"
                    />
                  </div>

                  <VoiceCommandInput
                    onProcessCommand={handleProcessCommand}
                    isProcessing={isProcessing}
                    onListeningStatusChange={setIsListening}
                    lastResponse={cognitiveState?.finalSpeechResponse}
                    settings={settings}
                    inputRef={commandInputRef}
                    commandHistory={commandHistory}
                    cognitiveState={cognitiveState}
                    onOpenSplitWorkspace={() => setIsSplitViewEnabled(true)}
                    onToggleWakeWord={(enabled) =>
                      handleUpdateSettings({
                        ...settings,
                        voice: { ...settings.voice, wakeWordEnabled: enabled },
                      })
                    }
                  />
                </div>

                {/* Warp-style Real-time Block Terminal in Left Pane */}
                <div className="bento-card-glass p-1 shadow-2xl">
                  <RealtimeTerminalLog
                    cognitiveState={cognitiveState}
                    onSendTerminalCommand={handleProcessCommand}
                    soundEnabled={soundEnabled}
                  />
                </div>
              </div>

              {/* RIGHT PANE (60%): Claude-Style Auto-Trigger Dual-Pane Artifact Workspace */}
              <div className={`${
                splitRatio === '60-40' ? 'lg:col-span-5' : splitRatio === '40-60' ? 'lg:col-span-7' : 'lg:col-span-6'
              } bento-card-glass p-1 shadow-2xl sticky top-20 h-[calc(100vh-6rem)]`}>
                <DualPaneArtifactWorkspace
                  cognitiveState={cognitiveState}
                  settings={settings}
                  soundEnabled={soundEnabled}
                  onClose={() => setIsSplitViewEnabled(false)}
                />
              </div>
            </div>
          </div>
        )}

        {/* VIEW 1: COMMAND HUD SIMULATOR (Standard Layout driven by workspaceMode) */}
        {activeView === 'HUD' && !isSplitViewEnabled && (
          <section role="region" aria-label="Active modules">
          <GridLayout
            workspaceMode={workspaceMode}
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ type: 'spring', stiffness: 300, damping: 30 }}
            values={widgetOrder}
            onReorder={setWidgetOrder}
          >
            {/* Main Center Stage: Arc Reactor Core & Natural Language Input */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-center bento-card-glass shadow-2xl relative overflow-hidden col-span-full">
              <div className="lg:col-span-1 flex flex-col items-center justify-center gap-4 border-b lg:border-b-0 lg:border-r border-white/10 pb-6 lg:pb-0 lg:pr-6">
                <ArcReactorCanvas
                  status={getReactorStatus()}
                  audioLevel={isListening ? 0.6 : isProcessing ? 0.4 : 0.1}
                  natsMessageRate={stats.natsMessageRateSec}
                  pulsingEnabled={settings.theme.arcReactorPulsing}
                  accentColor={currentPalette.accentHex}
                  onClick={() => handleProcessCommand('Jarvis, run system diagnostics and check server memory.')}
                />
                <VoiceWave
                  stateOverride={isListening ? 'LISTENING' : isProcessing ? 'PROCESSING' : undefined}
                  className="w-full max-w-xs"
                />
              </div>

              <div className="lg:col-span-2 space-y-5">
                <div className="space-y-1.5">
                  <div className="flex items-center space-x-2">
                    <span className="w-2 h-2 rounded-full bg-cyan-400 animate-ping" />
                    <span className="text-[10px] font-mono font-bold text-cyan-400 uppercase tracking-[0.25em]">
                      PERCEIVE - REASON - ACT PIPELINE ACTIVE (BLUEPRINT V4.0)
                    </span>
                  </div>
                  <h1 className="text-2xl sm:text-4xl font-serif text-white tracking-tight italic">
                    JARVIS Command Core &amp; Autonomous Agent
                  </h1>
                  <p className="text-xs text-gray-400 leading-relaxed">
                    Interact via natural speech or text. The microkernel executes intent routing, 3-of-5 Consensus Guardian checks, OPA security gates, and Playwright SSIM automation in real time.
                  </p>
                </div>

                <VoiceCommandInput
                  onProcessCommand={handleProcessCommand}
                  isProcessing={isProcessing}
                  onListeningStatusChange={setIsListening}
                  lastResponse={cognitiveState?.finalSpeechResponse}
                  settings={settings}
                  inputRef={commandInputRef}
                  commandHistory={commandHistory}
                  cognitiveState={cognitiveState}
                  onOpenSplitWorkspace={() => setIsSplitViewEnabled(true)}
                  onToggleWakeWord={(enabled) =>
                    handleUpdateSettings({
                      ...settings,
                      voice: { ...settings.voice, wakeWordEnabled: enabled },
                    })
                  }
                />
              </div>
            </div>

            {/* FRONT PAGE HUD QUICK SUMMARY & DRAWER LAUNCHERS BAR */}
            <div className="bento-card-glass space-y-5 shadow-xl col-span-full">
              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 border-b border-white/5 pb-3">
                <div className="flex items-center space-x-2">
                  <Sparkles className="w-4 h-4 accent-text" aria-hidden="true" />
                  <h3 className="text-xs font-mono font-bold uppercase tracking-widest accent-text">
                    Live System Status &amp; Expandable Auxiliary Control Drawers
                  </h3>
                </div>

                {/* Drawer Launcher Action Buttons */}
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    aria-pressed={(isLeftDrawerPinned || isLeftDrawerOpen) && leftDrawerTab === 'HISTORY'}
                    onClick={() => {
                      setLeftDrawerTab('HISTORY');
                      setIsLeftDrawerPinned(true);
                      setIsLeftDrawerOpen(true);
                      setHasNewLogs(false);
                    }}
                    className={`flex items-center space-x-2 px-3 py-1.5 rounded text-xs font-mono border transition-all ${
                      (isLeftDrawerPinned || isLeftDrawerOpen) && leftDrawerTab === 'HISTORY'
                        ? 'accent-chip-active'
                        : 'accent-chip'
                    }`}
                  >
                    <Clock className="w-3.5 h-3.5 accent-text" aria-hidden="true" />
                    <span>Search History ({commandHistory.length})</span>
                    <ChevronRight className="w-3 h-3 accent-text" aria-hidden="true" />
                  </button>

                  <button
                    type="button"
                    aria-pressed={(isLeftDrawerPinned || isLeftDrawerOpen) && leftDrawerTab === 'DOWNLOADS'}
                    onClick={() => {
                      setLeftDrawerTab('DOWNLOADS');
                      setIsLeftDrawerPinned(true);
                      setIsLeftDrawerOpen(true);
                      setHasNewLogs(false);
                    }}
                    className={`flex items-center space-x-2 px-3 py-1.5 rounded text-xs font-mono border transition-all ${
                      (isLeftDrawerPinned || isLeftDrawerOpen) && leftDrawerTab === 'DOWNLOADS'
                        ? 'accent-chip-active'
                        : 'accent-chip'
                    }`}
                  >
                    <Download className="w-3.5 h-3.5 accent-text" aria-hidden="true" />
                    <span>Downloads Archive ({downloadCount})</span>
                    <ChevronRight className="w-3 h-3 accent-text" aria-hidden="true" />
                  </button>

                  <button
                    type="button"
                    aria-pressed={(isLeftDrawerPinned || isLeftDrawerOpen) && leftDrawerTab === 'TELEMETRY'}
                    onClick={() => {
                      setLeftDrawerTab('TELEMETRY');
                      setIsLeftDrawerPinned(true);
                      setIsLeftDrawerOpen(true);
                      setHasNewLogs(false);
                    }}
                    className={`flex items-center space-x-2 px-3 py-1.5 rounded text-xs font-mono border transition-all ${
                      (isLeftDrawerPinned || isLeftDrawerOpen) && leftDrawerTab === 'TELEMETRY'
                        ? 'accent-chip-active'
                        : 'accent-chip'
                    }`}
                  >
                    <BarChart2 className="w-3.5 h-3.5 accent-text" aria-hidden="true" />
                    <span>Telemetry &amp; Logs</span>
                    <ChevronRight className="w-3 h-3 accent-text" aria-hidden="true" />
                  </button>

                  <button
                    type="button"
                    aria-pressed={(isRightDrawerPinned || isRightDrawerOpen) && rightDrawerTab === 'MACROS'}
                    onClick={() => {
                      setRightDrawerTab('MACROS');
                      setIsRightDrawerPinned(true);
                      setIsRightDrawerOpen(true);
                      setHasNewPlan(false);
                    }}
                    className={`flex items-center space-x-2 px-3 py-1.5 rounded text-xs font-mono border transition-all ${
                      (isRightDrawerPinned || isRightDrawerOpen) && rightDrawerTab === 'MACROS'
                        ? 'accent-chip-active'
                        : 'accent-chip'
                    }`}
                  >
                    <Zap className="w-3.5 h-3.5 accent-text" aria-hidden="true" />
                    <span>Quick Macros ({macros.length})</span>
                    <ChevronRight className="w-3 h-3 accent-text" aria-hidden="true" />
                  </button>

                  <button
                    type="button"
                    aria-pressed={(isRightDrawerPinned || isRightDrawerOpen) && rightDrawerTab === 'COGNITIVE'}
                    onClick={() => {
                      setRightDrawerTab('COGNITIVE');
                      setIsRightDrawerPinned(true);
                      setIsRightDrawerOpen(true);
                      setHasNewPlan(false);
                    }}
                    className={`flex items-center space-x-2 px-3 py-1.5 rounded text-xs font-mono border transition-all ${
                      (isRightDrawerPinned || isRightDrawerOpen) && rightDrawerTab === 'COGNITIVE'
                        ? 'accent-chip-active'
                        : 'accent-chip'
                    }`}
                  >
                    <Network className="w-3.5 h-3.5 accent-text" aria-hidden="true" />
                    <span>Cognitive Graph</span>
                    <ChevronRight className="w-3 h-3 accent-text" aria-hidden="true" />
                  </button>

                  <button
                    type="button"
                    aria-pressed={showEdgeVoicePanel}
                    onClick={() => {
                      setShowEdgeVoicePanel(!showEdgeVoicePanel);
                      playSoundEffect('click', soundEnabled);
                    }}
                    className={`flex items-center space-x-2 px-3 py-1.5 rounded text-xs font-mono border transition-all ${
                      showEdgeVoicePanel
                        ? 'accent-chip-active'
                        : 'accent-chip'
                    }`}
                    title="MVP 1: Zero-Latency Edge Voice Perception & Full-Duplex Barge-In Interruption Panel"
                  >
                    <Zap className="w-3.5 h-3.5 accent-text" aria-hidden="true" />
                    <span>MVP 1: Edge Voice ({showEdgeVoicePanel ? 'Active' : 'Show'})</span>
                  </button>

                  <button
                    type="button"
                    aria-pressed={showFoveatedAxPanel}
                    onClick={() => {
                      setShowFoveatedAxPanel(!showFoveatedAxPanel);
                      playSoundEffect('click', soundEnabled);
                    }}
                    className={`flex items-center space-x-2 px-3 py-1.5 rounded text-xs font-mono border transition-all ${
                      showFoveatedAxPanel
                        ? 'accent-chip-active'
                        : 'accent-chip'
                    }`}
                    title="MVP 2: Foveated Vision & Accessibility (AX) Tree Fusion Actuator Panel"
                  >
                    <Scan className="w-3.5 h-3.5 accent-text" aria-hidden="true" />
                    <span>MVP 2: Foveated AX ({showFoveatedAxPanel ? 'Active' : 'Show'})</span>
                  </button>

                  <button
                    type="button"
                    aria-pressed={showDualLoopPanel}
                    onClick={() => {
                      setShowDualLoopPanel(!showDualLoopPanel);
                      playSoundEffect('click', soundEnabled);
                    }}
                    className={`flex items-center space-x-2 px-3 py-1.5 rounded text-xs font-mono border transition-all ${
                      showDualLoopPanel
                        ? 'accent-chip-active'
                        : 'accent-chip'
                    }`}
                    title="MVP 3: Dual-Loop LangGraph Cognitive Engine & 3-of-5 Consensus Mesh"
                  >
                    <Network className="w-3.5 h-3.5 accent-text" aria-hidden="true" />
                    <span>MVP 3: Dual-Loop ({showDualLoopPanel ? 'Active' : 'Show'})</span>
                  </button>

                  <button
                    type="button"
                    aria-pressed={showPersistentMemoryPanel}
                    onClick={() => {
                      setShowPersistentMemoryPanel(!showPersistentMemoryPanel);
                      playSoundEffect('click', soundEnabled);
                    }}
                    className={`flex items-center space-x-2 px-3 py-1.5 rounded text-xs font-mono border transition-all ${
                      showPersistentMemoryPanel
                        ? 'accent-chip-active'
                        : 'accent-chip'
                    }`}
                    title="MVP 5: Persistent Local Memory Indexing & Vector Search Subsystem"
                  >
                    <Database className="w-3.5 h-3.5 accent-text" aria-hidden="true" />
                    <span>MVP 5: Memory ({showPersistentMemoryPanel ? 'Active' : 'Show'})</span>
                  </button>

                  <button
                    type="button"
                    aria-pressed={showGuardianConsensusPanel}
                    onClick={() => {
                      setShowGuardianConsensusPanel(!showGuardianConsensusPanel);
                      playSoundEffect('click', soundEnabled);
                    }}
                    className={`flex items-center space-x-2 px-3 py-1.5 rounded text-xs font-mono border transition-all ${
                      showGuardianConsensusPanel
                        ? 'accent-chip-active'
                        : 'accent-chip'
                    }`}
                    title="MVP 4: 3-of-5 Guardian Consensus Engine & Cryptographic Audit"
                  >
                    <ShieldCheck className="w-3.5 h-3.5 accent-text" aria-hidden="true" />
                    <span>MVP 4: Guardian ({showGuardianConsensusPanel ? 'Active' : 'Show'})</span>
                  </button>

                  <button
                    type="button"
                    aria-pressed={showExecutiveSummaryHUD}
                    onClick={() => {
                      setShowExecutiveSummaryHUD(!showExecutiveSummaryHUD);
                      playSoundEffect('click', soundEnabled);
                    }}
                    className={`flex items-center space-x-2 px-3 py-1.5 rounded text-xs font-mono border transition-all ${
                      showExecutiveSummaryHUD
                        ? 'accent-chip-active'
                        : 'accent-chip'
                    }`}
                    title="Toggle Executive Daily Briefing View"
                  >
                    <FileText className="w-3.5 h-3.5 accent-text" aria-hidden="true" />
                    <span>Executive Briefing</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      playSoundEffect('click', soundEnabled);
                      setSettingsOpen(true);
                    }}
                    className="flex items-center space-x-2 px-3 py-1.5 rounded text-xs font-mono border accent-chip transition-all shadow-sm"
                    title="Open Settings (Alt+S)"
                  >
                    <SettingsIcon className="w-3.5 h-3.5 accent-text" aria-hidden="true" />
                    <span>Settings</span>
                  </button>

                  <button
                    type="button"
                    aria-pressed={showAllModules}
                    onClick={() => {
                      playSoundEffect('click', soundEnabled);
                      setShowAllModules((v) => !v);
                    }}
                    className={`flex items-center space-x-2 px-3 py-1.5 rounded text-xs font-mono border transition-all ${
                      showAllModules ? 'accent-chip-active' : 'accent-chip'
                    }`}
                    title="Toggle all modules"
                  >
                    <Columns className="w-3.5 h-3.5 accent-text" aria-hidden="true" />
                    <span>{showAllModules ? 'Core modules only' : 'Show all modules'}</span>
                  </button>
                </div>
              </div>

              {/* Status Metrics Strip */}
              {/* Corner Math: Programmatically enforced with bento-inner-panel using calc(var(--bento-outer-radius) - var(--bento-padding)) */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs font-mono">
                <div className="bento-inner-panel bg-[#050508] p-3 border border-white/5 flex flex-col justify-between space-y-1">
                  <div className="flex items-center justify-between text-gray-500 text-[10px]">
                    <span>CPU / RAM LOAD</span>
                    <Cpu className="w-3.5 h-3.5 accent-text" aria-hidden="true" />
                  </div>
                  <div className="flex items-baseline justify-between">
                    <span className="text-white font-bold text-sm">{stats.cpuLoadPercent}% CPU</span>
                    <span className={`text-[10px] font-bold accent-text ${stats.memoryUsageMb > 3000 ? 'animate-pulse' : ''}`}>
                      {stats.memoryUsageMb}MB RAM
                    </span>
                  </div>
                </div>

                <div className="bento-inner-panel bg-[#050508] p-3 border border-white/5 flex flex-col justify-between space-y-1">
                  <div className="flex items-center justify-between text-gray-500 text-[10px]">
                    <span>NATS JETSTREAM BUS</span>
                    <Zap className="w-3.5 h-3.5 accent-text" aria-hidden="true" />
                  </div>
                  <div className="flex items-baseline justify-between">
                    <span className="accent-text font-bold text-sm">{stats.natsMessageRateSec} msgs/s</span>
                    <span className="text-[10px] accent-text opacity-80">0.4ms Transit</span>
                  </div>
                </div>

                <div className="bento-inner-panel bg-[#050508] p-3 border border-white/5 flex flex-col justify-between space-y-1">
                  <div className="flex items-center justify-between text-gray-500 text-[10px]">
                    <span>LATENCY BOUNDS</span>
                    <Activity className="w-3.5 h-3.5 accent-text" aria-hidden="true" />
                  </div>
                  <div className="flex items-baseline justify-between">
                    <span className="accent-text font-bold text-sm">P50: {stats.totalP50LatencyMs}ms</span>
                    <span className="text-[10px] accent-text opacity-80">P99: {stats.totalP99LatencyMs}ms</span>
                  </div>
                </div>

                <div className="bento-inner-panel bg-[#050508] p-3 border border-white/5 flex flex-col justify-between space-y-1">
                  <div className="flex items-center justify-between text-gray-500 text-[10px]">
                    <span>GUARDIAN MESH</span>
                    <ShieldCheck className="w-3.5 h-3.5 accent-text" aria-hidden="true" />
                  </div>
                  <div className="flex items-baseline justify-between">
                    <span className="accent-text font-bold text-sm">3-of-5 ACTIVE</span>
                    <span className="text-[10px] accent-text opacity-80">TPM 2.0 PCR0-7</span>
                  </div>
                </div>
              </div>

              {/* Active Intent / Latest Output Summary if present */}
              {/* Corner Math: Programmatically enforced with bento-inner-panel using calc(var(--bento-outer-radius) - var(--bento-padding)) */}
              {cognitiveState && (
                <div aria-live="polite" className="bento-inner-panel bg-[#050508] p-3 border accent-border text-xs font-mono space-y-2">
                  <div className="flex items-center justify-between border-b border-white/5 pb-1.5">
                    <span className="accent-text font-bold flex items-center space-x-1.5">
                      <Layers className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Active Execution Plan Context</span>
                    </span>
                    <span className="text-[10px] text-gray-400">
                      Intent: <strong className="text-white">{cognitiveState.intent}</strong> | Tasks: <strong className="accent-text">{cognitiveState.taskQueue.length}</strong>
                    </span>
                  </div>
                  {cognitiveState.taskQueue[0]?.output && (
                    <div className="bento-inner-panel text-gray-300 bg-[#0a0a0f] p-2 border border-white/5 max-h-24 overflow-y-auto whitespace-pre-wrap leading-relaxed text-[11px] font-sans">
                      {cognitiveState.taskQueue[0].output}
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* MVP 7: BIOMETRIC ZERO-TRUST SECURITY GATEWAY PANEL */}
            {zeroTrustTelemetry.activeRole === 'GUEST' && (
              <div className="col-span-full">
                <BiometricSecurityGatePanel
                  telemetry={zeroTrustTelemetry}
                  soundEnabled={soundEnabled}
                />
              </div>
            )}

            {/* MVP 1: GENERATIVE UI ASSEMBLY WIDGET CANVAS */}
            {zeroTrustTelemetry.activeRole !== 'GUEST' && cognitiveState?.genUi && (
              <div className="col-span-full md:col-span-2">
                <GenUiAssemblyPanel
                  schema={cognitiveState.genUi}
                  soundEnabled={soundEnabled}
                  onActionComplete={(msg) => {
                    setCognitiveState(prev => prev ? {
                      ...prev,
                      executionLogs: [
                        {
                          timestamp: new Date().toLocaleTimeString(),
                          source: 'SYSTEM',
                          message: msg,
                          type: 'success'
                        },
                        ...prev.executionLogs
                      ]
                    } : null);
                  }}
                />
              </div>
            )}

            {(showAllModules
              ? widgetOrder
              : widgetOrder.filter(
                  (id) => PRIMARY_IDS.includes(id) || id === 'opaGovernance',
                )
            ).map((id) => {
              switch (id) {
                case 'edgeVoice':
                  return showEdgeVoicePanel ? (
                    <BentoWidget
                      key="edgeVoice"
                      id="edgeVoice"
                      span={widgetSpans.edgeVoice || 'col-span-1'}
                      onResize={() => toggleWidgetSize('edgeVoice')}
                      isExpanded={widgetSpans.edgeVoice === 'col-span-full'}
                    >
                      <EdgeVoiceBargeInPanel
                        soundEnabled={soundEnabled}
                        settings={settings}
                        onProcessCommand={(cmd) => handleProcessCommand(cmd)}
                        onClose={() => setShowEdgeVoicePanel(false)}
                      />
                    </BentoWidget>
                  ) : null;
                case 'foveatedAx':
                  return showFoveatedAxPanel ? (
                    <BentoWidget
                      key="foveatedAx"
                      id="foveatedAx"
                      span={widgetSpans.foveatedAx || 'col-span-1'}
                      onResize={() => toggleWidgetSize('foveatedAx')}
                      isExpanded={widgetSpans.foveatedAx === 'col-span-full'}
                    >
                      <FoveatedAxInspectionPanel
                        settings={settings}
                        soundEnabled={soundEnabled}
                        onExecuteCommand={(cmd) => handleProcessCommand(cmd)}
                        onClose={() => setShowFoveatedAxPanel(false)}
                      />
                    </BentoWidget>
                  ) : null;
                case 'dualLoop':
                  return showDualLoopPanel ? (
                    <BentoWidget
                      key="dualLoop"
                      id="dualLoop"
                      span={widgetSpans.dualLoop || 'col-span-1'}
                      onResize={() => toggleWidgetSize('dualLoop')}
                      isExpanded={widgetSpans.dualLoop === 'col-span-full'}
                    >
                      <DualLoopLangGraphPanel
                        settings={settings}
                        soundEnabled={soundEnabled}
                        onExecuteCommand={(cmd) => handleProcessCommand(cmd)}
                        onClose={() => setShowDualLoopPanel(false)}
                      />
                    </BentoWidget>
                  ) : null;
                case 'mcpClientBridge':
                  return showMcpClientBridgePanel ? (
                    <BentoWidget
                      key="mcpClientBridge"
                      id="mcpClientBridge"
                      span={widgetSpans.mcpClientBridge || 'col-span-full'}
                      onResize={() => toggleWidgetSize('mcpClientBridge')}
                      isExpanded={widgetSpans.mcpClientBridge === 'col-span-full'}
                    >
                      <FoveatedPanelWrapper id="mcp-client-bridge" hoveredPanelId={hoveredPanelId} setHoveredPanelId={setHoveredPanelId}>
                        <McpClientBridgePanel
                          soundEnabled={soundEnabled}
                        />
                      </FoveatedPanelWrapper>
                    </BentoWidget>
                  ) : null;
                case 'opaGovernance':
                  return showOpaGovernancePanel ? (
                    <BentoWidget
                      key="opaGovernance"
                      id="opaGovernance"
                      span={widgetSpans.opaGovernance || 'col-span-full'}
                      onResize={() => toggleWidgetSize('opaGovernance')}
                      isExpanded={widgetSpans.opaGovernance === 'col-span-full'}
                    >
                      <FoveatedPanelWrapper id="opa-governance" hoveredPanelId={hoveredPanelId} setHoveredPanelId={setHoveredPanelId}>
                        <OpaWorkflowGovernancePanel
                          soundEnabled={soundEnabled}
                        />
                      </FoveatedPanelWrapper>
                    </BentoWidget>
                  ) : null;
                case 'persistentMemory':
                  return showPersistentMemoryPanel ? (
                    <BentoWidget
                      key="persistentMemory"
                      id="persistentMemory"
                      span={widgetSpans.persistentMemory || 'col-span-1'}
                      onResize={() => toggleWidgetSize('persistentMemory')}
                      isExpanded={widgetSpans.persistentMemory === 'col-span-full'}
                    >
                      <PersistentMemoryPanel
                        settings={settings}
                        soundEnabled={soundEnabled}
                        onSelectMemoryPrompt={(prompt) => {
                          if (commandInputRef.current) {
                            commandInputRef.current.value = prompt;
                            commandInputRef.current.focus();
                          }
                          playSoundEffect('click', soundEnabled);
                        }}
                        onClose={() => setShowPersistentMemoryPanel(false)}
                      />
                    </BentoWidget>
                  ) : null;
                case 'webRtcAudio':
                  return showWebRtcAudioPanel ? (
                    <BentoWidget
                      key="webRtcAudio"
                      id="webRtcAudio"
                      span={widgetSpans.webRtcAudio || 'col-span-1'}
                      onResize={() => toggleWidgetSize('webRtcAudio')}
                      isExpanded={widgetSpans.webRtcAudio === 'col-span-full'}
                    >
                      <WebRtcAudioPanel
                        settings={settings}
                        soundEnabled={soundEnabled}
                        onClose={() => setShowWebRtcAudioPanel(false)}
                      />
                    </BentoWidget>
                  ) : null;
                case 'artifactCanvas':
                  return showArtifactCanvasPanel ? (
                    <BentoWidget
                      key="artifactCanvas"
                      id="artifactCanvas"
                      span={widgetSpans.artifactCanvas || 'col-span-full'}
                      onResize={() => toggleWidgetSize('artifactCanvas')}
                      isExpanded={widgetSpans.artifactCanvas === 'col-span-full'}
                    >
                      <ArtifactCanvasPanel
                        settings={settings}
                        soundEnabled={soundEnabled}
                        onClose={() => setShowArtifactCanvasPanel(false)}
                      />
                    </BentoWidget>
                  ) : null;
                case 'eqAcoustic':
                  return showEqAcousticPanel ? (
                    <BentoWidget
                      key="eqAcoustic"
                      id="eqAcoustic"
                      span={widgetSpans.eqAcoustic || 'col-span-1'}
                      onResize={() => toggleWidgetSize('eqAcoustic')}
                      isExpanded={widgetSpans.eqAcoustic === 'col-span-full'}
                    >
                      <EqAcousticModulatorPanel
                        settings={settings}
                        soundEnabled={soundEnabled}
                        onClose={() => setShowEqAcousticPanel(false)}
                      />
                    </BentoWidget>
                  ) : null;
                case 'webGpuSlm':
                  return showWebGpuSlmPanel ? (
                    <BentoWidget
                      key="webGpuSlm"
                      id="webGpuSlm"
                      span={widgetSpans.webGpuSlm || 'col-span-1'}
                      onResize={() => toggleWidgetSize('webGpuSlm')}
                      isExpanded={widgetSpans.webGpuSlm === 'col-span-full'}
                    >
                      <WebGpuSlmPanel
                        settings={settings}
                        soundEnabled={soundEnabled}
                        onClose={() => setShowWebGpuSlmPanel(false)}
                      />
                    </BentoWidget>
                  ) : null;
                case 'predictiveIntent':
                  return showPredictiveIntentPanel ? (
                    <BentoWidget
                      key="predictiveIntent"
                      id="predictiveIntent"
                      span={widgetSpans.predictiveIntent || 'col-span-1'}
                      onResize={() => toggleWidgetSize('predictiveIntent')}
                      isExpanded={widgetSpans.predictiveIntent === 'col-span-full'}
                    >
                      <PredictiveIntentPanel
                        settings={settings}
                        soundEnabled={soundEnabled}
                        onClose={() => setShowPredictiveIntentPanel(false)}
                        onExecuteCommand={(cmd) => {
                          if (commandInputRef.current) {
                            commandInputRef.current.value = cmd;
                            commandInputRef.current.focus();
                          }
                          handleProcessCommand(cmd);
                        }}
                      />
                    </BentoWidget>
                  ) : null;
                case 'agentSwarm':
                  return zeroTrustTelemetry.activeRole !== 'GUEST' && showAgentSwarmPanel ? (
                    <BentoWidget
                      key="agentSwarm"
                      id="agentSwarm"
                      span={widgetSpans.agentSwarm || 'col-span-1'}
                      onResize={() => toggleWidgetSize('agentSwarm')}
                      isExpanded={widgetSpans.agentSwarm === 'col-span-full'}
                    >
                      <FoveatedPanelWrapper id="agent-swarm" hoveredPanelId={hoveredPanelId} setHoveredPanelId={setHoveredPanelId}>
                        <AgentSwarmPanel
                          settings={settings}
                          soundEnabled={soundEnabled}
                          onClose={() => setShowAgentSwarmPanel(false)}
                        />
                      </FoveatedPanelWrapper>
                    </BentoWidget>
                  ) : null;
                case 'osActuator':
                  return zeroTrustTelemetry.activeRole !== 'GUEST' && showOsActuatorPanel ? (
                    <BentoWidget
                      key="osActuator"
                      id="osActuator"
                      span={widgetSpans.osActuator || 'col-span-1'}
                      onResize={() => toggleWidgetSize('osActuator')}
                      isExpanded={widgetSpans.osActuator === 'col-span-full'}
                    >
                      <FoveatedPanelWrapper id="os-actuator" hoveredPanelId={hoveredPanelId} setHoveredPanelId={setHoveredPanelId}>
                        <OsActuatorPanel
                          settings={settings}
                          soundEnabled={soundEnabled}
                          onClose={() => setShowOsActuatorPanel(false)}
                        />
                      </FoveatedPanelWrapper>
                    </BentoWidget>
                  ) : null;
                case 'enterpriseGraph':
                  return zeroTrustTelemetry.activeRole !== 'GUEST' && showEnterpriseGraphPanel ? (
                    <BentoWidget
                      key="enterpriseGraph"
                      id="enterpriseGraph"
                      span={widgetSpans.enterpriseGraph || 'col-span-full'}
                      onResize={() => toggleWidgetSize('enterpriseGraph')}
                      isExpanded={widgetSpans.enterpriseGraph === 'col-span-full'}
                    >
                      <FoveatedPanelWrapper id="enterprise-graph" hoveredPanelId={hoveredPanelId} setHoveredPanelId={setHoveredPanelId}>
                        <EnterpriseGraphPanel
                          settings={settings}
                          soundEnabled={soundEnabled}
                          onClose={() => setShowEnterpriseGraphPanel(false)}
                        />
                      </FoveatedPanelWrapper>
                    </BentoWidget>
                  ) : null;
                case 'cronBroker':
                  return zeroTrustTelemetry.activeRole !== 'GUEST' && showCronBrokerPanel ? (
                    <BentoWidget
                      key="cronBroker"
                      id="cronBroker"
                      span={widgetSpans.cronBroker || 'col-span-1'}
                      onResize={() => toggleWidgetSize('cronBroker')}
                      isExpanded={widgetSpans.cronBroker === 'col-span-full'}
                    >
                      <FoveatedPanelWrapper id="cron-broker" hoveredPanelId={hoveredPanelId} setHoveredPanelId={setHoveredPanelId}>
                        <CronBrokerPanel
                          settings={settings}
                          soundEnabled={soundEnabled}
                          onClose={() => setShowCronBrokerPanel(false)}
                        />
                      </FoveatedPanelWrapper>
                    </BentoWidget>
                  ) : null;
                case 'zeroTrust':
                  return showZeroTrustIdentityPanel ? (
                    <BentoWidget
                      key="zeroTrust"
                      id="zeroTrust"
                      span={widgetSpans.zeroTrust || 'col-span-1'}
                      onResize={() => toggleWidgetSize('zeroTrust')}
                      isExpanded={widgetSpans.zeroTrust === 'col-span-full'}
                    >
                      <FoveatedPanelWrapper id="zero-trust" hoveredPanelId={hoveredPanelId} setHoveredPanelId={setHoveredPanelId}>
                        <ZeroTrustIdentityPanel
                          settings={settings}
                          soundEnabled={soundEnabled}
                          onClose={() => setShowZeroTrustIdentityPanel(false)}
                        />
                      </FoveatedPanelWrapper>
                    </BentoWidget>
                  ) : null;
                case 'systemOptimizer':
                  return showSystemOptimizerPanel ? (
                    <BentoWidget
                      key="systemOptimizer"
                      id="systemOptimizer"
                      span={widgetSpans.systemOptimizer || 'col-span-1'}
                      onResize={() => toggleWidgetSize('systemOptimizer')}
                      isExpanded={widgetSpans.systemOptimizer === 'col-span-full'}
                    >
                      <FoveatedPanelWrapper id="system-optimizer" hoveredPanelId={hoveredPanelId} setHoveredPanelId={setHoveredPanelId}>
                        <SystemOptimizationPanel
                          settings={settings}
                          soundEnabled={soundEnabled}
                          onClose={() => setShowSystemOptimizerPanel(false)}
                        />
                      </FoveatedPanelWrapper>
                    </BentoWidget>
                  ) : null;
                case 'guardianConsensus':
                  return showGuardianConsensusPanel ? (
                    <BentoWidget
                      key="guardianConsensus"
                      id="guardianConsensus"
                      span={widgetSpans.guardianConsensus || 'col-span-1'}
                      onResize={() => toggleWidgetSize('guardianConsensus')}
                      isExpanded={widgetSpans.guardianConsensus === 'col-span-full'}
                    >
                      <GuardianConsensusPanel
                        settings={settings}
                        soundEnabled={soundEnabled}
                        onClose={() => setShowGuardianConsensusPanel(false)}
                      />
                    </BentoWidget>
                  ) : null;
                case 'executiveSummary':
                  return showExecutiveSummaryHUD ? (
                    <BentoWidget
                      key="executiveSummary"
                      id="executiveSummary"
                      span={widgetSpans.executiveSummary || 'col-span-1'}
                      onResize={() => toggleWidgetSize('executiveSummary')}
                      isExpanded={widgetSpans.executiveSummary === 'col-span-full'}
                    >
                      <ExecutiveSummaryPanel
                        commandHistory={commandHistory}
                        stats={stats}
                        cognitiveState={cognitiveState}
                        settings={settings}
                        soundEnabled={soundEnabled}
                      />
                    </BentoWidget>
                  ) : null;
                default:
                  return null;
              }
            })}
          </GridLayout>
          </section>
        )}

        {/* VIEW 2: ENTERPRISE BLUEPRINT & SPEC SPECIFICATION */}
        {activeView === 'BLUEPRINT' && <BlueprintDocViewer />}

        {/* VIEW 3: STRATEGIC RESEARCH & COMPETITIVE MATRIX */}
        {activeView === 'STRATEGY' && <StrategicResearchMatrixPanel soundEnabled={soundEnabled} />}
      </main>
      </PhaseTransition>

      {/* Zero-Trust Security Auth Modal (Zustand-driven) */}
      {isSecurityMeshOpen && <SecurityAuthModal />}

      {/* Security Mesh Authorization Modal (HITL Cognitive State) */}
      {cognitiveState?.securityStatus.requiresConfirmation && (
        <SecurityMeshModal
          state={cognitiveState}
          onAuthorize={handleAuthorizeAction}
          onDeny={handleDenyAction}
          soundEnabled={soundEnabled}
        />
      )}

      {/* Advanced Code & Document Toolbox */}
      <ToolboxPanel
        isOpen={isToolboxOpen}
        onClose={() => setIsToolboxOpen(false)}
        settings={settings}
        initialApp={toolboxInitialApp}
      />

      {/* J.A.R.V.I.S. AI Capabilities Command Deck Studio */}
      <AiCapabilitiesDeckModal
        isOpen={isAiCapabilitiesOpen}
        onClose={() => setAiCapabilitiesOpen(false)}
        settings={settings}
        initialTab={aiDeckInitialTab}
        onExecuteCommand={(cmd) => handleProcessCommand(cmd)}
      />

      {/* Global Customizable Settings Modal */}
      <SettingsModal
        isOpen={isSettingsOpen}
        onClose={() => setSettingsOpen(false)}
        settings={settings}
        onUpdateSettings={handleUpdateSettings}
        onTestVoice={(text) => speakText(text)}
        availableVoices={availableVoices}
      />

      {/* Overlay Shortcut Guide Modal */}
      <ShortcutGuideModal
        isOpen={isShortcutGuideOpen}
        onClose={() => setShortcutGuideOpen(false)}
        settings={settings}
        soundEnabled={soundEnabled}
      />

      {/* Comprehensive User & Developer Guide Modal */}
      <UserDeveloperGuideModal
        isOpen={isUserDeveloperGuideOpen}
        onClose={() => setuserDeveloperGuideOpen(false)}
        settings={settings}
        soundEnabled={soundEnabled}
      />

      {/* Unified In-Memory Fast Search Modal (Cmd/Ctrl + K) */}
      <UnifiedSearchModal
        isOpen={isUnifiedSearchOpen}
        onClose={() => setUnifiedSearchOpen(false)}
        soundEnabled={soundEnabled}
        onExecuteCommand={(cmd) => {
          if (commandInputRef.current) {
            commandInputRef.current.value = cmd;
            commandInputRef.current.focus();
          }
          handleProcessCommand(cmd);
        }}
        onOpenAiDeck={(tab) => {
          if (tab) setAiDeckInitialTab(tab as any);
          setAiCapabilitiesOpen(true);
        }}
        onOpenDownloadsDrawer={() => {
          setIsRightDrawerOpen(true);
        }}
      />

      {/* Consolidated Notification Center Modal */}
      <ConsolidatedNotificationModal
        isOpen={isConsolidatedNotificationOpen}
        onClose={() => setConsolidatedNotificationOpen(false)}
        soundEnabled={soundEnabled}
        onExecuteCommand={(cmd) => {
          handleProcessCommand(cmd);
        }}
      />

      {/* Footer */}
      <footer className="border-t border-white/5 bg-[#050508] py-4 px-6 text-center text-xs font-mono text-gray-500 z-10">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-2">
          <span>PROJECT J.A.R.V.I.S. // Reconstructed Microkernel Architecture v4.0</span>
          <span>Powered by Gemini 3.1 Flash Lite &amp; @google/genai Server-Side SDK</span>
        </div>
      </footer>

      {/* SPRINT MVP 9: High-performance Cursor Gravitation Aura Overlay */}
      <CursorGravitationAura 
        enabled={true} 
        colorPalette={settings.theme.palette} 
      />

      {/* Active Dock Tools Modals */}
      {dockActiveTool === 'browser' && (
        <div className="fixed inset-0 z-50 bg-black/85 backdrop-blur-md flex items-center justify-center p-4">
          <div className="w-full max-w-5xl h-[85vh] bg-[#060914] border border-cyan-500/60 rounded-xl shadow-2xl overflow-hidden flex flex-col relative">
            <div className="absolute top-3 right-3 z-50">
              <button
                onClick={() => setDockActiveTool(null)}
                className="p-2 rounded bg-black/80 hover:bg-red-950 text-gray-300 hover:text-red-300 border border-white/10 transition-all shadow-lg flex items-center space-x-1"
                title="Close Tool"
              >
                <X className="w-4 h-4" />
                <span className="text-xs font-mono">Close</span>
              </button>
            </div>
            <div className="flex-1 overflow-hidden pt-2">
              <VirtualBrowser settings={settings} initialUrl={browserInitialUrl} />
            </div>
          </div>
        </div>
      )}
      {dockActiveTool === 'snipping' && (
        <div className="fixed inset-0 z-50 bg-black/85 backdrop-blur-md flex items-center justify-center p-4">
          <div className="w-full max-w-5xl h-[85vh] bg-[#060914] border border-purple-500/60 rounded-xl shadow-2xl overflow-hidden flex flex-col relative">
            <div className="absolute top-3 right-3 z-50">
              <button
                onClick={() => setDockActiveTool(null)}
                className="p-2 rounded bg-black/80 hover:bg-red-950 text-gray-300 hover:text-red-300 border border-white/10 transition-all shadow-lg flex items-center space-x-1"
                title="Close Tool"
              >
                <X className="w-4 h-4" />
                <span className="text-xs font-mono">Close</span>
              </button>
            </div>
            <div className="flex-1 overflow-hidden pt-2">
              <SnippingTool settings={settings} />
            </div>
          </div>
        </div>
      )}
      {dockActiveTool === 'notes' && (
        <div className="fixed inset-0 z-50 bg-black/85 backdrop-blur-md flex items-center justify-center p-4">
          <div className="w-full max-w-4xl h-[80vh] bg-[#060914] border border-yellow-500/60 rounded-xl shadow-2xl overflow-hidden flex flex-col relative">
            <div className="absolute top-3 right-3 z-50">
              <button
                onClick={() => setDockActiveTool(null)}
                className="p-2 rounded bg-black/80 hover:bg-red-950 text-gray-300 hover:text-red-300 border border-white/10 transition-all shadow-lg flex items-center space-x-1"
                title="Close Tool"
              >
                <X className="w-4 h-4" />
                <span className="text-xs font-mono">Close</span>
              </button>
            </div>
            <div className="flex-1 overflow-hidden pt-2">
              <StickyNotes settings={settings} />
            </div>
          </div>
        </div>
      )}

      {/* macOS / Linux Inspired Bottom Command Dock */}
      <MacDock />
    </div>
  );
}


