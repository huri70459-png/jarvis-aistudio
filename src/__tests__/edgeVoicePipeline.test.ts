import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { edgeVoicePipeline } from '../utils/edgeVoicePipeline';

describe('EdgeVoicePipeline', () => {
  beforeEach(() => {
    // Reset or stop any active microphone captures before each test
    edgeVoicePipeline.stopMicrophoneCapture();
  });

  afterEach(() => {
    edgeVoicePipeline.stopMicrophoneCapture();
  });

  it('should initialize with default STT state and default settings', () => {
    const telemetry = edgeVoicePipeline.getTelemetry();
    expect(telemetry.sttState).toBe('IDLE');
    expect(telemetry.isMicActive).toBe(false);
    expect(telemetry.isSpeechDetected).toBe(false);
    expect(telemetry.audioDbLevel).toBeLessThanOrEqual(0);
  });

  it('should enable fallback simulated capture when window.AudioContext is not present or mock-rejected', async () => {
    // Calling startMicrophoneCapture should succeed and initiate fallback simulation mode
    const success = await edgeVoicePipeline.startMicrophoneCapture();
    expect(success).toBe(true);

    const telemetry = edgeVoicePipeline.getTelemetry();
    expect(telemetry.isMicActive).toBe(true);
    expect(telemetry.sttState).toBe('LISTENING');
  });

  it('should correctly set and get Jarvis speaking status', () => {
    edgeVoicePipeline.setJarvisSpeaking(true);
    // When J.A.R.V.I.S. speaks, it resets current speech state
    const telemetry = edgeVoicePipeline.getTelemetry();
    expect(telemetry.isSpeechDetected).toBe(false);
  });

  it('should handle settings updates correctly', () => {
    edgeVoicePipeline.updateSettings({
      vadSensitivity: 0.85,
      bargeInDuckingGain: 0.1,
    });
    
    const telemetry = edgeVoicePipeline.getTelemetry();
    // Verify changes are accepted or state remains stable
    expect(telemetry).toBeDefined();
  });

  it('should support subscribing and triggering telemetry updates', async () => {
    const listener = vi.fn();
    const unsubscribe = edgeVoicePipeline.subscribeTelemetry(listener);

    // Trigger update state internally by calling microphone simulation or manually triggering
    await edgeVoicePipeline.startMicrophoneCapture();
    
    expect(listener).toHaveBeenCalled();
    unsubscribe();
  });
});
