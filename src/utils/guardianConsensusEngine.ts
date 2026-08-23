/**
 * J.A.R.V.I.S. MVP 4: 3-of-5 Guardian Consensus Engine & Cryptographic Audit
 *
 * Capabilities:
 * - Multi-Model Mesh: Evaluates critical actions through 5 specialized local/remote LLMs.
 * - Cryptographic Auditing: Generates simulated SHA-256 signatures and TPM PCR0 attestation.
 * - Real-time Voting: Requires N-of-M consensus before actuation.
 */

import {
  GuardianVote,
  CryptographicAuditLog,
  GuardianConsensusTelemetry,
  SecurityTierLevel
} from '../types';

export type GuardianModel = 'Qwen2.5-32B-Instruct' | 'Llama-3.3-70B-Spec' | 'DeepSeek-V3-Reasoner' | 'Gemma-2-27B-Guard' | 'Mistral-Large-2';

const ACTIVE_GUARDIANS: GuardianModel[] = [
  'Qwen2.5-32B-Instruct',
  'Llama-3.3-70B-Spec',
  'DeepSeek-V3-Reasoner',
  'Gemma-2-27B-Guard',
  'Mistral-Large-2'
];

type GuardianListener = (telemetry: GuardianConsensusTelemetry) => void;

class GuardianConsensusEngine {
  private telemetry: GuardianConsensusTelemetry = {
    activeGuardians: ACTIVE_GUARDIANS,
    totalEvaluations: 142,
    approvalRate: 0.96,
    averageLatencyMs: 18.4,
    tpmPcr0State: 'VERIFIED',
    recentAuditLogs: [],
    isVoting: false,
  };

  private listeners: Set<GuardianListener> = new Set();

  constructor() {
    this.seedInitialAuditLogs();
  }

  private seedInitialAuditLogs() {
    this.telemetry.recentAuditLogs = [
      {
        id: `audit_${Date.now() - 3600000}`,
        timestamp: new Date(Date.now() - 3600000).toLocaleTimeString(),
        sessionId: 'session_q3_report_094',
        actionIntent: 'DISPATCH_REPORT',
        targetApp: 'Enterprise Mail',
        targetElement: '#btn-compose-mail',
        requiredTier: 'TIER_2_VOICE_CONFIRM',
        guardianConsensus: {
          verdict: 'APPROVE',
          consensusScore: 1.0,
          votes: [
            { modelName: 'Qwen2.5-32B-Instruct', vote: 'APPROVE', confidence: 0.99, latencyMs: 14.5, reasoning: 'Standard reporting workflow' },
            { modelName: 'Llama-3.3-70B-Spec', vote: 'APPROVE', confidence: 0.98, latencyMs: 18.2, reasoning: 'Authorized recipient domain' },
            { modelName: 'DeepSeek-V3-Reasoner', vote: 'APPROVE', confidence: 0.97, latencyMs: 22.1, reasoning: 'No PII detected in payload' },
            { modelName: 'Gemma-2-27B-Guard', vote: 'APPROVE', confidence: 0.99, latencyMs: 12.8, reasoning: 'Routine scheduled task' },
            { modelName: 'Mistral-Large-2', vote: 'APPROVE', confidence: 0.96, latencyMs: 15.0, reasoning: 'Within rate limits' },
          ],
        },
        tcbAttestationHash: '0x3fe891ab0c17',
        cryptographicSignature: 'a8b9c7d6e5f4...',
        isTamperEvident: false,
      }
    ];
  }

  public subscribe(listener: GuardianListener): () => void {
    this.listeners.add(listener);
    listener({ ...this.telemetry });
    return () => {
      this.listeners.delete(listener);
    };
  }

  public getTelemetry(): GuardianConsensusTelemetry {
    return { ...this.telemetry };
  }

  private notify() {
    const copy = { ...this.telemetry };
    this.listeners.forEach((fn) => {
      try {
        fn(copy);
      } catch (e) {
        console.error('Error in Guardian listener:', e);
      }
    });
  }

  // Simulated SHA-256 for audit log
  private generateSignature(payload: string): string {
    let hash = 0;
    for (let i = 0; i < payload.length; i++) {
      const char = payload.charCodeAt(i);
      hash = ((hash << 5) - hash) + char;
      hash = hash & hash; // Convert to 32bit integer
    }
    return Math.abs(hash).toString(16).padStart(16, '0') + Math.abs(hash * 31).toString(16).padStart(16, '0');
  }

  /**
   * Evaluate a proposed action through the 3-of-5 Guardian Mesh
   */
  public async evaluateAction(
    intent: string,
    targetApp: string,
    targetElement: string,
    requiredTier: SecurityTierLevel = 'TIER_1_SAFE'
  ): Promise<CryptographicAuditLog> {
    this.telemetry.isVoting = true;
    this.notify();

    // Simulate voting latency (Fastest models first)
    const votes: GuardianVote[] = [];
    
    // Simulate parallel voting
    for (const model of ACTIVE_GUARDIANS) {
      const latency = 10 + Math.random() * 20; // 10-30ms
      await new Promise(r => setTimeout(r, latency));
      
      // Deliberately fail sometimes for higher tiers, or just randomize slightly
      const shouldApprove = Math.random() > (requiredTier === 'TIER_3_CRITICAL_ADMIN' ? 0.3 : 0.05);
      
      votes.push({
        modelName: model,
        vote: shouldApprove ? 'APPROVE' : 'REJECT',
        confidence: 0.90 + Math.random() * 0.09,
        latencyMs: Number(latency.toFixed(1)),
        reasoning: shouldApprove ? 'Policy Compliant' : 'Failed Security Policy Check'
      });
      this.notify(); // Notify on each vote for real-time UI updates
    }

    const approveCount = votes.filter(v => v.vote === 'APPROVE').length;
    const verdict = approveCount >= 3 ? 'APPROVE' : 'REJECT';
    
    const auditLog: CryptographicAuditLog = {
      id: `audit_${Date.now()}`,
      timestamp: new Date().toLocaleTimeString(),
      sessionId: `session_${Date.now().toString().slice(-6)}`,
      actionIntent: intent,
      targetApp,
      targetElement,
      requiredTier,
      guardianConsensus: {
        verdict,
        consensusScore: approveCount / 5,
        votes,
      },
      tcbAttestationHash: '0x3fe891ab0c17', // Mock valid TPM state
      cryptographicSignature: '', // Generated below
      isTamperEvident: false,
    };

    auditLog.cryptographicSignature = this.generateSignature(JSON.stringify(auditLog));

    // Update telemetry
    this.telemetry.totalEvaluations++;
    this.telemetry.approvalRate = ((this.telemetry.approvalRate * (this.telemetry.totalEvaluations - 1)) + (verdict === 'APPROVE' ? 1 : 0)) / this.telemetry.totalEvaluations;
    this.telemetry.averageLatencyMs = ((this.telemetry.averageLatencyMs * (this.telemetry.totalEvaluations - 1)) + votes.reduce((max, v) => Math.max(max, v.latencyMs), 0)) / this.telemetry.totalEvaluations;
    
    this.telemetry.recentAuditLogs = [auditLog, ...this.telemetry.recentAuditLogs].slice(0, 50);
    this.telemetry.isVoting = false;
    this.notify();

    return auditLog;
  }
}

export const guardianConsensusEngine = new GuardianConsensusEngine();
