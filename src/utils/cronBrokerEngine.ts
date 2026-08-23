/**
 * J.A.R.V.I.S. MVP 14: Asynchronous CRON & Background Broker
 * 
 * Simulates always-on capabilities, scheduling background polling loops and pushing 
 * non-blocking notifications only when anomalies are detected.
 */

import { CronBrokerTelemetry, CronTask } from '../types';

type CronListener = (telemetry: CronBrokerTelemetry) => void;

class CronBrokerEngine {
  private telemetry: CronBrokerTelemetry = {
    brokerStatus: 'IDLE',
    activeTasks: [],
    totalExecutions: 0,
    anomaliesDetected: 0,
  };

  private listeners: Set<CronListener> = new Set();
  private daemonInterval: any = null;

  constructor() {
    this.startBrokerDaemon();
  }

  private startBrokerDaemon() {
    // Initial task
    this.telemetry.activeTasks.push({
      id: 'cron_db_monitor',
      description: 'Monitor Production Database Latency Spikes',
      cronExpression: '*/5 * * * *',
      nextTick: new Date(Date.now() + 5000).toISOString(),
      status: 'SCHEDULED'
    });
    this.notify();

    // Background loop checking tasks every second
    this.daemonInterval = setInterval(() => {
      let updated = false;
      const now = Date.now();
      
      this.telemetry.activeTasks.forEach(task => {
        if (task.status === 'SCHEDULED' && new Date(task.nextTick).getTime() <= now) {
          task.status = 'RUNNING';
          this.telemetry.brokerStatus = 'POLLING';
          updated = true;
          
          // Simulate job execution
          setTimeout(() => {
            const isAnomaly = Math.random() > 0.85; // 15% chance of anomaly
            
            task.status = isAnomaly ? 'ANOMALY_DETECTED' : 'COMPLETED';
            task.lastResult = isAnomaly ? 'Spike detected (> 2000ms latency)' : 'Nominal (12ms latency)';
            
            this.telemetry.totalExecutions++;
            if (isAnomaly) {
              this.telemetry.anomaliesDetected++;
              this.telemetry.brokerStatus = 'ALERT';
            } else {
              this.telemetry.brokerStatus = 'IDLE';
            }
            
            // Re-schedule
            setTimeout(() => {
              task.status = 'SCHEDULED';
              task.nextTick = new Date(Date.now() + 15000).toISOString(); // mock 15s for visual loop
              task.lastResult = undefined;
              this.telemetry.brokerStatus = 'IDLE';
              this.notify();
            }, 5000);
            
            this.notify();
          }, 1500);
        }
      });
      
      if (updated) this.notify();
    }, 1000);
  }

  public subscribe(listener: CronListener): () => void {
    this.listeners.add(listener);
    listener({ ...this.telemetry });
    return () => {
      this.listeners.delete(listener);
    };
  }

  public getTelemetry(): CronBrokerTelemetry {
    return { ...this.telemetry };
  }

  private notify() {
    const copy = { ...this.telemetry };
    this.listeners.forEach(fn => {
      try {
        fn(copy);
      } catch (e) {
        console.error('CronBroker listener error:', e);
      }
    });
  }

  public scheduleTask(description: string, cronExpr: string): void {
    this.telemetry.activeTasks.push({
      id: `cron_${Date.now()}`,
      description,
      cronExpression: cronExpr,
      nextTick: new Date(Date.now() + 3000).toISOString(), // mock next tick 3s away
      status: 'SCHEDULED'
    });
    this.notify();
  }
}

export const cronBrokerEngine = new CronBrokerEngine();
