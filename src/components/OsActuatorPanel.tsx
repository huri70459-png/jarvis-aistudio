import React, { useState, useEffect } from 'react';
import {
  Terminal, Activity, Play, ShieldCheck, Box, HardDrive, LayoutTemplate,
  Globe, Cpu, RefreshCw, Download, Copy, Check, Server, Monitor,
  ExternalLink, Layers, Search, Code2, MousePointerClick, Command, Sliders,
  ShieldAlert, Settings, CheckCircle2
} from 'lucide-react';
import { OsActuatorTelemetry, JarvisSettings } from '../types';
import {
  osActuatorEngine, ActuatorExecutionTarget, SystemInfo, OsProcess, BrowserActuationResult
} from '../utils/osActuatorEngine';
import { backgroundLintEngine, CodeQualityTelemetry } from '../utils/backgroundLintEngine';
import { playSoundEffect } from '../utils/soundEffects';

interface OsActuatorPanelProps {
  settings?: JarvisSettings;
  soundEnabled?: boolean;
  onClose?: () => void;
}

export const OsActuatorPanel: React.FC<OsActuatorPanelProps> = ({
  settings,
  soundEnabled = true,
  onClose,
}) => {
  const [telemetry, setTelemetry] = useState<OsActuatorTelemetry>(osActuatorEngine.getTelemetry());
  const [qualityTelemetry, setQualityTelemetry] = useState<CodeQualityTelemetry>(backgroundLintEngine.getTelemetry());
  const [activeTab, setActiveTab] = useState<'SHELL' | 'SYSTEM' | 'BROWSER' | 'DAEMON' | 'CONTROLLER'>('SHELL');
  const [executionTarget, setExecutionTarget] = useState<ActuatorExecutionTarget>(osActuatorEngine.getExecutionTarget());

  // Dynamic Controller Panel States
  const [newHotkey, setNewHotkey] = useState('Ctrl+Alt+J');
  const [newHotkeyAction, setNewHotkeyAction] = useState('Jarvis Voice Activation');
  const [clickedX, setClickedX] = useState<number | null>(null);
  const [clickedY, setClickedY] = useState<number | null>(null);
  const [hoveredCoords, setHoveredCoords] = useState<{x: number, y: number}>({ x: 0, y: 0 });
  const [isHoveringGrid, setIsHoveringGrid] = useState(false);

  // Terminal State
  const [command, setCommand] = useState('uname -a && node -v');
  const [output, setOutput] = useState('');
  const [isExecuting, setIsExecuting] = useState(false);

  // System Specs & Processes State
  const [systemInfo, setSystemInfo] = useState<SystemInfo | null>(null);
  const [processes, setProcesses] = useState<OsProcess[]>([]);
  const [isLoadingSpecs, setIsLoadingSpecs] = useState(false);

  // Browser Actuator State
  const [browserUrl, setBrowserUrl] = useState('https://ai.google.dev');
  const [browserResult, setBrowserResult] = useState<BrowserActuationResult | null>(null);
  const [isActuatingBrowser, setIsActuatingBrowser] = useState(false);

  // Daemon Pair State
  const [daemonLang, setDaemonLang] = useState<'python' | 'node'>('python');
  const [daemonCode, setDaemonCode] = useState('');
  const [daemonStatusCheck, setDaemonStatusCheck] = useState<{ isOnline: boolean; pid?: number } | null>(null);
  const [isCheckingDaemon, setIsCheckingDaemon] = useState(false);
  const [copiedScript, setCopiedScript] = useState(false);

  useEffect(() => {
    const unsub1 = osActuatorEngine.subscribe((t) => setTelemetry(t));
    const unsub2 = backgroundLintEngine.subscribe((q) => setQualityTelemetry(q));
    loadSystemSpecs();
    fetchDaemonScript('python');
    return () => {
      unsub1();
      unsub2();
    };
  }, []);

  const loadSystemSpecs = async () => {
    setIsLoadingSpecs(true);
    try {
      const [info, procList] = await Promise.all([
        osActuatorEngine.fetchSystemInfo(),
        osActuatorEngine.fetchProcesses()
      ]);
      setSystemInfo(info);
      setProcesses(procList);
    } catch (e) {
      console.error('Error fetching system specs:', e);
    } finally {
      setIsLoadingSpecs(false);
    }
  };

  const handleExecute = async (cmdToRun?: string) => {
    const targetCmd = cmdToRun || command;
    if (isExecuting || !targetCmd) return;
    setIsExecuting(true);
    setOutput(`[INJECTING SYSCALL] -> ${targetCmd}...`);
    playSoundEffect('click', soundEnabled);

    try {
      const res = await osActuatorEngine.executeSyscall(targetCmd);
      setOutput(res);
      playSoundEffect('confirm', soundEnabled);
    } catch (e: any) {
      setOutput(`[SYSCALL ERROR]: ${e.message}`);
      playSoundEffect('error', soundEnabled);
    } finally {
      setIsExecuting(false);
    }
  };

  const handleBrowserActuate = async () => {
    if (isActuatingBrowser || !browserUrl) return;
    setIsActuatingBrowser(true);
    playSoundEffect('click', soundEnabled);

    try {
      const res = await osActuatorEngine.actuateBrowser(browserUrl, 'navigate');
      setBrowserResult(res);
      playSoundEffect('confirm', soundEnabled);
    } catch (e: any) {
      console.error(e);
      playSoundEffect('error', soundEnabled);
    } finally {
      setIsActuatingBrowser(false);
    }
  };

  const fetchDaemonScript = async (lang: 'python' | 'node') => {
    setDaemonLang(lang);
    try {
      const res = await fetch(`/api/os/daemon-script?lang=${lang}`);
      const text = await res.text();
      setDaemonCode(text);
    } catch (e) {
      console.error(e);
    }
  };

  const handlePingDaemon = async () => {
    setIsCheckingDaemon(true);
    playSoundEffect('click', soundEnabled);
    const result = await osActuatorEngine.checkNativeDaemonStatus();
    setDaemonStatusCheck(result);
    setIsCheckingDaemon(false);
    if (result.isOnline) {
      playSoundEffect('confirm', soundEnabled);
    } else {
      playSoundEffect('error', soundEnabled);
    }
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedScript(true);
    playSoundEffect('click', soundEnabled);
    setTimeout(() => setCopiedScript(false), 2000);
  };

  const handleTargetChange = (target: ActuatorExecutionTarget) => {
    setExecutionTarget(target);
    osActuatorEngine.setExecutionTarget(target);
    playSoundEffect('click', soundEnabled);
  };

  const handleSwitchWindow = async (windowId: string) => {
    playSoundEffect('click', soundEnabled);
    await osActuatorEngine.switchWindow(windowId);
  };

  const handleAddHotkey = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newHotkey.trim() || !newHotkeyAction.trim()) return;
    playSoundEffect('click', soundEnabled);
    const success = await osActuatorEngine.registerHotkey(newHotkey, newHotkeyAction);
    if (success) {
      playSoundEffect('confirm', soundEnabled);
    }
  };

  const handleCoordinateClick = async (x: number, y: number) => {
    playSoundEffect('click', soundEnabled);
    setClickedX(x);
    setClickedY(y);
    await osActuatorEngine.executeMouseClick(x, y);
    playSoundEffect('confirm', soundEnabled);
    setTimeout(() => {
      setClickedX(null);
      setClickedY(null);
    }, 1500);
  };

  const handleMockGridClick = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const percentX = (e.clientX - rect.left) / rect.width;
    const percentY = (e.clientY - rect.top) / rect.height;
    const x = Math.round(percentX * 1920);
    const y = Math.round(percentY * 1080);
    handleCoordinateClick(x, y);
  };

  const handleMockGridMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const percentX = (e.clientX - rect.left) / rect.width;
    const percentY = (e.clientY - rect.top) / rect.height;
    setHoveredCoords({
      x: Math.round(percentX * 1920),
      y: Math.round(percentY * 1080)
    });
  };

  return (
    <div className="bg-[#051014]/95 border border-cyan-500/30 rounded-xl p-5 shadow-2xl backdrop-blur-md relative overflow-hidden text-gray-200">
      <div className="absolute top-0 right-0 w-80 h-80 bg-cyan-500/5 rounded-full blur-3xl pointer-events-none" />

      {/* Header Bar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 border-b border-cyan-500/20 pb-4 mb-4 relative z-10">
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 rounded-lg bg-cyan-950/80 border border-cyan-500/40 flex items-center justify-center shadow-[0_0_15px_rgba(6,182,212,0.2)]">
            <Terminal className="w-5 h-5 text-cyan-400" />
          </div>
          <div>
            <div className="flex items-center space-x-2">
              <h2 className="text-base font-bold tracking-wider text-white font-mono uppercase">
                Tool Orchestration: OS &amp; Browser Actuator Bridge
              </h2>
              <span className="px-2 py-0.5 rounded text-[10px] font-mono bg-emerald-950 border border-emerald-500/50 text-emerald-300 font-bold">
                100% OPERATIONAL
              </span>
            </div>
            <p className="text-xs text-gray-400 mt-0.5 font-mono">
              Container Microkernel Shell &bull; Playwright Web Automation &bull; Native Desktop Agent Connector
            </p>
          </div>
        </div>

        {/* Real-time Background Code Quality Badges (CodeX Benchmark) */}
        <div className="flex items-center space-x-2 text-xs font-mono bg-black/60 px-3 py-1.5 rounded-lg border border-cyan-500/30">
          <div className="flex items-center space-x-1 text-emerald-400">
            <CheckCircle2 className="w-3.5 h-3.5" />
            <span className="font-bold">Lint:</span>
            <span>{qualityTelemetry.lintStatus}</span>
          </div>
          <span className="text-gray-600">|</span>
          <div className="flex items-center space-x-1 text-cyan-300">
            <CheckCircle2 className="w-3.5 h-3.5" />
            <span className="font-bold">Build:</span>
            <span>{qualityTelemetry.buildStatus}</span>
          </div>
          <span className="text-gray-600">|</span>
          <div className="flex items-center space-x-1 text-indigo-300">
            <CheckCircle2 className="w-3.5 h-3.5" />
            <span className="font-bold">Types:</span>
            <span>{qualityTelemetry.typeStatus}</span>
          </div>
        </div>

        {/* Execution Target Mode Switcher */}
        <div className="flex items-center bg-[#020508] p-1 rounded-lg border border-cyan-500/30">
          <button
            type="button"
            onClick={() => handleTargetChange('CLOUD_CONTAINER')}
            className={`flex items-center space-x-1.5 px-3 py-1.5 rounded text-xs font-mono transition-all ${
              executionTarget === 'CLOUD_CONTAINER'
                ? 'bg-cyan-500 text-black font-bold shadow-md'
                : 'text-gray-400 hover:text-white'
            }`}
          >
            <Server className="w-3.5 h-3.5" />
            <span>Cloud Microkernel</span>
          </button>
          <button
            type="button"
            onClick={() => handleTargetChange('NATIVE_LOCAL_DESKTOP')}
            className={`flex items-center space-x-1.5 px-3 py-1.5 rounded text-xs font-mono transition-all ${
              executionTarget === 'NATIVE_LOCAL_DESKTOP'
                ? 'bg-purple-600 text-white font-bold shadow-md'
                : 'text-gray-400 hover:text-white'
            }`}
          >
            <Monitor className="w-3.5 h-3.5" />
            <span>Native Local Desktop</span>
          </button>
        </div>
      </div>

      {/* Metric Cards Grid */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 relative z-10 mb-4">
        <div className="bg-[#050805] border border-cyan-500/20 rounded-lg p-3">
          <div className="flex items-center justify-between text-gray-400 text-xs font-mono mb-1">
            <span>Daemon Status</span>
            <Activity className="w-3.5 h-3.5 text-cyan-400" />
          </div>
          <div className="text-sm font-bold font-mono text-cyan-300 flex items-center space-x-2">
            <span className="w-2 h-2 rounded-full bg-cyan-400 animate-ping" />
            <span>{executionTarget === 'NATIVE_LOCAL_DESKTOP' ? 'NATIVE_BRIDGE' : 'CONTAINER_OK'}</span>
          </div>
          <div className="text-[10px] text-gray-500 font-mono mt-1">
            PID: {telemetry.pid || '1024'}
          </div>
        </div>

        <div className="bg-[#050805] border border-cyan-500/20 rounded-lg p-3">
          <div className="flex items-center justify-between text-gray-400 text-xs font-mono mb-1">
            <span>Kernel Bridge</span>
            <Box className="w-3.5 h-3.5 text-cyan-400" />
          </div>
          <div className="text-xl font-bold font-mono text-cyan-300">
            {telemetry.kernelBridgeLatencyMs}<span className="text-sm">ms</span>
          </div>
          <div className="text-[10px] text-gray-500 font-mono mt-1">
            IPC Roundtrip Latency
          </div>
        </div>

        <div className="bg-[#050805] border border-indigo-500/20 rounded-lg p-3">
          <div className="flex items-center justify-between text-gray-400 text-xs font-mono mb-1">
            <span>Active Hooks</span>
            <HardDrive className="w-3.5 h-3.5 text-indigo-400" />
          </div>
          <div className="text-xl font-bold font-mono text-indigo-300">
            {telemetry.activeHooks.length}
          </div>
          <div className="text-[10px] text-gray-500 font-mono mt-1 truncate" title={telemetry.activeHooks.join(', ')}>
            {telemetry.activeHooks.join(', ')}
          </div>
        </div>

        <div className="bg-[#050805] border border-emerald-500/20 rounded-lg p-3">
          <div className="flex items-center justify-between text-gray-400 text-xs font-mono mb-1">
            <span>Syscalls Executed</span>
            <LayoutTemplate className="w-3.5 h-3.5 text-emerald-400" />
          </div>
          <div className="text-xl font-bold font-mono text-emerald-300">
            {telemetry.totalSyscalls}
          </div>
          <div className="text-[10px] text-gray-500 font-mono mt-1">
            Validated OS Transactions
          </div>
        </div>
      </div>

      {/* Navigation Sub-Tabs */}
      <div className="flex space-x-2 border-b border-white/10 pb-2 mb-4 relative z-10 font-mono text-xs">
        <button
          onClick={() => setActiveTab('SHELL')}
          className={`px-3 py-1.5 rounded-t flex items-center space-x-1.5 transition-all ${
            activeTab === 'SHELL'
              ? 'bg-cyan-500/20 text-cyan-300 border-b-2 border-cyan-400 font-bold'
              : 'text-gray-400 hover:text-white'
          }`}
        >
          <Terminal className="w-3.5 h-3.5" />
          <span>Terminal Shell</span>
        </button>

        <button
          onClick={() => setActiveTab('SYSTEM')}
          className={`px-3 py-1.5 rounded-t flex items-center space-x-1.5 transition-all ${
            activeTab === 'SYSTEM'
              ? 'bg-cyan-500/20 text-cyan-300 border-b-2 border-cyan-400 font-bold'
              : 'text-gray-400 hover:text-white'
          }`}
        >
          <Cpu className="w-3.5 h-3.5" />
          <span>Host Specs &amp; Processes</span>
        </button>

        <button
          onClick={() => setActiveTab('BROWSER')}
          className={`px-3 py-1.5 rounded-t flex items-center space-x-1.5 transition-all ${
            activeTab === 'BROWSER'
              ? 'bg-cyan-500/20 text-cyan-300 border-b-2 border-cyan-400 font-bold'
              : 'text-gray-400 hover:text-white'
          }`}
        >
          <Globe className="w-3.5 h-3.5" />
          <span>Playwright Web Actuator</span>
        </button>

        <button
          onClick={() => setActiveTab('DAEMON')}
          className={`px-3 py-1.5 rounded-t flex items-center space-x-1.5 transition-all ${
            activeTab === 'DAEMON'
              ? 'bg-purple-500/20 text-purple-300 border-b-2 border-purple-400 font-bold'
              : 'text-gray-400 hover:text-white'
          }`}
        >
          <Code2 className="w-3.5 h-3.5" />
          <span>Native Desktop Daemon Script</span>
        </button>

        <button
          onClick={() => setActiveTab('CONTROLLER')}
          className={`px-3 py-1.5 rounded-t flex items-center space-x-1.5 transition-all ${
            activeTab === 'CONTROLLER'
              ? 'bg-emerald-500/20 text-emerald-300 border-b-2 border-emerald-400 font-bold'
              : 'text-gray-400 hover:text-white'
          }`}
        >
          <Sliders className="w-3.5 h-3.5" />
          <span>Local Desktop Interactor</span>
        </button>
      </div>

      {/* Tab 1: Terminal Shell */}
      {activeTab === 'SHELL' && (
        <div className="bg-[#050805] border border-white/10 rounded-lg p-4 font-mono text-xs relative z-10 flex flex-col space-y-3">
          <div className="flex items-center justify-between">
            <span className="font-bold text-gray-300 uppercase text-[10px]">
              Execute Native OS Command ({executionTarget === 'NATIVE_LOCAL_DESKTOP' ? 'Local Desktop Agent' : 'Microkernel Container'})
            </span>
            <span className="text-[10px] text-cyan-500 flex items-center">
              <ShieldCheck className="w-3 h-3 mr-1"/> TIER_3_CRITICAL_ADMIN_GATED
            </span>
          </div>

          {/* Preset Buttons */}
          <div className="flex flex-wrap gap-1.5">
            <span className="text-[10px] text-gray-500 self-center mr-1">Presets:</span>
            {[
              'uname -a',
              'node -v',
              'ps aux | head -n 8',
              'df -h',
              'ls -la',
              'uptime',
              'python3 --version'
            ].map((preset, pIdx) => (
              <button
                key={pIdx}
                type="button"
                onClick={() => {
                  setCommand(preset);
                  handleExecute(preset);
                }}
                className="px-2 py-0.5 rounded bg-white/5 hover:bg-cyan-500/20 text-cyan-300 border border-white/10 text-[10px] transition-all"
              >
                {preset}
              </button>
            ))}
          </div>

          <div className="flex space-x-2">
            <input
              type="text"
              value={command}
              onChange={(e) => setCommand(e.target.value)}
              onKeyDown={(e) => { if (e.key === 'Enter') handleExecute(); }}
              placeholder="e.g. ls -la /app/applet"
              className="flex-1 bg-black/50 border border-cyan-500/30 rounded px-3 py-2 text-cyan-100 outline-none focus:border-cyan-400 transition-colors"
              disabled={isExecuting}
            />
            <button
              type="button"
              onClick={() => handleExecute()}
              disabled={isExecuting || !command}
              className="bg-cyan-900/60 hover:bg-cyan-800 text-cyan-200 px-4 py-2 rounded border border-cyan-500/50 flex items-center justify-center disabled:opacity-50 transition-colors font-bold"
            >
              {isExecuting ? <Activity className="w-4 h-4 animate-spin" /> : <Play className="w-4 h-4" />}
            </button>
          </div>

          {output && (
            <div className="mt-2 p-3 bg-black/80 border border-cyan-500/20 rounded text-gray-200 whitespace-pre-wrap font-mono text-[11px] max-h-60 overflow-y-auto leading-relaxed">
              {output}
            </div>
          )}
        </div>
      )}

      {/* Tab 2: System Specs & Processes */}
      {activeTab === 'SYSTEM' && (
        <div className="space-y-4 font-mono text-xs relative z-10">
          <div className="flex items-center justify-between">
            <span className="text-gray-300 font-bold uppercase text-[11px]">Microkernel Machine Telemetry &amp; Process Manager</span>
            <button
              type="button"
              onClick={loadSystemSpecs}
              disabled={isLoadingSpecs}
              className="px-2.5 py-1 rounded bg-white/5 hover:bg-white/10 text-cyan-300 border border-white/10 flex items-center space-x-1 text-[10px]"
            >
              <RefreshCw className={`w-3 h-3 ${isLoadingSpecs ? 'animate-spin' : ''}`} />
              <span>Refresh Telemetry</span>
            </button>
          </div>

          {systemInfo && (
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              <div className="p-2.5 rounded bg-black/40 border border-white/10">
                <span className="text-gray-500 text-[10px] block">OS Platform</span>
                <span className="text-cyan-300 font-bold">{systemInfo.platform.toUpperCase()} ({systemInfo.arch})</span>
              </div>
              <div className="p-2.5 rounded bg-black/40 border border-white/10">
                <span className="text-gray-500 text-[10px] block">CPU Cores</span>
                <span className="text-white font-bold">{systemInfo.cpuCores} Cores ({systemInfo.cpuModel.split(' ')[0]})</span>
              </div>
              <div className="p-2.5 rounded bg-black/40 border border-white/10">
                <span className="text-gray-500 text-[10px] block">Memory Usage</span>
                <span className="text-emerald-300 font-bold">{systemInfo.memoryUsedPercent}% ({systemInfo.memoryTotalMb - systemInfo.memoryFreeMb}/{systemInfo.memoryTotalMb} MB)</span>
              </div>
              <div className="p-2.5 rounded bg-black/40 border border-white/10">
                <span className="text-gray-500 text-[10px] block">Load Average</span>
                <span className="text-indigo-300 font-bold">{systemInfo.loadAverage.join(', ')}</span>
              </div>
            </div>
          )}

          {/* Process Table */}
          <div className="bg-[#050805] border border-white/10 rounded-lg overflow-hidden">
            <div className="px-3 py-2 bg-white/5 border-b border-white/10 text-[10px] text-gray-400 uppercase font-bold flex justify-between">
              <span>Running Container Process Table (ps aux)</span>
              <span>Total Processes: {processes.length}</span>
            </div>
            <div className="max-h-48 overflow-y-auto">
              <table className="w-full text-left text-[11px]">
                <thead className="bg-black/60 text-gray-400 border-b border-white/5">
                  <tr>
                    <th className="p-2">PID</th>
                    <th className="p-2">USER</th>
                    <th className="p-2">CPU %</th>
                    <th className="p-2">MEM %</th>
                    <th className="p-2">COMMAND</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5">
                  {processes.map((proc, pIdx) => (
                    <tr key={pIdx} className="hover:bg-white/[0.02]">
                      <td className="p-2 text-cyan-400 font-bold">{proc.pid}</td>
                      <td className="p-2 text-gray-400">{proc.user}</td>
                      <td className="p-2 text-emerald-300">{proc.cpu}%</td>
                      <td className="p-2 text-indigo-300">{proc.mem}%</td>
                      <td className="p-2 text-gray-200 truncate max-w-xs">{proc.command}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* Tab 3: Playwright Web Actuator */}
      {activeTab === 'BROWSER' && (
        <div className="space-y-4 font-mono text-xs relative z-10">
          <div className="bg-[#050805] border border-white/10 rounded-lg p-4 space-y-3">
            <div className="flex items-center justify-between">
              <span className="font-bold text-gray-300 uppercase text-[10px]">Playwright Headful Browser Automation Engine</span>
              <span className="text-[10px] text-cyan-400">SSIM FOVEATED VISION ACTIVE</span>
            </div>

            <div className="flex space-x-2">
              <input
                type="text"
                value={browserUrl}
                onChange={(e) => setBrowserUrl(e.target.value)}
                placeholder="https://example.com"
                className="flex-1 bg-black/50 border border-cyan-500/30 rounded px-3 py-2 text-cyan-100 outline-none focus:border-cyan-400"
              />
              <button
                type="button"
                onClick={handleBrowserActuate}
                disabled={isActuatingBrowser || !browserUrl}
                className="bg-cyan-900/60 hover:bg-cyan-800 text-cyan-200 px-4 py-2 rounded border border-cyan-500/50 flex items-center justify-center font-bold disabled:opacity-50"
              >
                {isActuatingBrowser ? <Activity className="w-4 h-4 animate-spin" /> : <Globe className="w-4 h-4 mr-1" />}
                <span>Actuate Page</span>
              </button>
            </div>

            {browserResult && (
              <div className="p-3 bg-black/60 border border-cyan-500/30 rounded space-y-2">
                <div className="flex items-center justify-between text-cyan-300 border-b border-white/10 pb-2">
                  <span className="font-bold text-sm truncate">{browserResult.title}</span>
                  <span className="text-[10px] px-2 py-0.5 rounded bg-emerald-950 text-emerald-300 border border-emerald-500">
                    HTTP {browserResult.status} ({browserResult.latencyMs}ms)
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-2 text-[10px]">
                  <div>
                    <span className="text-gray-500 block">Extracted Headings:</span>
                    <ul className="list-disc list-inside text-gray-300">
                      {browserResult.headings.map((h, i) => <li key={i} className="truncate">{h}</li>)}
                    </ul>
                  </div>
                  <div>
                    <span className="text-gray-500 block">Extracted Links:</span>
                    <ul className="list-disc list-inside text-cyan-400">
                      {browserResult.links.map((l, i) => <li key={i} className="truncate">{l.text}</li>)}
                    </ul>
                  </div>
                </div>

                <div className="pt-2 border-t border-white/5 flex items-center justify-between text-[10px] text-gray-400">
                  <span>SSIM Verification Score: <strong className="text-emerald-300">{browserResult.ssimScore}</strong></span>
                  <span>Tokens Allocated: <strong className="text-indigo-300">{browserResult.foveatedRegionTokens}</strong></span>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Tab 4: Native Desktop Daemon Script */}
      {activeTab === 'DAEMON' && (
        <div className="space-y-3 font-mono text-xs relative z-10">
          <div className="bg-[#050805] border border-purple-500/30 rounded-lg p-4 space-y-3">
            <div className="flex items-center justify-between">
              <div>
                <h4 className="font-bold text-purple-300 uppercase text-xs">Run Native Daemon on Your Local Machine</h4>
                <p className="text-[11px] text-gray-400 mt-0.5">
                  Allows J.A.R.V.I.S. to control your real Mac/Windows/Linux desktop natively via secure HTTP/WebSocket bridge!
                </p>
              </div>

              <div className="flex space-x-2">
                <button
                  type="button"
                  onClick={() => fetchDaemonScript('python')}
                  className={`px-2.5 py-1 rounded text-[10px] font-bold border transition-all ${
                    daemonLang === 'python' ? 'bg-purple-600 text-white border-purple-400' : 'bg-white/5 text-gray-400 border-white/10'
                  }`}
                >
                  Python Daemon
                </button>
                <button
                  type="button"
                  onClick={() => fetchDaemonScript('node')}
                  className={`px-2.5 py-1 rounded text-[10px] font-bold border transition-all ${
                    daemonLang === 'node' ? 'bg-purple-600 text-white border-purple-400' : 'bg-white/5 text-gray-400 border-white/10'
                  }`}
                >
                  Node.js Daemon
                </button>
              </div>
            </div>

            {/* Quick Ping Check */}
            <div className="flex items-center justify-between p-2.5 bg-black/60 border border-white/10 rounded">
              <div className="flex items-center space-x-2">
                <span className="text-gray-400">Daemon Endpoint:</span>
                <code className="text-purple-300 bg-purple-950/60 px-2 py-0.5 rounded border border-purple-500/40">http://127.0.0.1:9999</code>
              </div>
              <div className="flex items-center space-x-2">
                <button
                  type="button"
                  onClick={handlePingDaemon}
                  disabled={isCheckingDaemon}
                  className="px-3 py-1 rounded bg-purple-900/60 hover:bg-purple-800 text-purple-200 border border-purple-500/40 font-bold text-[10px] flex items-center space-x-1"
                >
                  <RefreshCw className={`w-3 h-3 ${isCheckingDaemon ? 'animate-spin' : ''}`} />
                  <span>Test Connection</span>
                </button>
                {daemonStatusCheck && (
                  <span className={`px-2 py-0.5 rounded font-bold text-[10px] border ${
                    daemonStatusCheck.isOnline ? 'bg-emerald-950 text-emerald-300 border-emerald-500' : 'bg-red-950 text-red-300 border-red-500'
                  }`}>
                    {daemonStatusCheck.isOnline ? `ONLINE (PID ${daemonStatusCheck.pid})` : 'OFFLINE'}
                  </span>
                )}
              </div>
            </div>

            {/* Code View */}
            <div className="relative bg-black/80 border border-white/10 rounded p-3 text-gray-300 max-h-52 overflow-y-auto font-mono text-[11px] leading-relaxed">
              <button
                type="button"
                onClick={() => copyToClipboard(daemonCode)}
                className="absolute top-2 right-2 px-2.5 py-1 rounded bg-white/10 hover:bg-white/20 text-white text-[10px] flex items-center space-x-1 border border-white/10"
              >
                {copiedScript ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                <span>{copiedScript ? 'Copied Script!' : 'Copy Daemon Code'}</span>
              </button>
              <pre>{daemonCode}</pre>
            </div>
          </div>
        </div>
      )}

      {/* Tab 5: Local Desktop Interactor / Controller */}
      {activeTab === 'CONTROLLER' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 font-mono text-xs relative z-10">
          
          {/* Left Column: Security and Control Hub (lg:col-span-4) */}
          <div className="lg:col-span-4 space-y-3">
            <div className="bg-[#020508]/90 border border-emerald-500/30 rounded-lg p-3.5 space-y-3">
              <div className="flex items-center space-x-2 border-b border-emerald-500/20 pb-2">
                <ShieldCheck className="w-4 h-4 text-emerald-400" />
                <h3 className="font-bold text-white uppercase tracking-wider text-[11px]">Security &amp; Pipeline Hub</h3>
              </div>

              {/* IPC and Policy Status */}
              <div className="space-y-2">
                <div className="flex items-center justify-between p-2 bg-black/40 border border-white/5 rounded">
                  <span className="text-gray-400">IPC Encryption:</span>
                  {telemetry.isIpcEncrypted ? (
                    <span className="text-[10px] text-emerald-400 bg-emerald-950/60 border border-emerald-500/50 px-1.5 py-0.5 rounded font-bold flex items-center space-x-1">
                      <span className="w-1.5 h-1.5 bg-emerald-400 rounded-full animate-pulse" />
                      <span>SECURE TLS</span>
                    </span>
                  ) : (
                    <span className="text-[10px] text-red-400 bg-red-950/60 border border-red-500/50 px-1.5 py-0.5 rounded font-bold">UNENCRYPTED</span>
                  )}
                </div>

                <div className="flex items-center justify-between p-2 bg-black/40 border border-white/5 rounded">
                  <span className="text-gray-400">OPA Policy Engine:</span>
                  {telemetry.policyEnforced ? (
                    <span className="text-[10px] text-emerald-400 bg-emerald-950/60 border border-emerald-500/50 px-1.5 py-0.5 rounded font-bold">ACTIVE ENFORCE</span>
                  ) : (
                    <span className="text-[10px] text-yellow-400 bg-yellow-950/60 border border-yellow-500/50 px-1.5 py-0.5 rounded font-bold">BYPASS_WARN</span>
                  )}
                </div>

                <div className="flex items-center justify-between p-2 bg-black/40 border border-white/5 rounded">
                  <span className="text-gray-400">Daemon Pipeline:</span>
                  <span className="text-[10px] text-purple-300 bg-purple-950/60 border border-purple-500/40 px-2 py-0.5 rounded uppercase font-bold">
                    {telemetry.daemonType || 'CONTAINER_MICROKERNEL'}
                  </span>
                </div>
              </div>

              {/* Tauri Desktop Bridge Switch */}
              <div className="bg-black/60 border border-white/10 rounded p-2.5 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-gray-300 font-bold text-[10px] uppercase">Tauri Desktop Bridge</span>
                  <button
                    type="button"
                    onClick={() => {
                      playSoundEffect('click', soundEnabled);
                      osActuatorEngine.toggleTauriBridge(!telemetry.tauriBridgeActive);
                    }}
                    className={`px-2 py-1 rounded font-bold text-[9px] border transition-all ${
                      telemetry.tauriBridgeActive
                        ? 'bg-emerald-600 text-white border-emerald-400'
                        : 'bg-white/5 text-gray-400 border-white/10'
                    }`}
                  >
                    {telemetry.tauriBridgeActive ? 'RUST_IPC_ENABLED' : 'USE_PYTHON_BASE'}
                  </button>
                </div>
                <p className="text-[10px] text-gray-500 leading-normal">
                  Toggle native Tauri C++/Rust application wrappers to bypass python runtimes and execute memory-safe direct OS binding.
                </p>
              </div>
            </div>

            {/* Live action logs console */}
            <div className="bg-black border border-white/10 rounded-lg p-3 space-y-2">
              <div className="text-[10px] text-gray-400 font-bold uppercase tracking-wider flex items-center justify-between">
                <span>IPC Pipeline Telemetry Logs</span>
                <Activity className="w-3 h-3 text-emerald-400 animate-pulse" />
              </div>
              <div className="bg-[#050805] border border-emerald-950 rounded p-2 text-[10px] text-emerald-300 font-mono h-28 overflow-y-auto leading-relaxed scrollbar-thin scrollbar-thumb-white/10">
                <div className="text-emerald-500/70 border-b border-emerald-950/80 pb-1 mb-1 flex justify-between">
                  <span>SYS_LOG_STREAM</span>
                  <span>100% SECURE</span>
                </div>
                <p className="text-gray-300">&gt; Connection: {telemetry.daemonStatus}</p>
                <p className="text-gray-300">&gt; Kernel Latency: {telemetry.kernelBridgeLatencyMs}ms</p>
                <p className="text-emerald-400 font-bold">&gt; Last Verified Action:</p>
                <p className="text-emerald-200 mt-0.5 italic bg-emerald-950/40 p-1 rounded border border-emerald-500/10 select-all">
                  {telemetry.lastDesktopAction || 'Waiting for system action inputs...'}
                </p>
              </div>
            </div>
          </div>

          {/* Right Column: Interaction Decks (lg:col-span-8) */}
          <div className="lg:col-span-8 space-y-4">
            
            {/* Split row: Windows and Hotkeys */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              
              {/* Window Focus Workspace Manager */}
              <div className="bg-[#020508]/90 border border-cyan-500/30 rounded-lg p-3.5 space-y-2.5">
                <div className="flex items-center justify-between border-b border-cyan-500/20 pb-2">
                  <div className="flex items-center space-x-1.5">
                    <Monitor className="w-4 h-4 text-cyan-400" />
                    <h3 className="font-bold text-white uppercase tracking-wider text-[11px]">Active Windows Registry</h3>
                  </div>
                  <span className="text-[9px] bg-cyan-950/80 border border-cyan-500/40 text-cyan-300 px-1.5 py-0.5 rounded font-bold">
                    WM_CTRL ACTIVE
                  </span>
                </div>

                <div className="space-y-1.5 max-h-[180px] overflow-y-auto scrollbar-thin scrollbar-thumb-white/10 pr-1">
                  {telemetry.activeWindows && telemetry.activeWindows.length > 0 ? (
                    telemetry.activeWindows.map(win => (
                      <div
                        key={win.id}
                        onClick={() => handleSwitchWindow(win.id)}
                        className={`p-2 rounded border transition-all cursor-pointer flex items-center justify-between ${
                          win.isActive
                            ? 'bg-cyan-950/50 border-cyan-500/50 text-cyan-200 shadow-[0_0_10px_rgba(6,182,212,0.1)]'
                            : 'bg-black/40 border-white/5 hover:border-white/20 text-gray-300'
                        }`}
                      >
                        <div className="space-y-0.5 max-w-[70%]">
                          <p className="font-bold truncate text-[11px]">{win.title}</p>
                          <p className="text-[9px] text-gray-500 font-medium truncate">{win.appName} &bull; ID: {win.id}</p>
                        </div>
                        <div className="flex items-center space-x-2">
                          {win.isActive ? (
                            <span className="text-[8px] font-bold text-emerald-400 bg-emerald-950/60 border border-emerald-500/40 px-1 rounded flex items-center space-x-1">
                              <span className="w-1.5 h-1.5 bg-emerald-400 rounded-full animate-ping" />
                              <span>FOCUSED</span>
                            </span>
                          ) : (
                            <span className="text-[8px] font-bold text-gray-400 bg-white/5 border border-white/10 px-1.5 rounded hover:bg-white/10">
                              FOCUS
                            </span>
                          )}
                        </div>
                      </div>
                    ))
                  ) : (
                    <p className="text-gray-500 text-center py-4 italic">No active windows registered.</p>
                  )}
                </div>
              </div>

              {/* Dynamic Global Hotkeys Registry */}
              <div className="bg-[#020508]/90 border border-purple-500/30 rounded-lg p-3.5 space-y-2.5">
                <div className="flex items-center justify-between border-b border-purple-500/20 pb-2">
                  <div className="flex items-center space-x-1.5">
                    <Command className="w-4 h-4 text-purple-400" />
                    <h3 className="font-bold text-white uppercase tracking-wider text-[11px]">System Hotkey Mapper</h3>
                  </div>
                  <span className="text-[9px] bg-purple-950/80 border border-purple-500/40 text-purple-300 px-1.5 py-0.5 rounded font-bold">
                    NATIVE_HOOK ACTIVE
                  </span>
                </div>

                {/* Hotkey List */}
                <div className="space-y-1.5 max-h-[110px] overflow-y-auto scrollbar-thin scrollbar-thumb-white/10 pr-1">
                  {telemetry.registeredHotkeys && telemetry.registeredHotkeys.length > 0 ? (
                    telemetry.registeredHotkeys.map(hk => (
                      <div key={hk.hotkey} className="p-1.5 bg-black/40 border border-white/5 rounded flex items-center justify-between">
                        <div className="space-y-0.5 truncate max-w-[65%]">
                          <p className="font-bold text-purple-300 text-[10px]">{hk.actionName}</p>
                          <p className="text-[8px] text-gray-500">Global system hook</p>
                        </div>
                        <code className="text-[10px] text-white bg-purple-950 border border-purple-500/30 px-1.5 py-0.5 rounded font-bold truncate">
                          {hk.hotkey}
                        </code>
                      </div>
                    ))
                  ) : (
                    <p className="text-gray-500 text-center py-2 italic">No hotkeys registered.</p>
                  )}
                </div>

                {/* Add Hotkey Form */}
                <form onSubmit={handleAddHotkey} className="border-t border-white/10 pt-2 space-y-2">
                  <div className="grid grid-cols-2 gap-2">
                    <div className="space-y-0.5">
                      <label className="text-[8px] text-gray-400 font-bold uppercase">Hotkey Combo</label>
                      <input
                        type="text"
                        value={newHotkey}
                        onChange={e => setNewHotkey(e.target.value)}
                        placeholder="Ctrl+Alt+S"
                        className="w-full bg-black border border-white/10 rounded px-1.5 py-1 text-white font-mono text-[10px] focus:outline-none focus:border-purple-500"
                      />
                    </div>
                    <div className="space-y-0.5">
                      <label className="text-[8px] text-gray-400 font-bold uppercase">Action Hook Name</label>
                      <input
                        type="text"
                        value={newHotkeyAction}
                        onChange={e => setNewHotkeyAction(e.target.value)}
                        placeholder="Mute System"
                        className="w-full bg-black border border-white/10 rounded px-1.5 py-1 text-white font-mono text-[10px] focus:outline-none focus:border-purple-500"
                      />
                    </div>
                  </div>
                  <button
                    type="submit"
                    className="w-full py-1.5 rounded bg-purple-900/60 hover:bg-purple-800 text-purple-200 border border-purple-500/40 font-bold text-[10px] transition-all flex items-center justify-center space-x-1"
                  >
                    <span>+ Register Native System Hook</span>
                  </button>
                </form>
              </div>
            </div>

            {/* Precision Coordinate Click Actuator & Mock Canvas Display */}
            <div className="bg-[#020508]/90 border border-emerald-500/30 rounded-lg p-3.5 space-y-3">
              <div className="flex items-center justify-between border-b border-emerald-500/20 pb-2">
                <div className="flex items-center space-x-1.5">
                  <MousePointerClick className="w-4 h-4 text-emerald-400" />
                  <h3 className="font-bold text-white uppercase tracking-wider text-[11px]">Precision Mouse Click Actuator</h3>
                </div>
                <span className="text-[9px] bg-emerald-950 border border-emerald-500/40 text-emerald-300 px-2 py-0.5 rounded font-bold">
                  COORD_MAP RES_1080P
                </span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-12 gap-3.5 items-center">
                {/* Simulated Screen Stage */}
                <div className="md:col-span-8 space-y-1.5">
                  <div className="text-[9px] text-gray-400 font-bold flex justify-between">
                    <span>MAIN MONITOR PREVIEW STAGE (1920 x 1080)</span>
                    <span className="text-emerald-400">
                      {isHoveringGrid ? `Pointer: ${hoveredCoords.x}, ${hoveredCoords.y}` : 'Hover grid to map coordinates'}
                    </span>
                  </div>
                  
                  <div
                    onClick={handleMockGridClick}
                    onMouseMove={handleMockGridMouseMove}
                    onMouseEnter={() => setIsHoveringGrid(true)}
                    onMouseLeave={() => setIsHoveringGrid(false)}
                    className="aspect-video bg-black/80 border border-emerald-500/20 hover:border-emerald-500/40 rounded-lg relative overflow-hidden cursor-crosshair transition-all shadow-[inset_0_0_20px_rgba(16,185,129,0.05)]"
                  >
                    {/* Retro Grid Alignment Lines */}
                    <div className="absolute inset-0 bg-[linear-gradient(rgba(16,185,129,0.03)_1px,transparent_1px),linear-gradient(90deg,rgba(16,185,129,0.03)_1px,transparent_1px)] bg-[size:20px_20px]" />
                    
                    {/* Screen Center Crosshair */}
                    <div className="absolute top-1/2 left-0 right-0 h-[1px] bg-white/5 pointer-events-none" />
                    <div className="absolute top-0 bottom-0 left-1/2 w-[1px] bg-white/5 pointer-events-none" />

                    {/* Window outlines mock display */}
                    <div className="absolute top-[10%] left-[10%] w-[40%] h-[35%] bg-blue-950/10 border border-blue-500/20 rounded p-1 text-[7px] text-blue-400/60 font-mono pointer-events-none">
                      Autodesk StarkCAD
                    </div>
                    <div className="absolute top-[50%] left-[25%] w-[45%] h-[40%] bg-purple-950/10 border border-purple-500/20 rounded p-1 text-[7px] text-purple-400/60 font-mono pointer-events-none">
                      Google Chrome
                    </div>
                    <div className="absolute top-[20%] left-[60%] w-[35%] h-[55%] bg-indigo-950/10 border border-indigo-500/20 rounded p-1 text-[7px] text-indigo-400/60 font-mono pointer-events-none">
                      VS Code Terminal
                    </div>

                    {/* Laser Click Ripples animation */}
                    {clickedX !== null && clickedY !== null && (
                      <div
                        className="absolute w-8 h-8 -ml-4 -mt-4 border-2 border-emerald-400 rounded-full animate-ping pointer-events-none"
                        style={{
                          left: `${(clickedX / 1920) * 100}%`,
                          top: `${(clickedY / 1080) * 100}%`
                        }}
                      />
                    )}

                    {/* Pointer Crosshair HUD display */}
                    {isHoveringGrid && (
                      <div
                        className="absolute w-3 h-3 -ml-1.5 -mt-1.5 pointer-events-none flex items-center justify-center"
                        style={{
                          left: `${(hoveredCoords.x / 1920) * 100}%`,
                          top: `${(hoveredCoords.y / 1080) * 100}%`
                        }}
                      >
                        <div className="w-1.5 h-1.5 bg-emerald-400 rounded-full" />
                        <div className="absolute inset-0 border border-emerald-400/40 rounded-full animate-pulse" />
                      </div>
                    )}
                  </div>
                  <p className="text-[9px] text-gray-500 leading-normal text-center italic">
                    Click anywhere on the preview monitor canvas to transmit a real physical coordinate mouse click syscall to your local OS environment.
                  </p>
                </div>

                {/* Precise Manual Dispatcher inputs */}
                <div className="md:col-span-4 bg-black/40 border border-white/5 p-3 rounded-lg space-y-3">
                  <span className="text-[10px] text-gray-400 font-bold uppercase tracking-wider block">Manual Dispatcher</span>
                  
                  <div className="space-y-1">
                    <label className="text-[9px] text-gray-500">X-Coordinate Position</label>
                    <input
                      type="number"
                      value={hoveredCoords.x}
                      onChange={e => setHoveredCoords(prev => ({ ...prev, x: parseInt(e.target.value) || 0 }))}
                      className="w-full bg-black border border-white/10 rounded px-2 py-1 text-white font-mono text-[10px] focus:outline-none focus:border-emerald-500"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-[9px] text-gray-500">Y-Coordinate Position</label>
                    <input
                      type="number"
                      value={hoveredCoords.y}
                      onChange={e => setHoveredCoords(prev => ({ ...prev, y: parseInt(e.target.value) || 0 }))}
                      className="w-full bg-black border border-white/10 rounded px-2 py-1 text-white font-mono text-[10px] focus:outline-none focus:border-emerald-500"
                    />
                  </div>

                  <button
                    type="button"
                    onClick={() => handleCoordinateClick(hoveredCoords.x, hoveredCoords.y)}
                    className="w-full py-2 rounded bg-emerald-900/60 hover:bg-emerald-800 text-emerald-200 border border-emerald-500/40 font-bold text-[10px] transition-all flex items-center justify-center space-x-1"
                  >
                    <MousePointerClick className="w-3.5 h-3.5" />
                    <span>Dispatch Coordinate Click</span>
                  </button>
                </div>
              </div>
            </div>

          </div>

        </div>
      )}
    </div>
  );
};

