/**
 * J.A.R.V.I.S. Server-Side Security Gate Client (P7)
 *
 * All PIN hashing (scrypt) and verification happen exclusively on the server.
 * Bearer session tokens are kept strictly in JS/React memory (never localStorage or sessionStorage).
 */

import { useJarvisStore } from '../stores/jarvisStore';

export type PrivilegedAuthTier = 'TIER_2' | 'TIER_3';
export type AuthSessionTier = 'TIER_1' | 'TIER_2' | 'TIER_3';

export interface VerifyPinResult {
  token: string;
  tier: AuthSessionTier;
  expires: number;
}

export interface AuthStatusResponse {
  needsSetup: boolean;
  tiersConfigured: {
    TIER_2: boolean;
    TIER_3: boolean;
  };
  envLocked: {
    TIER_2: boolean;
    TIER_3: boolean;
  };
  session: {
    tier: AuthSessionTier;
    expiresInSec: number;
  } | null;
}

export interface PrivilegedExecutionResult {
  status: string;
  tier: PrivilegedAuthTier;
  actionType: string;
  command: string;
  executedAt: string;
  output: string;
}

const TIER_ORDER: Record<AuthSessionTier, number> = {
  TIER_1: 1,
  TIER_2: 2,
  TIER_3: 3,
};

export function normalizeAuthTier(raw?: string): PrivilegedAuthTier {
  const upper = (raw || '').toUpperCase();
  if (upper.includes('TIER_3') || upper.includes('TIER 3')) return 'TIER_3';
  return 'TIER_2';
}

export function getAuthToken(): string | null {
  return useJarvisStore.getState().authToken;
}

export function getAuthTier(): AuthSessionTier | null {
  return useJarvisStore.getState().authTier;
}

export function hasInMemoryClearance(minTier: PrivilegedAuthTier): boolean {
  const { authToken, authTier } = useJarvisStore.getState();
  if (!authToken || !authTier) return false;
  return TIER_ORDER[authTier] >= TIER_ORDER[minTier];
}

export function getAuthHeaders(extra: Record<string, string> = {}): Record<string, string> {
  const token = getAuthToken();
  return {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...extra,
  };
}

export function clearAuthToken(): void {
  const token = getAuthToken();
  useJarvisStore.getState().clearAuth();
  if (token) {
    fetch('/api/auth/logout', {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}` },
    }).catch(() => {});
  }
}

export async function fetchAuthStatus(): Promise<AuthStatusResponse> {
  const res = await fetch('/api/auth/status', {
    method: 'GET',
    headers: getAuthHeaders(),
  });
  if (!res.ok) {
    throw new Error(`Failed to fetch auth status (${res.status})`);
  }
  const data: AuthStatusResponse = await res.json();
  if (!data.session && getAuthToken()) {
    useJarvisStore.getState().clearAuth();
  } else if (data.session && getAuthToken()) {
    useJarvisStore.getState().setAuthToken(getAuthToken(), data.session.tier);
  }
  return data;
}

export async function setupSecurityPins(
  tier3Pin: string,
  tier2Pin?: string
): Promise<{ result?: VerifyPinResult; error?: string }> {
  try {
    const res = await fetch('/api/auth/setup', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ tier3Pin, tier2Pin }),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      return { error: data.error || 'Failed to initialize server security PIN.' };
    }
    const result: VerifyPinResult = {
      token: data.token,
      tier: data.tier || 'TIER_3',
      expires: data.expires,
    };
    useJarvisStore.getState().setAuthToken(result.token, result.tier);
    return { result };
  } catch {
    return { error: 'Unable to reach server security endpoint.' };
  }
}

export async function verifyPin(
  pin: string,
  tier: PrivilegedAuthTier | string
): Promise<VerifyPinResult | null> {
  try {
    const requestedTier = normalizeAuthTier(tier);
    const res = await fetch('/api/auth/verify-pin', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ pin, requestedTier }),
    });
    if (!res.ok) return null;
    const data = await res.json();
    if (!data?.token) return null;
    const result: VerifyPinResult = {
      token: data.token,
      tier: data.tier || requestedTier,
      expires: data.expires,
    };
    useJarvisStore.getState().setAuthToken(result.token, result.tier);
    return result;
  } catch {
    return null;
  }
}

export async function changeServerPin(
  currentPin: string,
  newPin: string
): Promise<{ success: boolean; error?: string }> {
  try {
    const res = await fetch('/api/auth/change-pin', {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify({ currentPin, newPin }),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      return { success: false, error: data.error || 'Failed to rotate server PIN.' };
    }
    return { success: true };
  } catch {
    return { success: false, error: 'Unable to reach server security endpoint.' };
  }
}

export async function executePrivilegedCommand(
  tier: PrivilegedAuthTier,
  payload: { command: string; actionType?: string },
  overrideToken?: string
): Promise<PrivilegedExecutionResult> {
  const endpoint = tier === 'TIER_3' ? '/api/execute-tier3' : '/api/execute-tier2';
  const token = overrideToken || getAuthToken();
  const res = await fetch(endpoint, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: JSON.stringify(payload),
  });
  if (res.status === 401) {
    useJarvisStore.getState().clearAuth();
    throw new Error('Session expired or unauthorized. Please re-authenticate.');
  }
  if (!res.ok) {
    const errData = await res.json().catch(() => ({}));
    throw new Error(errData.error || `Server rejected privileged command (${res.status}).`);
  }
  return res.json();
}
