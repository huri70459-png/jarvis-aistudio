import { create } from 'zustand';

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

function hexToRgba(hex: string, alpha: number): string {
  const clean = hex.replace('#', '');
  if (clean.length !== 6) return `rgba(0, 240, 255, ${alpha})`;
  const r = parseInt(clean.slice(0, 2), 16);
  const g = parseInt(clean.slice(2, 4), 16);
  const b = parseInt(clean.slice(4, 6), 16);
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

export function applyJarvisCssVars(color: string, glow?: string): void {
  if (typeof document === 'undefined') return;
  const resolvedGlow = glow ?? hexToRgba(color, 0.4);
  document.documentElement.style.setProperty('--jarvis-primary', color);
  document.documentElement.style.setProperty('--jarvis-glow', resolvedGlow);
}

export const useLandingJarvisStore = create<LandingJarvisState>((set) => ({
  primaryColor: '#00F0FF',
  glowColor: 'rgba(0, 240, 255, 0.4)',
  themeName: 'Neural Cyan',
  isListening: false,
  voiceMode: 'off',
  micStatus: 'idle',
  interimTranscript: '',
  lastFinalTranscript: '',
  pulseNonce: 0,
  setPrimaryColor: (color, name) => {
    const preset = JARVIS_THEME_PRESETS.find(
      (p) => p.color.toLowerCase() === color.toLowerCase(),
    );
    const glow = preset?.glow ?? hexToRgba(color, 0.4);
    applyJarvisCssVars(color, glow);
    set({
      primaryColor: color,
      glowColor: glow,
      themeName: name ?? preset?.name ?? 'Custom Tone',
    });
  },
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
