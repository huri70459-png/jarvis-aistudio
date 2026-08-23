/**
 * J.A.R.V.I.S. MVP 9: WebGPU Local SLM Engine
 * 
 * Simulates processing routine reflex tasks entirely on local hardware 
 * (Transformers.js / WebGPU) with zero cloud-leak, protected by an Initialization Guard
 * that checks for WebGPU canvas/adapter support to prevent main thread freezing.
 */

import { WebGpuSlmTelemetry, SlmModelType } from '../types';

type SlmListener = (telemetry: WebGpuSlmTelemetry) => void;

class WebGpuSlmEngine {
  private telemetry: WebGpuSlmTelemetry = {
    isLoaded: false,
    activeModel: 'Phi-3-Mini-4K-Instruct',
    vramUsageMb: 0,
    tokensPerSecond: 0,
    totalTokensGenerated: 0,
    contextWindowUsed: 0,
    averageLatencyMs: 0,
    hardwareAcceleration: 'WebGPU',
    isWebGpuSupported: true,
    initializationGuardState: 'CHECKING',
    adapterName: 'Detecting GPU Hardware...',
    guardReason: undefined,
  };

  private listeners: Set<SlmListener> = new Set();
  private loadSimTimeout: any = null;

  constructor() {
    this.runInitializationGuard();
  }

  /**
   * P1 Initialization Guard: Feature Detection for WebGPU Canvas & Adapter Support
   * Prevents browser thread freezing on legacy/unsupported GPUs by safely diverting to WASM-SIMD/CPU.
   */
  public async runInitializationGuard(): Promise<boolean> {
    this.telemetry.initializationGuardState = 'CHECKING';
    this.telemetry.isLoaded = false;
    this.notify();

    try {
      let isGpuSupported = false;
      let adapterName = 'Unknown WebGPU Device';

      if (typeof navigator !== 'undefined' && 'gpu' in navigator && (navigator as any).gpu) {
        try {
          const gpu = (navigator as any).gpu;
          const adapter = await gpu.requestAdapter();

          if (adapter) {
            // Check canvas webgpu context
            const canvas = typeof document !== 'undefined' ? document.createElement('canvas') : null;
            const hasWebGpuContext = canvas ? !!canvas.getContext('webgpu') : true;

            if (hasWebGpuContext) {
              isGpuSupported = true;
              adapterName = adapter.info?.device || adapter.info?.vendor || 'WebGPU High-Performance Discrete GPU';
            }
          }
        } catch (gpuErr) {
          console.warn('WebGPU adapter request failed:', gpuErr);
        }
      }

      if (isGpuSupported) {
        this.telemetry.isWebGpuSupported = true;
        this.telemetry.hardwareAcceleration = 'WebGPU';
        this.telemetry.initializationGuardState = 'PASSED_WEBGPU';
        this.telemetry.adapterName = adapterName;
        this.telemetry.guardReason = 'WebGPU adapter & canvas context verified. High-performance VRAM acceleration unlocked.';
        this.startLoadSimulation('WebGPU');
        return true;
      } else {
        // Fallback to WASM-SIMD thread-safe mode
        this.telemetry.isWebGpuSupported = false;
        this.telemetry.hardwareAcceleration = 'WASM-SIMD';
        this.telemetry.initializationGuardState = 'FALLBACK_WASM_SIMD';
        this.telemetry.adapterName = 'WASM-SIMD Thread-Safe CPU Fallback';
        this.telemetry.guardReason = 'WebGPU canvas/adapter unavailable. Automatically diverted to WASM-SIMD thread-safe backend to prevent browser thread freeze.';
        this.startLoadSimulation('WASM-SIMD');
        return false;
      }
    } catch (err: any) {
      this.telemetry.isWebGpuSupported = false;
      this.telemetry.hardwareAcceleration = 'CPU';
      this.telemetry.initializationGuardState = 'FALLBACK_CPU';
      this.telemetry.guardReason = `Guard Exception: ${err.message}. Diverted to lightweight CPU thread.`;
      this.startLoadSimulation('CPU');
      return false;
    }
  }

  private startLoadSimulation(accelMode: 'WebGPU' | 'WASM-SIMD' | 'CPU') {
    if (this.loadSimTimeout) clearTimeout(this.loadSimTimeout);

    this.telemetry.isLoaded = false;
    this.telemetry.vramUsageMb = accelMode === 'WebGPU' ? 120 : 60;
    this.notify();

    this.loadSimTimeout = setTimeout(() => {
      this.telemetry.isLoaded = true;
      if (accelMode === 'WebGPU') {
        this.telemetry.vramUsageMb = 2840; // fully loaded in VRAM
        this.telemetry.tokensPerSecond = 34.5;
      } else if (accelMode === 'WASM-SIMD') {
        this.telemetry.vramUsageMb = 420; // safe system RAM allocation
        this.telemetry.tokensPerSecond = 18.2;
      } else {
        this.telemetry.vramUsageMb = 180;
        this.telemetry.tokensPerSecond = 9.4;
      }
      this.notify();
    }, accelMode === 'WebGPU' ? 1500 : 800);
  }

  public forceFallback(mode: 'WASM-SIMD' | 'CPU') {
    this.telemetry.isWebGpuSupported = false;
    this.telemetry.hardwareAcceleration = mode;
    this.telemetry.initializationGuardState = mode === 'WASM-SIMD' ? 'FALLBACK_WASM_SIMD' : 'FALLBACK_CPU';
    this.telemetry.guardReason = `Manual override triggered. Diverted to ${mode} backend.`;
    this.startLoadSimulation(mode);
  }

  public subscribe(listener: SlmListener): () => void {
    this.listeners.add(listener);
    listener({ ...this.telemetry });
    return () => {
      this.listeners.delete(listener);
    };
  }

  public getTelemetry(): WebGpuSlmTelemetry {
    return { ...this.telemetry };
  }

  private notify() {
    const copy = { ...this.telemetry };
    this.listeners.forEach(fn => {
      try {
        fn(copy);
      } catch (e) {
        console.error('SLM listener error:', e);
      }
    });
  }

  public setActiveModel(model: SlmModelType) {
    if (this.telemetry.activeModel === model) return;
    this.telemetry.activeModel = model;
    this.startLoadSimulation(this.telemetry.hardwareAcceleration);
  }

  public async generateReflexResponse(prompt: string): Promise<string> {
    if (!this.telemetry.isLoaded) {
      return "Local SLM is currently loading weights into hardware memory...";
    }

    // Simulate generation
    const tokens = prompt.split(' ').length * 2 + 10;
    this.telemetry.contextWindowUsed = prompt.length + tokens;
    
    // Simulating token generation speed based on active acceleration
    const speed = this.telemetry.tokensPerSecond || 20;
    await new Promise(res => setTimeout(res, (tokens / speed) * 1000));
    
    this.telemetry.totalTokensGenerated += tokens;
    this.telemetry.averageLatencyMs = Math.round(((tokens / speed) * 1000) / tokens);
    this.notify();

    return `(Local ${this.telemetry.hardwareAcceleration}) Processed reflex command: ${prompt.slice(0, 30)}...`;
  }
}

export const webGpuSlmEngine = new WebGpuSlmEngine();

