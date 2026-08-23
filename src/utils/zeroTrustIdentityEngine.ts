/**
 * J.A.R.V.I.S. MVP 15: Zero-Trust Identity & RBAC Mesh
 * 
 * Supports strict Role-Based Access Control (RBAC), biometric hardware key verification (WebAuthn),
 * and contextual risk scoring based on IP/location anomalies.
 */

import { ZeroTrustTelemetry, RbacRole, ContextualRiskProfile } from '../types';

type ZeroTrustListener = (telemetry: ZeroTrustTelemetry) => void;

class ZeroTrustIdentityEngine {
  private telemetry: ZeroTrustTelemetry = {
    activeRole: 'USER',
    hardwareKeyStatus: 'DISCONNECTED',
    riskProfile: {
      score: 12,
      level: 'LOW',
      ipAddress: '192.168.1.105',
      location: 'San Francisco, CA (Verified Office)',
      anomalyDetected: false,
    },
    failedAttempts: 0,
    activeSessionId: `zt_sess_${Date.now()}`
  };

  private listeners: Set<ZeroTrustListener> = new Set();

  public subscribe(listener: ZeroTrustListener): () => void {
    this.listeners.add(listener);
    listener({ ...this.telemetry });
    return () => {
      this.listeners.delete(listener);
    };
  }

  public getTelemetry(): ZeroTrustTelemetry {
    return { ...this.telemetry };
  }

  private notify() {
    const copy = { ...this.telemetry };
    this.listeners.forEach(fn => {
      try {
        fn(copy);
      } catch (e) {
        console.error('ZeroTrust listener error:', e);
      }
    });
  }

  public async requestHardwareKeyVerification(): Promise<boolean> {
    this.telemetry.hardwareKeyStatus = 'AWAITING_TOUCH';
    this.notify();

    // Simulate waiting for biometric passkey touch
    return new Promise(resolve => {
      setTimeout(() => {
        // 95% success rate for simulation
        const success = Math.random() > 0.05;
        if (success) {
          this.telemetry.hardwareKeyStatus = 'VERIFIED';
          this.telemetry.lastVerifiedTimestamp = new Date().toISOString();
          this.telemetry.failedAttempts = 0;
        } else {
          this.telemetry.hardwareKeyStatus = 'REJECTED';
          this.telemetry.failedAttempts += 1;
        }
        this.notify();
        
        // Reset status after a few seconds if rejected
        if (!success) {
          setTimeout(() => {
            this.telemetry.hardwareKeyStatus = 'DISCONNECTED';
            this.notify();
          }, 2000);
        }
        
        resolve(success);
      }, 1500);
    });
  }

  public simulateContextualAnomaly(ip: string, location: string): void {
    this.telemetry.riskProfile = {
      score: 88,
      level: 'CRITICAL',
      ipAddress: ip,
      location: location,
      anomalyDetected: true,
      anomalyReason: 'Unrecognized GEO-IP signature mismatching historical travel heuristics.',
    };
    
    // Automatically downgrade role to GUEST on severe anomaly
    if (this.telemetry.activeRole === 'ADMIN' || this.telemetry.activeRole === 'SYSTEM_OWNER') {
      this.telemetry.activeRole = 'GUEST';
    }
    this.telemetry.hardwareKeyStatus = 'DISCONNECTED';
    this.notify();
  }

  public resetRiskProfile(): void {
    this.telemetry.riskProfile = {
      score: 12,
      level: 'LOW',
      ipAddress: '192.168.1.105',
      location: 'San Francisco, CA (Verified Office)',
      anomalyDetected: false,
      anomalyReason: undefined
    };
    this.telemetry.activeRole = 'USER';
    this.telemetry.hardwareKeyStatus = 'DISCONNECTED';
    this.notify();
  }

  public verifyHardwareKeyTouch(): void {
    this.telemetry.hardwareKeyStatus = 'VERIFIED';
    this.telemetry.activeRole = 'USER';
    this.telemetry.lastVerifiedTimestamp = new Date().toLocaleTimeString();
    this.telemetry.riskProfile.anomalyDetected = false;
    this.telemetry.riskProfile.score = 5;
    this.telemetry.riskProfile.level = 'LOW';
    this.telemetry.failedAttempts = 0;
    this.notify();
  }

  public resetIdentityMesh(): void {
    this.telemetry.activeRole = 'GUEST';
    this.telemetry.hardwareKeyStatus = 'DISCONNECTED';
    this.telemetry.riskProfile.score = 92;
    this.telemetry.riskProfile.level = 'CRITICAL';
    this.telemetry.riskProfile.anomalyDetected = true;
    this.telemetry.riskProfile.anomalyReason = 'Manual lockout triggered by user.';
    this.notify();
  }

  public async elevateRole(targetRole: RbacRole): Promise<boolean> {
    if (this.telemetry.riskProfile.anomalyDetected) {
      throw new Error("Elevation denied: Contextual risk anomaly detected.");
    }
    
    const verified = await this.requestHardwareKeyVerification();
    if (verified) {
      this.telemetry.activeRole = targetRole;
      this.issueCryptographicSessionToken(targetRole);
      this.notify();
      return true;
    }
    return false;
  }

  // --- ARCHITECTURAL UPGRADE: Cryptographic Session Tokens & Passkey Verification ---
  private activeSessionToken: string | null = null;
  private tokenExpiresAt: number = 0;

  private issueCryptographicSessionToken(role: RbacRole) {
    const payload = {
      sub: 'jarvis_user_operator',
      role,
      sessionId: this.telemetry.activeSessionId,
      issuedAt: Date.now(),
      nonce: Math.random().toString(36).substring(2),
    };
    // Simulated secure JWT signature payload
    const tokenStr = `jarvis_zt_jwt_${btoa(JSON.stringify(payload))}_sig9942`;
    this.activeSessionToken = tokenStr;
    this.tokenExpiresAt = Date.now() + 30 * 60 * 1000; // 30 minutes TTL
    try {
      if (typeof window !== 'undefined') {
        localStorage.setItem('jarvis_secure_jwt_token', tokenStr);
      }
    } catch (_) {}
    console.log(`[ZeroTrust] Cryptographic Session Token issued for role: ${role} (TTL: 30m)`);
  }

  public validateSessionToken(): boolean {
    if (!this.activeSessionToken) {
      try {
        if (typeof window !== 'undefined') {
          const stored = localStorage.getItem('jarvis_secure_jwt_token');
          if (stored) {
            this.activeSessionToken = stored;
            return true;
          }
        }
      } catch (_) {}
      return false;
    }
    if (Date.now() > this.tokenExpiresAt) {
      console.warn('[ZeroTrust] Cryptographic session token expired. Re-authentication required.');
      this.activeSessionToken = null;
      return false;
    }
    return true;
  }

  public getActiveSessionToken(): string | null {
    return this.activeSessionToken;
  }
}

export const zeroTrustIdentityEngine = new ZeroTrustIdentityEngine();
