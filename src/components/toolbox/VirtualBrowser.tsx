import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Globe, ChevronLeft, ChevronRight, RotateCw, 
  Shield, Zap, Lock, Monitor, MousePointer2,
  Layout, Search, X, Minimize2, Square,
  Menu, Bell, Battery, Wifi, Volume2, Search as SearchIcon
} from 'lucide-react';
import { JarvisSettings } from '../../types';

export const VirtualBrowser: React.FC<{ settings: JarvisSettings }> = ({ settings }) => {
  const [isSimulating, setIsSimulating] = useState(false);
  const [cursorPos, setCursorPos] = useState({ x: 50, y: 50 });
  const [isEdgeOpen, setIsEdgeOpen] = useState(false);
  const [url, setUrl] = useState('about:blank');
  const [browserUrl, setBrowserUrl] = useState('');
  const [simulationStep, setSimulationStep] = useState(0);
  const [status, setStatus] = useState('IDLE');

  const startRemoteSimulation = () => {
    setIsSimulating(true);
    setSimulationStep(1);
    setStatus('ACQUIRING_REMOTE_AXIS');
    
    // Step 1: Move mouse to Edge icon on taskbar
    setTimeout(() => {
      setCursorPos({ x: 42, y: 92 }); // Taskbar Edge position
      setSimulationStep(2);
      setStatus('INITIATING_BROWSER_LAUNCH');
    }, 1500);

    // Step 2: Click and open Edge
    setTimeout(() => {
      setIsEdgeOpen(true);
      setSimulationStep(3);
      setStatus('NAVIGATING_TO_DESTINATION');
    }, 2500);

    // Step 3: Move to address bar
    setTimeout(() => {
      setCursorPos({ x: 50, y: 35 }); // Address bar position
      setSimulationStep(4);
    }, 3500);

    // Step 4: Type URL
    setTimeout(() => {
      setBrowserUrl('https://www.youtube.com');
      setSimulationStep(5);
    }, 4500);

    // Step 5: Finalize
    setTimeout(() => {
      setUrl('https://www.youtube.com');
      setStatus('COMMAND_EXECUTED_SUCCESSFULLY');
      setIsSimulating(false);
    }, 5500);
  };

  return (
    <div className="flex flex-col h-full bg-[#050508] overflow-hidden select-none">
      {/* Remote Desktop Header */}
      <div className="p-2 border-b border-white/10 bg-black/40 flex items-center justify-between">
        <div className="flex items-center space-x-3">
          <div className="flex items-center space-x-2">
            <Monitor className="w-3.5 h-3.5 text-cyan-400" />
            <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Remote Node View [V-01]</span>
          </div>
          <div className="h-4 w-px bg-white/10" />
          <div className="flex items-center space-x-1.5">
            <div className={`w-1.5 h-1.5 rounded-full ${status === 'IDLE' ? 'bg-gray-500' : 'bg-emerald-500 animate-pulse shadow-[0_0_8px_rgba(16,185,129,0.5)]'}`} />
            <span className="text-[9px] text-gray-500 font-mono uppercase">{status}</span>
          </div>
        </div>

        <button 
          onClick={startRemoteSimulation}
          disabled={isSimulating}
          className={`px-3 py-1 rounded border text-[9px] font-bold transition-all ${
            isSimulating 
              ? 'border-white/5 text-gray-600 cursor-not-allowed' 
              : 'border-cyan-500/30 text-cyan-400 hover:bg-cyan-500/10 active:scale-95'
          }`}
        >
          {isSimulating ? 'EXECUTING COMMAND...' : 'SIMULATE REMOTE ACCESS'}
        </button>
      </div>

      {/* Virtual Desktop Workspace */}
      <div className="flex-1 relative bg-[#1a1c2c] overflow-hidden">
        {/* Wallpaper Pattern */}
        <div className="absolute inset-0 opacity-10 pointer-events-none">
          <div className="w-full h-full" style={{ backgroundImage: 'radial-gradient(circle at 2px 2px, white 1px, transparent 0)', backgroundSize: '40px 40px' }} />
        </div>

        {/* Animated Mouse Cursor */}
        <motion.div 
          animate={{ x: `${cursorPos.x}%`, y: `${cursorPos.y}%` }}
          transition={{ type: 'spring', damping: 20, stiffness: 80 }}
          className="absolute z-[100] pointer-events-none drop-shadow-xl"
          style={{ left: -10, top: -10 }}
        >
          <MousePointer2 className="w-5 h-5 text-white fill-white stroke-black stroke-1" />
          {isSimulating && (
            <motion.div 
              initial={{ scale: 1, opacity: 1 }}
              animate={{ scale: [1, 2, 1], opacity: [1, 0, 1] }}
              transition={{ repeat: Infinity, duration: 1 }}
              className="absolute top-0 left-0 w-5 h-5 bg-cyan-500/30 rounded-full -z-10"
            />
          )}
        </motion.div>

        {/* Virtual Edge Browser Window */}
        <AnimatePresence>
          {isEdgeOpen && (
            <motion.div 
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              className="absolute top-[10%] left-[10%] right-[10%] bottom-[15%] bg-[#f3f3f3] rounded-lg shadow-2xl border border-black/20 overflow-hidden flex flex-col z-50"
            >
              {/* Browser Title Bar */}
              <div className="h-10 bg-white border-b border-gray-300 flex items-center justify-between px-3">
                <div className="flex items-center space-x-2">
                  <div className="flex items-center space-x-1 px-3 py-1.5 bg-gray-100 rounded-t-md border-x border-t border-gray-300 -mb-1">
                    <Globe className="w-3 h-3 text-cyan-600" />
                    <span className="text-[10px] text-gray-700 max-w-[100px] truncate">
                      {url === 'about:blank' ? 'New Tab' : 'YouTube'}
                    </span>
                    <X className="w-3 h-3 text-gray-400 ml-2" />
                  </div>
                </div>
                <div className="flex items-center space-x-4">
                  <Minimize2 className="w-3 h-3 text-gray-600" />
                  <Square className="w-2.5 h-2.5 text-gray-600" />
                  <X className="w-3.5 h-3.5 text-gray-600" />
                </div>
              </div>

              {/* Toolbar */}
              <div className="h-10 bg-white border-b border-gray-200 flex items-center space-x-2 px-3">
                <div className="flex items-center space-x-2">
                  <ChevronLeft className="w-4 h-4 text-gray-400" />
                  <ChevronRight className="w-4 h-4 text-gray-400" />
                  <RotateCw className="w-3.5 h-3.5 text-gray-600" />
                </div>
                <div className="flex-1 bg-gray-100 rounded-full h-7 flex items-center px-4 space-x-2 border border-gray-200">
                  <Lock className="w-3 h-3 text-emerald-600" />
                  <span className="text-[11px] text-gray-600 font-sans flex-1 truncate">{browserUrl || 'Search or enter web address'}</span>
                </div>
                <Menu className="w-4 h-4 text-gray-600" />
              </div>

              {/* Browser Content View */}
              <div className="flex-1 bg-white relative overflow-hidden">
                {url === 'about:blank' ? (
                  <div className="w-full h-full flex flex-col items-center justify-center p-8 bg-gradient-to-b from-white to-gray-50">
                    <div className="text-4xl font-bold text-gray-300 mb-8 font-sans">Microsoft Edge</div>
                    <div className="w-full max-w-lg bg-white border border-gray-200 rounded-full shadow-sm py-3 px-6 flex items-center space-x-4 mb-12">
                      <SearchIcon className="w-5 h-5 text-gray-400" />
                      <span className="text-gray-400 text-sm flex-1">Search the web...</span>
                    </div>
                    <div className="grid grid-cols-4 gap-6 w-full max-w-lg">
                      {[1,2,3,4,5,6,7,8].map(i => (
                        <div key={i} className="flex flex-col items-center space-y-2">
                          <div className="w-12 h-12 rounded-xl bg-gray-100 border border-gray-200" />
                          <div className="w-10 h-2 bg-gray-200 rounded" />
                        </div>
                      ))}
                    </div>
                  </div>
                ) : (
                  <div className="w-full h-full flex flex-col bg-[#0f0f0f]">
                    {/* YouTube Mockup */}
                    <div className="h-14 border-b border-white/10 flex items-center px-4 space-x-8">
                      <div className="text-white font-bold flex items-center space-x-1">
                        <div className="w-8 h-6 bg-red-600 rounded-md" />
                        <span className="tracking-tighter uppercase font-black text-xl">YouTube</span>
                      </div>
                      <div className="flex-1 max-w-xl bg-white/5 border border-white/10 rounded-full h-10 px-4 flex items-center text-gray-500">
                        Search
                      </div>
                    </div>
                    <div className="flex-1 p-6 grid grid-cols-3 gap-6">
                      {[1,2,3,4,5,6].map(i => (
                        <div key={i} className="space-y-3">
                          <div className="aspect-video bg-white/10 rounded-xl" />
                          <div className="h-4 w-3/4 bg-white/20 rounded" />
                          <div className="h-3 w-1/2 bg-white/10 rounded" />
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Windows Taskbar */}
        <div className="absolute bottom-0 left-0 right-0 h-12 bg-black/40 backdrop-blur-md border-t border-white/5 flex items-center justify-between px-2 z-[60]">
          <div className="flex items-center space-x-1 h-full">
            <button className="h-full w-10 flex items-center justify-center hover:bg-white/10 rounded-md transition-colors">
              <div className="grid grid-cols-2 gap-0.5">
                <div className="w-1.5 h-1.5 bg-cyan-400" />
                <div className="w-1.5 h-1.5 bg-cyan-400" />
                <div className="w-1.5 h-1.5 bg-cyan-400" />
                <div className="w-1.5 h-1.5 bg-cyan-400" />
              </div>
            </button>
            <div className="h-8 w-px bg-white/10 mx-1" />
            <div className="flex items-center space-x-1">
              <button 
                onClick={() => setIsEdgeOpen(true)}
                className={`h-10 w-10 flex items-center justify-center rounded-md transition-all relative ${isEdgeOpen ? 'bg-white/10' : 'hover:bg-white/5'}`}
              >
                <Layout className="w-5 h-5 text-cyan-400" />
                {isEdgeOpen && <div className="absolute bottom-0.5 left-1/2 -translate-x-1/2 w-1.5 h-0.5 bg-cyan-400 rounded-full" />}
              </button>
              <div className="h-10 w-10 flex items-center justify-center rounded-md hover:bg-white/5">
                <Search className="w-5 h-5 text-gray-500" />
              </div>
            </div>
          </div>

          <div className="flex items-center space-x-4 pr-3">
             <div className="flex items-center space-x-2 text-gray-400">
                <Wifi className="w-3.5 h-3.5" />
                <Volume2 className="w-3.5 h-3.5" />
                <Battery className="w-3.5 h-3.5" />
             </div>
             <div className="flex flex-col items-end text-[10px] text-gray-400 font-sans">
               <span>21:10 PM</span>
               <span>08/16/2026</span>
             </div>
             <Bell className="w-3.5 h-3.5 text-gray-400" />
          </div>
        </div>

        {/* Local authority notice overlay */}
        {!isSimulating && status === 'IDLE' && (
          <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
            <div className="bg-black/60 backdrop-blur-md border border-white/10 rounded-2xl p-8 max-w-md text-center">
              <Zap className="w-12 h-12 text-amber-500/50 mx-auto mb-4 animate-pulse" />
              <h3 className="text-sm font-bold text-gray-300 uppercase tracking-widest mb-2">Remote Access Virtualization</h3>
              <p className="text-[11px] text-gray-500 leading-relaxed">
                J.A.R.V.I.S. is currently operating in a secure Cloud Sandbox. Physical mouse control and local browser launching are emulated in this Tactical View to maintain security protocols.
              </p>
            </div>
          </div>
        )}
      </div>

      {/* Footer System Status */}
      <div className="p-2 border-t border-white/10 bg-black/60 flex items-center justify-between">
        <div className="flex items-center space-x-4">
          <div className="flex items-center space-x-1.5">
            <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 shadow-[0_0_5px_rgba(16,185,129,0.5)]" />
            <span className="text-[9px] text-gray-500 font-mono uppercase">Node Axis: Stable</span>
          </div>
          <div className="h-3 w-px bg-white/10" />
          <div className="flex items-center space-x-1.5">
             <Shield className="w-3 h-3 text-cyan-400" />
             <span className="text-[9px] text-gray-600 font-mono">ENCRYPTED_TUNNEL_ACTIVE</span>
          </div>
        </div>
        <div className="flex items-center space-x-2">
           <span className="text-[9px] text-gray-700 font-mono italic">Remote Frame Latency: 42ms</span>
        </div>
      </div>
    </div>
  );
};
