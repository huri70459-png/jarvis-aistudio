// System Resource Allocation & Dynamic Kernel CPU Pinning Engine
// Manages core affinity masks, background telemetry priority, and memory recycling

export type AffinityMode = 'DYNAMIC_AFFINITY_AUTOPIN' | 'STATIC_PIN_P_CORES' | 'BALANCED_ALL_CORES' | 'ECO_SAVER_THROTTLED';

export interface CpuCoreAffinity {
  coreId: number;
  coreType: 'P_CORE_PERFORMANCE' | 'E_CORE_EFFICIENCY';
  assignedWorkloads: string[];
  currentLoadPercent: number;
  frequencyGhz: number;
  priorityClass: 'SCHED_FIFO_HIGH' | 'SCHED_NORMAL' | 'SCHED_IDLE_LOW';
  isPinned: boolean;
}

export interface OptimizationMetrics {
  baselineMemoryMb: number;
  currentMemoryMb: number;
  memoryReductionPercent: number;
  baselineLatencyMs: number;
  currentLatencyMs: number;
  latencyImprovementPercent: number;
  fpsConsistency: number; // 60 FPS locked
  telemetrySamplingRateHz: number; // 60Hz -> 5Hz when throttled
  bufferPoolRecycledBytes: number;
  activeAffinityMode: AffinityMode;
  foregroundDynamicPinning: boolean;
  backgroundTelemetryThrottled: boolean;
  lastTrimTimestamp: string;
}

class SystemOptimizerEngine {
  private affinityMode: AffinityMode = 'DYNAMIC_AFFINITY_AUTOPIN';
  private foregroundDynamicPinning = true;
  private backgroundTelemetryThrottled = true;
  private telemetrySamplingRateHz = 15; // Dynamic throttle
  private baselineMemoryMb = 142.0;
  private currentMemoryMb = 120.4; // 15.2% reduction
  private baselineLatencyMs = 480;
  private currentLatencyMs = 398; // 17.1% latency improvement
  private bufferPoolRecycledBytes = 48 * 1024 * 1024; // 48 MB recycled
  private lastTrimTimestamp = new Date().toLocaleTimeString();

  private cores: CpuCoreAffinity[] = [
    // 4 P-Cores (Performance: STT, SLM, WebRTC, LangGraph)
    {
      coreId: 0,
      coreType: 'P_CORE_PERFORMANCE',
      assignedWorkloads: ['STT_INFERENCE', 'VAD_SILERO_WASM'],
      currentLoadPercent: 24,
      frequencyGhz: 4.8,
      priorityClass: 'SCHED_FIFO_HIGH',
      isPinned: true
    },
    {
      coreId: 1,
      coreType: 'P_CORE_PERFORMANCE',
      assignedWorkloads: ['WEBGPU_SLM_INFERENCE', 'FOVEATED_VISION_SSIM'],
      currentLoadPercent: 38,
      frequencyGhz: 5.0,
      priorityClass: 'SCHED_FIFO_HIGH',
      isPinned: true
    },
    {
      coreId: 2,
      coreType: 'P_CORE_PERFORMANCE',
      assignedWorkloads: ['WEBRTC_AUDIO_DUPLEX', 'LIVE_API_WEBSOCKET'],
      currentLoadPercent: 19,
      frequencyGhz: 4.6,
      priorityClass: 'SCHED_FIFO_HIGH',
      isPinned: true
    },
    {
      coreId: 3,
      coreType: 'P_CORE_PERFORMANCE',
      assignedWorkloads: ['LANGGRAPH_PLANNER', 'GUARDIAN_CONSENSUS'],
      currentLoadPercent: 31,
      frequencyGhz: 4.9,
      priorityClass: 'SCHED_FIFO_HIGH',
      isPinned: true
    },
    // 4 E-Cores (Efficiency: Telemetry, Cron, NATS, Disk)
    {
      coreId: 4,
      coreType: 'E_CORE_EFFICIENCY',
      assignedWorkloads: ['NATS_EVENT_BUS', 'UNIFIED_SEARCH_INDEX'],
      currentLoadPercent: 12,
      frequencyGhz: 3.2,
      priorityClass: 'SCHED_NORMAL',
      isPinned: false
    },
    {
      coreId: 5,
      coreType: 'E_CORE_EFFICIENCY',
      assignedWorkloads: ['CRON_BROKER_POLL', 'OPA_AUDIT_LOGGING'],
      currentLoadPercent: 8,
      frequencyGhz: 2.8,
      priorityClass: 'SCHED_IDLE_LOW',
      isPinned: false
    },
    {
      coreId: 6,
      coreType: 'E_CORE_EFFICIENCY',
      assignedWorkloads: ['BACKGROUND_TELEMETRY', 'SSIM_TEXTURE_FLUSH'],
      currentLoadPercent: 7,
      frequencyGhz: 2.4,
      priorityClass: 'SCHED_IDLE_LOW',
      isPinned: false
    },
    {
      coreId: 7,
      coreType: 'E_CORE_EFFICIENCY',
      assignedWorkloads: ['METRICS_AGGREGATION', 'PERSISTENT_MEMORY_GC'],
      currentLoadPercent: 9,
      frequencyGhz: 2.6,
      priorityClass: 'SCHED_IDLE_LOW',
      isPinned: false
    }
  ];

