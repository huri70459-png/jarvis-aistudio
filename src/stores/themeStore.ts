import { useEffect } from 'react';
import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { COLOR_PALETTES } from '../utils/settingsManager';

export type PaletteId = keyof typeof COLOR_PALETTES; // cyan|amber|purple|emerald|crimson|monochrome

export interface Tone {
  paletteId: PaletteId;
  primaryColor: string; // hex used by landing --jarvis-primary AND shader uColor
  glowColor: string;    // rgba used by landing --jarvis-glow
}

function hexToRgba(hex: string, a: number): string {
  const c = hex.replace('#', '');
  if (c.length !== 6) return `rgba(0,240,255,${a})`;
  const r = parseInt(c.slice(0, 2), 16);
  const g = parseInt(c.slice(2, 4), 16);
  const b = parseInt(c.slice(4, 6), 16);
  return `rgba(${r},${g},${b},${a})`;
}

// Map a landing preset hex -> nearest OS palette id (so one tone drives both systems)
const HEX_TO_PALETTE: Record<string, PaletteId> = {
  '#00f0ff': 'cyan', '#22d3ee': 'cyan',
  '#ffaa00': 'amber', '#f59e0b': 'amber',
  '#8a2be2': 'purple', '#a855f7': 'purple',
  '#10b981': 'emerald',
  '#ff2a6d': 'crimson', '#f43f5e': 'crimson',
  '#94a3b8': 'monochrome',
};

interface ThemeState {
  tone: Tone;
  setTone: (paletteId: PaletteId) => void;       // canonical setter (used by OS Settings)
  setToneByColor: (hex: string, name?: string) => void; // used by landing presets/custom
  applyVars: () => void;                          // push tone -> DOM (both var families)
}

const DEFAULT_TONE: Tone = {
  paletteId: 'cyan',
  primaryColor: COLOR_PALETTES.cyan.accentHex,
  glowColor: hexToRgba(COLOR_PALETTES.cyan.accentHex, 0.4),
};

export const useThemeStore = create<ThemeState>()(
  persist(
    (set, get) => ({
      tone: DEFAULT_TONE,
      setTone: (paletteId) => {
        const p = COLOR_PALETTES[paletteId] ?? COLOR_PALETTES.cyan;
        set({
          tone: {
            paletteId,
            primaryColor: p.accentHex,
            glowColor: hexToRgba(p.accentHex, 0.4),
          },
        });
        get().applyVars();
      },
      setToneByColor: (hex, _name) => {
        const paletteId = HEX_TO_PALETTE[hex.toLowerCase()] ?? get().tone.paletteId;
        set({
          tone: {
            paletteId,
            primaryColor: hex,
            glowColor: hexToRgba(hex, 0.4),
          },
        });
        get().applyVars();
      },
      applyVars: () => {
        if (typeof document === 'undefined') return;
        const { paletteId, primaryColor, glowColor } = get().tone;
        const el = document.documentElement;
        // Landing family
        el.style.setProperty('--jarvis-primary', primaryColor);
        el.style.setProperty('--jarvis-glow', glowColor);
        // Shader bridge (consumers read this or subscribe to tone)
        el.style.setProperty('--shader-tint', primaryColor);
        // OS family (triggers index.css data-theme-palette blocks -> --panel-border/--accent-glow/--bg-infused)
        el.setAttribute('data-theme-palette', paletteId);
        document.body?.setAttribute('data-theme-palette', paletteId);
      },
    }),
    {
      name: 'jarvis-theme',
      version: 1,
      partialize: (s) => ({ tone: s.tone }),
      onRehydrateStorage: () => (state) => state?.applyVars(),
    }
  )
);

// Subscribe-safe helper for Three.js materials that already expose a color uniform.
// Usage in a canvas component: useShaderTint((hex)=> materialRef.current.uniforms.uColor.value.set(hex))
export function useShaderTint(onChange: (hex: string) => void): void {
  useEffect(() => {
    onChange(useThemeStore.getState().tone.primaryColor);
    return useThemeStore.subscribe((s) => onChange(s.tone.primaryColor));
  }, [onChange]);
}
