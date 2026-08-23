import React, { useState, useEffect } from 'react';
import { CognitiveState, ActionPlanStep, AxNode, FoveatedAxEngineTelemetry, SsimVerificationResult } from '../types';
import {
  Monitor,
  Globe,
  Folder,
  Terminal,
  Eye,
  CheckCircle2,
  AlertTriangle,
  ShieldCheck,
  Play,
  ArrowRight,
  Scan,
  Crosshair,
  Layers,
  Sparkles,
  Zap,
  MousePointer
} from 'lucide-react';
import { foveatedAxEngine } from '../utils/foveatedAxEngine';
import { playSoundEffect } from '../utils/soundEffects';

interface ActuatorSimulatorProps {
  state: CognitiveState | null;
  onConfirmStep?: (stepId: string) => void;
  onOpenFoveatedAxModal?: () => void;
}

export const ActuatorSimulator: React.FC<ActuatorSimulatorProps> = ({ state, onConfirmStep, onOpenFoveatedAxModal }) => {
  const [activeTab, setActiveTab] = useState<'BROWSER' | 'AX_TREE' | 'FILES' | 'TERMINAL'>('BROWSER');
  const [telemetry, setTelemetry] = useState<FoveatedAxEngineTelemetry>(foveatedAxEngine.getTelemetry());
  const [isVerifying, setIsVerifying] = useState(false);

  useEffect(() => {
    const unsub = foveatedAxEngine.subscribeTelemetry((t) => {
      setTelemetry(t);
    });
    return () => unsub();
  }, []);

  // Highlighted selector from cognitive state or AX tree
  const highlightedSelector = state?.taskQueue.find(t => t.highlightSelector)?.highlightSelector || '#btn-compose-mail';
  const activeNode = telemetry.activeTarget;
  const activeCrop = telemetry.foveatedCrops[0];

  const handleExecuteClick = async (nodeId: string) => {
    setIsVerifying(true);
    await foveatedAxEngine.executeVerifiedAction(nodeId, 'CLICK');
    setIsVerifying(false);
  };

  return (
    <div className="bg-[#0a0a0f] border border-white/5 rounded-sm overflow-hidden shadow-2xl flex flex-col h-full min-h-[420px]">
      {/* Top Header Controls */}
      <div className="bg-[#050508] px-4 py-2.5 border-b border-white/5 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center space-x-2">
          <Monitor className="w-4 h-4 text-cyan-500" />
          <span className="text-xs font-semibold uppercase tracking-widest text-cyan-500">
            03 Execution Tier (MVP 2: Foveated AX &amp; Playwright Actuator)
          </span>
          <span className="text-[9px] font-mono bg-cyan-950 text-cyan-300 border border-cyan-500/30 px-1.5 py-0.2 rounded hidden sm:inline">
            &gt;90% Token Savings
          </span>
        </div>

        {/* Workspace Mode Tabs */}
        <div className="flex items-center space-x-1 bg-[#0a0a0f] p-1 rounded-sm border border-white/5 text-xs font-mono">
          <button
            onClick={() => setActiveTab('BROWSER')}
            className={`px-2.5 py-1 rounded-sm flex items-center space-x-1 transition-all ${
              activeTab === 'BROWSER' ? 'bg-cyan-500/10 text-cyan-400 border border-cyan-500/30' : 'text-gray-400 hover:text-gray-200'
            }`}
          >
            <Globe className="w-3.5 h-3.5" />
            <span>Foveated Browser</span>
          </button>
          <button
            onClick={() => setActiveTab('AX_TREE')}
            className={`px-2.5 py-1 rounded-sm flex items-center space-x-1 transition-all ${
              activeTab === 'AX_TREE' ? 'bg-cyan-500/10 text-cyan-400 border border-cyan-500/30' : 'text-gray-400 hover:text-gray-200'
            }`}
          >
            <Layers className="w-3.5 h-3.5 text-amber-400" />
            <span>AX Tree ({telemetry.discoveredAxNodes.length})</span>
          </button>
          <button
            onClick={() => setActiveTab('FILES')}
            className={`px-2.5 py-1 rounded-sm flex items-center space-x-1 transition-all ${
              activeTab === 'FILES' ? 'bg-cyan-500/10 text-cyan-400 border border-cyan-500/30' : 'text-gray-400 hover:text-gray-200'
            }`}
          >
            <Folder className="w-3.5 h-3.5" />
            <span>~/Sandbox</span>
          </button>
          <button
            onClick={() => setActiveTab('TERMINAL')}
            className={`px-2.5 py-1 rounded-sm flex items-center space-x-1 transition-all ${
              activeTab === 'TERMINAL' ? 'bg-cyan-500/10 text-cyan-400 border border-cyan-500/30' : 'text-gray-400 hover:text-gray-200'
            }`}
          >
            <Terminal className="w-3.5 h-3.5" />
            <span>OS Console</span>
          </button>
        </div>
      </div>

      {/* Workspace Display Area */}
      <div className="p-4 flex-1 bg-[#050508] font-mono text-xs flex flex-col justify-between">
        {activeTab === 'BROWSER' && (
          <div className="space-y-3 flex-1 flex flex-col">
            {/* Address Bar */}
            <div className="bg-[#0a0a0f] border border-white/5 rounded-sm p-2 flex items-center space-x-2">
              <span className="w-2.5 h-2.5 rounded-full bg-red-500/80" />
              <span className="w-2.5 h-2.5 rounded-full bg-amber-500/80" />
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-500/80" />
              <div className="flex-1 bg-[#050508] px-3 py-1 rounded-sm text-gray-300 border border-white/5 flex items-center justify-between text-[11px]">
                <span className="text-gray-400">https://mail.enterprise.io/inbox</span>
                <div className="flex items-center space-x-3">
                  <span className="text-cyan-400 font-bold flex items-center space-x-1 text-[10px]">
                    <Scan className="w-3 h-3 text-cyan-400" />
                    <span>FOVEATED 3840x2160 UHD</span>
                  </span>
                  <span className="text-emerald-400 font-bold flex items-center space-x-1 text-[10px]">
                    <Eye className="w-3 h-3 text-emerald-400" />
                    <span>AX FUSION ACTIVE</span>
                  </span>
                </div>
              </div>
            </div>

            {/* Simulated Web Application Canvas with RED BOUNDING BOX & FOVEATED INSET */}
            <div className="bg-[#0a0a0f] border border-white/5 rounded-sm p-4 flex-1 relative flex flex-col justify-between min-h-[220px]">
              <div className="space-y-3">
                <div className="flex items-center justify-between border-b border-white/5 pb-2">
                  <span className="font-bold text-gray-200">Enterprise Mail &amp; Document Portal</span>
                  <div className="flex items-center space-x-2 text-[10px]">
                    <span className="text-cyan-400">Token Savings: <strong>{activeCrop?.tokenSavingsPercent || 92.5}%</strong></span>
                    <span className="text-purple-400">Latency: <strong>{telemetry.averageExecutionLatencyMs}ms</strong></span>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  {/* Left Sidebar */}
                  <div className="bg-[#050508] p-2.5 rounded-sm border border-white/5 space-y-2">
                    <span className="text-[10px] text-gray-500 block font-bold uppercase">Folders</span>

                    {/* Highlighted Compose Button with Red Bounding Box! */}
                    <div
                      id="btn-compose-mail"
                      onClick={() => handleExecuteClick('ax-mail-compose')}
                      className={`p-2 rounded-sm font-bold transition-all relative cursor-pointer ${
                        highlightedSelector.includes('compose') || highlightedSelector.includes('btn') || activeNode?.id === 'ax-mail-compose'
                          ? 'border-2 border-red-500 bg-red-950/40 text-white shadow-[0_0_15px_rgba(239,68,68,0.7)] animate-pulse'
                          : 'bg-cyan-950/40 text-cyan-300 border border-cyan-500/30'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span>+ Compose Email</span>
                        <span className="text-[9px] bg-red-600 text-white px-1 py-0.2 rounded uppercase tracking-wider font-extrabold">
                          FOVEATED
                        </span>
                      </div>
                    </div>

                    <div className="text-gray-400 hover:text-gray-200 py-1 px-1">Inbox (12)</div>
                    <div className="text-gray-400 hover:text-gray-200 py-1 px-1">Sent Items</div>
                    <div className="text-gray-400 hover:text-gray-200 py-1 px-1">Drafts (1)</div>
                  </div>

                  {/* Main Content Pane */}
                  <div className="sm:col-span-2 bg-[#050508] p-3 rounded-sm border border-white/5 space-y-2">
                    <div className="flex items-center justify-between border-b border-white/5 pb-1.5">
                      <span className="text-gray-300 font-bold">New Message Draft</span>
                      <span className="text-[10px] text-amber-400">Awaiting Dispatch Confirmation</span>
                    </div>

                    <div className="space-y-2 text-[11px]">
                      <div
                        onClick={() => handleExecuteClick('ax-mail-to-input')}
                        className="cursor-pointer hover:bg-white/5 p-1 rounded transition-all"
                      >
                        <span className="text-gray-500">To: </span>
                        <span className="text-cyan-300 font-bold">team@enterprise.io</span>
                      </div>
                      <div
                        onClick={() => handleExecuteClick('ax-mail-subject-input')}
                        className="cursor-pointer hover:bg-white/5 p-1 rounded transition-all"
                      >
                        <span className="text-gray-500">Subject: </span>
                        <span className="text-gray-200 font-bold">Q3 Weekly Performance &amp; System Report</span>
                      </div>
                      <div className="bg-[#0a0a0f] p-2 rounded-sm border border-white/5 text-gray-300 text-[10px] space-y-1">
                        <p>Hello Team,</p>
                        <p>Attached is the automated Q3 performance report generated by Project J.A.R.V.I.S.</p>
                      </div>

                      {/* Action buttons in pane */}
                      <div className="flex items-center justify-between pt-1">
                        <div
                          onClick={() => handleExecuteClick('ax-mail-attach-btn')}
                          className="flex items-center space-x-1.5 bg-cyan-950/40 p-1.5 rounded-sm border border-cyan-500/30 text-cyan-300 text-[10px] cursor-pointer hover:border-cyan-400"
                        >
                          <Folder className="w-3.5 h-3.5 text-cyan-400" />
                          <span>Attached: weekly_report.pdf (2.4 MB)</span>
                        </div>

                        <button
                          onClick={() => handleExecuteClick('ax-mail-send')}
                          className="px-3 py-1 rounded bg-cyan-600 hover:bg-cyan-500 text-white font-bold text-[10px] shadow-[0_0_10px_rgba(34,211,238,0.3)] transition-all flex items-center space-x-1"
                        >
                          <MousePointer className="w-3 h-3" />
                          <span>Send (Ctrl+Enter)</span>
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Red-Box Legend & SSIM State Bar */}
              <div className="mt-3 pt-2 border-t border-white/5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 text-[11px] text-gray-500">
                <span className="flex items-center space-x-1.5">
                  <span className="w-2.5 h-2.5 rounded border-2 border-red-500 bg-red-950/60 inline-block" />
                  <span className="text-gray-300">
                    Foveated Target Crop: <code className="text-red-400">{activeNode?.label || highlightedSelector}</code>
                  </span>
                </span>
                <div className="flex items-center space-x-2 text-[10px] font-mono">
                  <span className="text-cyan-400 border border-cyan-500/30 bg-cyan-950/40 px-2 py-0.5 rounded-sm">
                    SSIM Score: {telemetry.lastSsimVerification ? `${(telemetry.lastSsimVerification.ssimScore * 100).toFixed(1)}%` : '98.2%'} PASS
                  </span>
                  <span className="text-emerald-400 border border-emerald-500/30 bg-emerald-950/40 px-2 py-0.5 rounded-sm">
                    Rollback Ready
                  </span>
                </div>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'AX_TREE' && (
          <div className="space-y-3 flex-1">
            <div className="flex items-center justify-between border-b border-white/5 pb-2">
              <span className="font-bold text-gray-200 flex items-center space-x-2">
                <Layers className="w-4 h-4 text-amber-500" />
                <span>Native Accessibility (AX) Tree Explorer</span>
              </span>
              <span className="text-[10px] text-cyan-400 border border-cyan-500/30 bg-cyan-950/40 px-2 py-0.5 rounded-sm">
                HYBRID AX + VISION ACTIVE
              </span>
            </div>

            <div className="space-y-1.5 max-h-[260px] overflow-y-auto pr-1">
              {telemetry.discoveredAxNodes.map((node) => (
                <div
                  key={node.id}
                  onClick={() => handleExecuteClick(node.id)}
                  className={`p-2.5 rounded-sm border flex items-center justify-between cursor-pointer transition-all ${
                    activeNode?.id === node.id
                      ? 'bg-cyan-950/80 border-cyan-500/60 text-white'
                      : 'bg-[#0a0a0f] border-white/5 text-gray-300 hover:border-cyan-500/40'
                  }`}
                >
                  <div className="flex items-center space-x-3">
                    <span className="text-[10px] px-1.5 py-0.5 rounded bg-gray-800 text-cyan-300 uppercase font-bold">
                      {node.role}
                    </span>
                    <div>
                      <div className="font-bold text-gray-200 text-xs">{node.label}</div>
                      <div className="text-[10px] text-gray-500 font-mono">
                        Bounds: ({node.bounds.x},{node.bounds.y},{node.bounds.width}x{node.bounds.height}) • {node.parentWindow}
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center space-x-2 text-[10px]">
                    <span className="text-emerald-400 bg-emerald-950/40 border border-emerald-500/30 px-1.5 py-0.5 rounded">
                      {Math.round(node.confidence * 100)}% Conf
                    </span>
                    <button className="px-2 py-1 rounded bg-cyan-600 hover:bg-cyan-500 text-white font-bold">
                      Verify Click
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {activeTab === 'FILES' && (
          <div className="space-y-3 flex-1">
            <div className="flex items-center justify-between border-b border-white/5 pb-2">
              <span className="font-bold text-gray-200 flex items-center space-x-2">
                <Folder className="w-4 h-4 text-amber-500" />
                <span>Isolated Sandbox Directory (~/JarvisWorkspace/)</span>
              </span>
              <span className="text-[10px] text-emerald-400 border border-emerald-500/30 bg-emerald-950/40 px-2 py-0.5 rounded-sm">
                DOCKER CONTAINER ISOLATED
              </span>
            </div>

            <div className="space-y-2">
              <div className="bg-[#0a0a0f] p-2.5 rounded-sm border border-white/5 flex items-center justify-between hover:border-cyan-500/40 transition-all">
                <div className="flex items-center space-x-2">
                  <Folder className="w-4 h-4 text-cyan-400" />
                  <div>
                    <div className="text-gray-200 font-bold">weekly_report.pdf</div>
                    <div className="text-[10px] text-gray-500">Created: Today 15:42 • 2.4 MB • PDF Document</div>
                  </div>
                </div>
                <span className="text-[10px] bg-cyan-950/60 text-cyan-300 border border-cyan-500/30 px-2 py-0.5 rounded-sm">
                  Tier 1 Readable
                </span>
              </div>

              <div className="bg-[#0a0a0f] p-2.5 rounded-sm border border-white/5 flex items-center justify-between hover:border-cyan-500/40 transition-all">
                <div className="flex items-center space-x-2">
                  <Folder className="w-4 h-4 text-indigo-400" />
                  <div>
                    <div className="text-gray-200 font-bold">system_config.json</div>
                    <div className="text-[10px] text-gray-500">Created: Yesterday • 18 KB • JSON Config</div>
                  </div>
                </div>
                <span className="text-[10px] bg-amber-950/60 text-amber-300 border border-amber-500/30 px-2 py-0.5 rounded-sm">
                  Tier 2 Confirm Edit
                </span>
              </div>

              <div className="bg-[#0a0a0f] p-2.5 rounded-sm border border-white/5 flex items-center justify-between hover:border-cyan-500/40 transition-all">
                <div className="flex items-center space-x-2">
                  <Folder className="w-4 h-4 text-red-400" />
                  <div>
                    <div className="text-gray-200 font-bold">temp_backups/</div>
                    <div className="text-[10px] text-gray-500">4 items • 120 MB • Directory</div>
                  </div>
                </div>
                <span className="text-[10px] bg-red-950/60 text-red-300 border border-red-500/30 px-2 py-0.5 rounded-sm">
                  Tier 3 Admin Purge
                </span>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'TERMINAL' && (
          <div className="bg-[#050508] p-3 rounded-sm border border-white/5 space-y-2 flex-1 font-mono text-[11px] overflow-y-auto max-h-[260px]">
            <div className="text-cyan-500 font-bold">JARVIS OS Actuator Console Log Output</div>
            <div className="text-gray-500">[0.00ms] NATS JetStream connected to subject `jarvis.actions.os`</div>
            <div className="text-emerald-400">[14ms] Silero VAD speech detected (prob 0.94) &gt; barge-in armed</div>
            <div className="text-gray-300">[32ms] Foveated AX Inspector extracted 7 UIAutomation bounding nodes</div>
            <div className="text-purple-400">[54ms] Foveated Crop generated (320x180) &gt; 92.5% token reduction verified</div>
            <div className="text-indigo-400">[82ms] SSIM pre/post comparison completed &gt; 98.4% Structural Similarity PASS</div>
            {state?.executionLogs.map((log, idx) => (
              <div key={idx} className={`p-1 rounded-sm ${
                log.type === 'warn' ? 'text-amber-300 bg-amber-950/20' :
                log.type === 'success' ? 'text-emerald-300 bg-emerald-950/20' :
                log.type === 'error' ? 'text-red-300 bg-red-950/20' :
                'text-gray-300'
              }`}>
                [{log.timestamp}] [{log.source}] {log.message}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