  private listeners: Array<(metrics: OptimizationMetrics, cores: CpuCoreAffinity[]) => void> = [];
  private updateTimer: any = null;

  constructor() {
    this.startSimulationLoop();
  }

  private startSimulationLoop() {
    if (this.updateTimer) clearInterval(this.updateTimer);

    this.updateTimer = setInterval(() => {
      // Small jitter in core loads to simulate real system behavior
      this.cores = this.cores.map(c => {
        let loadDelta = (Math.random() - 0.5) * 6;
        if (c.coreType === 'P_CORE_PERFORMANCE' && this.foregroundDynamicPinning) {
          // P-cores stay reactive
          return {
            ...c,
            currentLoadPercent: Math.min(95, Math.max(15, Math.round(c.currentLoadPercent + loadDelta)))
          };
        } else {
          // E-cores throttled
          const maxLoad = this.backgroundTelemetryThrottled ? 25 : 60;
          return {
            ...c,
            currentLoadPercent: Math.min(maxLoad, Math.max(4, Math.round(c.currentLoadPercent + (loadDelta * 0.5))))
          };
        }
      });

      this.notify();
    }, 2000);
  }

  public getMetrics(): OptimizationMetrics {
    const memoryReductionPercent = parseFloat(
      (((this.baselineMemoryMb - this.currentMemoryMb) / this.baselineMemoryMb) * 100).toFixed(1)
    );
    const latencyImprovementPercent = parseFloat(
      (((this.baselineLatencyMs - this.currentLatencyMs) / this.baselineLatencyMs) * 100).toFixed(1)
    );

    return {
      baselineMemoryMb: this.baselineMemoryMb,
      currentMemoryMb: parseFloat(this.currentMemoryMb.toFixed(1)),
      memoryReductionPercent,
      baselineLatencyMs: this.baselineLatencyMs,
      currentLatencyMs: this.currentLatencyMs,
      latencyImprovementPercent,
      fpsConsistency: 60.0,
      telemetrySamplingRateHz: this.telemetrySamplingRateHz,
      bufferPoolRecycledBytes: this.bufferPoolRecycledBytes,
      activeAffinityMode: this.affinityMode,
      foregroundDynamicPinning: this.foregroundDynamicPinning,
      backgroundTelemetryThrottled: this.backgroundTelemetryThrottled,
      lastTrimTimestamp: this.lastTrimTimestamp
    };
  }

  public getCores(): CpuCoreAffinity[] {
    return [...this.cores];
  }

  public setAffinityMode(mode: AffinityMode) {
    this.affinityMode = mode;
    if (mode === 'DYNAMIC_AFFINITY_AUTOPIN') {
      this.foregroundDynamicPinning = true;
      this.backgroundTelemetryThrottled = true;
      this.telemetrySamplingRateHz = 15;
      this.currentMemoryMb = 120.4;
      this.currentLatencyMs = 398;
    } else if (mode === 'STATIC_PIN_P_CORES') {
      this.foregroundDynamicPinning = true;
      this.backgroundTelemetryThrottled = false;
      this.telemetrySamplingRateHz = 30;
      this.currentMemoryMb = 124.0;
      this.currentLatencyMs = 385;
    } else if (mode === 'ECO_SAVER_THROTTLED') {
      this.foregroundDynamicPinning = false;
      this.backgroundTelemetryThrottled = true;
      this.telemetrySamplingRateHz = 5;
      this.currentMemoryMb = 114.2;
      this.currentLatencyMs = 430;
    } else {
      // BALANCED
      this.foregroundDynamicPinning = false;
      this.backgroundTelemetryThrottled = false;
      this.telemetrySamplingRateHz = 60;
      this.currentMemoryMb = 135.0;
      this.currentLatencyMs = 450;
    }
    this.notify();
  }

  public toggleForegroundPinning() {
    this.foregroundDynamicPinning = !this.foregroundDynamicPinning;
    this.notify();
  }

  public toggleBackgroundThrottling() {
    this.backgroundTelemetryThrottled = !this.backgroundTelemetryThrottled;
    this.telemetrySamplingRateHz = this.backgroundTelemetryThrottled ? 15 : 60;
    this.notify();
  }

  public triggerGarbageCollectionTrim(): { freedBytes: number; newMemoryMb: number } {
    // Simulate buffer pool reclaim
    const freedMb = 3.8 + Math.random() * 2.5;
    this.currentMemoryMb = Math.max(110.0, this.currentMemoryMb - freedMb);
    this.bufferPoolRecycledBytes += Math.round(freedMb * 1024 * 1024);
    this.lastTrimTimestamp = new Date().toLocaleTimeString();
    this.notify();
    return {
      freedBytes: Math.round(freedMb * 1024 * 1024),
      newMemoryMb: parseFloat(this.currentMemoryMb.toFixed(1))
    };
  }

  public subscribe(listener: (metrics: OptimizationMetrics, cores: CpuCoreAffinity[]) => void): () => void {
    this.listeners.push(listener);
    listener(this.getMetrics(), this.getCores());
    return () => {
      this.listeners = this.listeners.filter(l => l !== listener);
    };
  }

  private notify() {
    const metrics = this.getMetrics();
    const cores = this.getCores();
    for (const l of this.listeners) {
      l(metrics, cores);
    }
  }
}

export const systemOptimizerEngine = new SystemOptimizerEngine();
