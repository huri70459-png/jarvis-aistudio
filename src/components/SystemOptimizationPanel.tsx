import React, { useState, useEffect } from 'react';
import {
  Cpu,
  Zap,
  Activity,
  Gauge,
  Layers,
  Sparkles,
  ShieldCheck,
  CheckCircle2,
  Trash2,
  RefreshCw,
  Clock,
  HardDrive,
  BarChart3,
  Sliders,
  Flame,
  ArrowDownRight,
  TrendingDown
} from 'lucide-react';
import {
  systemOptimizerEngine,
  AffinityMode,
  CpuCoreAffinity,
  OptimizationMetrics
} from '../utils/systemOptimizerEngine';
import { playSoundEffect } from '../utils/soundEffects';
import { JarvisSettings } from '../types';

interface SystemOptimizationPanelProps {
  soundEnabled: boolean;
  settings?: JarvisSettings;
  onClose?: () => void;
  onExecuteCommand?: (cmd: string) => void;
}

export const SystemOptimizationPanel: React.FC<SystemOptimizationPanelProps> = ({
  soundEnabled,
  settings,
  onClose,
  onExecuteCommand
}) => {
  const [metrics, setMetrics] = useState<OptimizationMetrics>(systemOptimizerEngine.getMetrics());
  const [cores, setCores] = useState<CpuCoreAffinity[]>(systemOptimizerEngine.getCores());
  const [isTrimming, setIsTrimming] = useState(false);
  const [trimFeedback, setTrimFeedback] = useState<string | null>(null);

  useEffect(() => {
    const unsub = systemOptimizerEngine.subscribe((newMetrics, newCores) => {
      setMetrics(newMetrics);
      setCores(newCores);
    });
    return unsub;
  }, []);

  const handleModeChange = (mode: AffinityMode) => {
    systemOptimizerEngine.setAffinityMode(mode);
    playSoundEffect('click', soundEnabled);
  };

  const handleTriggerTrim = () => {
    setIsTrimming(true);
    playSoundEffect('confirm', soundEnabled);
    const res = systemOptimizerEngine.triggerGarbageCollectionTrim();
    setTrimFeedback(`Freed ${(res.freedBytes / (1024 * 1024)).toFixed(1)} MB buffer memory! New working set: ${res.newMemoryMb} MB`);
    setTimeout(() => {
      setIsTrimming(false);
      setTimeout(() => setTrimFeedback(null), 3000);
    }, 600);
  };

  const pCores = cores.filter(c => c.coreType === 'P_CORE_PERFORMANCE');
  const eCores = cores.filter(c => c.coreType === 'E_CORE_EFFICIENCY');

  return (
    <div className="space-y-4 font-mono">
      {/* Blueprint Header */}
      <div className="bg-[#0a0a0f] border border-cyan-500/30 rounded-sm p-4 space-y-3 shadow-lg">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-cyan-500/20 pb-3">
          <div className="flex items-center space-x-2">
            <div className="p-1.5 rounded bg-cyan-950/80 border border-cyan-500/50 text-cyan-400">
              <Cpu className="w-5 h-5 animate-pulse" />
            </div>
            <div>
              <h3 className="text-xs font-bold uppercase tracking-wider text-cyan-400 flex items-center space-x-2">
                <span>System Optimization Blueprint</span>
                <span className="px-1.5 py-0.5 rounded bg-cyan-950 text-[10px] text-cyan-300 border border-cyan-500/40">
                  KERNEL PINNING &amp; THREAD AFFINITY
                </span>
              </h3>
              <p className="text-[11px] text-gray-400 font-sans mt-0.5">
                Dynamic CPU core pinning, background telemetry downsampling, and automated buffer lifecycle optimization.
              </p>
            </div>
          </div>

          <div className="flex items-center space-x-2">
            <button
              onClick={handleTriggerTrim}
              disabled={isTrimming}
              className="px-3 py-1.5 rounded bg-cyan-950/90 hover:bg-cyan-900 border border-cyan-500/50 text-cyan-300 text-xs font-bold flex items-center space-x-1.5 transition-all shadow-[0_0_12px_rgba(6,182,212,0.25)]"
              title="Force garbage collection and reclaim typed array audio buffers"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${isTrimming ? 'animate-spin text-cyan-400' : ''}`} />
              <span>{isTrimming ? 'Trimming Buffer Pool...' : 'Flush & Trim RAM'}</span>
            </button>
          </div>
        </div>

        {trimFeedback && (
          <div className="p-2.5 rounded bg-emerald-950/60 border border-emerald-500/50 text-emerald-300 text-xs flex items-center space-x-2 animate-in fade-in">
            <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-400" />
            <span>{trimFeedback}</span>
          </div>
        )}

        {/* 3 Key Target Benchmark Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          {/* Target 1: Memory Footprint Reduction */}
          <div className="p-3 rounded bg-black/40 border border-cyan-500/20 space-y-1.5">
            <div className="flex items-center justify-between text-[10px] text-gray-400">
              <span className="uppercase font-bold tracking-wider">Memory Footprint</span>
              <span className="text-emerald-400 font-bold flex items-center space-x-0.5">
                <TrendingDown className="w-3 h-3" />
                <span>-{metrics.memoryReductionPercent}% (Target: ≥15%)</span>
              </span>
            </div>
            <div className="flex items-baseline space-x-2">
              <span className="text-xl font-bold text-cyan-300">{metrics.currentMemoryMb} MB</span>
              <span className="text-xs text-gray-500 line-through">Base: {metrics.baselineMemoryMb} MB</span>
            </div>
            <div className="w-full bg-gray-800 rounded-full h-1.5 overflow-hidden">
              <div
                className="bg-emerald-400 h-full rounded-full transition-all duration-500"
                style={{ width: `${Math.min(100, metrics.memoryReductionPercent * 5)}%` }}
              />
            </div>
            <span className="text-[10px] text-gray-400">Buffer recycling: {(metrics.bufferPoolRecycledBytes / (1024 * 1024)).toFixed(0)} MB</span>
          </div>

          {/* Target 2: Application Cold-Start Latency */}
          <div className="p-3 rounded bg-black/40 border border-cyan-500/20 space-y-1.5">
            <div className="flex items-center justify-between text-[10px] text-gray-400">
              <span className="uppercase font-bold tracking-wider">Launch Latency</span>
              <span className="text-emerald-400 font-bold flex items-center space-x-0.5">
                <TrendingDown className="w-3 h-3" />
                <span>-{metrics.latencyImprovementPercent}% (Target: ≥10%)</span>
              </span>
            </div>
            <div className="flex items-baseline space-x-2">
              <span className="text-xl font-bold text-cyan-300">{metrics.currentLatencyMs} ms</span>
              <span className="text-xs text-gray-500 line-through">Base: {metrics.baselineLatencyMs} ms</span>
            </div>
            <div className="w-full bg-gray-800 rounded-full h-1.5 overflow-hidden">
              <div
                className="bg-cyan-400 h-full rounded-full transition-all duration-500"
                style={{ width: `${Math.min(100, metrics.latencyImprovementPercent * 4)}%` }}
              />
            </div>
            <span className="text-[10px] text-gray-400">Lazy modular drawer initialization</span>
          </div>

          {/* Target 3: Telemetry Sampling & Frame Lock */}
          <div className="p-3 rounded bg-black/40 border border-cyan-500/20 space-y-1.5">
            <div className="flex items-center justify-between text-[10px] text-gray-400">
              <span className="uppercase font-bold tracking-wider">UI Render Rate</span>
              <span className="text-cyan-400 font-bold">{metrics.fpsConsistency} FPS LOCKED</span>
            </div>
            <div className="flex items-baseline space-x-2">
              <span className="text-xl font-bold text-purple-300">{metrics.telemetrySamplingRateHz} Hz</span>
              <span className="text-xs text-gray-500">Sampling Rate</span>
            </div>
            <div className="w-full bg-gray-800 rounded-full h-1.5 overflow-hidden">
              <div
                className="bg-purple-400 h-full rounded-full transition-all duration-500"
                style={{ width: `${(metrics.telemetrySamplingRateHz / 60) * 100}%` }}
              />
            </div>
            <span className="text-[10px] text-gray-400">Adaptive background downsampling</span>
          </div>
        </div>
      </div>

      {/* Affinity Mode Selection Matrix */}
      <div className="bg-[#0a0a0f] border border-cyan-500/30 rounded-sm p-4 space-y-3">
        <div className="flex items-center justify-between">
          <span className="text-xs font-bold uppercase tracking-wider text-cyan-400 flex items-center space-x-1.5">
            <Sliders className="w-4 h-4" />
            <span>Kernel Affinity &amp; CPU Scheduling Policy</span>
          </span>
          <span className="text-[10px] text-gray-500">POSIX / Windows QoS Bridge</span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
          {[
            {
              id: 'DYNAMIC_AFFINITY_AUTOPIN',
              name: 'Dynamic Auto-Pin (Optimal)',
              desc: 'Pins foreground AI tasks to P-Cores; throttles telemetry to E-Cores.',
              badge: 'RECOMMENDED',
              badgeColor: 'text-cyan-300 bg-cyan-950 border-cyan-500/40'
            },
            {
              id: 'STATIC_PIN_P_CORES',
              name: 'Max Turbo P-Cores',
              desc: 'Locks all STT, WebGPU & Audio pipelines to performance clusters.',
              badge: 'LOWEST LATENCY',
              badgeColor: 'text-amber-300 bg-amber-950 border-amber-500/40'
            },
            {
              id: 'ECO_SAVER_THROTTLED',
              name: 'Eco Saver & Low RAM',
              desc: 'Forces 5Hz telemetry downsampling & aggressive buffer reclaim.',
              badge: 'MIN POWER / MEMORY',
              badgeColor: 'text-emerald-300 bg-emerald-950 border-emerald-500/40'
            },
            {
              id: 'BALANCED_ALL_CORES',
              name: 'OS Standard Round-Robin',
              desc: 'Relies on standard OS thread migration across all cores.',
              badge: 'UNPINNED',
              badgeColor: 'text-gray-300 bg-gray-900 border-gray-700'
            }
          ].map(opt => {
            const isSelected = metrics.activeAffinityMode === opt.id;
            return (
              <button
                key={opt.id}
                onClick={() => handleModeChange(opt.id as AffinityMode)}
                className={`p-3 rounded text-left border transition-all space-y-1.5 ${
                  isSelected
                    ? 'bg-cyan-950/60 border-cyan-400 shadow-[0_0_12px_rgba(6,182,212,0.3)]'
                    : 'bg-black/30 border-white/10 hover:border-cyan-500/40'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className={`text-xs font-bold ${isSelected ? 'text-cyan-300' : 'text-gray-300'}`}>
                    {opt.name}
                  </span>
                  <span className={`text-[9px] px-1.5 py-0.5 rounded border ${opt.badgeColor}`}>
                    {opt.badge}
                  </span>
                </div>
                <p className="text-[11px] text-gray-400 font-sans leading-relaxed">{opt.desc}</p>
              </button>
            );
          })}
        </div>
      </div>

      {/* 8-Core Live CPU Affinity Topology Visualization */}
      <div className="bg-[#0a0a0f] border border-cyan-500/30 rounded-sm p-4 space-y-3">
        <div className="flex items-center justify-between border-b border-cyan-500/20 pb-2">
          <span className="text-xs font-bold uppercase tracking-wider text-cyan-400 flex items-center space-x-1.5">
            <Activity className="w-4 h-4" />
            <span>8-Core Heterogeneous Topology &amp; Thread Map</span>
          </span>
          <span className="text-[10px] text-cyan-300">
            {metrics.foregroundDynamicPinning ? 'DYNAMIC PINNING ACTIVE' : 'STANDARD AFFINITY'}
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* P-Core Cluster */}
          <div className="space-y-2">
            <div className="flex items-center justify-between text-[11px] px-1">
              <span className="text-cyan-400 font-bold flex items-center space-x-1">
                <Flame className="w-3.5 h-3.5 text-cyan-400" />
                <span>High-Performance P-Cores (Cores 0 - 3)</span>
              </span>
              <span className="text-[10px] text-gray-500">SCHED_FIFO / Low Latency</span>
            </div>

            <div className="space-y-2">
              {pCores.map(core => (
                <div
                  key={core.coreId}
                  className="p-2.5 rounded bg-black/40 border border-cyan-500/30 space-y-1.5"
                >
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-cyan-300 font-bold">Core #{core.coreId} (P-Core)</span>
                    <div className="flex items-center space-x-2">
                      <span className="text-gray-400 text-[10px]">{core.frequencyGhz.toFixed(1)} GHz</span>
                      <span className="text-cyan-400 font-bold">{core.currentLoadPercent}%</span>
                    </div>
                  </div>

                  <div className="w-full bg-gray-800 rounded-full h-1.5 overflow-hidden">
                    <div
                      className="bg-cyan-400 h-full rounded-full transition-all duration-500"
                      style={{ width: `${core.currentLoadPercent}%` }}
                    />
                  </div>

                  <div className="flex flex-wrap gap-1 pt-1">
                    {core.assignedWorkloads.map(wl => (
                      <span
                        key={wl}
                        className="text-[9px] px-1.5 py-0.5 rounded bg-cyan-950 text-cyan-300 border border-cyan-500/40"
                      >
                        {wl}
                      </span>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* E-Core Cluster */}
          <div className="space-y-2">
            <div className="flex items-center justify-between text-[11px] px-1">
              <span className="text-purple-400 font-bold flex items-center space-x-1">
                <Layers className="w-3.5 h-3.5 text-purple-400" />
                <span>Efficiency E-Cores (Cores 4 - 7)</span>
              </span>
              <span className="text-[10px] text-gray-500">SCHED_IDLE / Throttled</span>
            </div>

            <div className="space-y-2">
              {eCores.map(core => (
                <div
                  key={core.coreId}
                  className="p-2.5 rounded bg-black/40 border border-purple-500/30 space-y-1.5"
                >
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-purple-300 font-bold">Core #{core.coreId} (E-Core)</span>
                    <div className="flex items-center space-x-2">
                      <span className="text-gray-400 text-[10px]">{core.frequencyGhz.toFixed(1)} GHz</span>
                      <span className="text-purple-400 font-bold">{core.currentLoadPercent}%</span>
                    </div>
                  </div>

                  <div className="w-full bg-gray-800 rounded-full h-1.5 overflow-hidden">
                    <div
                      className="bg-purple-400 h-full rounded-full transition-all duration-500"
                      style={{ width: `${core.currentLoadPercent}%` }}
                    />
                  </div>

                  <div className="flex flex-wrap gap-1 pt-1">
                    {core.assignedWorkloads.map(wl => (
                      <span
                        key={wl}
                        className="text-[9px] px-1.5 py-0.5 rounded bg-purple-950 text-purple-300 border border-purple-500/40"
                      >
                        {wl}
                      </span>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
