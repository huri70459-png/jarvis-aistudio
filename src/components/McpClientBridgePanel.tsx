import React, { useState, useEffect } from 'react';
import { 
  Terminal, 
  Cpu, 
  Server, 
  Layers, 
  Play, 
  RefreshCw, 
  CheckCircle2, 
  Plus, 
  Database, 
  Search, 
  FileCode, 
  Globe, 
  HardDrive, 
  Github, 
  Activity,
  Code
} from 'lucide-react';
import { McpClientBridgeTelemetry, McpTool } from '../types';
import { mcpClientBridgeEngine } from '../utils/mcpClientBridgeEngine';
import { playSoundEffect } from '../utils/soundEffects';

interface McpClientBridgePanelProps {
  soundEnabled?: boolean;
}

export const McpClientBridgePanel: React.FC<McpClientBridgePanelProps> = ({ soundEnabled = true }) => {
  const [telemetry, setTelemetry] = useState<McpClientBridgeTelemetry>(mcpClientBridgeEngine.getTelemetry());
  const [selectedTool, setSelectedTool] = useState<McpTool | null>(null);
  const [argumentInput, setArgumentInput] = useState<string>('{}');
  const [executionOutput, setExecutionOutput] = useState<string>('');
  const [isExecuting, setIsExecuting] = useState(false);
  const [searchFilter, setSearchFilter] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<string>('ALL');

  // New server registration state
  const [newServerName, setNewServerName] = useState('');
  const [newServerEndpoint, setNewServerEndpoint] = useState('');
  const [newServerTransport, setNewServerTransport] = useState<'SSE' | 'STDIO' | 'WEBSOCKET'>('SSE');
  const [showAddServerModal, setShowAddServerModal] = useState(false);

  useEffect(() => {
    const unsub = mcpClientBridgeEngine.subscribe((t) => setTelemetry(t));
    return unsub;
  }, []);

  useEffect(() => {
    if (telemetry.availableTools.length > 0 && !selectedTool) {
      const defaultTool = telemetry.availableTools[0];
      setSelectedTool(defaultTool);
      setDefaultArgsForTool(defaultTool);
    }
  }, [telemetry.availableTools]);

  const setDefaultArgsForTool = (tool: McpTool) => {
    const sampleArgs: Record<string, any> = {};
    Object.entries(tool.parametersSchema).forEach(([key, param]) => {
      if (key === 'path') sampleArgs[key] = '/workspace/src/App.tsx';
      else if (key === 'content') sampleArgs[key] = '// Updated TypeScript module';
      else if (key === 'directoryPath') sampleArgs[key] = '/workspace/src';
      else if (key === 'repo') sampleArgs[key] = 'google-deepmind/jarvis-core';
      else if (key === 'title') sampleArgs[key] = 'Refactor VAD Edge Barge-In Latency';
      else if (key === 'sql') sampleArgs[key] = 'SELECT * FROM agent_logs LIMIT 5;';
      else if (key === 'query') sampleArgs[key] = 'Model Context Protocol tool discovery benchmark 2026';
      else sampleArgs[key] = param.type === 'string' ? 'sample_value' : true;
    });
    setArgumentInput(JSON.stringify(sampleArgs, null, 2));
  };

  const handleSelectTool = (tool: McpTool) => {
    setSelectedTool(tool);
    setDefaultArgsForTool(tool);
    setExecutionOutput('');
    playSoundEffect('click', soundEnabled);
  };

  const handleDiscover = async () => {
    playSoundEffect('click', soundEnabled);
    await mcpClientBridgeEngine.discoverTools();
    playSoundEffect('confirm', soundEnabled);
  };

  const handleExecuteTool = async () => {
    if (!selectedTool || isExecuting) return;
    setIsExecuting(true);
    setExecutionOutput('Sending JSON-RPC 2.0 tools/call payload...');
    playSoundEffect('click', soundEnabled);

    try {
      let parsedArgs = {};
      try {
        parsedArgs = JSON.parse(argumentInput);
      } catch {
        parsedArgs = { rawText: argumentInput };
      }

      const res = await mcpClientBridgeEngine.invokeTool(selectedTool.name, parsedArgs);
      setExecutionOutput(res);
      playSoundEffect('confirm', soundEnabled);
    } catch (e: any) {
      setExecutionOutput(`MCP Execution Error: ${e.message}`);
      playSoundEffect('error', soundEnabled);
    } finally {
      setIsExecuting(false);
    }
  };

  const handleAddServer = () => {
    if (!newServerName || !newServerEndpoint) return;
    mcpClientBridgeEngine.registerCustomServer(newServerName, newServerEndpoint, newServerTransport);
    setNewServerName('');
    setNewServerEndpoint('');
    setShowAddServerModal(false);
    playSoundEffect('confirm', soundEnabled);
  };

  const filteredTools = telemetry.availableTools.filter((t) => {
    const matchesSearch = t.name.toLowerCase().includes(searchFilter.toLowerCase()) || 
                          t.description.toLowerCase().includes(searchFilter.toLowerCase());
    const matchesCategory = categoryFilter === 'ALL' || t.category === categoryFilter;
    return matchesSearch && matchesCategory;
  });

  const getCategoryIcon = (category: McpTool['category']) => {
    switch (category) {
      case 'FILESYSTEM': return <HardDrive className="w-3.5 h-3.5 text-cyan-400" />;
      case 'GITHUB': return <Github className="w-3.5 h-3.5 text-purple-400" />;
      case 'DATABASE': return <Database className="w-3.5 h-3.5 text-emerald-400" />;
      case 'WEB_SEARCH': return <Globe className="w-3.5 h-3.5 text-amber-400" />;
      default: return <FileCode className="w-3.5 h-3.5 text-indigo-400" />;
    }
  };

  return (
    <div className="bg-[#050c12]/95 border border-indigo-500/30 rounded-xl p-5 shadow-2xl backdrop-blur-md relative overflow-hidden text-gray-200">
      <div className="absolute top-0 right-0 w-80 h-80 bg-indigo-500/5 rounded-full blur-3xl pointer-events-none" />

      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 border-b border-indigo-500/20 pb-4 mb-5 relative z-10">
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 rounded-lg bg-indigo-950/80 border border-indigo-500/40 flex items-center justify-center shadow-[0_0_15px_rgba(99,102,241,0.25)]">
            <Layers className="w-5 h-5 text-indigo-400" />
          </div>
          <div>
            <div className="flex items-center space-x-2">
              <h2 className="text-base font-bold tracking-wider text-white font-mono uppercase">
                MVP 3: Universal MCP Client Bridge
              </h2>
              <span className="px-2 py-0.5 rounded text-[10px] font-mono bg-indigo-950 border border-indigo-500/50 text-indigo-300">
                JSON-RPC 2.0 Standard
              </span>
            </div>
            <p className="text-xs text-gray-400 mt-0.5 font-mono">
              Model Context Protocol Tool Discovery &amp; Agentic Plugin Orchestration
            </p>
          </div>
        </div>

        <div className="flex items-center space-x-2">
          <button
            onClick={() => setShowAddServerModal(true)}
            className="flex items-center space-x-1.5 px-3 py-1.5 rounded text-xs font-mono bg-indigo-950/60 border border-indigo-500/40 text-indigo-300 hover:bg-indigo-900/60 transition-all shadow-sm"
          >
            <Plus className="w-3.5 h-3.5 text-indigo-400" />
            <span>Connect MCP Server</span>
          </button>
          <button
            onClick={handleDiscover}
            disabled={telemetry.bridgeStatus === 'DISCOVERING'}
            className="flex items-center space-x-1.5 px-3 py-1.5 rounded text-xs font-mono bg-cyan-950/60 border border-cyan-500/40 text-cyan-300 hover:bg-cyan-900/60 transition-all shadow-sm disabled:opacity-50"
          >
            <RefreshCw className={`w-3.5 h-3.5 text-cyan-400 ${telemetry.bridgeStatus === 'DISCOVERING' ? 'animate-spin' : ''}`} />
            <span>{telemetry.bridgeStatus === 'DISCOVERING' ? 'Discovering...' : 'Refresh Tools'}</span>
          </button>
        </div>
      </div>

      {/* Top Telemetry Metric Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 relative z-10 mb-5 font-mono text-xs">
        <div className="bg-[#050810] border border-indigo-500/20 rounded-lg p-3">
          <div className="flex items-center justify-between text-gray-400 mb-1">
            <span>Active MCP Servers</span>
            <Server className="w-3.5 h-3.5 text-indigo-400" />
          </div>
          <div className="text-xl font-bold text-indigo-300">
            {telemetry.activeServers.length}
          </div>
          <div className="text-[10px] text-gray-500 mt-1">
            SSE &amp; STDIO Transports
          </div>
        </div>

        <div className="bg-[#050810] border border-cyan-500/20 rounded-lg p-3">
          <div className="flex items-center justify-between text-gray-400 mb-1">
            <span>Discovered Tools</span>
            <Cpu className="w-3.5 h-3.5 text-cyan-400" />
          </div>
          <div className="text-xl font-bold text-cyan-300">
            {telemetry.availableTools.length}
          </div>
          <div className="text-[10px] text-gray-500 mt-1">
            Active JSON Schema Catalog
          </div>
        </div>

        <div className="bg-[#050810] border border-emerald-500/20 rounded-lg p-3">
          <div className="flex items-center justify-between text-gray-400 mb-1">
            <span>Total Invocations</span>
            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
          </div>
          <div className="text-xl font-bold text-emerald-300">
            {telemetry.totalInvocations}
          </div>
          <div className="text-[10px] text-gray-500 mt-1">
            Agent Calls Handled
          </div>
        </div>

        <div className="bg-[#050810] border border-amber-500/20 rounded-lg p-3">
          <div className="flex items-center justify-between text-gray-400 mb-1">
            <span>Avg IPC Latency</span>
            <Activity className="w-3.5 h-3.5 text-amber-400" />
          </div>
          <div className="text-xl font-bold text-amber-300">
            {telemetry.avgLatencyMs}<span className="text-sm">ms</span>
          </div>
          <div className="text-[10px] text-gray-500 mt-1">
            Protocol Overhead
          </div>
        </div>
      </div>

      {/* Main Grid: Tools List & Tool Runner */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-4 relative z-10">
        {/* Left Column: Tools Catalog & Filter (5 cols) */}
        <div className="md:col-span-5 bg-[#050810] border border-white/10 rounded-lg p-3 flex flex-col space-y-3">
          <div className="flex items-center justify-between border-b border-white/10 pb-2">
            <span className="text-xs font-bold font-mono text-gray-200 uppercase">MCP Tool Catalog</span>
            <span className="text-[10px] font-mono text-indigo-400 bg-indigo-950 px-1.5 py-0.5 rounded border border-indigo-500/30">
              {filteredTools.length} Tools
            </span>
          </div>

          {/* Search & Category Filter */}
          <div className="space-y-2">
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-gray-500 absolute left-2.5 top-2.5" />
              <input
                type="text"
                placeholder="Search tools or descriptions..."
                value={searchFilter}
                onChange={(e) => setSearchFilter(e.target.value)}
                className="w-full bg-black/40 border border-white/10 rounded pl-8 pr-3 py-1.5 text-xs text-gray-200 outline-none focus:border-indigo-500 font-mono"
              />
            </div>

            <div className="flex flex-wrap gap-1 font-mono text-[10px]">
              {['ALL', 'FILESYSTEM', 'GITHUB', 'DATABASE', 'WEB_SEARCH'].map((cat) => (
                <button
                  key={cat}
                  onClick={() => setCategoryFilter(cat)}
                  className={`px-2 py-0.5 rounded transition-all ${
                    categoryFilter === cat
                      ? 'bg-indigo-950 text-indigo-300 border border-indigo-500/50 font-bold'
                      : 'bg-black/30 text-gray-400 hover:text-white border border-white/5'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          {/* Tools List */}
          <div className="space-y-2 max-h-80 overflow-y-auto pr-1">
            {filteredTools.map((tool) => {
              const isSelected = selectedTool?.id === tool.id;
              return (
                <div
                  key={tool.id}
                  onClick={() => handleSelectTool(tool)}
                  className={`p-2.5 rounded border transition-all cursor-pointer ${
                    isSelected
                      ? 'bg-indigo-950/50 border-indigo-500/60 shadow-[0_0_10px_rgba(99,102,241,0.2)]'
                      : 'bg-black/20 border-white/5 hover:border-white/20'
                  }`}
                >
                  <div className="flex items-center justify-between mb-1">
                    <div className="flex items-center space-x-2">
                      {getCategoryIcon(tool.category)}
                      <span className="font-mono text-xs font-bold text-white">{tool.name}</span>
                    </div>
                    <span className="text-[9px] font-mono px-1.5 py-0.5 rounded bg-black/40 text-gray-400 border border-white/5">
                      {tool.serverName}
                    </span>
                  </div>
                  <p className="text-[11px] text-gray-400 line-clamp-2 leading-tight">
                    {tool.description}
                  </p>
                </div>
              );
            })}
          </div>
        </div>

        {/* Right Column: Interactive Tool Execution Tester (7 cols) */}
        <div className="md:col-span-7 bg-[#050810] border border-white/10 rounded-lg p-4 font-mono text-xs flex flex-col space-y-3">
          {selectedTool ? (
            <>
              <div className="flex items-center justify-between border-b border-white/10 pb-2">
                <div>
                  <span className="text-xs font-bold text-white flex items-center space-x-2">
                    <Code className="w-4 h-4 text-indigo-400 mr-1" />
                    <span>{selectedTool.name}</span>
                  </span>
                  <p className="text-[10px] text-gray-400 mt-0.5">{selectedTool.description}</p>
                </div>
                <span className="px-2 py-0.5 text-[9px] bg-indigo-950 text-indigo-300 border border-indigo-500/40 rounded">
                  {selectedTool.serverId}
                </span>
              </div>

              {/* JSON Parameters Input */}
              <div className="space-y-1">
                <label className="text-[10px] text-gray-400 uppercase font-bold flex items-center justify-between">
                  <span>JSON-RPC Argument Payload</span>
                  <span className="text-indigo-400">tools/call Method</span>
                </label>
                <textarea
                  rows={5}
                  value={argumentInput}
                  onChange={(e) => setArgumentInput(e.target.value)}
                  className="w-full bg-black/60 border border-indigo-500/30 rounded p-2.5 text-xs text-indigo-200 font-mono outline-none focus:border-indigo-500 transition-colors"
                />
              </div>

              {/* Execute Button */}
              <div className="flex justify-end">
                <button
                  onClick={handleExecuteTool}
                  disabled={isExecuting}
                  className="bg-indigo-950 border border-indigo-500/50 hover:bg-indigo-900 text-indigo-200 px-4 py-2 rounded flex items-center space-x-2 transition-all disabled:opacity-50 shadow-md"
                >
                  {isExecuting ? (
                    <>
                      <Activity className="w-3.5 h-3.5 text-indigo-400 animate-spin" />
                      <span>Executing JSON-RPC...</span>
                    </>
                  ) : (
                    <>
                      <Play className="w-3.5 h-3.5 text-indigo-400 fill-indigo-400" />
                      <span>Invoke MCP Tool</span>
                    </>
                  )}
                </button>
              </div>

              {/* Result Output Terminal */}
              {executionOutput && (
                <div className="space-y-1 mt-2">
                  <span className="text-[10px] text-gray-400 uppercase font-bold">Execution Result Log</span>
                  <div className="p-3 bg-black/80 border border-white/10 rounded text-gray-300 font-mono text-[11px] whitespace-pre-wrap leading-relaxed max-h-40 overflow-y-auto">
                    {executionOutput}
                  </div>
                </div>
              )}
            </>
          ) : (
            <div className="flex flex-col items-center justify-center py-12 text-gray-500">
              <Layers className="w-8 h-8 text-indigo-500/40 mb-2" />
              <span>Select an MCP Tool from the catalog to test tool orchestration</span>
            </div>
          )}
        </div>
      </div>

      {/* Protocol Log Table */}
      <div className="mt-5 bg-[#050810] border border-white/10 rounded-lg p-3 font-mono text-xs space-y-2 relative z-10">
        <span className="text-[11px] font-bold text-gray-300 uppercase block border-b border-white/10 pb-1.5">
          Recent MCP Protocol Invocations
        </span>

        {telemetry.recentLogs.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-[10px] divide-y divide-white/5">
              <thead>
                <tr className="text-gray-500">
                  <th className="py-1">Timestamp</th>
                  <th className="py-1">Tool</th>
                  <th className="py-1">Status</th>
                  <th className="py-1">Duration</th>
                  <th className="py-1">Result Summary</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5 text-gray-300">
                {telemetry.recentLogs.map((log) => (
                  <tr key={log.id} className="hover:bg-white/5 transition-colors">
                    <td className="py-1.5 text-gray-500">{log.timestamp}</td>
                    <td className="py-1.5 font-bold text-indigo-300">{log.toolName}</td>
                    <td className="py-1.5">
                      <span className={`px-1.5 py-0.5 rounded text-[9px] ${
                        log.status === 'SUCCESS' ? 'bg-emerald-950 text-emerald-300 border border-emerald-500/30' :
                        log.status === 'PENDING' ? 'bg-amber-950 text-amber-300 border border-amber-500/30 animate-pulse' :
                        'bg-rose-950 text-rose-300 border border-rose-500/30'
                      }`}>
                        {log.status}
                      </span>
                    </td>
                    <td className="py-1.5 text-cyan-300">{log.durationMs}ms</td>
                    <td className="py-1.5 text-gray-400 truncate max-w-xs" title={log.resultSnippet}>
                      {log.resultSnippet}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <p className="text-gray-500 text-[11px] py-2">No tool invocations executed yet.</p>
        )}
      </div>

      {/* Modal: Add Custom MCP Server */}
      {showAddServerModal && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-[#050c12] border border-indigo-500/40 rounded-xl p-5 max-w-md w-full space-y-4 font-mono text-xs shadow-2xl">
            <div className="flex items-center justify-between border-b border-white/10 pb-2">
              <span className="font-bold text-white text-sm">Register Custom MCP Server</span>
              <button onClick={() => setShowAddServerModal(false)} className="text-gray-400 hover:text-white">✕</button>
            </div>

            <div className="space-y-3">
              <div>
                <label className="text-[10px] text-gray-400 block mb-1">Server Name</label>
                <input
                  type="text"
                  placeholder="e.g. Docker Daemon MCP Server"
                  value={newServerName}
                  onChange={(e) => setNewServerName(e.target.value)}
                  className="w-full bg-black/50 border border-white/10 rounded px-3 py-1.5 text-gray-200 outline-none focus:border-indigo-500"
                />
              </div>

              <div>
                <label className="text-[10px] text-gray-400 block mb-1">Transport Type</label>
                <select
                  value={newServerTransport}
                  onChange={(e: any) => setNewServerTransport(e.target.value)}
                  className="w-full bg-black/50 border border-white/10 rounded px-3 py-1.5 text-gray-200 outline-none focus:border-indigo-500"
                >
                  <option value="SSE">SSE (Server-Sent Events)</option>
                  <option value="STDIO">STDIO (Standard I/O Process)</option>
                  <option value="WEBSOCKET">WebSocket</option>
                </select>
              </div>

              <div>
                <label className="text-[10px] text-gray-400 block mb-1">Endpoint / Command</label>
                <input
                  type="text"
                  placeholder="http://localhost:3005/mcp/sse or npx command"
                  value={newServerEndpoint}
                  onChange={(e) => setNewServerEndpoint(e.target.value)}
                  className="w-full bg-black/50 border border-white/10 rounded px-3 py-1.5 text-gray-200 outline-none focus:border-indigo-500"
                />
              </div>
            </div>

            <div className="flex justify-end space-x-2 pt-2 border-t border-white/10">
              <button
                onClick={() => setShowAddServerModal(false)}
                className="px-3 py-1.5 rounded bg-black/40 border border-white/10 text-gray-300 hover:bg-white/5"
              >
                Cancel
              </button>
              <button
                onClick={handleAddServer}
                disabled={!newServerName || !newServerEndpoint}
                className="px-4 py-1.5 rounded bg-indigo-950 border border-indigo-500/50 text-indigo-300 hover:bg-indigo-900 disabled:opacity-50"
              >
                Connect Server
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
