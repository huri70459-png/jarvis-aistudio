import React, { useState, useEffect } from 'react';
import { 
  ShieldCheck, 
  ShieldAlert, 
  Key, 
  Lock, 
  Fingerprint, 
  CheckCircle2, 
  XCircle, 
  Play, 
  Activity, 
  Cpu, 
  FileCode, 
  AlertTriangle,
  RefreshCw,
  Clock
} from 'lucide-react';
import { OpaGovernanceTelemetry, Tier3ApprovalToken } from '../types';
import { opaGovernanceEngine } from '../utils/opaGovernanceEngine';
import { playSoundEffect } from '../utils/soundEffects';

interface OpaWorkflowGovernancePanelProps {
  soundEnabled?: boolean;
}

export const OpaWorkflowGovernancePanel: React.FC<OpaWorkflowGovernancePanelProps> = ({ soundEnabled = true }) => {
  const [telemetry, setTelemetry] = useState<OpaGovernanceTelemetry>(opaGovernanceEngine.getTelemetry());
  const [testActionName, setTestActionName] = useState('os_kill_process');
  const [testPayloadJson, setTestPayloadJson] = useState('{\n  "pid": 4092,\n  "processName": "microvm_container",\n  "path": "/dev/kvm/vm_0"\n}');
  const [evalResult, setEvalResult] = useState<any>(null);

  useEffect(() => {
    const unsub = opaGovernanceEngine.subscribe((t) => setTelemetry(t));
    return unsub;
  }, []);

  const handleEvaluatePolicy = () => {
    playSoundEffect('click', soundEnabled);
    let parsedPayload = {};
    try {
      parsedPayload = JSON.parse(testPayloadJson);
    } catch {
      parsedPayload = { raw: testPayloadJson };
    }

    const result = opaGovernanceEngine.evaluateActionPolicy(testActionName, parsedPayload);
    setEvalResult(result);
    if (!result.allowed) {
      playSoundEffect('unauthorized_access', soundEnabled);
    } else {
      playSoundEffect('confirm', soundEnabled);
    }
  };

  const handleSignToken = (tokenId: string, signerType: 'BIOMETRIC_TOUCH' | 'ADMIN_PIN' | 'GUARDIAN_CONSENSUS') => {
    playSoundEffect('click', soundEnabled);
    const approved = opaGovernanceEngine.addSignatureToToken(tokenId, signerType);
    if (approved) {
      playSoundEffect('confirm', soundEnabled);
    }
  };

  const handleRejectToken = (tokenId: string) => {
    playSoundEffect('unauthorized_access', soundEnabled);
    opaGovernanceEngine.rejectToken(tokenId);
  };

  const handleCreateNewTestToken = () => {
    playSoundEffect('click', soundEnabled);
    opaGovernanceEngine.createTier3ApprovalToken(
      'System Actuator: Reboot MicroKernel Enclave',
      '/sys/kernel/security/tpm0'
    );
    playSoundEffect('confirm', soundEnabled);
  };

  return (
    <div className="bg-[#08050e]/95 border border-purple-500/30 rounded-xl p-5 shadow-2xl backdrop-blur-md relative overflow-hidden text-gray-200">
      <div className="absolute top-0 right-0 w-80 h-80 bg-purple-500/5 rounded-full blur-3xl pointer-events-none" />

      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 border-b border-purple-500/20 pb-4 mb-5 relative z-10">
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 rounded-lg bg-purple-950/80 border border-purple-500/40 flex items-center justify-center shadow-[0_0_15px_rgba(168,85,247,0.25)]">
            <ShieldCheck className="w-5 h-5 text-purple-400" />
          </div>
          <div>
            <div className="flex items-center space-x-2">
              <h2 className="text-base font-bold tracking-wider text-white font-mono uppercase">
                MVP 4: Secure Workflow Governance
              </h2>
              <span className="px-2 py-0.5 rounded text-[10px] font-mono bg-purple-950 border border-purple-500/50 text-purple-300">
                OPA + Multi-Sig
              </span>
            </div>
            <p className="text-xs text-gray-400 mt-0.5 font-mono">
              Policy-as-Code Hardening &amp; Hardware TPM 2.0 Multi-Sig Quorum Tokens
            </p>
          </div>
        </div>

        <div className="flex items-center space-x-2 font-mono text-xs">
          <button
            onClick={() => opaGovernanceEngine.togglePolicyEngineStatus('ENFORCING')}
            className={`px-3 py-1.5 rounded transition-all ${
              telemetry.policyEngineStatus === 'ENFORCING'
                ? 'bg-purple-950 text-purple-300 border border-purple-500/50 font-bold'
                : 'bg-black/30 text-gray-400 border border-white/5'
            }`}
          >
            Enforcing
          </button>
          <button
            onClick={() => opaGovernanceEngine.togglePolicyEngineStatus('DRY_RUN')}
            className={`px-3 py-1.5 rounded transition-all ${
              telemetry.policyEngineStatus === 'DRY_RUN'
                ? 'bg-amber-950 text-amber-300 border border-amber-500/50 font-bold'
                : 'bg-black/30 text-gray-400 border border-white/5'
            }`}
          >
            Dry Run
          </button>
        </div>
      </div>

      {/* Top Telemetry Metric Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 relative z-10 mb-5 font-mono text-xs">
        <div className="bg-[#050508] border border-purple-500/20 rounded-lg p-3">
          <div className="flex items-center justify-between text-gray-400 mb-1">
            <span>OPA Policy Mode</span>
            <ShieldCheck className="w-3.5 h-3.5 text-purple-400" />
          </div>
          <div className="text-sm font-bold text-purple-300 uppercase">
            {telemetry.policyEngineStatus}
          </div>
          <div className="text-[10px] text-gray-500 mt-1">
            4 Rego Rules Active
          </div>
        </div>

        <div className="bg-[#050508] border border-cyan-500/20 rounded-lg p-3">
          <div className="flex items-center justify-between text-gray-400 mb-1">
            <span>Hardware Root</span>
            <Cpu className="w-3.5 h-3.5 text-cyan-400" />
          </div>
          <div className="text-xs font-bold text-cyan-300 uppercase truncate" title={telemetry.hardwareTpmStatus}>
            TPM 2.0 PCR Attested
          </div>
          <div className="text-[10px] text-gray-500 mt-1">
            Hardware Signatures Verified
          </div>
        </div>

        <div className="bg-[#050508] border border-emerald-500/20 rounded-lg p-3">
          <div className="flex items-center justify-between text-gray-400 mb-1">
            <span>Total Policy Audits</span>
            <Activity className="w-3.5 h-3.5 text-emerald-400" />
          </div>
          <div className="text-xl font-bold text-emerald-300">
            {telemetry.totalEvaluations}
          </div>
          <div className="text-[10px] text-gray-500 mt-1">
            Action Checks Handled
          </div>
        </div>

        <div className="bg-[#050508] border border-rose-500/20 rounded-lg p-3">
          <div className="flex items-center justify-between text-gray-400 mb-1">
            <span>Blocked Violations</span>
            <ShieldAlert className="w-3.5 h-3.5 text-rose-400" />
          </div>
          <div className="text-xl font-bold text-rose-400">
            {telemetry.blockedViolationsCount}
          </div>
          <div className="text-[10px] text-gray-500 mt-1">
            Tier 3 Violations Stopped
          </div>
        </div>
      </div>

      {/* Main Grid: Policy Catalog & Multi-Sig Tokens */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-4 relative z-10">
        {/* Left Column: OPA Rego Policies List (6 cols) */}
        <div className="md:col-span-6 bg-[#050508] border border-white/10 rounded-lg p-4 font-mono text-xs flex flex-col space-y-3">
          <div className="flex items-center justify-between border-b border-white/10 pb-2">
            <span className="text-xs font-bold text-gray-200 uppercase">OPA Rego Security Policies</span>
            <span className="text-[10px] text-purple-400 bg-purple-950 px-1.5 py-0.5 rounded border border-purple-500/30">
              Policy-as-Code
            </span>
          </div>

          <div className="space-y-2.5 max-h-80 overflow-y-auto pr-1">
            {telemetry.activePolicies.map((policy) => (
              <div key={policy.id} className="bg-black/30 border border-white/10 rounded p-3 space-y-1.5">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-white">{policy.name}</span>
                  <span className={`px-1.5 py-0.5 rounded text-[9px] ${
                    policy.tierRequired === 'TIER_3_CRITICAL_ADMIN' ? 'bg-rose-950 text-rose-300 border border-rose-500/40' :
                    policy.tierRequired === 'TIER_2_VOICE_CONFIRM' ? 'bg-amber-950 text-amber-300 border border-amber-500/40' :
                    'bg-emerald-950 text-emerald-300 border border-emerald-500/40'
                  }`}>
                    {policy.tierRequired}
                  </span>
                </div>
                <div className="text-[10px] text-gray-400">Pattern: <code className="text-cyan-300">{policy.targetActionPattern}</code></div>
                <pre className="bg-black/60 p-2 rounded text-[9.5px] text-purple-200 overflow-x-auto border border-white/5 leading-relaxed">
                  {policy.regoPolicySnippet}
                </pre>
              </div>
            ))}
          </div>
        </div>

        {/* Right Column: Multi-Sig Quorum Approval Tokens (6 cols) */}
        <div className="md:col-span-6 bg-[#050508] border border-white/10 rounded-lg p-4 font-mono text-xs flex flex-col space-y-3">
          <div className="flex items-center justify-between border-b border-white/10 pb-2">
            <span className="text-xs font-bold text-gray-200 uppercase">Tier 3 Multi-Sig Quorum Tokens</span>
            <button
              onClick={handleCreateNewTestToken}
              className="text-[10px] text-purple-300 bg-purple-950 hover:bg-purple-900 px-2 py-0.5 rounded border border-purple-500/40 transition-colors"
            >
              + Trigger Tier 3 Token
            </button>
          </div>

          <div className="space-y-3 max-h-80 overflow-y-auto pr-1">
            {telemetry.pendingMultiSigTokens.map((token) => (
              <div key={token.tokenId} className={`border rounded p-3 space-y-2.5 ${
                token.status === 'APPROVED' ? 'bg-emerald-950/20 border-emerald-500/40' :
                token.status === 'REJECTED' ? 'bg-rose-950/20 border-rose-500/40' :
                'bg-amber-950/20 border-amber-500/40 shadow-[0_0_15px_rgba(245,158,11,0.15)]'
              }`}>
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-1.5">
                    <Key className="w-3.5 h-3.5 text-amber-400" />
                    <span className="font-bold text-white">{token.actionName}</span>
                  </div>
                  <span className={`px-2 py-0.5 rounded text-[9px] font-bold ${
                    token.status === 'APPROVED' ? 'bg-emerald-950 text-emerald-300 border border-emerald-500/50' :
                    token.status === 'REJECTED' ? 'bg-rose-950 text-rose-300 border border-rose-500/50' :
                    'bg-amber-950 text-amber-300 border border-amber-500/50 animate-pulse'
                  }`}>
                    {token.status} ({token.currentSignatures.length}/{token.requiredQuorum} Quorum)
                  </span>
                </div>

                <div className="text-[10px] text-gray-400 space-y-0.5">
                  <div>Resource: <code className="text-gray-200">{token.targetResource}</code></div>
                  <div className="truncate">Digest: <code className="text-cyan-400">{token.tpmAttestationDigest}</code></div>
                </div>

                {/* Signatures List */}
                <div className="space-y-1">
                  <span className="text-[9px] text-gray-400 uppercase font-bold">Active Signatures:</span>
                  <div className="space-y-1">
                    {token.currentSignatures.map((sig, idx) => (
                      <div key={idx} className="flex items-center justify-between bg-black/40 px-2 py-1 rounded text-[10px]">
                        <span className="text-purple-300 font-bold">{sig.signerType} ({sig.signerId})</span>
                        <span className="text-emerald-400 text-[9px]">✓ TPM 2.0 PCR Attested</span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Quorum Signing Buttons */}
                {token.status === 'PENDING' && (
                  <div className="flex items-center space-x-2 pt-1 border-t border-white/10">
                    <button
                      onClick={() => handleSignToken(token.tokenId, 'BIOMETRIC_TOUCH')}
                      className="flex-1 bg-cyan-950 hover:bg-cyan-900 border border-cyan-500/40 text-cyan-200 py-1.5 rounded flex items-center justify-center space-x-1 transition-all"
                    >
                      <Fingerprint className="w-3 h-3 text-cyan-400" />
                      <span>Sign: Biometric Touch</span>
                    </button>
                    <button
                      onClick={() => handleSignToken(token.tokenId, 'ADMIN_PIN')}
                      className="flex-1 bg-amber-950 hover:bg-amber-900 border border-amber-500/40 text-amber-200 py-1.5 rounded flex items-center justify-center space-x-1 transition-all"
                    >
                      <Lock className="w-3 h-3 text-amber-400" />
                      <span>Sign: Admin PIN</span>
                    </button>
                    <button
                      onClick={() => handleRejectToken(token.tokenId)}
                      className="px-2 py-1.5 bg-rose-950 hover:bg-rose-900 border border-rose-500/40 text-rose-300 rounded transition-all"
                    >
                      Reject
                    </button>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Bottom Interactive Policy Test Bench */}
      <div className="mt-5 bg-[#050508] border border-white/10 rounded-lg p-4 font-mono text-xs space-y-3 relative z-10">
        <span className="text-xs font-bold text-gray-200 uppercase block border-b border-white/10 pb-2">
          OPA Policy Evaluation Test Bench
        </span>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          <div>
            <label className="text-[10px] text-gray-400 block mb-1">Target Action Name</label>
            <input
              type="text"
              value={testActionName}
              onChange={(e) => setTestActionName(e.target.value)}
              className="w-full bg-black/60 border border-white/10 rounded px-3 py-1.5 text-gray-200 outline-none focus:border-purple-500"
            />
          </div>

          <div>
            <label className="text-[10px] text-gray-400 block mb-1">Action Input Payload (JSON)</label>
            <textarea
              rows={3}
              value={testPayloadJson}
              onChange={(e) => setTestPayloadJson(e.target.value)}
              className="w-full bg-black/60 border border-white/10 rounded p-2 text-purple-200 outline-none focus:border-purple-500"
            />
          </div>
        </div>

        <div className="flex justify-between items-center pt-2">
          <button
            onClick={handleEvaluatePolicy}
            className="bg-purple-950 border border-purple-500/50 hover:bg-purple-900 text-purple-200 px-4 py-2 rounded flex items-center space-x-2 transition-all shadow-md"
          >
            <Play className="w-3.5 h-3.5 text-purple-400 fill-purple-400" />
            <span>Evaluate Against OPA Rego Engine</span>
          </button>

          {evalResult && (
            <div className={`p-2 rounded border flex items-center space-x-2 ${
              evalResult.allowed ? 'bg-emerald-950/40 border-emerald-500/50 text-emerald-300' : 'bg-rose-950/40 border-rose-500/50 text-rose-300'
            }`}>
              {evalResult.allowed ? <CheckCircle2 className="w-4 h-4 text-emerald-400" /> : <XCircle className="w-4 h-4 text-rose-400" />}
              <div>
                <span className="font-bold">{evalResult.allowed ? 'PERMITTED' : 'BLOCKED'}</span> - {evalResult.tier} ({evalResult.reason})
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
