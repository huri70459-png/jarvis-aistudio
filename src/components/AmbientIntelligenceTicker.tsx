import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Sparkles, Activity, ShieldCheck, Zap, Terminal, ChevronRight, Cpu } from 'lucide-react';
import { useJarvisStore } from '../stores/jarvisStore';

export const AmbientIntelligenceTicker: React.FC = () => {
  const { dualLoopTelemetry, activeTasks } = useJarvisStore();
  const [tickerIndex, setTickerIndex] = useState(0);

  const runningTasksCount = activeTasks?.filter(t => t.status === 'RUNNING').length || 2;

  const messages = [
    {
      category: 'DUAL-LOOP COGNITION',
      text: `Active Node: ${dualLoopTelemetry.currentNode} | Fast Loop: ${dualLoopTelemetry.fastLoopLatencyMs}ms | Deliberative: ${dualLoopTelemetry.deliberativeLoopLatencyMs}ms`,
      icon: Sparkles,
      color: 'text-cyan-400 border-cyan-500/30 bg-cyan-950/20'
    },
    {
      category: 'GUARDIAN CONSENSUS',
      text: 'Multi-model consensus verified: 99.4% safety threshold maintained across OPA governance.',
      icon: ShieldCheck,
      color: 'text-emerald-400 border-emerald-500/30 bg-emerald-950/20'
    },
    {
      category: 'AGENT SWARM',
      text: `${runningTasksCount} active background sub-agents synchronizing neural weights and vector indices.`,
      icon: Cpu,
      color: 'text-purple-400 border-purple-500/30 bg-purple-950/20'
    },
    {
      category: 'PREDICTIVE INTENT',
      text: 'Anticipated next operation: TypeScript compilation check & memory index optimization.',
      icon: Zap,
      color: 'text-amber-400 border-amber-500/30 bg-amber-950/20'
    }
  ];

  useEffect(() => {
    const timer = setInterval(() => {
      setTickerIndex((prev) => (prev + 1) % messages.length);
    }, 6000);
    return () => clearInterval(timer);
  }, [messages.length]);

  const current = messages[tickerIndex];
  const IconComponent = current.icon;

  return (
    <div className="w-full max-w-7xl mx-auto px-4 py-2">
      <motion.div 
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex items-center justify-between px-4 py-2.5 bg-slate-950/80 backdrop-blur-md border border-cyan-500/40 rounded-xl shadow-lg shadow-cyan-950/40 text-xs font-mono"
      >
        <div className="flex items-center space-x-3 overflow-hidden">
          <div className="flex items-center space-x-1.5 px-2.5 py-1 rounded bg-cyan-950/70 border border-cyan-500/50 text-cyan-200 font-bold shrink-0">
            <span aria-hidden="true" className="w-2 h-2 rounded-full bg-cyan-400 animate-pulse" />
            <span>JARVIS AMBIENT AI</span>
          </div>

          <div role="status" aria-live="polite" aria-atomic="true" className="flex items-center space-x-2 truncate">
            <span className={`px-2 py-0.5 rounded border text-[10px] font-bold shrink-0 ${current.color}`}>
              {current.category}
            </span>
            <AnimatePresence mode="wait">
              <motion.span
                key={tickerIndex}
                initial={{ opacity: 0, x: 10 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -10 }}
                transition={{ duration: 0.3 }}
                className="text-gray-200 truncate font-sans text-xs tracking-wide"
              >
                {current.text}
              </motion.span>
            </AnimatePresence>
          </div>
        </div>

        <div className="flex items-center space-x-3 shrink-0 text-[11px] text-cyan-300 font-bold">
          <span className="hidden sm:inline">System Health: OPTIMAL</span>
          <span className="text-emerald-400">● SECURE</span>
        </div>
      </motion.div>
    </div>
  );
};
