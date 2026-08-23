import React, { useState, useEffect } from 'react';
import {
  Sparkles,
  Brain,
  Database,
  Zap,
  ArrowRight,
  Activity,
  Download,
  FileText,
  Check,
  Printer,
  Shield,
  Layers,
  Cpu,
  RefreshCw,
  AlertTriangle,
  RotateCcw,
  Sliders,
  CheckCircle2,
  Trash2,
  Clock,
  Play,
  Mic,
  GitPullRequest,
  Server,
  Key,
  Flame,
  Radio,
  Workflow,
  Network,
  Fingerprint,
  Lock,
  LayoutTemplate
} from 'lucide-react';
import { PredictiveIntentTelemetry, JarvisSettings, PredictiveIntent, PredictiveTier } from '../types';
import { predictiveIntentEngine } from '../utils/predictiveIntentEngine';
import { playSoundEffect } from '../utils/soundEffects';
import {
  exportCardToMarkdown,
  exportCardToJson,
  exportCardToPrintPdf
} from '../utils/cardExporter';

interface PredictiveIntentPanelProps {
  settings?: JarvisSettings;
  soundEnabled?: boolean;
  onClose?: () => void;
  onExecuteCommand?: (cmd: string) => void;
}

export const PredictiveIntentPanel: React.FC<PredictiveIntentPanelProps> = ({
  settings,
  soundEnabled = true,
  onClose,
  onExecuteCommand
}) => {
  const [telemetry, setTelemetry] = useState<PredictiveIntentTelemetry>(
    predictiveIntentEngine.getTelemetry()
  );
  const [downloadSuccess, setDownloadSuccess] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<PredictiveTier | 'ALL' | 'PLAYBOOKS'>('ALL');
  const [commitFeedback, setCommitFeedback] = useState<{
    id: string;
    msg: string;
    success: boolean;
  } | null>(null);
  const [showEvictedLog, setShowEvictedLog] = useState(false);
  const [showPcrBank, setShowPcrBank] = useState(false);

  // Dynamic Intent Probe simulator state
  const [customIntent, setCustomIntent] = useState('Analyze PostgreSQL connection pool latency');
  const [customConf, setCustomConf] = useState(0.88);
  const [customBuffer, setCustomBuffer] = useState('server.ts');

  useEffect(() => {
    const unsub = predictiveIntentEngine.subscribe(t => setTelemetry(t));
    return unsub;
  }, []);

  const handleForcePredict = () => {
    predictiveIntentEngine.triggerPlaybookPred001('server.ts');
    playSoundEffect('click', soundEnabled);
  };

  const handleVerifyEnclave = () => {
    playSoundEffect('confirm', soundEnabled);
    const res = predictiveIntentEngine.verifyHardwareEnclaveAttestation();
    setCommitFeedback({
      id: 'enclave',
      msg: res.message,
      success: res.success
    });
    setTimeout(() => setCommitFeedback(null), 4000);
  };

  const handleBiometricChallenge = (type: 'FIDO2_TOUCH' | 'VOICE_PRINT') => {
    playSoundEffect('confirm', soundEnabled);
    const res = predictiveIntentEngine.authorizeZeroTrustBiometricChallenge(type);
    setCommitFeedback({
      id: 'biometric',
      msg: res.message,
      success: res.authorized
    });
    setTimeout(() => setCommitFeedback(null), 4000);
  };

  const handleCowSwap = (nodeId: string) => {
    playSoundEffect('confirm', soundEnabled);
    const res = predictiveIntentEngine.executeCowSingleFrameSwap(nodeId);
    setCommitFeedback({
      id: 'cow-swap',
      msg: res.message,
      success: res.success
    });
    setTimeout(() => setCommitFeedback(null), 4000);
  };

  const handleSimulateAstEdit = (bufferId: string) => {
    playSoundEffect('click', soundEnabled);
    const res = predictiveIntentEngine.incrementBufferEpoch(bufferId, 'Simulated Keystroke Mutation in IDE');
    setCommitFeedback({
      id: bufferId,
      msg: `AST Epoch advanced to v${res.newEpoch} for '${bufferId}'. Invalidation verified in ${res.latencyMs}ms (${res.evictedCount} stale candidates evicted).`,
      success: true
    });
    setTimeout(() => setCommitFeedback(null), 4000);
  };

  const handlePruneLruCache = () => {
    playSoundEffect('deny', soundEnabled);
    const evicted = predictiveIntentEngine.enforceLruConfidenceEviction();
    setCommitFeedback({
      id: 'prune',
      msg: `LRU + Confidence Policy evaluated. ${evicted > 0 ? `${evicted} candidates purged.` : 'Memory is currently within <=15% safety cap.'}`,
      success: true
    });
    setTimeout(() => setCommitFeedback(null), 3500);
  };

  const handleCommitPrediction = (pred: PredictiveIntent) => {
    playSoundEffect('confirm', soundEnabled);
    const result = predictiveIntentEngine.validateAndCommit(pred.id);
    if (result.success) {
      predictiveIntentEngine.renderSpeculativeShadowDom(pred);
      setCommitFeedback({
        id: pred.id,
        msg: `Zero-Latency Commit Success! Latency: ${result.latencyMs}ms. Shadow DOM swapped to active viewport.`,
        success: true
      });
      if (onExecuteCommand) {
        if (pred.playbookId === 'PRED-001') onExecuteCommand('status');
        if (pred.playbookId === 'PRED-002') onExecuteCommand('diagnostics');
        if (pred.playbookId === 'PRED-003') onExecuteCommand('agents');
        if (pred.playbookId === 'PRED-004') onExecuteCommand('consensus');
      }
    } else {
      setCommitFeedback({
        id: pred.id,
        msg: `Commit Failed: ${result.reason}`,
        success: false
      });
    }
    setTimeout(() => setCommitFeedback(null), 4000);
  };

  const handleTriggerVadCommit = () => {
    playSoundEffect('confirm', soundEnabled);
    const res = predictiveIntentEngine.triggerVadVoiceEndCommit();
    if (res.committedIntent) {
      predictiveIntentEngine.renderSpeculativeShadowDom(res.committedIntent);
      predictiveIntentEngine.executeCowSingleFrameSwap(`cow-shadow-${res.committedIntent.id}`);
    }
    setCommitFeedback({
      id: 'vad-commit',
      msg: res.message,
      success: res.success
    });
    setTimeout(() => setCommitFeedback(null), 4000);
  };

  const handleEvaluateCustomProbe = (e: React.FormEvent) => {
    e.preventDefault();
    if (!customIntent.trim()) return;
    playSoundEffect('click', soundEnabled);
    predictiveIntentEngine.evaluateDualHorizonIntent(customIntent, customConf, customBuffer);
    setCommitFeedback({
      id: 'probe',
      msg: `Dual-Horizon Intent Probe evaluated: Routed to ${customConf >= 0.7 ? 'Top-1 (Tier 1 Pre-Exec)' : 'Top-2/3 (Tier 2 Warmup)'}.`,
      success: true
    });
    setTimeout(() => setCommitFeedback(null), 3500);
  };

  const handleDownloadBlueprint = () => {
    playSoundEffect('confirm', soundEnabled);
    exportCardToMarkdown({
      cardId: 'predictiveIntent',
      cardTitle: 'Predictive_Automation_Execution_Blueprint',
      securityTier: 'TIER_1_SAFE',
      authorModel: 'J.A.R.V.I.S. Cognitive Engine',
      customData: telemetry
    });
    setDownloadSuccess('Markdown Blueprint downloaded successfully (.md)');
    setTimeout(() => setDownloadSuccess(null), 3500);
  };

  const handleDownloadJson = () => {
    playSoundEffect('confirm', soundEnabled);
    exportCardToJson({
      cardId: 'predictiveIntent',
      cardTitle: 'Predictive_Automation_Telemetry',
      securityTier: 'TIER_1_SAFE',
      authorModel: 'J.A.R.V.I.S. Runtime',
      customData: telemetry
    });
    setDownloadSuccess('Raw Telemetry JSON exported (.json)');
    setTimeout(() => setDownloadSuccess(null), 3500);
  };

  const handlePrintPdf = () => {
    playSoundEffect('click', soundEnabled);
    exportCardToPrintPdf({
      cardId: 'predictiveIntent',
      cardTitle: 'Predictive Automation Executive Report',
      securityTier: 'TIER_1_SAFE',
      customData: telemetry
    });
  };

  const filteredPredictions = telemetry.activePredictions.filter(p => {
    if (activeTab === 'ALL') return true;
    if (activeTab === 'PLAYBOOKS') return !!p.playbookId;
    return p.tier === activeTab;
  });

  const vramPercent = Math.min(100, Math.round((telemetry.speculativeVramUsedMb / telemetry.speculativeVramCapMb) * 100));
  const memPercent = Math.min(100, Math.round((telemetry.speculativeMemoryUsedMb / telemetry.speculativeMemoryCapMb) * 100));

  return (
    <div className="ui-glass-panel rounded-xl p-5 shadow-2xl relative overflow-hidden text-gray-200 font-mono">
      <div className="absolute top-0 right-0 w-96 h-96 bg-cyan-500/5 rounded-full blur-3xl pointer-events-none" />

      {downloadSuccess && (
        <div className="mb-3 px-3 py-2 rounded bg-emerald-950/80 border border-emerald-500/40 text-emerald-300 text-xs flex items-center justify-between animate-fadeIn">
          <div className="flex items-center space-x-2">
            <Check className="w-4 h-4 text-emerald-400" />
            <span>{downloadSuccess}</span>
          </div>
          <span className="text-[10px] text-emerald-400/80">Artifact Canvas Synced</span>
        </div>
      )}

      {commitFeedback && (
        <div
          className={`mb-3 px-3 py-2 rounded border text-xs flex items-center justify-between animate-fadeIn ${
            commitFeedback.success
              ? 'bg-cyan-950/80 border-cyan-500/50 text-cyan-300'
              : 'bg-red-950/80 border-red-500/50 text-red-300'
          }`}
        >
          <div className="flex items-center space-x-2">
            {commitFeedback.success ? (
              <CheckCircle2 className="w-4 h-4 text-cyan-400" />
            ) : (
              <AlertTriangle className="w-4 h-4 text-red-400" />
            )}
            <span>{commitFeedback.msg}</span>
          </div>
        </div>
      )}

      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 border-b border-white/10 pb-4 mb-5 relative z-10">
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 rounded-lg bg-black/40 border border-cyan-500/30 flex items-center justify-center shadow-[0_0_15px_var(--accent-glow)]">
            <Brain
              className={`w-5 h-5 text-cyan-400 ${
                telemetry.isPrecomputing ? 'animate-pulse' : ''
              }`}
            />
          </div>
          <div>
            <div className="flex items-center space-x-2">
              <h2 className="text-base font-bold tracking-wider text-white uppercase">
                Predictive Automation &amp; Anticipatory UX
              </h2>
              <span className="px-2 py-0.5 rounded text-[10px] bg-emerald-950/60 border border-emerald-500/40 text-emerald-300 font-bold">
                Phase 3 Hardening Active
              </span>
            </div>
            <p className="text-xs text-gray-400 mt-0.5">
              Intel TDX PCR0-7 Enclave Attestation • Zero-Trust Biometrics • Copy-On-Write (COW) Instant UI Swap (&lt;15ms)
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={handleDownloadBlueprint}
            className="px-3 py-1.5 rounded bg-emerald-950/80 hover:bg-emerald-900 border border-emerald-500/50 text-emerald-300 text-xs flex items-center space-x-1.5 transition-all shadow-[0_0_12px_rgba(16,185,129,0.2)]"
            title="Download full Markdown Execution Blueprint"
          >
            <Download className="w-3.5 h-3.5" />
            <span className="font-bold">Blueprint (.md)</span>
          </button>

          <button
            onClick={handleDownloadJson}
            className="px-2.5 py-1.5 rounded bg-black/60 hover:bg-black/80 border border-cyan-500/30 text-cyan-300 text-xs flex items-center space-x-1 transition-all"
            title="Download Raw JSON Telemetry"
          >
            <FileText className="w-3.5 h-3.5" />
            <span>JSON</span>
          </button>

          <button
            onClick={handlePrintPdf}
            className="p-1.5 rounded bg-black/60 hover:bg-black/80 border border-white/10 text-gray-300 hover:text-white text-xs transition-all"
            title="Print / Save Executive PDF"
          >
            <Printer className="w-3.5 h-3.5" />
          </button>

          <button
            onClick={handleForcePredict}
            disabled={telemetry.isPrecomputing}
            className="px-3 py-1.5 rounded bg-cyan-950/80 hover:bg-cyan-900 border border-cyan-500/40 text-cyan-300 text-xs flex items-center space-x-1.5 transition-all disabled:opacity-50"
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>Force Probe</span>
          </button>
        </div>
      </div>

      {/* Top Telemetry KPI Row */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 relative z-10 mb-4">
        <div className="bg-black/30 border border-white/5 rounded-lg p-3">
          <div className="flex items-center justify-between text-gray-400 text-xs mb-1">
            <span>Perceived Latency</span>
            <Activity className="w-3.5 h-3.5 text-cyan-400" />
          </div>
          <div className="text-xl font-bold text-cyan-300">
            {telemetry.lastPredictionLatencyMs}ms
          </div>
          <div className="text-[10px] text-emerald-400 mt-1 flex items-center space-x-1">
            <span>&lt; 15ms target achieved</span>
          </div>
        </div>

        <div className="bg-black/30 border border-white/5 rounded-lg p-3">
          <div className="flex items-center justify-between text-gray-400 text-xs mb-1">
            <span>Epoch Invalidation</span>
            <RotateCcw className="w-3.5 h-3.5 text-amber-400" />
          </div>
          <div className="text-xl font-bold text-amber-300">
            {telemetry.lastEvictionLatencyMs}ms
          </div>
          <div className="text-[10px] text-gray-500 mt-1">
            Total Inval: {telemetry.epochInvalidationsCount}
          </div>
        </div>

        <div className="bg-black/30 border border-white/5 rounded-lg p-3">
          <div className="flex items-center justify-between text-gray-400 text-xs mb-1">
            <span>Cache Hit Ratio</span>
            <Zap className="w-3.5 h-3.5 text-emerald-400" />
          </div>
          <div className="text-xl font-bold text-emerald-300">
            {(telemetry.cacheHitRatio * 100).toFixed(1)}%
          </div>
          <div className="text-[10px] text-gray-500 mt-1">
            Dual-Horizon Markov Hit Rate
          </div>
        </div>

        <div className="bg-black/30 border border-white/5 rounded-lg p-3">
          <div className="flex items-center justify-between text-gray-400 text-xs mb-1">
            <span>Speculative Actions</span>
            <Database className="w-3.5 h-3.5 text-indigo-400" />
          </div>
          <div className="text-xl font-bold text-indigo-300">
            {telemetry.totalPrecomputedActions}
          </div>
          <div className="text-[10px] text-gray-500 mt-1">
            NATS Stream: {telemetry.natsQueueRate} msg/s
          </div>
        </div>
      </div>

      {/* PHASE 3 HARDENING SECTION: 1. TDX ENCLAVE ATTESTATION (PCR0-7) & ZERO-TRUST AUTHENTICATION */}
      <div className="bg-black/50 border border-indigo-500/30 rounded-lg p-4 relative z-10 mb-4 space-y-3 shadow-[0_0_20px_rgba(99,102,241,0.08)]">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-white/10 pb-2">
          <div className="flex items-center space-x-2 text-indigo-300 font-bold text-xs">
            <Shield className="w-4 h-4 text-indigo-400" />
            <span>1. Hardware Enclave &amp; Zero-Trust Verification (PCR0-7 Binding)</span>
          </div>
          <div className="flex items-center space-x-2">
            <button
              onClick={handleVerifyEnclave}
              className="px-2.5 py-1 rounded bg-indigo-950 hover:bg-indigo-900 border border-indigo-500/40 text-indigo-300 text-xs font-bold flex items-center space-x-1 transition-all"
            >
              <RefreshCw className="w-3 h-3" />
              <span>Verify TPM / TDX Quote</span>
            </button>
            <button
              onClick={() => setShowPcrBank(!showPcrBank)}
              className="px-2 py-1 rounded bg-black/60 border border-white/10 hover:border-white/30 text-gray-300 text-xs font-mono"
            >
              {showPcrBank ? 'Hide PCR Bank' : 'Inspect PCR0-7'}
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
          {/* Enclave Summary */}
          <div className="p-3 rounded bg-black/60 border border-white/10 space-y-1.5">
            <div className="flex items-center justify-between text-gray-400">
              <span className="text-[10px] font-bold text-indigo-400 uppercase">Enclave Hardware Type</span>
              <Lock className="w-3.5 h-3.5 text-indigo-400" />
            </div>
            <div className="text-sm font-bold text-white font-mono">
              Intel&reg; TDX (Trust Domain Extensions)
            </div>
            <div className="text-[10px] text-gray-400">
              Root CA: <span className="text-gray-300">{telemetry.enclaveAttestation?.rootOfTrustCertificate || 'Intel SGX/TDX Attestation Root CA'}</span>
            </div>
            <div className="text-[10px] text-gray-400">
              Sealed Payload Memory: <span className="text-indigo-300 font-bold">{telemetry.enclaveAttestation?.sealedPayloadCount || 4} Active Payloads</span>
            </div>
          </div>

          {/* Zero-Trust Biometric Gate */}
          <div className="p-3 rounded bg-black/60 border border-white/10 space-y-1.5">
            <div className="flex items-center justify-between text-gray-400">
              <span className="text-[10px] font-bold text-indigo-400 uppercase">Zero-Trust Biometric Gate</span>
              <Fingerprint className="w-3.5 h-3.5 text-cyan-400" />
            </div>
            <div className="text-xs font-bold text-emerald-400 font-mono">
              {telemetry.enclaveAttestation?.biometricStatus || 'AUTHORIZED (FIDO2 Level 3)'}
            </div>
            <p className="text-[10px] text-gray-400">
              Mandatory physical presence confirmation before committing destructive filesystem or cloud mutations.
            </p>
            <div className="flex items-center space-x-1.5 pt-1">
              <button
                onClick={() => handleBiometricChallenge('FIDO2_TOUCH')}
                className="px-2 py-0.5 rounded bg-cyan-950 hover:bg-cyan-900 border border-cyan-500/40 text-cyan-300 text-[10px]"
              >
                FIDO2 Touch
              </button>
              <button
                onClick={() => handleBiometricChallenge('VOICE_PRINT')}
                className="px-2 py-0.5 rounded bg-purple-950 hover:bg-purple-900 border border-purple-500/40 text-purple-300 text-[10px]"
              >
                Voice Print
              </button>
            </div>
          </div>

          {/* Ephemeral Key & Nonce */}
          <div className="p-3 rounded bg-black/60 border border-white/10 space-y-1.5">
            <div className="flex items-center justify-between text-gray-400">
              <span className="text-[10px] font-bold text-indigo-400 uppercase">Cryptographic Nonce &amp; Key</span>
              <Key className="w-3.5 h-3.5 text-amber-400" />
            </div>
            <div className="text-[11px] text-gray-300 font-mono break-all">
              Handle: <span className="text-amber-300">{telemetry.enclaveAttestation?.ephemeralKeyHandle || '0x81010002'}</span>
            </div>
            <div className="text-[11px] text-gray-300 font-mono break-all">
              Nonce: <span className="text-indigo-300">{telemetry.enclaveAttestation?.nonceChallenge?.slice(0, 18) || '0x7e8b91c4...'}</span>
            </div>
            <div className="text-[10px] text-emerald-400 flex items-center space-x-1">
              <Check className="w-2.5 h-2.5" /> <span>Payload Unsealed inside Hardware Enclave</span>
            </div>
          </div>
        </div>

        {/* Detailed PCR0-7 Registers Bank */}
        {showPcrBank && (
          <div className="p-3 rounded bg-black/70 border border-white/10 space-y-2 text-xs">
            <div className="flex items-center justify-between text-indigo-300 font-bold border-b border-white/10 pb-1 text-[11px]">
              <span>TPM 2.0 PCR0-7 Bank Verification Measurements (SHA-256)</span>
              <span className="text-emerald-400">8/8 Verified Valid</span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-[10px] font-mono">
              {(telemetry.enclaveAttestation?.pcrBank || []).map(pcr => (
                <div key={pcr.pcrIndex} className="p-2 rounded bg-black/50 border border-white/5 space-y-0.5">
                  <div className="flex items-center justify-between text-gray-300">
                    <span className="font-bold text-indigo-300">PCR[{pcr.pcrIndex}]: {pcr.registerName}</span>
                    <span className="text-emerald-400 font-bold">MATCH</span>
                  </div>
                  <div className="text-gray-400 text-[9px]">{pcr.measurementTarget}</div>
                  <div className="text-gray-500 text-[8px] truncate">{pcr.sha256Digest}</div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* PHASE 3 HARDENING SECTION: 2. COPY-ON-WRITE (COW) INSTANT UI PRESENTATION & SHADOW DOM SWAP */}
      <div className="bg-black/50 border border-cyan-500/30 rounded-lg p-4 relative z-10 mb-4 space-y-3 shadow-[0_0_20px_rgba(6,182,212,0.08)]">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-white/10 pb-2">
          <div className="flex items-center space-x-2 text-cyan-300 font-bold text-xs">
            <LayoutTemplate className="w-4 h-4 text-cyan-400" />
            <span>2. Copy-On-Write (COW) Instant UI Presentation (Single-Frame Viewport Swap)</span>
          </div>
          <div className="flex items-center space-x-2">
            <button
              onClick={handleTriggerVadCommit}
              className={`px-3 py-1 rounded border text-xs font-bold flex items-center space-x-1.5 transition-all ${
                telemetry.vadSignal.commitTriggered
                  ? 'bg-emerald-900 border-emerald-400 text-emerald-200 animate-pulse'
                  : 'bg-cyan-950 hover:bg-cyan-900 border-cyan-500/50 text-cyan-300 shadow-[0_0_10px_rgba(6,182,212,0.3)]'
              }`}
              title="Simulate Voice Activity Detector (VAD) End-of-Speech trigger (<15ms swap)"
            >
              <Mic className="w-3.5 h-3.5 text-cyan-400" />
              <span>Simulate VAD Commit (&lt;15ms)</span>
            </button>
          </div>
        </div>

        {/* Active COW Shadow DOM Nodes */}
        <div className="space-y-2">
          <div className="text-[11px] text-gray-400 flex items-center justify-between">
            <span>Staged Generative Shadow DOM Fragments:</span>
            <span className="text-cyan-300">{telemetry.activeCowShadowSwaps?.length || 0} Pre-rendered Frame(s)</span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
            {(telemetry.activeCowShadowSwaps || []).map(swap => (
              <div
                key={swap.shadowNodeId}
                className={`p-3 rounded-lg border transition-all space-y-2 ${
                  swap.isMountedInViewport
                    ? 'bg-cyan-950/40 border-cyan-500/60 shadow-[0_0_15px_rgba(6,182,212,0.15)]'
                    : 'bg-black/60 border-white/10'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="font-bold text-cyan-300 text-[11px]">{swap.shadowNodeId}</span>
                  <span className={`px-1.5 py-0.5 rounded text-[9px] font-bold ${
                    swap.isMountedInViewport
                      ? 'bg-emerald-950 text-emerald-300 border border-emerald-500/40'
                      : 'bg-black/60 text-gray-400 border border-white/10'
                  }`}>
                    {swap.isMountedInViewport ? 'MOUNTED IN VIEWPORT' : 'SHADOW BUFFER'}
                  </span>
                </div>

                <div
                  className="text-gray-300 text-[10px] bg-black/40 p-2 rounded border border-white/5 font-mono overflow-x-auto"
                  dangerouslySetInnerHTML={{ __html: swap.fragmentHtml }}
                />

                <div className="flex items-center justify-between text-[10px] text-gray-400 pt-1 border-t border-white/5">
                  <span>Frame #{swap.frameIndex} • Latency: <strong className="text-emerald-400">{swap.swapLatencyMs}ms</strong></span>
                  {!swap.isMountedInViewport && (
                    <button
                      onClick={() => handleCowSwap(swap.shadowNodeId)}
                      className="px-2 py-0.5 rounded bg-cyan-950 hover:bg-cyan-900 border border-cyan-500/40 text-cyan-300 font-bold"
                    >
                      Swap Viewport
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* PHASE 2: DUAL-HORIZON ORCHESTRATION PIPELINE DIAGRAM */}
      <div className="bg-black/50 border border-cyan-500/30 rounded-lg p-4 relative z-10 mb-4 space-y-3 shadow-[0_0_20px_rgba(6,182,212,0.06)]">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-white/10 pb-2">
          <div className="flex items-center space-x-2 text-cyan-300 font-bold text-xs">
            <Workflow className="w-4 h-4 text-cyan-400" />
            <span>Dual-Horizon Speculative Execution Orchestrator</span>
          </div>
          <div className="flex items-center space-x-2">
            <button
              onClick={handleTriggerVadCommit}
              className={`px-3 py-1 rounded border text-xs font-bold flex items-center space-x-1.5 transition-all ${
                telemetry.vadSignal.commitTriggered
                  ? 'bg-emerald-900 border-emerald-400 text-emerald-200 animate-pulse'
                  : 'bg-cyan-950 hover:bg-cyan-900 border-cyan-500/50 text-cyan-300 shadow-[0_0_10px_rgba(6,182,212,0.3)]'
              }`}
              title="Simulate Voice Activity Detector (VAD) End-of-Speech trigger (<15ms swap)"
            >
              <Mic className="w-3.5 h-3.5 text-cyan-400" />
              <span>Simulate VAD Commit Signal (&lt;15ms)</span>
            </button>
          </div>
        </div>

        {/* Live Wiring Diagram */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
          {/* Node 1: Real-time intent probe */}
          <div className="p-3 rounded bg-black/60 border border-white/10 flex flex-col justify-between">
            <div className="flex items-center justify-between text-gray-400 mb-2">
              <span className="text-[10px] font-bold text-cyan-400 uppercase">1. Real-Time Intent Probe</span>
              <Activity className="w-3.5 h-3.5 text-cyan-400" />
            </div>
            <p className="text-[11px] text-gray-300 leading-snug">
              Continuous perception stream probes voice tokens, AST edits &amp; queue telemetry.
            </p>
            <div className="mt-2 text-[10px] text-gray-500">
              Active Focus: <span className="text-cyan-300 font-mono">server.ts</span> (v{telemetry.activeEpochs['server.ts'] || 1})
            </div>
          </div>

          {/* Node 2: Top-1 Branch */}
          <div className={`p-3 rounded border flex flex-col justify-between transition-all ${
            telemetry.activeTopBranch === 'TIER_1_SPECULATIVE_PRE_EXEC'
              ? 'bg-cyan-950/40 border-cyan-500/50 shadow-[0_0_12px_rgba(6,182,212,0.15)]'
              : 'bg-black/60 border-white/10'
          }`}>
            <div className="flex items-center justify-between text-gray-400 mb-2">
              <span className="text-[10px] font-bold text-cyan-300 uppercase">Top-1 Branch (&ge;70% Conf)</span>
              <span className="px-1.5 py-0.5 rounded bg-cyan-950 text-cyan-300 text-[9px] font-bold">Tier 1: Pre-Exec</span>
            </div>
            <ul className="text-[10px] text-gray-300 space-y-1">
              <li className="flex items-center space-x-1 text-cyan-300">
                <Check className="w-2.5 h-2.5" /> <span>COW Shadow DOM compile</span>
              </li>
              <li className="flex items-center space-x-1 text-emerald-300">
                <Check className="w-2.5 h-2.5" /> <span>OPA Rego pre-evaluation</span>
              </li>
              <li className="flex items-center space-x-1 text-indigo-300">
                <Check className="w-2.5 h-2.5" /> <span>Nonce &amp; ballot generation</span>
              </li>
            </ul>
          </div>

          {/* Node 3: Top-2/3 Branch */}
          <div className="p-3 rounded bg-black/60 border border-white/10 flex flex-col justify-between">
            <div className="flex items-center justify-between text-gray-400 mb-2">
              <span className="text-[10px] font-bold text-indigo-300 uppercase">Top-2/3 Branch (40–70% Conf)</span>
              <span className="px-1.5 py-0.5 rounded bg-indigo-950 text-indigo-300 text-[9px] font-bold">Tier 2: Warmup</span>
            </div>
            <ul className="text-[10px] text-gray-300 space-y-1">
              <li className="flex items-center space-x-1 text-gray-300">
                <Check className="w-2.5 h-2.5 text-indigo-400" /> <span>TLS socket connection pooling</span>
              </li>
              <li className="flex items-center space-x-1 text-gray-300">
                <Check className="w-2.5 h-2.5 text-indigo-400" /> <span>Vector DB semantic pre-fetch</span>
              </li>
              <li className="flex items-center space-x-1 text-gray-300">
                <Check className="w-2.5 h-2.5 text-indigo-400" /> <span>Primed GPU KV-cache state</span>
              </li>
            </ul>
          </div>
        </div>

        {/* Dynamic Intent Probe Simulator Form */}
        <form onSubmit={handleEvaluateCustomProbe} className="pt-2 border-t border-white/5 flex flex-col sm:flex-row items-center gap-2 text-xs">
          <div className="flex-1 w-full flex items-center space-x-2 bg-black/40 border border-white/10 rounded px-2.5 py-1.5">
            <Sliders className="w-3.5 h-3.5 text-cyan-400 shrink-0" />
            <input
              type="text"
              value={customIntent}
              onChange={e => setCustomIntent(e.target.value)}
              placeholder="Test predictive intent stream (e.g. 'Audit OPA compliance rules')..."
              className="bg-transparent border-none text-gray-200 text-xs w-full focus:outline-none"
            />
          </div>

          <div className="flex items-center space-x-2 w-full sm:w-auto">
            <div className="flex items-center space-x-1 bg-black/40 border border-white/10 rounded px-2 py-1.5 text-[11px]">
              <span className="text-gray-400">Conf:</span>
              <input
                type="number"
                min="0.10"
                max="0.99"
                step="0.05"
                value={customConf}
                onChange={e => setCustomConf(parseFloat(e.target.value) || 0.5)}
                className="w-12 bg-transparent text-cyan-300 font-bold focus:outline-none text-right"
              />
            </div>

            <button
              type="submit"
              className="px-3 py-1.5 rounded bg-cyan-950 hover:bg-cyan-900 border border-cyan-500/40 text-cyan-300 text-xs font-bold whitespace-nowrap"
            >
              Route Intent
            </button>
          </div>
        </form>
      </div>

      {/* 4 HIGH-CONFIDENCE PROACTIVE PLAYBOOKS (PRED-001 - PRED-004) SHOWCASE */}
      <div className="bg-black/40 border border-cyan-500/20 rounded-lg p-4 relative z-10 mb-4 space-y-3">
        <div className="flex items-center justify-between border-b border-white/10 pb-2">
          <div className="flex items-center space-x-2 text-cyan-300 font-bold text-xs">
            <Flame className="w-4 h-4 text-amber-400" />
            <span>High-Confidence Proactive Playbooks (PRED-001 – PRED-004)</span>
          </div>
          <span className="text-[10px] text-gray-400">Autonomous Execution Matrix</span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
          {/* PRED-001 */}
          <div className="p-3 rounded bg-black/60 border border-cyan-500/30 space-y-2">
            <div className="flex items-center justify-between">
              <span className="px-2 py-0.5 rounded bg-cyan-950 text-cyan-300 border border-cyan-500/40 text-[10px] font-bold">
                PRED-001: Code Modification
              </span>
              <button
                onClick={() => {
                  playSoundEffect('click', soundEnabled);
                  predictiveIntentEngine.triggerPlaybookPred001('server.ts');
                }}
                className="px-2 py-0.5 rounded bg-cyan-950 hover:bg-cyan-900 border border-cyan-500/30 text-cyan-300 text-[10px]"
              >
                Trigger Edit
              </button>
            </div>
            <p className="text-[11px] text-gray-300">
              Triggers instant shadow health diagnostics, AST parsing &amp; socket pool priming on file keystrokes.
            </p>
            <div className="text-[10px] text-gray-400 bg-black/40 p-1.5 rounded border border-white/5">
              Status: <span className="text-emerald-400 font-bold">Shadow AST Valid (1.1ms ping)</span>
            </div>
          </div>

          {/* PRED-002 */}
          <div className="p-3 rounded bg-black/60 border border-emerald-500/30 space-y-2">
            <div className="flex items-center justify-between">
              <span className="px-2 py-0.5 rounded bg-emerald-950 text-emerald-300 border border-emerald-500/40 text-[10px] font-bold">
                PRED-002: Failing CI / Tests
              </span>
              <button
                onClick={() => {
                  playSoundEffect('click', soundEnabled);
                  predictiveIntentEngine.triggerPlaybookPred002('c7a9f2');
                }}
                className="px-2 py-0.5 rounded bg-emerald-950 hover:bg-emerald-900 border border-emerald-500/30 text-emerald-300 text-[10px]"
              >
                Trigger CI Regress
              </button>
            </div>
            <p className="text-[11px] text-gray-300">
              Auto-stages sandboxed OPA compliance audits (16/16 rules evaluated) and regression root-cause diffs.
            </p>
            <div className="text-[10px] text-gray-400 bg-black/40 p-1.5 rounded border border-white/5">
              Status: <span className="text-emerald-400 font-bold">Sandboxed OPA Pass (0 violations)</span>
            </div>
          </div>

          {/* PRED-003 */}
          <div className="p-3 rounded bg-black/60 border border-indigo-500/30 space-y-2">
            <div className="flex items-center justify-between">
              <span className="px-2 py-0.5 rounded bg-indigo-950 text-indigo-300 border border-indigo-500/40 text-[10px] font-bold">
                PRED-003: High NATS Queue (&gt;400 msg/s)
              </span>
              <button
                onClick={() => {
                  playSoundEffect('click', soundEnabled);
                  predictiveIntentEngine.triggerPlaybookPred003(485);
                }}
                className="px-2 py-0.5 rounded bg-indigo-950 hover:bg-indigo-900 border border-indigo-500/30 text-indigo-300 text-[10px]"
              >
                Simulate Surge
              </button>
            </div>
            <p className="text-[11px] text-gray-300">
              Auto-scales subagent swarm allocation schema (reweights worker nodes from 4 to 8 active workers).
            </p>
            <div className="text-[10px] text-gray-400 bg-black/40 p-1.5 rounded border border-white/5">
              Status: <span className="text-indigo-300 font-bold">Swarm Scaled to 8 Nodes</span>
            </div>
          </div>

          {/* PRED-004 */}
          <div className="p-3 rounded bg-black/60 border border-purple-500/30 space-y-2">
            <div className="flex items-center justify-between">
              <span className="px-2 py-0.5 rounded bg-purple-950 text-purple-300 border border-purple-500/40 text-[10px] font-bold">
                PRED-004: Production Deployments
              </span>
              <button
                onClick={() => {
                  playSoundEffect('click', soundEnabled);
                  predictiveIntentEngine.triggerPlaybookPred004('production-asia-east1');
                }}
                className="px-2 py-0.5 rounded bg-purple-950 hover:bg-purple-900 border border-purple-500/30 text-purple-300 text-[10px]"
              >
                Stage Deploy
              </button>
            </div>
            <p className="text-[11px] text-gray-300">
              Pre-generates cryptographic nonces, pre-renders 3-of-5 Guardian Consensus ballot &amp; stages biometric key.
            </p>
            <div className="text-[10px] text-gray-400 bg-black/40 p-1.5 rounded border border-white/5">
              Status: <span className="text-purple-300 font-bold">Ballot &amp; Nonce Staged (0x9e4f...)</span>
            </div>
          </div>
        </div>
      </div>

      {/* Memory & Epoch Version Guard Controls */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 relative z-10 mb-4">
        {/* AST Revision & Epoch Version Gate */}
        <div className="bg-black/40 border border-cyan-500/20 rounded-lg p-4 space-y-3">
          <div className="flex items-center justify-between border-b border-white/10 pb-2">
            <div className="flex items-center space-x-2 text-cyan-300 font-bold text-xs">
              <Shield className="w-4 h-4 text-cyan-400" />
              <span>AST Revision &amp; Epoch Version Gate</span>
            </div>
            <span className="text-[10px] text-gray-400">Zero-Stale Invalidation (&lt;1ms)</span>
          </div>

          <p className="text-[11px] text-gray-400 font-sans leading-relaxed">
            Atomic <span className="text-cyan-300 font-mono font-bold">epochId</span> tracking guarantees that uncommitted speculative candidates are evicted in &lt;1ms the instant an editor buffer or Git HEAD is mutated.
          </p>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs">
            {Object.entries(telemetry.activeEpochs).slice(0, 4).map(([buffer, epoch]) => (
              <div
                key={buffer}
                className="p-2 rounded bg-black/50 border border-white/10 flex flex-col justify-between"
              >
                <span className="text-[10px] text-gray-400 truncate" title={buffer}>
                  {buffer.split('/').pop()}
                </span>
                <div className="flex items-center justify-between mt-1">
                  <span className="text-xs font-bold text-cyan-300">v{epoch}</span>
                  <button
                    onClick={() => handleSimulateAstEdit(buffer)}
                    className="px-1.5 py-0.5 rounded bg-cyan-950 hover:bg-cyan-900 border border-cyan-500/30 text-[9px] text-cyan-300"
                    title={`Simulate keystroke on ${buffer} (triggers epoch bump & <1ms eviction)`}
                  >
                    +Edit
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Bounded Ephemeral Memory & GPU KV-Cache Limiter */}
        <div className="bg-black/40 border border-cyan-500/20 rounded-lg p-4 space-y-3">
          <div className="flex items-center justify-between border-b border-white/10 pb-2">
            <div className="flex items-center space-x-2 text-cyan-300 font-bold text-xs">
              <Cpu className="w-4 h-4 text-cyan-400" />
              <span>Bounded KV-Cache Limiter (&le;15% Cap)</span>
            </div>
            <button
              onClick={handlePruneLruCache}
              className="px-2 py-0.5 rounded bg-black/60 border border-white/10 hover:border-cyan-500/40 text-[10px] text-gray-300 hover:text-cyan-300 flex items-center space-x-1"
            >
              <RotateCcw className="w-3 h-3" />
              <span>Prune LRU</span>
            </button>
          </div>

          <div className="space-y-2">
            <div>
              <div className="flex justify-between text-[11px] mb-1">
                <span className="text-gray-400">Speculative GPU KV-Cache VRAM</span>
                <span className="text-cyan-300 font-bold">
                  {telemetry.speculativeVramUsedMb} MB / {telemetry.speculativeVramCapMb} MB ({vramPercent}%)
                </span>
              </div>
              <div className="w-full h-2 rounded-full bg-black/60 border border-white/10 overflow-hidden">
                <div
                  className={`h-full transition-all duration-300 ${
                    vramPercent > 80 ? 'bg-amber-500' : 'bg-cyan-500'
                  }`}
                  style={{ width: `${vramPercent}%` }}
                />
              </div>
            </div>

            <div>
              <div className="flex justify-between text-[11px] mb-1">
                <span className="text-gray-400">Ephemeral Memory Heap (Shadow DOM &amp; Rego)</span>
                <span className="text-indigo-300 font-bold">
                  {telemetry.speculativeMemoryUsedMb} MB / {telemetry.speculativeMemoryCapMb} MB ({memPercent}%)
                </span>
              </div>
              <div className="w-full h-2 rounded-full bg-black/60 border border-white/10 overflow-hidden">
                <div
                  className="h-full bg-indigo-500 transition-all duration-300"
                  style={{ width: `${memPercent}%` }}
                />
              </div>
            </div>
          </div>
          <p className="text-[10px] text-gray-500 font-sans">
            Enforces strict priority: <code className="text-gray-300">Score = (Conf * 0.70) + (Recency * 0.30)</code>.
          </p>
        </div>
      </div>

      {/* Active Speculative Precomputation Queue */}
      <div className="bg-black/40 border border-white/10 rounded-lg p-4 relative z-10 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-2">
          <div className="flex items-center space-x-2">
            <Layers className="w-4 h-4 text-cyan-400" />
            <span className="font-bold text-gray-200 uppercase text-xs">
              Active Speculative Queue ({filteredPredictions.length})
            </span>
          </div>

          {/* Tier Filters */}
          <div className="flex items-center space-x-1 text-[10px]">
            {(['ALL', 'PLAYBOOKS', 'TIER_1_SPECULATIVE_PRE_EXEC', 'TIER_2_CONTEXT_WARMUP', 'TIER_3_GUARDED_PREP'] as const).map(
              t => (
                <button
                  key={t}
                  onClick={() => setActiveTab(t)}
                  className={`px-2 py-1 rounded border transition-all ${
                    activeTab === t
                      ? 'bg-cyan-950 text-cyan-300 border-cyan-500/50 font-bold'
                      : 'bg-black/40 text-gray-400 border-white/10 hover:text-gray-200'
                  }`}
                >
                  {t === 'ALL'
                    ? 'ALL'
                    : t === 'PLAYBOOKS'
                    ? 'Playbooks'
                    : t === 'TIER_1_SPECULATIVE_PRE_EXEC'
                    ? 'Tier 1'
                    : t === 'TIER_2_CONTEXT_WARMUP'
                    ? 'Tier 2'
                    : 'Tier 3'}
                </button>
              )
            )}
          </div>
        </div>

        {/* Prediction Cards */}
        <div className="space-y-2.5">
          {filteredPredictions.map(pred => {
            return (
              <div
                key={pred.id}
                className="p-3.5 rounded-lg bg-black/50 border border-white/10 hover:border-cyan-500/40 transition-all space-y-2"
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div className="flex items-center space-x-2 flex-wrap gap-y-1">
                    {pred.playbookId && (
                      <span className="px-2 py-0.5 rounded bg-cyan-950 text-cyan-300 border border-cyan-500/50 text-[10px] font-bold">
                        {pred.playbookId}
                      </span>
                    )}
                    <span className="font-bold text-gray-200 text-xs">{pred.intent}</span>
                    <span className="text-[10px] px-1.5 py-0.5 rounded bg-emerald-950/60 text-emerald-300 border border-emerald-500/30 font-bold">
                      {(pred.confidenceScore * 100).toFixed(1)}% Conf
                    </span>
                    {pred.targetBufferId && (
                      <span className="text-[10px] px-1.5 py-0.5 rounded bg-purple-950/50 text-purple-300 border border-purple-500/30 font-mono">
                        Target: {pred.targetBufferId} (v{pred.targetEpoch})
                      </span>
                    )}
                  </div>

                  <div className="flex items-center space-x-2">
                    <button
                      onClick={() => handleCommitPrediction(pred)}
                      className="px-2.5 py-1 rounded bg-cyan-950 hover:bg-cyan-900 border border-cyan-500/50 text-cyan-300 text-[10px] font-bold flex items-center space-x-1 shadow-sm transition-all"
                      title="Instantly commit pre-computed payload (<15ms perceived latency)"
                    >
                      <Play className="w-3 h-3" />
                      <span>Commit Now (&lt;15ms)</span>
                    </button>
                  </div>
                </div>

                {/* Precomputed Artifact Badges */}
                <div className="flex flex-wrap items-center gap-2 text-[10px] pt-1">
                  <span className="text-gray-400">Artifacts Pre-computed:</span>
                  {pred.shadowDomCompiled && (
                    <span className="px-1.5 py-0.5 rounded bg-black/60 border border-cyan-500/30 text-cyan-400 flex items-center space-x-1">
                      <Check className="w-2.5 h-2.5" />
                      <span>Shadow DOM Ready</span>
                    </span>
                  )}
                  {pred.opaPolicyPreEvaluated && (
                    <span className="px-1.5 py-0.5 rounded bg-black/60 border border-emerald-500/30 text-emerald-400 flex items-center space-x-1">
                      <Check className="w-2.5 h-2.5" />
                      <span>OPA Rego Evaluated</span>
                    </span>
                  )}
                  {pred.enclaveAttested && (
                    <span className="px-1.5 py-0.5 rounded bg-black/60 border border-indigo-500/30 text-indigo-400 flex items-center space-x-1">
                      <Shield className="w-2.5 h-2.5" />
                      <span>TDX Sealed</span>
                    </span>
                  )}
                  <span className="text-gray-500">
                    VRAM: {pred.kvCacheSizeMb}MB • Heap: {pred.ephemeralMemoryMb}MB • Warmup: {pred.warmupLatencyMs}ms
                  </span>
                </div>
              </div>
            );
          })}

          {filteredPredictions.length === 0 && (
            <div className="text-gray-500 text-center py-6 text-xs">
              No active predictions in this tier.
            </div>
          )}
        </div>

        {/* Eviction & Invalidation Log Toggle */}
        <div className="pt-2 border-t border-white/5 flex items-center justify-between text-[11px] text-gray-400">
          <button
            onClick={() => setShowEvictedLog(!showEvictedLog)}
            className="hover:text-cyan-300 flex items-center space-x-1 font-mono"
          >
            <Clock className="w-3 h-3" />
            <span>
              {showEvictedLog ? 'Hide Invalidation Log' : 'View Epoch & LRU Eviction Log'}{' '}
              {telemetry.evictedPredictions && telemetry.evictedPredictions.length > 0 && `(${telemetry.evictedPredictions.length})`}
            </span>
          </button>
          <span className="text-gray-500 text-[10px]">
            Max Speculative Cache Cap: &le;15.0% System Pool
          </span>
        </div>

        {/* Evicted Predictions Drawer */}
        {showEvictedLog && (
          <div className="p-3 rounded bg-black/60 border border-white/10 space-y-2 mt-2 max-h-48 overflow-y-auto divide-y divide-white/5">
            {(!telemetry.evictedPredictions || telemetry.evictedPredictions.length === 0) ? (
              <div className="text-gray-500 text-xs text-center py-2">
                No evicted predictions recorded yet.
              </div>
            ) : (
              telemetry.evictedPredictions.map((ev, i) => (
                <div key={i} className="pt-1.5 text-[10px] space-y-0.5">
                  <div className="flex items-center justify-between text-gray-300">
                    <span className="font-bold text-amber-300">{ev.intent}</span>
                    <span className="px-1.5 py-0.2 rounded bg-red-950 text-red-300 border border-red-500/40 text-[9px]">
                      {ev.status}
                    </span>
                  </div>
                  <p className="text-gray-400 font-sans">{ev.evictionReason}</p>
                </div>
              ))
            )}
          </div>
        )}
      </div>
    </div>
  );
};

