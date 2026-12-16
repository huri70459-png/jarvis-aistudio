import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { ShieldAlert, ShieldCheck, X, RefreshCw } from 'lucide-react';
import { useJarvisStore } from '../stores/jarvisStore';
import { playSoundEffect } from '../utils/soundEffects';
import { BiometricScanReticle } from './BiometricScanReticle';
import {
  verifyPin,
  setupSecurityPins,
  fetchAuthStatus,
  getAuthToken,
  hasInMemoryClearance,
  normalizeAuthTier,
} from '../utils/securityPinManager';

export interface PendingSecurityAuthPayload {
  authRequestId?: string;
  tool?: string;
  command?: string;
  tier?: string;
}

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
  const [pin, setPin] = useState('');
  const [confirmPin, setConfirmPin] = useState('');
  const [needsSetup, setNeedsSetup] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!isSecurityMeshOpen) {
      setScanState('idle');
      setScanProgress(0);
      setPin('');
      setConfirmPin('');
      setError('');
      return;
    }

    let active = true;
    fetchAuthStatus()
      .then((status) => {
        if (active) setNeedsSetup(status.needsSetup);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [isSecurityMeshOpen]);

  if (!isSecurityMeshOpen) return null;

  const toolName = (pendingSecurityAuth?.tool || 'OS_ACTUATOR').toUpperCase();
  const tierLabel = formatTierLabel(pendingSecurityAuth?.tier);
  const requiredTier = normalizeAuthTier(pendingSecurityAuth?.tier);
  const commandDetail =
    pendingSecurityAuth?.command || 'Zero-Trust enclave server attestation check';
  const requestId = pendingSecurityAuth?.authRequestId || 'ZT-LOCAL-GATE';
  const hasExistingSession = !needsSetup && hasInMemoryClearance(requiredTier);

  const sendAuthDecision = async (token: string | null, denied: boolean): Promise<void> => {
    if (!pendingSecurityAuth?.authRequestId) return;
    await fetch('/api/telemetry', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      body: JSON.stringify({
        type: 'AUTH_RESPONSE',
        authRequestId: pendingSecurityAuth.authRequestId,
        denied,
      }),
    }).catch(() => {});
  };

  const handleDeny = (): void => {
    playSoundEffect('deny', true);
    void sendAuthDecision(null, true);
    addExecutionLog({
      timestamp: new Date().toLocaleTimeString(),
      source: 'SECURITY',
      message: `ACCESS DENIED: ${tierLabel} clearance rejected for ${toolName} (${requestId}).`,
      type: 'error',
    });
    setPendingSecurityAuth(null);
    setSecurityMeshOpen(false);
  };

  const handleAuthorize = async (): Promise<void> => {
    if (scanState === 'scanning') return;
    setError('');

    let activeToken = hasExistingSession ? getAuthToken() : null;

    if (!activeToken) {
      const trimmed = pin.trim();
      if (trimmed.length < 4) {
        setError('Enter a valid security PIN (minimum 4 characters).');
        return;
      }
      if (needsSetup && trimmed !== confirmPin.trim()) {
        setError('PIN confirmation does not match.');
        return;
      }

      setScanState('scanning');
      setScanProgress(45);
      playSoundEffect('guardian_voting', true);

      if (needsSetup) {
        const { result, error: setupErr } = await setupSecurityPins(trimmed);
        if (!result?.token) {
          setScanState('idle');
          setScanProgress(0);
          setError(setupErr || 'Failed to initialize server PIN.');
          playSoundEffect('unauthorized_access', true);
          return;
        }
        activeToken = result.token;
      } else {
        const result = await verifyPin(trimmed, requiredTier);
        if (!result?.token) {
          setScanState('idle');
          setScanProgress(0);
          setError('Invalid PIN');
          playSoundEffect('unauthorized_access', true);
          return;
        }
        activeToken = result.token;
      }
    } else {
      setScanState('scanning');
      setScanProgress(60);
      playSoundEffect('guardian_voting', true);
    }

    await sendAuthDecision(activeToken, false);
    setScanProgress(100);
    setScanState('verified');
    playSoundEffect('confirm', true);
    addExecutionLog({
      timestamp: new Date().toLocaleTimeString(),
      source: 'SECURITY',
      message: `ACCESS AUTHORIZED: Server-verified ${tierLabel} Bearer token approved ${toolName} (${requestId}).`,
      type: 'success',
    });
    setPendingSecurityAuth(null);
    setSecurityMeshOpen(false);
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
                aria-hidden="true"
              >
                {scanState === 'verified' ? (
                  <ShieldCheck className="h-5 w-5" aria-hidden="true" />
                ) : (
                  <ShieldAlert className="h-5 w-5" aria-hidden="true" />
                )}
              </div>
              <div className="min-w-0">
                <p className="font-mono text-xs text-slate-400 tabular-nums">
                  Server Security Gate · Request {requestId}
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
              <X className="h-4 w-4" aria-hidden="true" />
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

            {!hasExistingSession && (
              <div className="space-y-2 rounded-lg border border-white/10 bg-black/40 p-4 font-mono text-xs">
                <label className="block text-[11px] text-slate-300">
                  {needsSetup ? 'Initialize Server Admin PIN:' : `Enter ${tierLabel} Server PIN:`}
                </label>
                <input
                  type="password"
                  aria-label="Security PIN"
                  value={pin}
                  onChange={(e) => setPin(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') void handleAuthorize();
                  }}
                  placeholder={needsSetup ? 'Choose admin PIN (min 4 chars)...' : 'Enter server PIN...'}
                  className="w-full rounded border border-white/20 bg-black px-3 py-2 text-center tracking-widest text-white outline-none focus:border-[var(--jarvis-primary)]"
                />
                {needsSetup && (
                  <input
                    type="password"
                    aria-label="Confirm Security PIN"
                    value={confirmPin}
                    onChange={(e) => setConfirmPin(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') void handleAuthorize();
                    }}
                    placeholder="Confirm admin PIN..."
                    className="w-full rounded border border-white/20 bg-black px-3 py-2 text-center tracking-widest text-white outline-none focus:border-[var(--jarvis-primary)]"
                  />
                )}
                {error && (
                  <p role="alert" aria-live="assertive" className="text-center text-[11px] font-semibold text-rose-400">
                    {error}
                  </p>
                )}
              </div>
            )}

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
              onClick={() => void handleAuthorize()}
              disabled={scanState === 'scanning'}
              className="min-h-[40px] inline-flex items-center gap-2 whitespace-nowrap rounded-lg border px-5 py-2 font-mono text-xs font-semibold tracking-wider text-black transition-opacity hover:opacity-90 disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
              style={{
                backgroundColor: 'var(--jarvis-primary)',
                borderColor: 'var(--jarvis-primary)',
                boxShadow: '0 0 18px -4px var(--jarvis-glow)',
              }}
            >
              {scanState === 'scanning' && <RefreshCw className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />}
              <span>{scanState === 'scanning' ? `VERIFYING ${scanProgress}%` : 'AUTHORIZE'}</span>
            </button>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
};
