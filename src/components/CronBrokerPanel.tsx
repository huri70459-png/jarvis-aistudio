import React, { useState, useEffect } from 'react';
import { Clock, AlertTriangle, Play, Activity, Settings, CheckCircle, Server } from 'lucide-react';
import { CronBrokerTelemetry, JarvisSettings } from '../types';
import { cronBrokerEngine } from '../utils/cronBrokerEngine';
import { playSoundEffect } from '../utils/soundEffects';

interface CronBrokerPanelProps {
  settings?: JarvisSettings;
  soundEnabled?: boolean;
  onClose?: () => void;
}

export const CronBrokerPanel: React.FC<CronBrokerPanelProps> = ({
  settings,
  soundEnabled = true,
  onClose,
}) => {
  const [telemetry, setTelemetry] = useState<CronBrokerTelemetry>(cronBrokerEngine.getTelemetry());
  const [newTaskDesc, setNewTaskDesc] = useState('Monitor API Error Rates');
  const [newTaskCron, setNewTaskCron] = useState('*/1 * * * *');

  useEffect(() => {
    const unsub = cronBrokerEngine.subscribe((t) => setTelemetry(t));
    return unsub;
  }, []);

  const handleSchedule = () => {
    if (!newTaskDesc || !newTaskCron) return;
    playSoundEffect('click', soundEnabled);
    cronBrokerEngine.scheduleTask(newTaskDesc, newTaskCron);
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'SCHEDULED': return 'text-amber-400 border-amber-500/30';
      case 'RUNNING': return 'text-cyan-400 border-cyan-500/50 bg-cyan-950/30 animate-pulse';
      case 'COMPLETED': return 'text-emerald-400 border-emerald-500/30';
      case 'ANOMALY_DETECTED': return 'text-rose-400 border-rose-500/50 bg-rose-950/30 font-bold';
      default: return 'text-gray-400 border-gray-500/30';
    }
  };

  return (
    <div className="bg-[#150a0a]/95 border border-amber-500/30 rounded-xl p-5 shadow-2xl backdrop-blur-md relative overflow-hidden text-gray-200">
      <div className="absolute top-0 right-0 w-80 h-80 bg-amber-500/5 rounded-full blur-3xl pointer-events-none" />

      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 border-b border-amber-500/20 pb-4 mb-5 relative z-10">
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 rounded-lg bg-amber-950/80 border border-amber-500/40 flex items-center justify-center shadow-[0_0_15px_rgba(245,158,11,0.2)]">
            <Clock className={`w-5 h-5 text-amber-400 ${telemetry.brokerStatus !== 'IDLE' ? 'animate-spin-slow' : ''}`} />
          </div>
          <div>
            <div className="flex items-center space-x-2">
              <h2 className="text-base font-bold tracking-wider text-white font-mono uppercase">
                MVP 14: Asynchronous CRON Broker
              </h2>
              <span className="px-2 py-0.5 rounded text-[10px] font-mono bg-amber-950 border border-amber-500/50 text-amber-300">
                Always-On
              </span>
            </div>
            <p className="text-xs text-gray-400 mt-0.5 font-mono">
              Background Polling Loops & Non-Blocking HUD Notifications
            </p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 relative z-10 mb-5">
        <div className="bg-[#050805] border border-amber-500/20 rounded-lg p-3">
          <div className="flex items-center justify-between text-gray-400 text-xs font-mono mb-1">
            <span>Broker Status</span>
            <Server className="w-3.5 h-3.5 text-amber-400" />
          </div>
          <div className={`text-sm font-bold font-mono ${telemetry.brokerStatus === 'ALERT' ? 'text-rose-400 animate-pulse' : 'text-amber-300'}`}>
            {telemetry.brokerStatus}
          </div>
          <div className="text-[10px] text-gray-500 font-mono mt-1">
            Daemon Active
          </div>
        </div>

        <div className="bg-[#050805] border border-amber-500/20 rounded-lg p-3">
          <div className="flex items-center justify-between text-gray-400 text-xs font-mono mb-1">
            <span>Active Tasks</span>
            <Settings className="w-3.5 h-3.5 text-amber-400" />
          </div>
          <div className="text-xl font-bold font-mono text-amber-300">
            {telemetry.activeTasks.length}
          </div>
          <div className="text-[10px] text-gray-500 font-mono mt-1">
            Scheduled CRON jobs
          </div>
        </div>

        <div className="bg-[#050805] border border-amber-500/20 rounded-lg p-3">
          <div className="flex items-center justify-between text-gray-400 text-xs font-mono mb-1">
            <span>Total Executions</span>
            <Play className="w-3.5 h-3.5 text-amber-400" />
          </div>
          <div className="text-xl font-bold font-mono text-amber-300">
            {telemetry.totalExecutions}
          </div>
          <div className="text-[10px] text-gray-500 font-mono mt-1">
            Cycles completed
          </div>
        </div>

        <div className="bg-[#050805] border border-rose-500/20 rounded-lg p-3">
          <div className="flex items-center justify-between text-gray-400 text-xs font-mono mb-1">
            <span>Anomalies</span>
            <AlertTriangle className="w-3.5 h-3.5 text-rose-400" />
          </div>
          <div className="text-xl font-bold font-mono text-rose-400">
            {telemetry.anomaliesDetected}
          </div>
          <div className="text-[10px] text-gray-500 font-mono mt-1">
            Alerts Triggered
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 relative z-10">
        <div className="bg-[#050805] border border-white/10 rounded-lg p-4 font-mono text-xs flex flex-col space-y-3 md:col-span-1">
          <div className="font-bold text-gray-300 uppercase text-[10px] border-b border-white/10 pb-2">Schedule New Job</div>
          
          <input
            type="text"
            value={newTaskDesc}
            onChange={(e) => setNewTaskDesc(e.target.value)}
            placeholder="Task Description"
            className="w-full bg-black/40 border border-amber-500/30 rounded px-3 py-2 text-amber-100 outline-none focus:border-amber-500 transition-colors"
          />
          
          <input
            type="text"
            value={newTaskCron}
            onChange={(e) => setNewTaskCron(e.target.value)}
            placeholder="CRON Expression (e.g. */5 * * * *)"
            className="w-full bg-black/40 border border-amber-500/30 rounded px-3 py-2 text-amber-100 outline-none focus:border-amber-500 transition-colors"
          />

          <button
            onClick={handleSchedule}
            disabled={!newTaskDesc || !newTaskCron}
            className="w-full bg-amber-900/60 hover:bg-amber-800 text-amber-200 px-4 py-2 rounded border border-amber-500/50 flex items-center justify-center space-x-2 disabled:opacity-50 transition-colors"
          >
            <Clock className="w-3.5 h-3.5" />
            <span>Schedule Background Task</span>
          </button>
        </div>

        <div className="bg-[#050805] border border-white/10 rounded-lg p-4 font-mono text-xs flex flex-col space-y-3 md:col-span-2">
           <div className="font-bold text-gray-300 uppercase text-[10px] border-b border-white/10 pb-2">Active Background Daemon Queue</div>
           
           <div className="space-y-2 overflow-y-auto max-h-48 pr-2">
             {telemetry.activeTasks.map((task) => (
               <div key={task.id} className={`p-3 border rounded-lg flex flex-col ${getStatusColor(task.status)} bg-[#0a0a0f]`}>
                 <div className="flex justify-between items-start mb-1">
                   <div className="font-bold">{task.description}</div>
                   <div className="text-[9px] px-1.5 py-0.5 rounded bg-black/50 border border-white/10">
                     {task.cronExpression}
                   </div>
                 </div>
                 
                 <div className="flex justify-between items-end mt-2">
                    <div className="text-[10px] flex items-center space-x-2">
                       <span>Status: {task.status}</span>
                       {task.status === 'RUNNING' && <Activity className="w-3 h-3" />}
                    </div>
                    <div className="text-[9px] text-gray-500">
                       Next Tick: {new Date(task.nextTick).toLocaleTimeString()}
                    </div>
                 </div>

                 {task.lastResult && (
                   <div className={`mt-2 pt-2 border-t border-white/5 text-[10px] ${task.status === 'ANOMALY_DETECTED' ? 'text-rose-400' : 'text-emerald-400'}`}>
                     ↳ {task.lastResult}
                   </div>
                 )}
               </div>
             ))}
           </div>
        </div>
      </div>
    </div>
  );
};
