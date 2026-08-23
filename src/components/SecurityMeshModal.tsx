import React, { useState, useEffect } from 'react';
import { CognitiveState } from '../types';
import { ShieldAlert, CheckCircle2, XCircle, Key, Lock, Fingerprint, RefreshCw, Eye, EyeOff } from 'lucide-react';
import { playSoundEffect } from '../utils/soundEffects';
import { securityPinManager, StoredPinInfo } from '../utils/securityPinManager';

interface SecurityMeshModalProps {
  state: CognitiveState;
  onAuthorize: (pin: string) => void;
  onDeny: () => void;
  soundEnabled?: boolean;
}

export const SecurityMeshModal: React.FC<SecurityMeshModalProps> = ({ 
  state, 
  onAuthorize, 
  onDeny,
  soundEnabled = true 
}) => {
  const [pinInput, setPinInput] = useState('');
  const [pinError, setPinError] = useState(false);
  const [isVerifying, setIsVerifying] = useState(false);
  const [pinInfo, setPinInfo] = useState<StoredPinInfo | null>(null);

  // Custom PIN Management state
  const [showPinSettings, setShowPinSettings] = useState(false);
  const [currentPin, setCurrentPin] = useState('');
  const [newPin, setNewPin] = useState('');
  const [pinUpdateMessage, setPinUpdateMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const security = state.securityStatus;
  const isTier3 = security.tier === 'TIER_3_CRITICAL_ADMIN';

  useEffect(() => {
    loadPinInfo();
  }, []);

  const loadPinInfo = async () => {
    const info = await securityPinManager.getStoredPinInfo();
    setPinInfo(info);
  };

  const handleAdminAuth = async () => {
    if (!isTier3) {
      onAuthorize("0000");
      return;
    }

    setIsVerifying(true);
    setPinError(false);

    try {
      const isValid = await securityPinManager.verifyPin(pinInput);
      if (isValid) {
        playSoundEffect('confirm', soundEnabled);
        onAuthorize(pinInput);
      } else {
        setPinError(true);
        playSoundEffect('unauthorized_access', soundEnabled);
      }
    } catch (e) {
      setPinError(true);
      playSoundEffect('unauthorized_access', soundEnabled);
    } finally {
      setIsVerifying(false);
    }
  };

  const handleUpdatePin = async () => {
    setPinUpdateMessage(null);
    const res = await securityPinManager.updatePin(currentPin, newPin);
    if (res.success) {
      setPinUpdateMessage({ type: 'success', text: 'PIN successfully re-encrypted with new SHA-256 salt!' });
      setCurrentPin('');
      setNewPin('');
      await loadPinInfo();
      playSoundEffect('confirm', soundEnabled);
    } else {
      setPinUpdateMessage({ type: 'error', text: res.error || 'Failed to update PIN.' });
      playSoundEffect('unauthorized_access', soundEnabled);
    }
  };

  const handleResetPin = async () => {
    await securityPinManager.resetToDefault();
    setPinUpdateMessage({ type: 'success', text: 'Reset to factory salted SHA-256 hash (Default PIN: 1138).' });
    await loadPinInfo();
    playSoundEffect('confirm', soundEnabled);
  };

  const handleDeny = () => {
    playSoundEffect('deny', soundEnabled);
    onDeny();
  };

  return (
    <div className="fixed inset-0 bg-[#050508]/85 backdrop-blur-md z-50 flex items-center justify-center p-4 animate-in fade-in duration-200">
      <div className={`w-full max-w-lg bg-[#0a0a0f] border rounded-md shadow-2xl flex flex-col overflow-hidden text-gray-200 font-sans ${
        isTier3 ? 'border-red-500/80 shadow-[0_0_35px_rgba(239,68,68,0.35)]' : 'border-amber-500/80 shadow-[0_0_35px_rgba(245,158,11,0.35)]'
      }`}>
        {/* WinUI 3 ContentDialog Fixed Header */}
        <div className="px-6 py-4 bg-[#0d0d14] border-b border-white/10 flex items-center justify-between shrink-0">
          <div className="flex items-center space-x-3">
            <div className={`p-2.5 rounded-sm border ${
              isTier3 ? 'bg-red-950/80 text-red-400 border-red-500/50' : 'bg-amber-950/80 text-amber-400 border-amber-500/50'
            }`}>
              <ShieldAlert className="w-6 h-6 animate-pulse" />
            </div>
            <div>
              <div className="flex items-center space-x-2">
                <span className={`text-[10px] font-mono font-bold uppercase px-2 py-0.5 rounded-sm border ${
                  isTier3 ? 'bg-red-950 text-red-300 border-red-500' : 'bg-amber-950 text-amber-300 border-amber-500'
                }`}>
                  {security.tier.replace(/_/g, ' ')}
                </span>
                <span className="text-[10px] font-mono text-gray-400">OPA POLICY GATED</span>
              </div>
              <h3 className="text-base font-serif text-white tracking-tight italic mt-1">
                {isTier3 ? 'CRITICAL ADMIN ACTION APPROVAL' : 'VOICE CONFIRMATION REQUIRED'}
              </h3>
            </div>
          </div>
          <button
            onClick={handleDeny}
            aria-label="Close Security Mesh Authorization Dialog"
            className="p-1.5 rounded bg-white/5 hover:bg-white/10 text-gray-400 hover:text-white transition-all border border-white/10 focus-visible:ring-2 focus-visible:ring-red-400 focus-visible:outline-none"
          >
            <XCircle className="w-5 h-5" />
          </button>
        </div>

        {/* WinUI 3 Scrollable Body */}
        <div className="p-6 max-h-[60vh] overflow-y-auto space-y-4 font-mono text-xs">
          <div className="bg-[#050508] p-3.5 rounded-sm border border-white/10 space-y-1.5">
            <span className="text-gray-400 font-bold block text-[11px] uppercase tracking-wider">JARVIS Confirmation Prompt:</span>
            <p className="text-gray-200 text-sm leading-relaxed">{security.confirmationPrompt || 'Please confirm authorization to proceed with this operation.'}</p>
          </div>

          {security.policyReason && (
            <div className="bg-[#050508] p-3 rounded-sm border border-cyan-500/30 text-[11px] text-gray-300 space-y-1">
              <span className="text-cyan-400 font-bold block uppercase tracking-wider">Security Audit Policy Rule:</span>
              <p>{security.policyReason}</p>
            </div>
          )}

          {/* Tier 3 Salted SHA-256 PIN Authorization */}
          {isTier3 && (
            <div className="bg-red-950/30 p-3.5 rounded-sm border border-red-500/40 space-y-3">
              <div className="flex items-center justify-between text-red-300 font-bold">
                <span className="flex items-center space-x-1.5">
                  <Fingerprint className="w-4 h-4 text-red-400" />
                  <span>Administrative PIN Authorization</span>
                </span>
                <span className="text-[10px] px-2 py-0.5 rounded bg-red-950 text-red-300 border border-red-500/60 font-mono">
                  SHA-256 ENCRYPTED
                </span>
              </div>

              {/* Salt & Hash Cryptographic Signature Badge */}
              {pinInfo && (
                <div className="p-2 bg-black/60 rounded border border-red-500/30 text-[10px] text-gray-400 font-mono space-y-1">
                  <div className="flex justify-between">
                    <span>Algorithm:</span>
                    <span className="text-red-300 font-bold">{pinInfo.algorithm}</span>
                  </div>
                  <div className="flex justify-between truncate">
                    <span>Active Salt:</span>
                    <span className="text-cyan-300 font-bold truncate max-w-[200px]">{pinInfo.saltHex}</span>
                  </div>
                  <div className="flex justify-between truncate">
                    <span>Stored Hash:</span>
                    <span className="text-amber-300 font-bold truncate max-w-[200px]">{pinInfo.hashHex.slice(0, 16)}...</span>
                  </div>
                </div>
              )}

              <div className="space-y-1">
                <input
                  type="password"
                  value={pinInput}
                  onChange={(e) => setPinInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') handleAdminAuth();
                  }}
                  placeholder="Enter 4-digit PIN (Default: 1138)..."
                  maxLength={10}
                  autoFocus
                  disabled={isVerifying}
                  className="w-full bg-[#050508] border border-red-500/50 rounded-sm px-3 py-2 text-center text-lg tracking-widest text-white font-bold outline-none focus:ring-2 focus:ring-red-400"
                />
                {pinError && (
                  <p className="text-red-400 text-[10px] font-bold text-center">
                    Invalid Security PIN! SHA-256 Hash mismatch against active salt.
                  </p>
                )}
              </div>

              {/* PIN Management Drawer Toggle */}
              <div className="pt-2 border-t border-red-500/20 flex items-center justify-between text-[11px]">
                <button
                  type="button"
                  onClick={() => setShowPinSettings(!showPinSettings)}
                  className="text-cyan-400 hover:text-cyan-300 flex items-center space-x-1 underline"
                >
                  <Key className="w-3 h-3 mr-1" />
                  <span>{showPinSettings ? 'Hide Security PIN Key Management' : 'Change Security PIN / Salt'}</span>
                </button>

                <button
                  type="button"
                  onClick={handleResetPin}
                  className="text-gray-400 hover:text-gray-200 text-[10px]"
                >
                  Reset Default Hash
                </button>
              </div>

              {/* PIN Settings Panel */}
              {showPinSettings && (
                <div className="p-3 bg-black/80 rounded border border-cyan-500/40 space-y-2 mt-2">
                  <span className="font-bold text-cyan-300 block text-[10px] uppercase">Re-encrypt Custom Security PIN</span>
                  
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
                    <p className={`text-[10px] font-bold ${pinUpdateMessage.type === 'success' ? 'text-emerald-400' : 'text-red-400'}`}>
                      {pinUpdateMessage.text}
                    </p>
                  )}

                  <button
                    type="button"
                    onClick={handleUpdatePin}
                    className="w-full py-1.5 bg-cyan-950 hover:bg-cyan-900 border border-cyan-500/50 text-cyan-300 font-bold rounded text-xs transition-all"
                  >
                    Re-Salt &amp; Save SHA-256 Hash
                  </button>
                </div>
              )}
            </div>
          )}
        </div>

        {/* WinUI 3 ContentDialog Standard Bottom Action Bar */}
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
            onClick={handleAdminAuth}
            disabled={isVerifying}
            className={`px-5 py-2 font-bold rounded-sm shadow-lg transition-all focus-visible:ring-2 focus-visible:outline-none flex items-center space-x-2 ${
              isTier3
                ? 'bg-red-600 hover:bg-red-500 text-white focus-visible:ring-red-400'
                : 'bg-amber-500 hover:bg-amber-400 text-black focus-visible:ring-amber-300'
            }`}
          >
            {isVerifying && <RefreshCw className="w-3.5 h-3.5 animate-spin" />}
            <span>{isTier3 ? 'SHA-256 Verify & Authorize' : 'Authorize & Execute'}</span>
          </button>
        </div>
      </div>
    </div>
  );
};

