// Consolidated Notification Center & Alert Deduplication Engine
// Groups rapid-fire alerts, supports quiet mode during voice sessions, and manages alert digests

import { SoundEffectType, playSoundEffect } from './soundEffects';

export type AlertCategory = 'SECURITY' | 'RESOURCE_PERF' | 'SUBAGENTS' | 'SYSTEM_KERNEL' | 'STORAGE';
export type AlertSeverity = 'CRITICAL' | 'WARNING' | 'INFO' | 'SUCCESS';

export interface ConsolidatedAlert {
  id: string;
  category: AlertCategory;
  severity: AlertSeverity;
  title: string;
  message: string;
  triggerReason: string;
  soundType?: SoundEffectType;
  timestamp: string;
  rawTimestamp: number;
  occurrences: number; // For deduplicated alerts
  isRead: boolean;
  actionCommand?: string;
}

export interface NotificationDigest {
  totalAlerts: number;
  unreadCount: number;
  criticalCount: number;
  warningCount: number;
  infoCount: number;
  isQuietModeActive: boolean; // During Live Voice / Transcribe
  recentAlerts: ConsolidatedAlert[];
}

class ConsolidatedNotificationEngine {
  private alerts: ConsolidatedAlert[] = [
    {
      id: 'init_sec_1',
      category: 'SECURITY',
      severity: 'SUCCESS',
      title: 'Zero-Trust Attestation Passed',
      message: 'TPM 2.0 PCR-0 hash verified against cryptographic enclave.',
      triggerReason: 'Boot attestation integrity check',
      soundType: 'confirm',
      timestamp: new Date(Date.now() - 60000).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      rawTimestamp: Date.now() - 60000,
      occurrences: 1,
      isRead: false
    },
    {
      id: 'init_perf_1',
      category: 'RESOURCE_PERF',
      severity: 'INFO',
      title: 'Dynamic CPU Affinity Engaged',
      message: 'P-Cores pinned for STT & WebGPU; E-Cores assigned to telemetry.',
      triggerReason: 'Kernel optimization scheduler initialization',
      soundType: 'click',
      timestamp: new Date(Date.now() - 30000).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      rawTimestamp: Date.now() - 30000,
      occurrences: 1,
      isRead: false
    }
  ];

  private isQuietModeActive = false; // Enabled during active voice to prevent interruptions
  private deduplicationWindowMs = 8000; // 8 seconds grouping window
  private listeners: Array<(digest: NotificationDigest) => void> = [];
  private bannerListeners: Array<(activeBanner: ConsolidatedAlert | null) => void> = [];
  private currentBanner: ConsolidatedAlert | null = null;
  private bannerTimer: any = null;

  public setQuietMode(active: boolean) {
    this.isQuietModeActive = active;
    this.notify();
  }

  public getQuietMode(): boolean {
    return this.isQuietModeActive;
  }

  public pushAlert(alertParams: {
    category: AlertCategory;
    severity: AlertSeverity;
    title: string;
    message: string;
    triggerReason?: string;
    soundType?: SoundEffectType;
    actionCommand?: string;
  }, soundEnabled: boolean = true) {
    const now = Date.now();
    const timeStr = new Date(now).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

    // Check for recent duplicate within deduplication window
    const duplicateIndex = this.alerts.findIndex(
      a =>
        a.title === alertParams.title &&
        a.category === alertParams.category &&
        now - a.rawTimestamp < this.deduplicationWindowMs
    );

    let alertToEmit: ConsolidatedAlert;

    if (duplicateIndex !== -1) {
      // Increment occurrence count on existing alert
      const existing = this.alerts[duplicateIndex];
      existing.occurrences += 1;
      existing.rawTimestamp = now;
      existing.timestamp = timeStr;
      existing.isRead = false;
      alertToEmit = { ...existing };
      // Move to top
      this.alerts.splice(duplicateIndex, 1);
      this.alerts.unshift(existing);
    } else {
      // Create new consolidated alert
      alertToEmit = {
        id: `alert_${now}_${Math.random().toString(36).substring(2, 6)}`,
        category: alertParams.category,
        severity: alertParams.severity,
        title: alertParams.title,
        message: alertParams.message,
        triggerReason: alertParams.triggerReason || 'System event triggered',
        soundType: alertParams.soundType,
        timestamp: timeStr,
        rawTimestamp: now,
        occurrences: 1,
        isRead: false,
        actionCommand: alertParams.actionCommand
      };
      this.alerts.unshift(alertToEmit);
      if (this.alerts.length > 50) this.alerts.pop();
    }

    // Audible tone if sound is enabled and not in quiet mode (or if critical)
    if (soundEnabled && alertParams.soundType) {
      if (!this.isQuietModeActive || alertParams.severity === 'CRITICAL') {
        playSoundEffect(alertParams.soundType, true);
      }
    }

    // Trigger toast banner if not in quiet mode (or if critical)
    if (!this.isQuietModeActive || alertParams.severity === 'CRITICAL') {
      this.showToastBanner(alertToEmit);
    }

    this.notify();
  }

  private showToastBanner(alert: ConsolidatedAlert) {
    this.currentBanner = alert;
    for (const bl of this.bannerListeners) {
      bl(alert);
    }

    if (this.bannerTimer) clearTimeout(this.bannerTimer);
    this.bannerTimer = setTimeout(() => {
      this.currentBanner = null;
      for (const bl of this.bannerListeners) {
        bl(null);
      }
    }, alert.severity === 'CRITICAL' ? 7000 : 4500);
  }

  public dismissBanner() {
    this.currentBanner = null;
    if (this.bannerTimer) clearTimeout(this.bannerTimer);
    for (const bl of this.bannerListeners) {
      bl(null);
    }
  }

  public markAllAsRead() {
    this.alerts = this.alerts.map(a => ({ ...a, isRead: true }));
    this.notify();
  }

  public clearAll() {
    this.alerts = [];
    this.dismissBanner();
    this.notify();
  }

  public deleteAlert(id: string) {
    this.alerts = this.alerts.filter(a => a.id !== id);
    this.notify();
  }

  public getDigest(): NotificationDigest {
    const unreadCount = this.alerts.filter(a => !a.isRead).length;
    const criticalCount = this.alerts.filter(a => a.severity === 'CRITICAL').length;
    const warningCount = this.alerts.filter(a => a.severity === 'WARNING').length;
    const infoCount = this.alerts.filter(a => a.severity === 'INFO' || a.severity === 'SUCCESS').length;

    return {
      totalAlerts: this.alerts.length,
      unreadCount,
      criticalCount,
      warningCount,
      infoCount,
      isQuietModeActive: this.isQuietModeActive,
      recentAlerts: [...this.alerts]
    };
  }

  public subscribe(listener: (digest: NotificationDigest) => void): () => void {
    this.listeners.push(listener);
    listener(this.getDigest());
    return () => {
      this.listeners = this.listeners.filter(l => l !== listener);
    };
  }

  public subscribeBanner(listener: (banner: ConsolidatedAlert | null) => void): () => void {
    this.bannerListeners.push(listener);
    listener(this.currentBanner);
    return () => {
      this.bannerListeners = this.bannerListeners.filter(l => l !== listener);
    };
  }

  private notify() {
    const digest = this.getDigest();
    for (const l of this.listeners) {
      l(digest);
    }
  }
}

export const consolidatedNotificationEngine = new ConsolidatedNotificationEngine();
