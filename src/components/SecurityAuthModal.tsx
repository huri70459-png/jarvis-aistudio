import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { ShieldAlert, ShieldCheck, X } from 'lucide-react';
import { useJarvisStore } from '../stores/jarvisStore';
import { playSoundEffect } from '../utils/soundEffects';
import { BiometricScanReticle } from './BiometricScanReticle';

export interface PendingSecurityAuthPayload {
  authRequestId?: string;
  tool?: string;
  command?: string;
  tier?: string;
}

const BIOMETRIC_SCAN_DURATION_MS = 2000;

function formatTierLabel(tier?: string): string {
  if (!tier) return 'TIER 3';
  const upper = tier.toUpperCase();
  if (upper.includes('TIER_3') || upper.includes('TIER 3')) return 'TIER 3';
  if (upper.includes('TIER_2') || upper.includes('TIER 2')) return 'TIER 2';
  if (upper.includes('TIER_1') || upper.includes('TIER 1')) return 'TIER 1';
  return upper.replace(/_/g, ' ');
}

export const SecurityAuthModal: React.FC = () => {
  const isSecurityMeshOpen = useJarvisStore((s) => s.isSecurityMeshOpen);
  const pendingSecurityAuth = useJarvisStore(
    (s) => s.pendingSecurityAuth as PendingSecurityAuthPayload | null
  );
  const setSecurityMeshOpen = useJarvisStore((s) => s.setSecurityMeshOpen);
  const setPendingSecurityAuth = useJarvisStore((s) => s.setPendingSecurityAuth);
  const addExecutionLog = useJarvisStore((s) => s.addExecutionLog);

  const [scanState, setScanState] = useState<'idle' | 'scanning' | 'verified'>('idle');
  const [scanProgress, setScanProgress] = useState<number>(0);

  const scanTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const progressTimerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const clearTimers = (): void => {
    if (scanTimerRef.current) clearTimeout(scanTimerRef.current);
    if (progressTimerRef.current) clearInterval(progressTimerRef.current);
    scanTimerRef.current = null;
    progressTimerRef.current = null;
  };

  useEffect(() => {
    if (!isSecurityMeshOpen) {
      clearTimers();
      setScanState('idle');
      setScanProgress(0);
    }
    return clearTimers;
  }, [isSecurityMeshOpen]);

  if (!isSecurityMeshOpen) return null;

  const toolName = (pendingSecurityAuth?.tool || 'OS_ACTUATOR').toUpperCase();
  const tierLabel = formatTierLabel(pendingSecurityAuth?.tier);
  const commandDetail =
    pendingSecurityAuth?.command || 'Zero-Trust enclave biometric attestation check';
  const requestId = pendingSecurityAuth?.authRequestId || 'ZT-LOCAL-GATE';

  const handleDeny = (): void => {
    clearTimers();
    playSoundEffect('deny', true);
    addExecutionLog({
      timestamp: new Date().toLocaleTimeString(),
      source: 'SECURITY',
      message: `ACCESS DENIED: ${tierLabel} clearance rejected for ${toolName} (${requestId}).`,
      type: 'error',
    });
    setPendingSecurityAuth(null);
    setSecurityMeshOpen(false);
  };

  const handleAuthorize = (): void => {
    if (scanState !== 'idle') return;
    setScanState('scanning');
    setScanProgress(0);
    playSoundEffect('guardian_voting', true);

    const startedAt = Date.now();
    progressTimerRef.current = setInterval(() => {
      const pct = Math.min(100, Math.round(((Date.now() - startedAt) / BIOMETRIC_SCAN_DURATION_MS) * 100));
      setScanProgress(pct);
    }, 40);

    scanTimerRef.current = setTimeout(() => {
      clearTimers();
      setScanProgress(100);
      setScanState('verified');
      playSoundEffect('confirm', true);
      addExecutionLog({
        timestamp: new Date().toLocaleTimeString(),
        source: 'SECURITY',
        message: `ACCESS AUTHORIZED: ${tierLabel} biometric clearance approved for ${toolName} (${requestId}).`,
        type: 'success',
      });
      setPendingSecurityAuth(null);
      setSecurityMeshOpen(false);
    }, BIOMETRIC_SCAN_DURATION_MS);
  };

  return (
    <AnimatePresence>
      <motion.div
        key="security-auth-backdrop"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.2 }}
        className="fixed inset-0 z-[70] flex items-center justify-center bg-black/80 p-4 backdrop-blur-2xl"
        role="dialog"
        aria-modal="true"
        aria-labelledby="security-auth-title"
      >
        <motion.div
          initial={{ opacity: 0, scale: 0.96, y: 10 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.96, y: 10 }}
          transition={{ duration: 0.25, ease: 'circOut' }}
          className="relative w-full max-w-lg overflow-hidden rounded-xl border bg-[#070a12]/95 text-slate-100 shadow-2xl"
          style={{
            borderColor: 'var(--jarvis-primary)',
            boxShadow: '0 0 42px -12px var(--jarvis-glow)',
          }}
        >
          <div className="flex items-start justify-between border-b border-white/10 px-6 py-5">
            <div className="flex items-center gap-3.5">
              <div
                className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg border bg-black/50"
                style={{ borderColor: 'var(--jarvis-primary)', color: 'var(--jarvis-primary)' }}
              >
                {scanState === 'verified' ? <ShieldCheck className="h-5 w-5" /> : <ShieldAlert className="h-5 w-5" />}
              </div>
              <div className="min-w-0">
                <p className="font-mono text-xs text-slate-400 tabular-nums">
                  Zero-Trust Security Gate · Request {requestId}
                </p>
                <h2 id="security-auth-title" className="mt-1 font-mono text-sm font-semibold tracking-wide text-white">
                  {tierLabel} CLEARANCE REQUIRED FOR: {toolName}
                </h2>
              </div>
            </div>
            <button
              type="button"
              onClick={handleDeny}
              disabled={scanState === 'scanning'}
              aria-label="Close security modal"
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg text-slate-400 transition-colors hover:bg-white/10 hover:text-white disabled:opacity-40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--jarvis-primary)]"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <div className="space-y-5 px-6 py-6">
            <div className="rounded-lg border border-white/10 bg-black/50 p-4">
              <div className="flex items-center justify-between font-mono text-xs text-slate-400">
                <span>Target Operation</span>
                <span style={{ color: 'var(--jarvis-primary)' }}>{toolName}</span>
              </div>
              <p className="mt-2 break-words font-mono text-xs leading-relaxed text-slate-200">{commandDetail}</p>
            </div>

            <BiometricScanReticle scanState={scanState} scanProgress={scanProgress} tierLabel={tierLabel} />
          </div>

          <div className="flex items-center justify-end gap-3 border-t border-white/10 bg-black/40 px-6 py-4">
            <button
              type="button"
              onClick={handleDeny}
              disabled={scanState === 'scanning'}
              className="min-h-[40px] whitespace-nowrap rounded-lg border border-rose-500/40 bg-rose-950/30 px-5 py-2 font-mono text-xs font-semibold tracking-wider text-rose-200 transition-colors hover:bg-rose-900/50 disabled:opacity-40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-400"
            >
              DENY
            </button>
            <button
              type="button"
              onClick={handleAuthorize}
              disabled={scanState !== 'idle'}
              className="min-h-[40px] whitespace-nowrap rounded-lg border px-5 py-2 font-mono text-xs font-semibold tracking-wider text-black transition-opacity hover:opacity-90 disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
              style={{
                backgroundColor: 'var(--jarvis-primary)',
                borderColor: 'var(--jarvis-primary)',
                boxShadow: '0 0 18px -4px var(--jarvis-glow)',
              }}
            >
              {scanState === 'scanning' ? `SCANNING ${scanProgress}%` : 'AUTHORIZE'}
            </button>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
};
