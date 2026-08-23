import React, { useState, useEffect } from 'react';
import {
  Eye,
  Crosshair,
  Layers,
  Sparkles,
  Zap,
  CheckCircle2,
  AlertTriangle,
  RotateCcw,
  Sliders,
  Scan,
  Maximize2,
  Cpu,
  Monitor,
  Activity,
  ShieldCheck,
  MousePointer,
  Play
} from 'lucide-react';
import { JarvisSettings, AxNode, FoveatedCropRegion, SsimVerificationResult, FoveatedAxEngineTelemetry } from '../types';
import { COLOR_PALETTES } from '../utils/settingsManager';
import { playSoundEffect } from '../utils/soundEffects';
import { foveatedAxEngine } from '../utils/foveatedAxEngine';

interface FoveatedAxInspectionPanelProps {
  settings?: JarvisSettings;
  soundEnabled?: boolean;
  onExecuteCommand?: (cmd: string) => void;
  onClose?: () => void;
}

export const FoveatedAxInspectionPanel: React.FC<FoveatedAxInspectionPanelProps> = ({
  settings,
  soundEnabled = true,
  onExecuteCommand,
  onClose,
}) => {
  const currentPalette = COLOR_PALETTES[settings?.theme?.palette || 'cyan'] || COLOR_PALETTES.cyan;
  const [telemetry, setTelemetry] = useState<FoveatedAxEngineTelemetry>(foveatedAxEngine.getTelemetry());
  const [isExecuting, setIsExecuting] = useState(false);
  const [selectedNodeId, setSelectedNodeId] = useState<string>(
    telemetry.activeTarget ? telemetry.activeTarget.id : 'ax-mail-compose'
  );
  const [lastVerification, setLastVerification] = useState<SsimVerificationResult | null>(
    telemetry.lastSsimVerification
  );

  // Subscribe to Foveated AX Engine telemetry & SSIM events
  useEffect(() => {
    const unsubTele = foveatedAxEngine.subscribeTelemetry((tele) => {
      setTelemetry(tele);
      if (tele.lastSsimVerification) {
        setLastVerification(tele.lastSsimVerification);
      }
    });

    const unsubSsim = foveatedAxEngine.onSsimVerified((res) => {
      setLastVerification(res);
      setIsExecuting(false);
    });

    return () => {
      unsubTele();
      unsubSsim();
    };
  }, []);

  const handleSelectNode = (node: AxNode) => {
    setSelectedNodeId(node.id);
    foveatedAxEngine.setActiveTargetNode(node.id);
    playSoundEffect('click', soundEnabled);
  };

  const handleExecuteVerifiedClick = async (nodeId: string) => {
    setIsExecuting(true);
    playSoundEffect('click', soundEnabled);
    await foveatedAxEngine.executeVerifiedAction(nodeId, 'CLICK');
    setIsExecuting(false);
  };

  const activeNode = telemetry.discoveredAxNodes.find((n) => n.id === selectedNodeId) || telemetry.activeTarget;
  const activeCrop = telemetry.foveatedCrops[0];

  return (
    <div className="bento-card-glass relative overflow-hidden text-gray-200">
      {/* Background Ambient Glow */}
      <div className="absolute top-0 left-0 w-80 h-80 bg-cyan-500/5 rounded-full blur-3xl pointer-events-none" />

      {/* Header Bar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 border-b border-white/10 pb-4 mb-5">
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 rounded-lg bg-cyan-950/80 border border-cyan-500/40 flex items-center justify-center shadow-[0_0_15px_rgba(34,211,238,0.2)]">
            <Scan className="w-5 h-5 text-cyan-400" />
          </div>
          <div>
            <div className="flex items-center space-x-2">
              <h2 className="text-base font-bold tracking-wider text-white font-mono uppercase">
                MVP 2: Foveated Vision &amp; Accessibility (AX) Tree Fusion Actuator
              </h2>
              <span className="px-2 py-0.5 rounded text-[10px] font-mono bg-cyan-950 border border-cyan-500/50 text-cyan-300">
                Sub-20ms Vision
              </span>
            </div>
            <p className="text-xs text-gray-400 mt-0.5">
              Hybrid UI Automation AX Tree + High-DPI Foveated Cropping + SSIM State Transition Verification
            </p>
          </div>
        </div>

        {/* Fusion Mode Selector */}
        <div className="flex items-center space-x-2 bg-[#050811] p-1 rounded-lg border border-white/10 text-xs font-mono">
          <button
            onClick={() => {
              foveatedAxEngine.setFusionMode('HYBRID_AX_VISION');
              playSoundEffect('click', soundEnabled);
            }}
            className={`px-2.5 py-1 rounded transition-all flex items-center space-x-1.5 ${
              telemetry.fusionMode === 'HYBRID_AX_VISION'
                ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/50 shadow-[0_0_10px_rgba(34,211,238,0.2)] font-bold'
                : 'text-gray-400 hover:text-white'
            }`}
          >
            <Crosshair className="w-3.5 h-3.5" />
            <span>Hybrid AX + Vision</span>
          </button>
          <button
            onClick={() => {
              foveatedAxEngine.setFusionMode('PURE_AX_TREE');
              playSoundEffect('click', soundEnabled);
            }}
            className={`px-2.5 py-1 rounded transition-all ${
              telemetry.fusionMode === 'PURE_AX_TREE'
                ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/50 font-bold'
                : 'text-gray-400 hover:text-white'
            }`}
          >
            <span>AX Tree Only</span>
          </button>
        </div>
      </div>

      {/* Top 4 Telemetry Metrics Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-5">
        <div className="bento-inner-panel bg-[#050811] border border-cyan-500/20 p-3">
          <div className="flex items-center justify-between text-gray-400 text-xs font-mono mb-1">
            <span>Token Economy Savings</span>
            <Sparkles className="w-3.5 h-3.5 text-cyan-400" />
          </div>
          <div className="flex items-baseline space-x-2">
            <span className="text-xl font-bold font-mono text-cyan-300">
              {activeCrop ? `${activeCrop.tokenSavingsPercent}%` : '92.5%'}
            </span>
            <span className="text-[10px] text-emerald-400 font-mono font-semibold">
              SAVED / FRAME
            </span>
          </div>
          <div className="text-[10px] text-gray-400 font-mono mt-2 flex justify-between">
            <span>Full 4K: 1,600 toks</span>
            <span className="text-cyan-300 font-bold">Crop: {activeCrop?.tokensUsedFoveated || 120} toks</span>
          </div>
        </div>

        <div className="bento-inner-panel bg-[#050811] border border-emerald-500/20 p-3">
          <div className="flex items-center justify-between text-gray-400 text-xs font-mono mb-1">
            <span>SSIM Transition Score</span>
            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
          </div>
          <div className="flex items-baseline space-x-2">
            <span className="text-xl font-bold font-mono text-emerald-300">
              {lastVerification ? `${(lastVerification.ssimScore * 100).toFixed(1)}%` : '98.4%'}
            </span>
            <span className="text-[10px] text-emerald-400 font-mono font-semibold">
              &gt; 95% PASS
            </span>
          </div>
          <div className="text-[10px] text-gray-400 font-mono mt-2 flex justify-between">
            <span>Delta: {lastVerification?.deltaChangePercent || 3.8}%</span>
            <span className="text-emerald-400">Rollback Ready</span>
          </div>
        </div>

        <div className="bento-inner-panel bg-[#050811] border border-purple-500/20 p-3">
          <div className="flex items-center justify-between text-gray-400 text-xs font-mono mb-1">
            <span>Vision Latency</span>
            <Zap className="w-3.5 h-3.5 text-purple-400" />
          </div>
          <div className="flex items-baseline space-x-2">
            <span className="text-xl font-bold font-mono text-purple-300">
              {telemetry.averageExecutionLatencyMs}ms
            </span>
            <span className="text-[10px] text-emerald-400 font-mono font-semibold">
              &lt; 20ms TARGET
            </span>
          </div>
          <div className="text-[10px] text-gray-400 font-mono mt-2 flex justify-between">
            <span>DPI Scale: {telemetry.dpiScale}x</span>
            <span>Verified: {telemetry.totalClicksVerified}</span>
          </div>
        </div>

        <div className="bento-inner-panel bg-[#050811] border border-amber-500/20 p-3">
          <div className="flex items-center justify-between text-gray-400 text-xs font-mono mb-1">
            <span>Discovered AX Elements</span>
            <Layers className="w-3.5 h-3.5 text-amber-400" />
          </div>
          <div className="flex items-baseline space-x-2">
            <span className="text-xl font-bold font-mono text-amber-300">
              {telemetry.discoveredAxNodes.length} Nodes
            </span>
          </div>
          <div className="text-[10px] text-gray-400 font-mono mt-2 flex justify-between">
            <span>Active: {activeNode?.role || 'button'}</span>
            <span className="text-cyan-300">Retina Crisp</span>
          </div>
        </div>
      </div>

      {/* Main Dual-View Inspection Stage: Live Screen & Bounding Reticle vs AX Tree Inspector */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 mb-5">
        {/* Left: Interactive Simulated High-DPI Screen with Dynamic Foveated Reticle (7 cols) */}
        <div className="lg:col-span-7 bg-[#050811] border border-white/10 rounded-lg p-4 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-mono font-bold text-gray-300 uppercase tracking-wider flex items-center gap-1.5">
                <Monitor className="w-3.5 h-3.5 text-cyan-400" />
                Live High-DPI Desktop View &amp; Bounding Reticle
              </span>
              <span className="text-[10px] font-mono text-cyan-400 bg-cyan-950/60 border border-cyan-500/30 px-2 py-0.5 rounded">
                Target: {activeNode?.label || 'None'}
              </span>
            </div>

            {/* Simulated Desktop Window Canvas */}
            <div className="bg-[#020307] rounded border border-cyan-900/40 p-3 min-h-[260px] relative overflow-hidden select-none">
              {/* Window Header */}
              <div className="flex items-center justify-between border-b border-white/10 pb-2 mb-3">
                <div className="flex items-center space-x-1.5">
                  <span className="w-2.5 h-2.5 rounded-full bg-red-500/80" />
                  <span className="w-2.5 h-2.5 rounded-full bg-amber-500/80" />
                  <span className="w-2.5 h-2.5 rounded-full bg-emerald-500/80" />
                  <span className="text-[11px] font-mono text-gray-300 font-bold ml-2">
                    {activeNode?.parentWindow || 'Enterprise Portal (3840 x 2160 UHD)'}
                  </span>
                </div>
                <span className="text-[10px] font-mono text-emerald-400 bg-emerald-950/60 border border-emerald-500/30 px-1.5 py-0.2 rounded">
                  AXTree Sync: 60 FPS
                </span>
              </div>

              {/* Window Body with Mock Elements */}
              <div className="grid grid-cols-3 gap-3 text-xs font-mono">
                {/* Left Navigation Bar */}
                <div className="bg-[#070b16] p-2.5 rounded border border-white/5 space-y-2">
                  <div className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">Mailbox</div>
                  
                  {/* Element 1: Compose Button */}
                  <div
                    onClick={() => handleSelectNode(telemetry.discoveredAxNodes[0])}
                    className={`p-2 rounded cursor-pointer transition-all relative ${
                      selectedNodeId === 'ax-mail-compose'
                        ? 'border-2 border-red-500 bg-red-950/40 text-white shadow-[0_0_15px_rgba(239,68,68,0.7)] animate-pulse'
                        : 'bg-cyan-950/40 text-cyan-300 border border-cyan-500/30 hover:border-cyan-400'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-bold">+ Compose Email</span>
                      {selectedNodeId === 'ax-mail-compose' && (
                        <span className="text-[8px] bg-red-600 text-white px-1 rounded uppercase font-bold">
                          FOVEATED RETICLE
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="text-gray-400 text-[11px] py-0.5 px-1 hover:text-white cursor-pointer">Inbox (12)</div>
                  <div className="text-gray-400 text-[11px] py-0.5 px-1 hover:text-white cursor-pointer">Sent Items</div>
                  <div className="text-gray-400 text-[11px] py-0.5 px-1 hover:text-white cursor-pointer">Drafts (1)</div>
                </div>

                {/* Main Message Form */}
                <div className="col-span-2 bg-[#070b16] p-2.5 rounded border border-white/5 space-y-2">
                  {/* Element 2: To Input */}
                  <div
                    onClick={() => handleSelectNode(telemetry.discoveredAxNodes[2])}
                    className={`p-1.5 rounded cursor-pointer transition-all ${
                      selectedNodeId === 'ax-mail-to-input'
                        ? 'border-2 border-red-500 bg-red-950/40 text-white shadow-[0_0_12px_rgba(239,68,68,0.6)]'
                        : 'bg-[#03050a] border border-white/10 text-gray-300 hover:border-white/30'
                    }`}
                  >
                    <span className="text-gray-500 text-[10px]">To: </span>
                    <span className="text-cyan-300 font-bold text-[11px]">team@enterprise.io</span>
                  </div>

                  {/* Element 3: Subject Input */}
                  <div
                    onClick={() => handleSelectNode(telemetry.discoveredAxNodes[3])}
                    className={`p-1.5 rounded cursor-pointer transition-all ${
                      selectedNodeId === 'ax-mail-subject-input'
                        ? 'border-2 border-red-500 bg-red-950/40 text-white shadow-[0_0_12px_rgba(239,68,68,0.6)]'
                        : 'bg-[#03050a] border border-white/10 text-gray-300 hover:border-white/30'
                    }`}
                  >
                    <span className="text-gray-500 text-[10px]">Subject: </span>
                    <span className="text-gray-200 font-bold text-[11px]">Q3 Weekly Performance &amp; System Report</span>
                  </div>

                  {/* Message Body Area */}
                  <div className="bg-[#03050a] p-2 rounded border border-white/5 text-[10px] text-gray-400 space-y-1">
                    <p>Hello Team,</p>
                    <p>Attached is the automated Q3 system diagnostic report.</p>
                  </div>

                  {/* Action Buttons */}
                  <div className="flex items-center justify-between pt-1">
                    {/* Element 4: Attach File */}
                    <button
                      onClick={() => handleSelectNode(telemetry.discoveredAxNodes[4])}
                      className={`px-2.5 py-1 rounded text-[11px] transition-all ${
                        selectedNodeId === 'ax-mail-attach-btn'
                          ? 'border-2 border-red-500 bg-red-950/40 text-white shadow-[0_0_12px_rgba(239,68,68,0.6)] font-bold'
                          : 'bg-gray-800 text-gray-300 border border-white/10 hover:border-white/30'
                      }`}
                    >
                      📎 Attach File
                    </button>

                    {/* Element 5: Send Button */}
                    <button
                      onClick={() => handleSelectNode(telemetry.discoveredAxNodes[1])}
                      className={`px-3 py-1 rounded text-[11px] font-bold transition-all ${
                        selectedNodeId === 'ax-mail-send'
                          ? 'border-2 border-red-500 bg-red-950/40 text-white shadow-[0_0_15px_rgba(239,68,68,0.7)] animate-pulse'
                          : 'bg-cyan-600 hover:bg-cyan-500 text-white border border-cyan-400/50'
                      }`}
                    >
                      Send Message (Ctrl+Enter)
                    </button>
                  </div>
                </div>
              </div>

              {/* Foveated Zoom Inset Box in bottom right */}
              {activeCrop && (
                <div className="absolute bottom-2 right-2 bg-[#050811]/90 border border-cyan-500/60 rounded p-2 text-[10px] font-mono shadow-2xl backdrop-blur-md max-w-[210px]">
                  <div className="flex items-center justify-between text-cyan-300 font-bold mb-1">
                    <span className="flex items-center gap-1">
                      <Crosshair className="w-3 h-3 text-cyan-400" />
                      Foveated Crop ({activeCrop.foveatedResolution.width}x{activeCrop.foveatedResolution.height})
                    </span>
                  </div>
                  <div className="text-gray-400">Tokens: <strong className="text-emerald-400">{activeCrop.tokensUsedFoveated}</strong> (vs 1,600)</div>
                  <div className="text-gray-400">Savings: <strong className="text-cyan-300">{activeCrop.tokenSavingsPercent}%</strong></div>
                  <div className="text-gray-400">Latency: <strong className="text-purple-300">{activeCrop.inferenceLatencyMs}ms</strong></div>
                </div>
              )}
            </div>
          </div>

          {/* Action Trigger Buttons Bar */}
          <div className="mt-3 pt-3 border-t border-white/10 flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center space-x-2 text-xs font-mono">
              <button
                onClick={() => handleExecuteVerifiedClick(selectedNodeId)}
                disabled={isExecuting}
                className="px-3 py-1.5 rounded bg-cyan-600 hover:bg-cyan-500 text-white font-bold flex items-center space-x-1.5 shadow-[0_0_12px_rgba(34,211,238,0.3)] transition-all"
              >
                <MousePointer className="w-3.5 h-3.5" />
                <span>{isExecuting ? 'Executing & Verifying...' : `Execute Verified Click on "${activeNode?.label?.slice(0, 18)}..."`}</span>
              </button>

              <button
                onClick={async () => {
                  setIsExecuting(true);
                  playSoundEffect('click', soundEnabled);
                  await foveatedAxEngine.triggerSelfHealingRollback(selectedNodeId, 'UNEXPECTED_RENDER');
                  setIsExecuting(false);
                }}
                disabled={isExecuting}
                className="px-3 py-1.5 rounded bg-purple-950 hover:bg-purple-900 border border-purple-500/50 text-purple-200 font-bold flex items-center space-x-1.5 shadow-[0_0_12px_rgba(168,85,247,0.3)] transition-all"
              >
                <RotateCcw className="w-3.5 h-3.5 text-purple-400" />
                <span>Simulate Regression &amp; Atomic Rollback</span>
              </button>
            </div>

            <div className="text-[11px] font-mono text-gray-400 flex items-center space-x-2">
              <span className="w-2 h-2 rounded-full bg-emerald-400 inline-block" />
              <span>Self-Heal Patches: <strong className="text-purple-300">{telemetry.selfHealingSuccessCount || 5} Applied</strong></span>
            </div>
          </div>
        </div>

        {/* Right: Accessibility (AX) Tree Hierarchy Inspector & SSIM Verifier (5 cols) */}
        <div className="lg:col-span-5 flex flex-col gap-4">
          {/* AX Tree Node List */}
          <div className="bg-[#050811] border border-white/10 rounded-lg p-4 flex-1">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-mono font-bold text-gray-300 uppercase tracking-wider flex items-center gap-1.5">
                <Layers className="w-3.5 h-3.5 text-cyan-400" />
                Discovered AX Hierarchy
              </span>
              <span className="text-[10px] font-mono text-gray-400">
                {telemetry.discoveredAxNodes.length} Elements
              </span>
            </div>

            <div className="space-y-1.5 max-h-[160px] overflow-y-auto pr-1">
              {telemetry.discoveredAxNodes.map((node) => (
                <div
                  key={node.id}
                  onClick={() => handleSelectNode(node)}
                  className={`p-2 rounded text-xs font-mono cursor-pointer transition-all flex items-center justify-between ${
                    selectedNodeId === node.id
                      ? 'bg-cyan-950/80 border border-cyan-500/60 text-white'
                      : 'bg-[#0a0e1a] border border-white/5 text-gray-400 hover:text-gray-200 hover:border-white/20'
                  }`}
                >
                  <div className="flex items-center space-x-2 truncate">
                    <span className="text-[10px] px-1.5 py-0.2 rounded bg-gray-800 text-cyan-400 uppercase font-bold">
                      {node.role}
                    </span>
                    <span className="truncate">{node.label}</span>
                  </div>
                  <span className="text-[10px] text-gray-500 font-mono shrink-0">
                    ({node.bounds.x},{node.bounds.y})
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* SSIM State Transition Verification Result */}
          <div className="bg-[#050811] border border-emerald-500/20 rounded-lg p-4">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-mono font-bold text-gray-300 uppercase tracking-wider flex items-center gap-1.5">
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
                SSIM Pre/Post Verification Status
              </span>
              {lastVerification && (
                <span className="text-[10px] font-mono bg-emerald-950 text-emerald-300 border border-emerald-500/40 px-2 py-0.5 rounded">
                  {lastVerification.verificationTimeMs}ms VERIFIED
                </span>
              )}
            </div>

            {lastVerification ? (
              <div className="space-y-2 text-xs font-mono">
                <div className="flex items-center justify-between bg-[#020307] p-2 rounded border border-white/5">
                  <span className="text-gray-400">Action:</span>
                  <span className="text-gray-200 font-bold truncate max-w-[200px]">{lastVerification.actionType}</span>
                </div>
                <div className="grid grid-cols-2 gap-2 text-[11px]">
                  <div className="bg-[#020307] p-2 rounded border border-white/5">
                    <div className="text-gray-500">SSIM Score</div>
                    <div className="text-emerald-400 font-bold text-sm">
                      {(lastVerification.ssimScore * 100).toFixed(1)}%
                    </div>
                  </div>
                  <div className="bg-[#020307] p-2 rounded border border-white/5">
                    <div className="text-gray-500">Visual Delta</div>
                    <div className="text-cyan-300 font-bold text-sm">
                      {lastVerification.deltaChangePercent}%
                    </div>
                  </div>
                </div>
                {lastVerification.stateStatus === 'SELF_HEALED' ? (
                  <div className="text-[10px] space-y-1 bg-purple-950/40 border border-purple-500/40 p-2 rounded">
                    <div className="flex items-center justify-between text-purple-300 font-bold">
                      <span>↺ Atomic Rollback Triggered &amp; Self-Healed</span>
                      <span className="text-emerald-400">SUCCESS</span>
                    </div>
                    {lastVerification.healingPatchApplied && (
                      <div className="text-purple-200">Patch: {lastVerification.healingPatchApplied}</div>
                    )}
                  </div>
                ) : (
                  <div className="text-[10px] text-gray-400 flex items-center justify-between bg-emerald-950/30 border border-emerald-500/30 p-2 rounded">
                    <span className="text-emerald-300">✓ State Transition Confirmed</span>
                    <span className="text-gray-400">Rollback Ready</span>
                  </div>
                )}
              </div>
            ) : (
              <div className="text-xs font-mono text-gray-500 italic p-3 text-center bg-[#020307] rounded border border-white/5">
                Awaiting next actuator execution to compute SSIM structural similarity diff.
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
