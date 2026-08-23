import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ZeroTrustTelemetry } from '../types';
import { zeroTrustIdentityEngine } from '../utils/zeroTrustIdentityEngine';
import { playSoundEffect } from '../utils/soundEffects';
import { ShieldAlert, Fingerprint, Lock, ShieldCheck, Key, RefreshCw, Smartphone, AlertTriangle } from 'lucide-react';

interface BiometricSecurityGatePanelProps {
  telemetry: ZeroTrustTelemetry;
  soundEnabled: boolean;
}

export const BiometricSecurityGatePanel: React.FC<BiometricSecurityGatePanelProps> = ({
  telemetry,
  soundEnabled,
}) => {
  const [isScanning, setIsScanning] = useState(false);
  const [scanProgress, setScanProgress] = useState(0);

  const triggerVerification = async () => {
    if (isScanning || telemetry.hardwareKeyStatus === 'VERIFIED') return;
    
    playSoundEffect('click', soundEnabled);
    setIsScanning(true);
    setScanProgress(0);
    
    // Request hardware key touch in the engine
    zeroTrustIdentityEngine.requestHardwareKeyVerification();

    // Scan progress animation loop
    const interval = setInterval(() => {
      setScanProgress((prev) => {
        if (prev >= 100) {
          clearInterval(interval);
          return 100;
        }
        return prev + 5;
      });
    }, 70);

    // After 1.5s, simulate complete
    setTimeout(() => {
      clearInterval(interval);
      zeroTrustIdentityEngine.verifyHardwareKeyTouch();
      setIsScanning(false);
      setScanProgress(100);
      playSoundEffect('confirm', soundEnabled);
    }, 1500);
  };

  const triggerReset = () => {
    playSoundEffect('click', soundEnabled);
    zeroTrustIdentityEngine.resetIdentityMesh();
    setScanProgress(0);
  };

  const isGuest = telemetry.activeRole === 'GUEST';

  return (
    <motion.div
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -15 }}
      transition={{ type: 'spring', stiffness: 200, damping: 25 }}
      className="bg-[#050508]/95 border border-amber-500/30 rounded-xl p-6 shadow-[0_0_40px_rgba(245,158,11,0.12)] backdrop-blur-2xl relative overflow-hidden max-w-2xl mx-auto text-center"
    >
      {/* Dynamic Security Indicator Ring */}
      <div className="absolute top-0 left-0 right-0 h-[3px] bg-gradient-to-r from-transparent via-amber-500 to-transparent opacity-70" />
      
      <div className="space-y-6">
        {/* Shield Icon Header */}
        <div className="flex flex-col items-center justify-center space-y-2">
          <div className="relative">
            <motion.div
              animate={{ 
                scale: isScanning ? [1, 1.1, 1] : 1,
                borderColor: isScanning ? ['rgba(245,158,11,0.3)', 'rgba(245,158,11,0.8)', 'rgba(245,158,11,0.3)'] : 'rgba(245,158,11,0.3)'
              }}
              transition={{ repeat: Infinity, duration: 1.5 }}
              className="w-16 h-16 rounded-full border-2 flex items-center justify-center bg-amber-950/20 text-amber-500 shadow-[0_0_20px_rgba(245,158,11,0.2)]"
            >
              {telemetry.hardwareKeyStatus === 'VERIFIED' ? (
                <ShieldCheck className="w-8 h-8 text-emerald-400 animate-bounce" />
              ) : (
                <ShieldAlert className="w-8 h-8 text-amber-500 animate-pulse" />
              )}
            </motion.div>
            
            {telemetry.hardwareKeyStatus === 'VERIFIED' && (
              <span className="absolute bottom-0 right-0 w-4 h-4 bg-emerald-500 border-2 border-[#050508] rounded-full" />
            )}
          </div>
          <div>
            <span className="text-[9px] font-mono font-bold tracking-[0.25em] text-amber-500 uppercase">
              BIOMETRIC ELEVATION GATED WORKSPACE
            </span>
            <h2 className="text-lg font-serif italic text-white mt-1">
              {isGuest ? 'Zero-Trust Guest Sandbox Session' : 'Security Clearance Confirmed'}
            </h2>
          </div>
        </div>

        {/* Informative Risk Banner */}
        <div className="bg-amber-950/20 border border-amber-500/20 rounded-lg p-3 text-left space-y-1.5 font-sans">
          <div className="flex items-center space-x-2 text-amber-400">
            <AlertTriangle className="w-4 h-4" />
            <span className="text-xs font-mono font-bold uppercase tracking-wider">CONTEXTUAL RISK ANOMALY</span>
          </div>
          <p className="text-[11px] text-gray-300 leading-relaxed">
            {isGuest 
              ? `Your session role has been downgraded to GUEST because of an IP/location delta. Active administrative panels (Swarm topolgy, OS Actuators, and Cron brokers) are locked until WebAuthn touch confirmation succeeds.` 
              : `Biometric authentication verified at ${telemetry.lastVerifiedTimestamp || 'just now'}. Sandbox boundaries elevated to active USER role. All microkernel administrative channels open.`
            }
          </p>
          <div className="grid grid-cols-2 gap-2 text-[10px] font-mono pt-1.5 border-t border-white/5 mt-1.5 text-gray-400">
            <div>Risk Score: <strong className="text-amber-400">{telemetry.riskProfile.score}/100</strong></div>
            <div>Anomaly Status: <strong className="text-amber-400">{telemetry.riskProfile.anomalyDetected ? 'DETECTED' : 'CLEARED'}</strong></div>
            <div>Source IP: <strong className="text-white">{telemetry.riskProfile.ipAddress}</strong></div>
            <div>Location Bounds: <strong className="text-white">{telemetry.riskProfile.location}</strong></div>
          </div>
        </div>

        {/* Interactive Biometric Button */}
        <div className="flex flex-col items-center justify-center space-y-3">
          <AnimatePresence mode="wait">
            {isGuest ? (
              <motion.button
                key="btn-verify"
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={triggerVerification}
                className={`w-full max-w-sm px-6 py-3.5 rounded-lg border font-mono font-bold text-xs flex items-center justify-center space-x-2.5 transition-all shadow-lg ${
                  isScanning 
                    ? 'bg-amber-950/40 border-amber-500/60 text-amber-300 cursor-not-allowed'
                    : 'bg-gradient-to-r from-amber-600/20 to-amber-700/20 border-amber-500/50 text-amber-400 hover:border-amber-400 hover:text-white hover:from-amber-600/30 hover:to-amber-700/30 shadow-[0_0_15px_rgba(245,158,11,0.15)]'
                }`}
                disabled={isScanning}
              >
                {isScanning ? (
                  <RefreshCw className="w-4 h-4 animate-spin text-amber-400" />
                ) : (
                  <Fingerprint className="w-4 h-4 text-amber-400" />
                )}
                <span>
                  {isScanning 
                    ? `BIOMETRIC RING SCANNING (${scanProgress}%)` 
                    : telemetry.hardwareKeyStatus === 'AWAITING_TOUCH' 
                      ? 'TOUCH TO ATTEST ENCLAVE NOW' 
                      : 'INITIATE WEBAUTHN PASSKEY ATTESTATION'
                  }
                </span>
              </motion.button>
            ) : (
              <motion.div
                key="verified-box"
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                className="w-full flex flex-col items-center space-y-3"
              >
                <div className="bg-emerald-950/40 border border-emerald-500/40 text-emerald-300 rounded-lg py-2.5 px-6 font-mono font-bold text-xs flex items-center space-x-2">
                  <ShieldCheck className="w-4 h-4" />
                  <span>ROLE ELEVATED: SYSTEM BOUNDARIES VERIFIED SECURE</span>
                </div>
                <button
                  onClick={triggerReset}
                  className="text-[10px] font-mono text-gray-400 hover:text-white flex items-center space-x-1 hover:underline mt-1"
                >
                  <Lock className="w-3 h-3" />
                  <span>Manually Trigger Session Lockout</span>
                </button>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </motion.div>
  );
};
