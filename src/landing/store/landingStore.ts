import { create } from 'zustand';
import { useThemeStore } from '../../stores/themeStore';

export interface ThemePreset {
  id: 'cyan' | 'gold' | 'purple' | 'crimson';
  name: string;
  color: string;
  glow: string;
}

export type VoiceListeningMode = 'off' | 'single' | 'continuous';
export type MicStreamStatus = 'idle' | 'live' | 'fallback' | 'error';

export const JARVIS_THEME_PRESETS: ThemePreset[] = [
  {
    id: 'cyan',
    name: 'Neural Cyan',
    color: '#00F0FF',
    glow: 'rgba(0, 240, 255, 0.4)',
  },
  {
    id: 'gold',
    name: 'Plasma Gold',
    color: '#FFAA00',
    glow: 'rgba(255, 170, 0, 0.42)',
  },
  {
    id: 'purple',
    name: 'Quantum Purple',
    color: '#8A2BE2',
    glow: 'rgba(138, 43, 226, 0.45)',
  },
  {
    id: 'crimson',
    name: 'Crimson Alert',
    color: '#FF2A6D',
    glow: 'rgba(255, 42, 109, 0.42)',
  },
];

/**
 * High-frequency mutable audio telemetry updated inside requestAnimationFrame.
 * Consumed directly by VoiceWave (60fps DOM bars) and JarvisCore (useFrame shader)
 * to provide real-time microphone reactivity without React re-renders.
 */
export const liveAudioTelemetry = {
  level: 0,
  bars: new Float32Array(24),
  hasLiveMic: false,
};

export function resetLiveAudioTelemetry(): void {
  liveAudioTelemetry.level = 0;
  liveAudioTelemetry.hasLiveMic = false;
  liveAudioTelemetry.bars.fill(0);
}

interface LandingJarvisState {
  // Mirrored read-only view of useThemeStore (themeStore is the single writer)
  primaryColor: string;
  glowColor: string;
  themeName: string;
  isListening: boolean;
  voiceMode: VoiceListeningMode;
  micStatus: MicStreamStatus;
  interimTranscript: string;
  lastFinalTranscript: string;
  pulseNonce: number;
  setPrimaryColor: (color: string, name?: string) => void;
  setIsListening: (listening: boolean) => void;
  setVoiceMode: (mode: VoiceListeningMode) => void;
  setMicStatus: (status: MicStreamStatus) => void;
  setInterimTranscript: (text: string) => void;
  setLastFinalTranscript: (text: string) => void;
  triggerPulse: () => void;
}

const initialTone = useThemeStore.getState().tone;

export const useLandingJarvisStore = create<LandingJarvisState>((set) => ({
  primaryColor: initialTone.primaryColor,
  glowColor: initialTone.glowColor,
  themeName: initialTone.paletteId,
  isListening: false,
  voiceMode: 'off',
  micStatus: 'idle',
  interimTranscript: '',
  lastFinalTranscript: '',
  pulseNonce: 0,
  setPrimaryColor: (color, _name) => useThemeStore.getState().setToneByColor(color),
  setIsListening: (listening) =>
    set((state) => ({
      isListening: listening,
      voiceMode: listening ? (state.voiceMode === 'off' ? 'single' : state.voiceMode) : 'off',
      interimTranscript: listening ? state.interimTranscript : '',
      micStatus: listening ? state.micStatus : 'idle',
    })),
  setVoiceMode: (voiceMode) =>
    set((state) => ({
      voiceMode,
      isListening: voiceMode !== 'off',
      interimTranscript: voiceMode === 'off' ? '' : state.interimTranscript,
      micStatus: voiceMode === 'off' ? 'idle' : state.micStatus,
    })),
  setMicStatus: (micStatus) => set({ micStatus }),
  setInterimTranscript: (interimTranscript) => set({ interimTranscript }),
  setLastFinalTranscript: (lastFinalTranscript) => set({ lastFinalTranscript }),
  triggerPulse: () => set((state) => ({ pulseNonce: state.pulseNonce + 1 })),
}));

// Mirror themeStore into landingStore one-way so existing consumers don't break.
useThemeStore.subscribe((t) => {
  useLandingJarvisStore.setState({
    primaryColor: t.tone.primaryColor,
    glowColor: t.tone.glowColor,
    themeName: t.tone.paletteId,
  });
});
