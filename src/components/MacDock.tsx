import React from 'react';
import { motion } from 'motion/react';
import { useJarvisStore } from '../stores/jarvisStore';
import { 
  LayoutDashboard, 
  Minimize2, 
  Columns, 
  Scissors, 
  StickyNote, 
  Clock, 
  Network, 
  Globe, 
  Sliders, 
  Sparkles,
  ShieldCheck,
  Terminal
} from 'lucide-react';

export const MacDock: React.FC = () => {
  const { 
    workspaceMode, 
    setWorkspaceMode, 
    dockActiveTool, 
    setDockActiveTool,
    setSettingsOpen,
    setAiCapabilitiesOpen,
    setSecurityMeshOpen
  } = useJarvisStore();

  const dockItems = [
    {
      id: 'mode_tactical',
      label: 'Tactical HUD',
      icon: LayoutDashboard,
      active: workspaceMode === 'tactical',
      onClick: () => setWorkspaceMode('tactical'),
      color: 'hover:text-cyan-400 hover:border-cyan-500/50 bg-cyan-950/30 border-cyan-500/30'
    },
    {
      id: 'mode_minimal',
      label: 'Minimal Focus',
      icon: Minimize2,
      active: workspaceMode === 'minimal',
      onClick: () => setWorkspaceMode('minimal'),
      color: 'hover:text-amber-400 hover:border-amber-500/50 bg-amber-950/30 border-amber-500/30'
    },
    {
      id: 'mode_split',
      label: 'Holographic Split',
      icon: Columns,
      active: workspaceMode === 'split',
      onClick: () => setWorkspaceMode('split'),
      color: 'hover:text-emerald-400 hover:border-emerald-500/50 bg-emerald-950/30 border-emerald-500/30'
    },
    {
      separator: true
    },
    {
      id: 'tool_browser',
      label: 'Virtual Browser',
      icon: Globe,
      active: dockActiveTool === 'browser',
      onClick: () => setDockActiveTool(dockActiveTool === 'browser' ? null : 'browser'),
      color: 'hover:text-blue-400 hover:border-blue-500/50 bg-slate-900/60 border-slate-700/50'
    },
    {
      id: 'tool_snipping',
      label: 'Snipping Tool',
      icon: Scissors,
      active: dockActiveTool === 'snipping',
      onClick: () => setDockActiveTool(dockActiveTool === 'snipping' ? null : 'snipping'),
      color: 'hover:text-purple-400 hover:border-purple-500/50 bg-slate-900/60 border-slate-700/50'
    },
    {
      id: 'tool_notes',
      label: 'Sticky Notes',
      icon: StickyNote,
      active: dockActiveTool === 'notes',
      onClick: () => setDockActiveTool(dockActiveTool === 'notes' ? null : 'notes'),
      color: 'hover:text-yellow-400 hover:border-yellow-500/50 bg-slate-900/60 border-slate-700/50'
    },
    {
      id: 'tool_cron',
      label: 'Cron Broker',
      icon: Clock,
      active: dockActiveTool === 'cron',
      onClick: () => setDockActiveTool(dockActiveTool === 'cron' ? null : 'cron'),
      color: 'hover:text-orange-400 hover:border-orange-500/50 bg-slate-900/60 border-slate-700/50'
    },
    {
      id: 'tool_mcp',
      label: 'MCP Bridge',
      icon: Network,
      active: dockActiveTool === 'mcp',
      onClick: () => setDockActiveTool(dockActiveTool === 'mcp' ? null : 'mcp'),
      color: 'hover:text-indigo-400 hover:border-indigo-500/50 bg-slate-900/60 border-slate-700/50'
    },
    {
      separator: true
    },
    {
      id: 'modal_security',
      label: 'Security Mesh',
      icon: ShieldCheck,
      active: false,
      onClick: () => setSecurityMeshOpen(true),
      color: 'hover:text-red-400 hover:border-red-500/50 bg-red-950/20 border-red-500/30'
    },
    {
      id: 'modal_ai',
      label: 'AI Capabilities',
      icon: Sparkles,
      active: false,
      onClick: () => setAiCapabilitiesOpen(true),
      color: 'hover:text-pink-400 hover:border-pink-500/50 bg-pink-950/20 border-pink-500/30'
    },
    {
      id: 'modal_settings',
      label: 'Settings',
      icon: Sliders,
      active: false,
      onClick: () => setSettingsOpen(true),
      color: 'hover:text-cyan-400 hover:border-cyan-500/50 bg-slate-900/60 border-slate-700/50'
    }
  ];

  return (
    <div className="fixed bottom-3 left-1/2 -translate-x-1/2 z-50 pointer-events-auto">
      <motion.div 
        initial={{ y: 50, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ type: 'spring', stiffness: 300, damping: 25 }}
        className="flex items-center gap-2 px-3 py-2 bg-slate-950/85 backdrop-blur-xl border border-cyan-500/30 rounded-2xl shadow-2xl shadow-cyan-950/50"
      >
        {dockItems.map((item, idx) => {
          if (item.separator) {
            return <div key={`sep-${idx}`} className="w-[1px] h-6 bg-slate-800 mx-1" />;
          }

          const IconComponent = item.icon!;
          return (
            <div key={item.id} className="relative group">
              <button
                onClick={item.onClick}
                className={`min-w-[44px] min-h-[44px] p-3 rounded-xl border transition-all duration-300 flex items-center justify-center text-cyan-200 font-semibold ${item.color} ${item.active ? 'ring-2 ring-cyan-400 shadow-lg shadow-cyan-500/40 scale-105 bg-cyan-900/50' : 'hover:scale-110'}`}
                title={item.label}
              >
                <IconComponent className="w-5 h-5" />
              </button>

              {/* Tooltip */}
              <div className="absolute -top-10 left-1/2 -translate-x-1/2 px-2.5 py-1 bg-slate-900 text-cyan-200 text-[11px] font-mono whitespace-nowrap rounded border border-cyan-500/40 opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none shadow-xl">
                {item.label}
              </div>
            </div>
          );
        })}
      </motion.div>
    </div>
  );
};
