import React, { useState, useEffect } from 'react';
import { ShieldCheck, Fingerprint, MapPin, AlertOctagon, Lock, Key, Activity, UserX } from 'lucide-react';
import { ZeroTrustTelemetry, JarvisSettings, RbacRole } from '../types';
import { zeroTrustIdentityEngine } from '../utils/zeroTrustIdentityEngine';
import { playSoundEffect } from '../utils/soundEffects';

interface ZeroTrustIdentityPanelProps {
  settings?: JarvisSettings;
  soundEnabled?: boolean;
  onClose?: () => void;
}

export const ZeroTrustIdentityPanel: React.FC<ZeroTrustIdentityPanelProps> = ({
  settings,
  soundEnabled = true,
  onClose,
}) => {
  const [telemetry, setTelemetry] = useState<ZeroTrustTelemetry>(zeroTrustIdentityEngine.getTelemetry());
  const [isElevating, setIsElevating] = useState(false);

  useEffect(() => {
    const unsub = zeroTrustIdentityEngine.subscribe((t) => setTelemetry(t));
    return unsub;
  }, []);

  const handleElevate = async (role: RbacRole) => {
    if (isElevating) return;
    setIsElevating(true);
    playSoundEffect('click', soundEnabled);
    try {
      const success = await zeroTrustIdentityEngine.elevateRole(role);
      if (success) {
        playSoundEffect('confirm', soundEnabled);
      } else {
        playSoundEffect('error', soundEnabled);
      }
    } catch (e) {
      playSoundEffect('error', soundEnabled);
    } finally {
      setIsElevating(false);
    }
  };

  const handleSimulateAnomaly = () => {
    playSoundEffect('security_alert', soundEnabled);
    zeroTrustIdentityEngine.simulateContextualAnomaly('203.0.113.42', 'Unknown location via Proxy');
  };

  const handleReset = () => {
    playSoundEffect('click', soundEnabled);
    zeroTrustIdentityEngine.resetRiskProfile();
  };

  const getHardwareKeyColor = () => {
    switch(telemetry.hardwareKeyStatus) {
      case 'VERIFIED': return 'text-emerald-400 border-emerald-500/50 bg-emerald-950/30';
      case 'AWAITING_TOUCH': return 'text-cyan-400 border-cyan-500/50 bg-cyan-950/30 animate-pulse';
      case 'REJECTED': return 'text-red-400 border-red-500/50 bg-red-950/30';
      default: return 'text-gray-400 border-gray-500/30';
    }
  };

  const getRiskColor = () => {
    switch(telemetry.riskProfile.level) {
      case 'LOW': return 'text-emerald-400';
      case 'MEDIUM': return 'text-amber-400';
      case 'HIGH': return 'text-orange-500';
      case 'CRITICAL': return 'text-rose-500';
      default: return 'text-gray-400';
    }
  };

  return (
    <div className="bg-[#080c12]/95 border border-blue-500/30 rounded-xl p-5 shadow-2xl backdrop-blur-md relative overflow-hidden text-gray-200">
      <div className="absolute top-0 right-0 w-80 h-80 bg-blue-500/5 rounded-full blur-3xl pointer-events-none" />

      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 border-b border-blue-500/20 pb-4 mb-5 relative z-10">
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 rounded-lg bg-blue-950/80 border border-blue-500/40 flex items-center justify-center shadow-[0_0_15px_rgba(59,130,246,0.2)]">
            <Lock className={`w-5 h-5 text-blue-400 ${telemetry.riskProfile.anomalyDetected ? 'text-rose-500 animate-pulse' : ''}`} />
          </div>
          <div>
            <div className="flex items-center space-x-2">
              <h2 className="text-base font-bold tracking-wider text-white font-mono uppercase">
                MVP 15: Zero-Trust Identity
              </h2>
              <span className="px-2 py-0.5 rounded text-[10px] font-mono bg-blue-950 border border-blue-500/50 text-blue-300">
                RBAC Mesh
              </span>
            </div>
            <p className="text-xs text-gray-400 mt-0.5 font-mono">
              Hardware Biometrics & Contextual Risk Scoring
            </p>
          </div>
        </div>
        
        {telemetry.riskProfile.anomalyDetected ? (
           <button
             onClick={handleReset}
             className="px-3 py-1.5 rounded bg-rose-950 hover:bg-rose-900 border border-rose-500/40 text-rose-300 text-xs font-mono transition-all"
           >
             Clear Security Lock
           </button>
        ) : (
           <button
             onClick={handleSimulateAnomaly}
             className="px-3 py-1.5 rounded bg-[#0a0a0f] hover:bg-gray-800 border border-white/10 text-gray-400 hover:text-rose-400 text-xs font-mono transition-all"
           >
             Simulate IP Anomaly
           </button>
        )}
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 relative z-10 mb-5">
        <div className="bg-[#050805] border border-blue-500/20 rounded-lg p-3">
          <div className="flex items-center justify-between text-gray-400 text-xs font-mono mb-1">
            <span>Active Role</span>
            <ShieldCheck className="w-3.5 h-3.5 text-blue-400" />
          </div>
          <div className="text-sm font-bold font-mono text-blue-300">
            {telemetry.activeRole}
          </div>
          <div className="text-[10px] text-gray-500 font-mono mt-1 truncate">
            Session: {telemetry.activeSessionId.slice(0, 15)}...
          </div>
        </div>

        <div className={`border rounded-lg p-3 flex flex-col justify-between ${getHardwareKeyColor()}`}>
          <div className="flex items-center justify-between text-xs font-mono mb-1 opacity-80">
            <span>Passkey Status</span>
            <Fingerprint className={`w-3.5 h-3.5 ${telemetry.hardwareKeyStatus === 'AWAITING_TOUCH' ? 'animate-bounce' : ''}`} />
          </div>
          <div className="text-sm font-bold font-mono truncate">
            {telemetry.hardwareKeyStatus.replace('_', ' ')}
          </div>
          <div className="text-[10px] font-mono mt-1 opacity-60">
            {telemetry.lastVerifiedTimestamp ? new Date(telemetry.lastVerifiedTimestamp).toLocaleTimeString() : 'No recent auth'}
          </div>
        </div>

        <div className={`bg-[#050805] border border-blue-500/20 rounded-lg p-3 ${telemetry.riskProfile.anomalyDetected ? 'border-rose-500/50 bg-rose-950/20' : ''}`}>
          <div className="flex items-center justify-between text-gray-400 text-xs font-mono mb-1">
            <span>Risk Score</span>
            <Activity className={`w-3.5 h-3.5 ${getRiskColor()}`} />
          </div>
          <div className={`text-xl font-bold font-mono ${getRiskColor()}`}>
            {telemetry.riskProfile.score}/100
          </div>
          <div className={`text-[10px] font-mono mt-1 font-bold ${getRiskColor()}`}>
            LEVEL: {telemetry.riskProfile.level}
          </div>
        </div>

        <div className="bg-[#050805] border border-blue-500/20 rounded-lg p-3">
          <div className="flex items-center justify-between text-gray-400 text-xs font-mono mb-1">
            <span>Context Loc.</span>
            <MapPin className="w-3.5 h-3.5 text-blue-400" />
          </div>
          <div className="text-xs font-bold font-mono text-blue-300 line-clamp-1" title={telemetry.riskProfile.ipAddress}>
            {telemetry.riskProfile.ipAddress}
          </div>
          <div className="text-[9px] text-gray-500 font-mono mt-1 line-clamp-1" title={telemetry.riskProfile.location}>
            {telemetry.riskProfile.location}
          </div>
        </div>
      </div>

      <div className="bg-[#050805] border border-white/10 rounded-lg p-4 font-mono text-xs relative z-10 flex flex-col space-y-3">
        <div className="flex items-center justify-between border-b border-white/10 pb-2 mb-1">
          <span className="font-bold text-gray-300 uppercase text-[10px]">RBAC Role Elevation</span>
        </div>
        
        {telemetry.riskProfile.anomalyDetected && (
          <div className="flex items-start space-x-2 bg-rose-950/30 border border-rose-500/30 rounded p-3 text-rose-200 mb-2">
             <AlertOctagon className="w-4 h-4 mt-0.5 flex-shrink-0" />
             <div>
                <div className="font-bold">Security Lockdown Active</div>
                <div className="text-[10px] text-rose-300 mt-1">{telemetry.riskProfile.anomalyReason}</div>
             </div>
          </div>
        )}

        <div className="flex space-x-2">
           <button
             onClick={() => handleElevate('USER')}
             disabled={isElevating || telemetry.activeRole === 'USER' || telemetry.riskProfile.anomalyDetected}
             className="flex-1 bg-black/40 border border-blue-500/30 rounded px-3 py-2 text-blue-200 hover:bg-blue-900/50 disabled:opacity-50 transition-colors flex items-center justify-center space-x-2"
           >
             <UserX className="w-3.5 h-3.5" />
             <span>Verify USER</span>
           </button>
           <button
             onClick={() => handleElevate('ADMIN')}
             disabled={isElevating || telemetry.activeRole === 'ADMIN' || telemetry.riskProfile.anomalyDetected}
             className="flex-1 bg-blue-900/40 border border-blue-500/50 rounded px-3 py-2 text-blue-100 hover:bg-blue-800/60 disabled:opacity-50 transition-colors flex items-center justify-center space-x-2"
           >
             <ShieldCheck className="w-3.5 h-3.5" />
             <span>Verify ADMIN</span>
           </button>
           <button
             onClick={() => handleElevate('SYSTEM_OWNER')}
             disabled={isElevating || telemetry.activeRole === 'SYSTEM_OWNER' || telemetry.riskProfile.anomalyDetected}
             className="flex-1 bg-indigo-900/40 border border-indigo-500/50 rounded px-3 py-2 text-indigo-100 hover:bg-indigo-800/60 disabled:opacity-50 transition-colors flex items-center justify-center space-x-2"
           >
             <Key className="w-3.5 h-3.5" />
             <span>Verify OWNER</span>
           </button>
        </div>
      </div>
    </div>
  );
};
