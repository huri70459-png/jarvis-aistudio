import React, { useState, useEffect } from 'react';
import { CognitiveState } from '../types';
import { ShieldAlert, XCircle, Key, Fingerprint, RefreshCw, ShieldCheck } from 'lucide-react';
import { playSoundEffect } from '../utils/soundEffects';
import {
  verifyPin,
  setupSecurityPins,
  fetchAuthStatus,
  changeServerPin,
  normalizeAuthTier,
  AuthStatusResponse,
} from '../utils/securityPinManager';

interface SecurityMeshModalProps {
  state: CognitiveState;
  onAuthorize: (token: string) => void;
  onDeny: () => void;
  soundEnabled?: boolean;
}

export const SecurityMeshModal: React.FC<SecurityMeshModalProps> = ({
  state,
  onAuthorize,
  onDeny,
  soundEnabled = true,
}) => {
  const [pin, setPin] = useState('');
  const [setupConfirmPin, setSetupConfirmPin] = useState('');
  const [error, setError] = useState('');
  const [isVerifying, setIsVerifying] = useState(false);
  const [authStatus, setAuthStatus] = useState<AuthStatusResponse | null>(null);
  const [statusLoading, setStatusLoading] = useState(true);

  // Optional server-side PIN rotation when unlocked & authenticated
  const [showPinSettings, setShowPinSettings] = useState(false);
  const [currentPin, setCurrentPin] = useState('');
  const [newPin, setNewPin] = useState('');
  const [pinUpdateMessage, setPinUpdateMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const security = state.securityStatus;
  const requiredTier = normalizeAuthTier(security.tier);
  const isTier3 = requiredTier === 'TIER_3';
  const needsSetup = Boolean(authStatus?.needsSetup);

  useEffect(() => {
    let active = true;
    fetchAuthStatus()
      .then((status) => {
        if (active) setAuthStatus(status);
      })
      .catch(() => {
        if (active) setAuthStatus(null);
      })
      .finally(() => {
        if (active) setStatusLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const handleSetupClaim = async () => {
    setError('');
    const trimmed = pin.trim();
    if (trimmed.length < 4) {
      setError('Admin PIN must be at least 4 characters.');
      return;
    }
    if (trimmed !== setupConfirmPin.trim()) {
      setError('PIN confirmation does not match.');
      return;
    }

    setIsVerifying(true);
    try {
      const { result, error: setupError } = await setupSecurityPins(trimmed);
      if (result?.token) {
        playSoundEffect('confirm', soundEnabled);
        onAuthorize(result.token);
      } else {
        setError(setupError || 'Failed to initialize server PIN.');
        playSoundEffect('unauthorized_access', soundEnabled);
      }
    } finally {
      setIsVerifying(false);
    }
  };

  const handleVerify = async () => {
    if (needsSetup) {
      await handleSetupClaim();
      return;
    }

    setError('');
    if (!pin.trim()) {
      setError('Enter your server security PIN.');
      return;
    }

    setIsVerifying(true);
    try {
      const result = await verifyPin(pin.trim(), requiredTier);
      if (result?.token) {
        playSoundEffect('confirm', soundEnabled);
        onAuthorize(result.token);
      } else {
        setError('Invalid PIN');
        playSoundEffect('unauthorized_access', soundEnabled);
      }
    } catch {
      setError('Invalid PIN');
      playSoundEffect('unauthorized_access', soundEnabled);
    } finally {
      setIsVerifying(false);
    }
  };

  const handleUpdatePin = async () => {
    setPinUpdateMessage(null);
    const res = await changeServerPin(currentPin.trim(), newPin.trim());
    if (res.success) {
      setPinUpdateMessage({ type: 'success', text: 'Server PIN rotated with fresh scrypt salt.' });
      setCurrentPin('');
      setNewPin('');
      playSoundEffect('confirm', soundEnabled);
    } else {
      setPinUpdateMessage({ type: 'error', text: res.error || 'Failed to update server PIN.' });
      playSoundEffect('unauthorized_access', soundEnabled);
    }
  };

  const handleDeny = () => {
    playSoundEffect('deny', soundEnabled);
    onDeny();
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="security-mesh-dialog-title"
      className="fixed inset-0 bg-[#050508]/85 backdrop-blur-md z-50 flex items-center justify-center p-4 animate-in fade-in duration-200"
    >
      <div
        className={`w-full max-w-lg bg-[#0a0a0f] border rounded-md shadow-2xl flex flex-col overflow-hidden text-gray-200 font-sans ${
          isTier3
            ? 'border-red-500/80 shadow-[0_0_35px_rgba(239,68,68,0.35)]'
            : 'border-amber-500/80 shadow-[0_0_35px_rgba(245,158,11,0.35)]'
        }`}
      >
        {/* Header */}
        <div className="px-6 py-4 bg-[#0d0d14] border-b border-white/10 flex items-center justify-between shrink-0">
          <div className="flex items-center space-x-3">
            <div
              className={`p-2.5 rounded-sm border ${
                isTier3
                  ? 'bg-red-950/80 text-red-400 border-red-500/50'
                  : 'bg-amber-950/80 text-amber-400 border-amber-500/50'
              }`}
              aria-hidden="true"
            >
              <ShieldAlert className="w-6 h-6 animate-pulse" aria-hidden="true" />
            </div>
            <div>
              <div className="flex items-center space-x-2">
                <span
                  className={`text-[10px] font-mono font-bold uppercase px-2 py-0.5 rounded-sm border ${
                    isTier3
                      ? 'bg-red-950 text-red-300 border-red-500'
                      : 'bg-amber-950 text-amber-300 border-amber-500'
                  }`}
                >
                  {security.tier.replace(/_/g, ' ')}
                </span>
                <span className="text-[10px] font-mono text-gray-400">SERVER-VERIFIED GATE</span>
              </div>
              <h3 id="security-mesh-dialog-title" className="text-base font-serif text-white tracking-tight italic mt-1">
                {needsSetup
                  ? 'INITIALIZE SERVER SECURITY PIN'
                  : isTier3
                  ? 'CRITICAL ADMIN ACTION APPROVAL'
                  : 'TIER 2 AUTHORIZATION REQUIRED'}
              </h3>
            </div>
          </div>
          <button
            type="button"
            onClick={handleDeny}
            aria-label="Close Security Mesh Authorization Dialog"
            className="p-1.5 rounded bg-white/5 hover:bg-white/10 text-gray-400 hover:text-white transition-all border border-white/10 focus-visible:ring-2 focus-visible:ring-red-400 focus-visible:outline-none"
          >
            <XCircle className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>

        {/* Body */}
        <div className="p-6 max-h-[60vh] overflow-y-auto space-y-4 font-mono text-xs">
          <div className="bg-[#050508] p-3.5 rounded-sm border border-white/10 space-y-1.5">
            <span className="text-gray-400 font-bold block text-[11px] uppercase tracking-wider">
              JARVIS Confirmation Prompt:
            </span>
            <p className="text-gray-200 text-sm leading-relaxed">
              {security.confirmationPrompt || 'Please authenticate with the server to authorize this privileged operation.'}
            </p>
          </div>

          {security.policyReason && (
            <div className="bg-[#050508] p-3 rounded-sm border border-cyan-500/30 text-[11px] text-gray-300 space-y-1">
              <span className="text-cyan-400 font-bold block uppercase tracking-wider">Security Audit Policy Rule:</span>
              <p>{security.policyReason}</p>
            </div>
          )}

          {/* Server-Side PIN Verification / First-Run Setup */}
          <div
            className={`p-3.5 rounded-sm border space-y-3 ${
              isTier3 ? 'bg-red-950/30 border-red-500/40' : 'bg-amber-950/20 border-amber-500/40'
            }`}
          >
            <div className="flex items-center justify-between font-bold">
              <span className={`flex items-center space-x-1.5 ${isTier3 ? 'text-red-300' : 'text-amber-300'}`}>
                <Fingerprint className="w-4 h-4" aria-hidden="true" />
                <span>
                  {needsSetup
                    ? 'First-Run Admin PIN Setup'
                    : `${requiredTier.replace('_', ' ')} Server PIN Verification`}
                </span>
              </span>
              <span className="text-[10px] px-2 py-0.5 rounded bg-black/50 text-gray-300 border border-white/15 font-mono">
                SERVER SCRYPT + BEARER
              </span>
            </div>

            {statusLoading ? (
              <p className="text-gray-400 text-[11px]">Checking server security gate status...</p>
            ) : needsSetup ? (
              <div className="space-y-2.5">
                <p className="text-[11px] text-gray-300 font-sans leading-relaxed">
                  No server passcode is configured yet. Choose an admin PIN below to initialize the server security gate (or set <code className="text-cyan-300">JARVIS_TIER3_PIN</code> in Secrets).
                </p>
                <input
                  type="password"
                  aria-label="Choose Admin PIN"
                  value={pin}
                  onChange={(e) => setPin(e.target.value)}
                  placeholder="Choose new admin PIN (min 4 chars)..."
                  maxLength={64}
                  autoFocus
                  disabled={isVerifying}
                  className="w-full bg-[#050508] border border-red-500/50 rounded-sm px-3 py-2 text-center text-base tracking-widest text-white font-bold outline-none focus:ring-2 focus:ring-red-400"
                />
                <input
                  type="password"
                  aria-label="Confirm Admin PIN"
                  value={setupConfirmPin}
                  onChange={(e) => setSetupConfirmPin(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') handleVerify();
                  }}
                  placeholder="Confirm admin PIN..."
                  maxLength={64}
                  disabled={isVerifying}
                  className="w-full bg-[#050508] border border-red-500/50 rounded-sm px-3 py-2 text-center text-base tracking-widest text-white font-bold outline-none focus:ring-2 focus:ring-red-400"
                />
              </div>
            ) : (
              <div className="space-y-1.5">
                <input
                  type="password"
                  aria-label="Server Security PIN"
                  value={pin}
                  onChange={(e) => setPin(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') handleVerify();
                  }}
                  placeholder="Enter server security PIN..."
                  maxLength={64}
                  autoFocus
                  disabled={isVerifying}
                  className={`w-full bg-[#050508] border rounded-sm px-3 py-2 text-center text-lg tracking-widest text-white font-bold outline-none focus:ring-2 ${
                    isTier3
                      ? 'border-red-500/50 focus:ring-red-400'
                      : 'border-amber-500/50 focus:ring-amber-400'
                  }`}
                />
                <p className="text-[10px] text-gray-400 text-center">
                  Verified exclusively on the server. Issues a 30-minute in-memory Bearer token.
                </p>
              </div>
            )}

            {error && (
              <p role="alert" aria-live="assertive" className="text-red-400 text-[11px] font-bold text-center">
                {error}
              </p>
            )}

            {/* Server-side PIN rotation toggle (only when not env-locked and already initialized with active session) */}
            {!needsSetup && authStatus?.session?.tier === 'TIER_3' && !authStatus?.envLocked?.TIER_3 && (
              <div className="pt-2 border-t border-white/10">
                <button
                  type="button"
                  onClick={() => setShowPinSettings(!showPinSettings)}
                  className="text-cyan-400 hover:text-cyan-300 flex items-center space-x-1 underline text-[11px]"
                >
                  <Key className="w-3 h-3 mr-1" aria-hidden="true" />
                  <span>{showPinSettings ? 'Hide Server PIN Rotation' : 'Rotate Server Security PIN'}</span>
                </button>

                {showPinSettings && (
                  <div className="p-3 bg-black/80 rounded border border-cyan-500/40 space-y-2 mt-2">
                    <span className="font-bold text-cyan-300 block text-[10px] uppercase">
                      Rotate Server-Side Scrypt PIN
                    </span>
                    <div className="grid grid-cols-2 gap-2">
                      <div>
                        <label className="text-[10px] text-gray-400 block mb-1">Current PIN:</label>
                        <input
                          type="password"
                          value={currentPin}
                          onChange={(e) => setCurrentPin(e.target.value)}
                          placeholder="Current PIN..."
                          className="w-full bg-black border border-white/20 rounded px-2 py-1 text-white text-xs outline-none focus:border-cyan-400"
                        />
                      </div>
                      <div>
                        <label className="text-[10px] text-gray-400 block mb-1">New PIN:</label>
                        <input
                          type="password"
                          value={newPin}
                          onChange={(e) => setNewPin(e.target.value)}
                          placeholder="New PIN..."
                          className="w-full bg-black border border-white/20 rounded px-2 py-1 text-white text-xs outline-none focus:border-cyan-400"
                        />
                      </div>
                    </div>

                    {pinUpdateMessage && (
                      <p
                        className={`text-[10px] font-bold ${
                          pinUpdateMessage.type === 'success' ? 'text-emerald-400' : 'text-red-400'
                        }`}
                      >
                        {pinUpdateMessage.text}
                      </p>
                    )}

                    <button
                      type="button"
                      onClick={handleUpdatePin}
                      className="w-full py-1.5 bg-cyan-950 hover:bg-cyan-900 border border-cyan-500/50 text-cyan-300 font-bold rounded text-xs transition-all"
                    >
                      Save New Server PIN
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Footer Actions */}
        <div className="px-6 py-3 bg-[#0d0d14] border-t border-white/10 flex items-center justify-end space-x-3 shrink-0 font-mono text-xs">
          <button
            type="button"
            onClick={handleDeny}
            className="px-4 py-2 bg-white/5 hover:bg-white/10 text-gray-300 font-semibold rounded-sm transition-all border border-white/10 focus-visible:ring-2 focus-visible:ring-gray-400 focus-visible:outline-none"
          >
            Deny &amp; Abort
          </button>
          <button
            type="button"
            onClick={handleVerify}
            disabled={isVerifying || statusLoading}
            className={`px-5 py-2 font-bold rounded-sm shadow-lg transition-all focus-visible:ring-2 focus-visible:outline-none flex items-center space-x-2 ${
              isTier3
                ? 'bg-red-600 hover:bg-red-500 text-white focus-visible:ring-red-400'
                : 'bg-amber-500 hover:bg-amber-400 text-black focus-visible:ring-amber-300'
            }`}
          >
            {isVerifying ? (
              <RefreshCw className="w-3.5 h-3.5 animate-spin" aria-hidden="true" />
            ) : (
              <ShieldCheck className="w-3.5 h-3.5" aria-hidden="true" />
            )}
            <span>
              {needsSetup
                ? 'Set PIN & Authorize'
                : isTier3
                ? 'Verify PIN & Authorize'
                : 'Authenticate & Execute'}
            </span>
          </button>
        </div>
      </div>
    </div>
  );
};
