import React, { useState, useEffect } from 'react';
import {
  ShieldCheck,
  ShieldAlert,
  Server,
  Fingerprint,
  FileText,
  Activity,
  CheckCircle2,
  XCircle,
  Play,
  Clock,
  Lock,
  Cpu
} from 'lucide-react';
import {
  GuardianConsensusTelemetry,
  CryptographicAuditLog,
  JarvisSettings,
  SecurityTierLevel
} from '../types';
import { guardianConsensusEngine } from '../utils/guardianConsensusEngine';
import { playSoundEffect } from '../utils/soundEffects';

interface GuardianConsensusPanelProps {
  settings?: JarvisSettings;
  soundEnabled?: boolean;
  onClose?: () => void;
}

export const GuardianConsensusPanel: React.FC<GuardianConsensusPanelProps> = ({
  settings,
  soundEnabled = true,
  onClose,
}) => {
  const [telemetry, setTelemetry] = useState<GuardianConsensusTelemetry>(guardianConsensusEngine.getTelemetry());
  const [isSimulating, setIsSimulating] = useState(false);
  const [selectedAuditLog, setSelectedAuditLog] = useState<CryptographicAuditLog | null>(null);

  useEffect(() => {
    const unsub = guardianConsensusEngine.subscribe((t) => {
      setTelemetry(t);
    });
    return unsub;
  }, []);

  const handleSimulateVoting = async (tier: SecurityTierLevel) => {
    setIsSimulating(true);
    playSoundEffect('click', soundEnabled);
    await guardianConsensusEngine.evaluateAction('SIMULATED_WORKFLOW', 'Enterprise Portal', '#btn-sudo-execute', tier);
    setIsSimulating(false);
    if (soundEnabled) playSoundEffect('confirm', true);
  };

  return (
    <div className="bg-[#0a110a]/95 border border-emerald-500/30 rounded-xl p-5 shadow-2xl backdrop-blur-md relative overflow-hidden text-gray-200">
      {/* Ambient Gradient */}
      <div className="absolute top-0 right-0 w-80 h-80 bg-emerald-500/5 rounded-full blur-3xl pointer-events-none" />

      {/* Header Bar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 border-b border-emerald-500/20 pb-4 mb-5 relative z-10">
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 rounded-lg bg-emerald-950/80 border border-emerald-500/40 flex items-center justify-center shadow-[0_0_15px_rgba(16,185,129,0.2)]">
            <ShieldCheck className="w-5 h-5 text-emerald-400" />
          </div>
          <div>
            <div className="flex items-center space-x-2">
              <h2 className="text-base font-bold tracking-wider text-white font-mono uppercase">
                MVP 4: 3-of-5 Guardian Consensus Mesh
              </h2>
              <span className="px-2 py-0.5 rounded text-[10px] font-mono bg-emerald-950 border border-emerald-500/50 text-emerald-300">
                Enterprise Gov
              </span>
            </div>
            <p className="text-xs text-gray-400 mt-0.5 font-mono">
              Cryptographic Audit Logging & Multi-LLM N-of-M Authorization Voting
            </p>
          </div>
        </div>

        {/* Action Controls */}
        <div className="flex items-center space-x-2">
           <button
            onClick={() => handleSimulateVoting('TIER_1_SAFE')}
            disabled={isSimulating}
            className="px-3 py-1.5 rounded bg-emerald-950 hover:bg-emerald-900 border border-emerald-500/40 text-emerald-300 text-xs font-mono flex items-center space-x-1.5 transition-all disabled:opacity-50"
            title="Simulate Tier 1 Safe Action Voting"
          >
            <Play className="w-3.5 h-3.5" />
            <span>Test Tier 1</span>
          </button>
           <button
            onClick={() => handleSimulateVoting('TIER_3_CRITICAL_ADMIN')}
            disabled={isSimulating}
            className="px-3 py-1.5 rounded bg-amber-950 hover:bg-amber-900 border border-amber-500/40 text-amber-300 text-xs font-mono flex items-center space-x-1.5 transition-all disabled:opacity-50"
            title="Simulate Tier 3 Admin Action Voting (Higher Rejection Probability)"
          >
            <ShieldAlert className="w-3.5 h-3.5" />
            <span>Test Tier 3</span>
          </button>
        </div>
      </div>

      {/* Top Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-5 relative z-10">
         <div className="bg-[#050805] border border-emerald-500/20 rounded-lg p-3">
          <div className="flex items-center justify-between text-gray-400 text-xs font-mono mb-1">
            <span>TPM PCR0 State</span>
            <Lock className="w-3.5 h-3.5 text-emerald-400" />
          </div>
          <div className="flex items-baseline space-x-2">
            <span className={`text-lg font-bold font-mono ${telemetry.tpmPcr0State === 'VERIFIED' ? 'text-emerald-300' : 'text-red-400'}`}>
              {telemetry.tpmPcr0State}
            </span>
          </div>
          <div className="text-[10px] text-gray-400 font-mono mt-2 truncate">
            TCB: 0x3fe891ab0c17
          </div>
        </div>

        <div className="bg-[#050805] border border-cyan-500/20 rounded-lg p-3">
          <div className="flex items-center justify-between text-gray-400 text-xs font-mono mb-1">
            <span>Avg Latency</span>
            <Activity className="w-3.5 h-3.5 text-cyan-400" />
          </div>
          <div className="flex items-baseline space-x-2">
            <span className="text-xl font-bold font-mono text-cyan-300">
              {telemetry.averageLatencyMs.toFixed(1)}ms
            </span>
            <span className="text-[10px] text-emerald-400 font-mono">P99 &lt; 30ms</span>
          </div>
          <div className="text-[10px] text-gray-400 font-mono mt-2">
            Parallel Model Exec
          </div>
        </div>

        <div className="bg-[#050805] border border-indigo-500/20 rounded-lg p-3">
          <div className="flex items-center justify-between text-gray-400 text-xs font-mono mb-1">
            <span>Evaluations</span>
            <Server className="w-3.5 h-3.5 text-indigo-400" />
          </div>
          <div className="flex items-baseline space-x-2">
            <span className="text-xl font-bold font-mono text-indigo-300">
              {telemetry.totalEvaluations}
            </span>
          </div>
          <div className="text-[10px] text-gray-400 font-mono mt-2">
            Total Audit Records
          </div>
        </div>

        <div className="bg-[#050805] border border-amber-500/20 rounded-lg p-3">
          <div className="flex items-center justify-between text-gray-400 text-xs font-mono mb-1">
            <span>Approval Rate</span>
            <ShieldCheck className="w-3.5 h-3.5 text-amber-400" />
          </div>
          <div className="flex items-baseline space-x-2">
            <span className="text-xl font-bold font-mono text-amber-300">
              {(telemetry.approvalRate * 100).toFixed(1)}%
            </span>
          </div>
           <div className="text-[10px] text-gray-400 font-mono mt-2">
            Threshold: 3-of-5
          </div>
        </div>
      </div>

      {/* Main Content Area */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 relative z-10">
        
        {/* Left Col: Cryptographic Audit Logs */}
        <div className="space-y-3">
           <div className="flex items-center justify-between border-b border-emerald-500/20 pb-2">
            <span className="text-xs font-mono text-gray-300 font-bold uppercase flex items-center space-x-1.5">
               <Fingerprint className="w-4 h-4 text-emerald-400" />
               <span>Cryptographic Audit Ledger</span>
            </span>
            {telemetry.isVoting && <span className="text-[10px] text-emerald-400 animate-pulse font-mono">VOTING IN PROGRESS...</span>}
          </div>

          <div className="space-y-2 max-h-[350px] overflow-y-auto pr-1">
            {telemetry.recentAuditLogs.map((log) => (
              <div 
                key={log.id} 
                onClick={() => { setSelectedAuditLog(log); playSoundEffect('click', soundEnabled); }}
                className={`bg-[#050805] border p-3 rounded-lg cursor-pointer transition-all ${selectedAuditLog?.id === log.id ? 'border-emerald-500/60 shadow-[0_0_10px_rgba(16,185,129,0.2)]' : 'border-white/10 hover:border-emerald-500/30'}`}
              >
                 <div className="flex items-center justify-between mb-2">
                   <div className="flex items-center space-x-2 font-mono text-xs">
                     {log.guardianConsensus.verdict === 'APPROVE' ? (
                       <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                     ) : (
                       <XCircle className="w-4 h-4 text-red-400" />
                     )}
                     <span className={`font-bold ${log.guardianConsensus.verdict === 'APPROVE' ? 'text-emerald-300' : 'text-red-300'}`}>
                       {log.guardianConsensus.verdict}
                     </span>
                     <span className="text-[10px] text-gray-500">({log.guardianConsensus.consensusScore * 5}/5)</span>
                   </div>
                   <div className="text-[10px] font-mono text-gray-500 flex items-center space-x-1">
                     <Clock className="w-3 h-3" />
                     <span>{log.timestamp}</span>
                   </div>
                 </div>
                 
                 <div className="font-mono text-xs text-gray-300 mb-1">
                   <span className="text-gray-500">Intent: </span>{log.actionIntent}
                 </div>
                 
                 <div className="flex items-center justify-between text-[10px] font-mono mt-2">
                    <span className="px-1.5 py-0.5 rounded bg-indigo-950 text-indigo-300">
                      {log.requiredTier}
                    </span>
                    <span className="text-emerald-500/70 truncate max-w-[150px]" title={log.cryptographicSignature}>
                      sig:{log.cryptographicSignature.slice(0, 12)}...
                    </span>
                 </div>
              </div>
            ))}
          </div>
        </div>

        {/* Right Col: Audit Detail & Voting Breakdown */}
        <div className="bg-[#050805] border border-white/10 rounded-lg p-4 font-mono text-xs flex flex-col h-full">
           {selectedAuditLog ? (
             <div className="space-y-4">
                <div className="border-b border-white/10 pb-3">
                   <h3 className="text-emerald-400 font-bold uppercase mb-1">Audit Record Details</h3>
                   <div className="text-[10px] text-gray-500">ID: {selectedAuditLog.id}</div>
                </div>

                <div className="grid grid-cols-2 gap-3 text-[11px]">
                   <div>
                     <div className="text-gray-500 font-bold mb-0.5">Session</div>
                     <div className="text-gray-300">{selectedAuditLog.sessionId}</div>
                   </div>
                   <div>
                     <div className="text-gray-500 font-bold mb-0.5">Target</div>
                     <div className="text-gray-300 truncate">{selectedAuditLog.targetApp}</div>
                   </div>
                </div>

                {/* 3-of-5 Guardian Votes */}
                <div>
                   <h4 className="text-gray-400 font-bold border-b border-white/5 pb-1 mb-2 mt-2 flex items-center justify-between">
                     <span>Guardian Mesh Votes</span>
                     <span className={selectedAuditLog.guardianConsensus.verdict === 'APPROVE' ? 'text-emerald-400' : 'text-red-400'}>
                       {selectedAuditLog.guardianConsensus.consensusScore * 5}/5 {selectedAuditLog.guardianConsensus.verdict}
                     </span>
                   </h4>
                   <div className="space-y-1.5 max-h-[160px] overflow-y-auto pr-1">
                     {selectedAuditLog.guardianConsensus.votes.map((vote, idx) => (
                       <div key={idx} className="bg-[#020305] p-2 rounded border border-white/5 flex items-center justify-between">
                          <div className="flex items-center space-x-2">
                             <Cpu className={`w-3.5 h-3.5 ${vote.vote === 'APPROVE' ? 'text-emerald-400' : 'text-red-400'}`} />
                             <span className="text-gray-300 text-[10px] truncate max-w-[100px]">{vote.modelName}</span>
                          </div>
                          <div className="flex items-center space-x-3 text-[10px]">
                            <span className="text-cyan-400">{vote.latencyMs}ms</span>
                            <span className={vote.vote === 'APPROVE' ? 'text-emerald-400 font-bold' : 'text-red-400 font-bold'}>
                              {vote.vote}
                            </span>
                          </div>
                       </div>
                     ))}
                   </div>
                </div>
                
                {/* Cryptographic Signature */}
                <div className="bg-emerald-950/20 border border-emerald-500/20 rounded p-2 mt-auto">
                   <div className="text-[10px] text-emerald-400 font-bold mb-1 flex items-center space-x-1">
                      <Lock className="w-3 h-3" />
                      <span>Cryptographic Signature (SHA-256)</span>
                   </div>
                   <div className="text-[9px] text-gray-400 break-all bg-black/40 p-1.5 rounded font-mono">
                     {selectedAuditLog.cryptographicSignature}
                   </div>
                </div>

             </div>
           ) : (
             <div className="flex flex-col items-center justify-center h-full text-gray-500 space-y-3">
               <FileText className="w-8 h-8 opacity-20" />
               <p className="text-center px-4">Select an audit log from the ledger to view full cryptographic signature and 5-model voting breakdown.</p>
             </div>
           )}
        </div>
      </div>

    </div>
  );
};
