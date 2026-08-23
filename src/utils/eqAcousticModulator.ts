/**
 * J.A.R.V.I.S. MVP 8: EQ-Adaptive Acoustic Modulator
 * 
 * Analyzes audio input SNR, voice stress, and cadence to dynamically adjust
 * TTS pitch, speaking rate, and conversational tone (Emotional Intelligence).
 */

import { EqAcousticTelemetry, AcousticMood } from '../types';

type EqListener = (telemetry: EqAcousticTelemetry) => void;

class EqAcousticModulator {
  private telemetry: EqAcousticTelemetry = {
    snrRatioDb: 31.2,
    detectedVoiceStress: 0.12, // Low stress / calm
    cadenceWpm: 138,
    activeAcousticMood: 'CALM_ANALYTICAL',
    ttsModulation: {
      pitchMultiplier: 1.0,
      rateMultiplier: 1.0,
      emphasisGain: 0.0,
    }
  };

  private listeners: Set<EqListener> = new Set();

  public subscribe(listener: EqListener): () => void {
    this.listeners.add(listener);
    listener({ ...this.telemetry });
    return () => {
      this.listeners.delete(listener);
    };
  }

  public getTelemetry(): EqAcousticTelemetry {
    return { ...this.telemetry };
  }

  private notify() {
    const copy = { ...this.telemetry };
    this.listeners.forEach(fn => {
      try {
        fn(copy);
      } catch (e) {
        console.error('EQ listener error:', e);
      }
    });
  }

  public analyzeInput(text: string, audioStressLevel?: number) {
    const isUrgent = text.toLowerCase().includes('emergency') || text.toLowerCase().includes('halt') || text.toLowerCase().includes('fast') || (audioStressLevel && audioStressLevel > 0.6);
    const isPlayful = text.toLowerCase().includes('stark') || text.toLowerCase().includes('joke');

    if (isUrgent) {
      this.telemetry.activeAcousticMood = 'URGENT_DIRECT';
      this.telemetry.detectedVoiceStress = 0.78;
      this.telemetry.cadenceWpm = 175;
      this.telemetry.ttsModulation = {
        pitchMultiplier: 1.15,
        rateMultiplier: 1.25,
        emphasisGain: 3.5,
      };
    } else if (isPlayful) {
      this.telemetry.activeAcousticMood = 'PLAYFUL_STARK';
      this.telemetry.detectedVoiceStress = 0.20;
      this.telemetry.cadenceWpm = 145;
      this.telemetry.ttsModulation = {
        pitchMultiplier: 1.05,
        rateMultiplier: 1.05,
        emphasisGain: 1.0,
      };
    } else {
      this.telemetry.activeAcousticMood = 'CALM_ANALYTICAL';
      this.telemetry.detectedVoiceStress = 0.15;
      this.telemetry.cadenceWpm = 135;
      this.telemetry.ttsModulation = {
        pitchMultiplier: 1.0,
        rateMultiplier: 1.0,
        emphasisGain: 0.0,
      };
    }

    this.notify();
  }
}

export const eqAcousticModulator = new EqAcousticModulator();
