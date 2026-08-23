import React, { useState, useEffect } from 'react';
import { Cpu, Zap, Activity, ShieldCheck, Play, Server, Clock, HardDrive, ShieldAlert, RefreshCw, Layers } from 'lucide-react';
import { WebGpuSlmTelemetry, JarvisSettings } from '../types';
import { webGpuSlmEngine } from '../utils/webGpuSlmEngine';
import { playSoundEffect } from '../utils/soundEffects';

interface WebGpuSlmPanelProps {
  settings?: JarvisSettings;
  soundEnabled?: boolean;
  onClose?: () => void;
}

export const WebGpuSlmPanel: React.FC<WebGpuSlmPanelProps> = ({
  settings,
  soundEnabled = true,
  onClose,
}) => {
  const [telemetry, setTelemetry] = useState<WebGpuSlmTelemetry>(webGpuSlmEngine.getTelemetry());
  const [testPrompt, setTestPrompt] = useState('volume up');
  const [response, setResponse] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [isRecheckingGuard, setIsRecheckingGuard] = useState(false);

  useEffect(() => {
    const unsub = webGpuSlmEngine.subscribe((t) => setTelemetry(t));
    return unsub;
  }, []);

  const handleTestGenerate = async () => {
    if (isGenerating || !telemetry.isLoaded) return;
    setIsGenerating(true);
    setResponse('');
    playSoundEffect('click', soundEnabled);
    
    const res = await webGpuSlmEngine.generateReflexResponse(testPrompt);
    setResponse(res);
    setIsGenerating(false);
    playSoundEffect('confirm', soundEnabled);
  };

  const handleModelChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    webGpuSlmEngine.setActiveModel(e.target.value as any);
    playSoundEffect('click', soundEnabled);
  };

  const handleRecheckGuard = async () => {
    setIsRecheckingGuard(true);
    playSoundEffect('click', soundEnabled);
    await webGpuSlmEngine.runInitializationGuard();
    setIsRecheckingGuard(false);
    playSoundEffect('confirm', soundEnabled);
  };

  const handleForceWasmFallback = () => {
    webGpuSlmEngine.forceFallback('WASM-SIMD');
    playSoundEffect('click', soundEnabled);
  };

  return (
    <div className="bg-[#051014]/95 border border-teal-500/30 rounded-xl p-5 shadow-2xl backdrop-blur-md relative overflow-hidden text-gray-200">
      <div className="absolute top-0 right-0 w-80 h-80 bg-teal-500/5 rounded-full blur-3xl pointer-events-none" />

      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 border-b border-teal-500/20 pb-4 mb-4 relative z-10">
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 rounded-lg bg-teal-950/80 border border-teal-500/40 flex items-center justify-center shadow-[0_0_15px_rgba(20,184,166,0.2)]">
            <Cpu className="w-5 h-5 text-teal-400" />
          </div>
          <div>
            <div className="flex items-center space-x-2">
              <h2 className="text-base font-bold tracking-wider text-white font-mono uppercase">
                MVP 9: WebGPU Local SLM Engine
              </h2>
              <span className="px-2 py-0.5 rounded text-[10px] font-mono bg-teal-950 border border-teal-500/50 text-teal-300">
                0 Cloud Leak
              </span>
            </div>
            <p className="text-xs text-gray-400 mt-0.5 font-mono">
              On-Device Small Language Models via Transformers.js
            </p>
          </div>
        </div>

        <div className="flex items-center space-x-2">
          <select 
            value={telemetry.activeModel}
            onChange={handleModelChange}
            className="bg-[#050805] border border-teal-500/30 text-teal-300 text-xs rounded px-2 py-1 font-mono outline-none focus:border-teal-400"
          >
            <option value="Phi-3-Mini-4K-Instruct">Phi-3-Mini (3.8B)</option>
            <option value="Llama-3-8B-Instruct-Q4">Llama-3 (8B INT4)</option>
            <option value="Qwen-1.5-0.5B-Chat">Qwen-1.5 (0.5B)</option>
          </select>
        </div>
      </div>

      {/* WebGPU Local SLM Initialization Guard Status Banner */}
      <div className="bg-[#03090c] border border-teal-500/30 rounded-lg p-3.5 mb-5 space-y-2 relative z-10 font-mono text-xs">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-teal-500/20 pb-2">
          <div className="flex items-center space-x-2">
            <ShieldCheck className={`w-4 h-4 ${telemetry.isWebGpuSupported ? 'text-emerald-400' : 'text-amber-400'}`} />
            <span className="font-bold text-white uppercase">WebGPU Initialization Guard:</span>
            <span
              className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                telemetry.initializationGuardState === 'PASSED_WEBGPU'
                  ? 'bg-emerald-950 text-emerald-300 border border-emerald-500/40'
                  : telemetry.initializationGuardState === 'FALLBACK_WASM_SIMD'
                  ? 'bg-amber-950 text-amber-300 border border-amber-500/40'
                  : 'bg-cyan-950 text-cyan-300 border border-cyan-500/40'
              }`}
            >
              {telemetry.initializationGuardState || 'CHECKING'}
            </span>
          </div>

          <div className="flex items-center space-x-2">
            <button
              onClick={handleRecheckGuard}
              disabled={isRecheckingGuard}
              className="px-2 py-1 bg-teal-950 hover:bg-teal-900 border border-teal-500/40 rounded text-[10px] text-teal-300 flex items-center space-x-1"
              title="Re-run WebGPU canvas & adapter feature detection"
            >
              <RefreshCw className={`w-3 h-3 ${isRecheckingGuard ? 'animate-spin' : ''}`} />
              <span>Re-check Hardware</span>
            </button>

            {telemetry.isWebGpuSupported && (
              <button
                onClick={handleForceWasmFallback}
                className="px-2 py-1 bg-amber-950/60 hover:bg-amber-900/60 border border-amber-500/40 rounded text-[10px] text-amber-300 flex items-center space-x-1"
                title="Force thread-safe WASM-SIMD mode to avoid GPU thread spikes"
              >
                <Layers className="w-3 h-3" />
                <span>Force WASM Mode</span>
              </button>
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-[11px]">
          <div>
            <span className="text-gray-400">Detected Adapter: </span>
            <span className="text-cyan-300 font-bold">{telemetry.adapterName || 'Detecting...'}</span>
          </div>
          <div className="truncate">
            <span className="text-gray-400">Guard Reason: </span>
            <span className="text-gray-300 italic">{telemetry.guardReason || 'Verifying GPU canvas context.'}</span>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 relative z-10 mb-5">
        <div className="bg-[#050805] border border-teal-500/20 rounded-lg p-3">
          <div className="flex items-center justify-between text-gray-400 text-xs font-mono mb-1">
            <span>Status</span>
            <Server className="w-3.5 h-3.5 text-teal-400" />
          </div>
          <div className="text-sm font-bold font-mono text-teal-300">
            {telemetry.isLoaded ? 'MEMORY LOADED' : 'LOADING...'}
          </div>
          <div className="text-[10px] text-gray-500 font-mono mt-1">
            Acc: {telemetry.hardwareAcceleration}
          </div>
        </div>

        <div className="bg-[#050805] border border-teal-500/20 rounded-lg p-3">
          <div className="flex items-center justify-between text-gray-400 text-xs font-mono mb-1">
            <span>VRAM / RAM Usage</span>
            <HardDrive className="w-3.5 h-3.5 text-teal-400" />
          </div>
          <div className="text-xl font-bold font-mono text-teal-300">
            {telemetry.vramUsageMb} <span className="text-sm">MB</span>
          </div>
          <div className="text-[10px] text-gray-500 font-mono mt-1">
            Shared Memory Pool
          </div>
        </div>

        <div className="bg-[#050805] border border-emerald-500/20 rounded-lg p-3">
          <div className="flex items-center justify-between text-gray-400 text-xs font-mono mb-1">
            <span>Generation Speed</span>
            <Zap className="w-3.5 h-3.5 text-emerald-400" />
          </div>
          <div className="text-xl font-bold font-mono text-emerald-300">
            {telemetry.tokensPerSecond.toFixed(1)} <span className="text-sm">t/s</span>
          </div>
          <div className="text-[10px] text-gray-500 font-mono mt-1">
            Avg: {telemetry.averageLatencyMs}ms/token
          </div>
        </div>

        <div className="bg-[#050805] border border-indigo-500/20 rounded-lg p-3">
          <div className="flex items-center justify-between text-gray-400 text-xs font-mono mb-1">
            <span>Total Tokens</span>
            <Activity className="w-3.5 h-3.5 text-indigo-400" />
          </div>
          <div className="text-xl font-bold font-mono text-indigo-300">
            {telemetry.totalTokensGenerated}
          </div>
          <div className="text-[10px] text-gray-500 font-mono mt-1">
            Ctx Used: {telemetry.contextWindowUsed}
          </div>
        </div>
      </div>

      {/* Interactive Execution Area */}
      <div className="bg-[#050805] border border-white/10 rounded-lg p-4 font-mono text-xs relative z-10 flex flex-col space-y-3">
        <div className="flex items-center justify-between">
          <span className="font-bold text-gray-300 uppercase text-[10px]">Execute Local Reflex Task</span>
          <span className="text-[10px] text-teal-500 flex items-center"><ShieldCheck className="w-3 h-3 mr-1"/> Private / On-Device</span>
        </div>
        
        <div className="flex space-x-2">
          <input
            type="text"
            value={testPrompt}
            onChange={(e) => setTestPrompt(e.target.value)}
            placeholder="Enter reflex command..."
            className="flex-1 bg-black/40 border border-teal-500/30 rounded px-3 py-2 text-teal-100 outline-none focus:border-teal-500 transition-colors"
            disabled={isGenerating || !telemetry.isLoaded}
          />
          <button
            onClick={handleTestGenerate}
            disabled={isGenerating || !telemetry.isLoaded || !testPrompt}
            className="bg-teal-900/60 hover:bg-teal-800 text-teal-200 px-4 py-2 rounded border border-teal-500/50 flex items-center justify-center disabled:opacity-50 transition-colors"
          >
            {isGenerating ? <Clock className="w-4 h-4 animate-spin" /> : <Play className="w-4 h-4" />}
          </button>
        </div>

        {response && (
          <div className="mt-2 p-3 bg-black/60 border border-white/5 rounded text-gray-300 break-words">
            <span className="text-teal-500 font-bold">JARVIS: </span>{response}
          </div>
        )}
      </div>
    </div>
  );
};

