import { describe, it, expect, vi, beforeEach } from 'vitest';
import { guardianConsensusEngine } from '../utils/guardianConsensusEngine';

describe('GuardianConsensusEngine', () => {
  beforeEach(() => {
    // Reset or ensure baseline state if needed
  });

  it('should initialize with active guardians and default telemetry', () => {
    const telemetry = guardianConsensusEngine.getTelemetry();
    expect(telemetry.activeGuardians.length).toBe(5);
    expect(telemetry.tpmPcr0State).toBe('VERIFIED');
    expect(telemetry.recentAuditLogs.length).toBeGreaterThan(0);
  });

  it('should evaluate action and return an audit log', async () => {
    const intent = 'TEST_WORKFLOW';
    const targetApp = 'Test App';
    const targetElement = '#test-btn';
    
    // Simulate Tier 1 Safe action
    const auditLog = await guardianConsensusEngine.evaluateAction(intent, targetApp, targetElement, 'TIER_1_SAFE');
    
    expect(auditLog).toBeDefined();
    expect(auditLog.actionIntent).toBe(intent);
    expect(auditLog.targetApp).toBe(targetApp);
    expect(auditLog.targetElement).toBe(targetElement);
    expect(auditLog.requiredTier).toBe('TIER_1_SAFE');
    expect(auditLog.cryptographicSignature).toBeDefined();
    
    // Guardian Mesh Votes should be 5
    expect(auditLog.guardianConsensus.votes.length).toBe(5);
    expect(['APPROVE', 'REJECT']).toContain(auditLog.guardianConsensus.verdict);
  });

  it('should trigger telemetry listeners when evaluating', async () => {
    const listener = vi.fn();
    const unsubscribe = guardianConsensusEngine.subscribe(listener);

    await guardianConsensusEngine.evaluateAction('NOTIFY_TEST', 'App', 'Btn', 'TIER_1_SAFE');
    
    // Expect multiple calls due to simulated real-time voting updates
    expect(listener).toHaveBeenCalled();
    unsubscribe();
  });
});
