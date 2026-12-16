import { motion } from 'motion/react';
import { Palette } from 'lucide-react';
import {
  JARVIS_THEME_PRESETS,
  useLandingJarvisStore,
  type ThemePreset,
} from '../store/landingStore';

interface ThemeCalibratorProps {
  onSelectPreset?: (preset: ThemePreset) => void;
  className?: string;
}

export function ThemeCalibrator({
  onSelectPreset,
  className = '',
}: ThemeCalibratorProps) {
  const primaryColor = useLandingJarvisStore((s) => s.primaryColor);
  const themeName = useLandingJarvisStore((s) => s.themeName);
  const setPrimaryColor = useLandingJarvisStore((s) => s.setPrimaryColor);

  const handleSelect = (preset: ThemePreset) => {
    setPrimaryColor(preset.color, preset.name);
    onSelectPreset?.(preset);
  };

  return (
    <motion.aside
      aria-label="Tone Calibration"
      initial={{ opacity: 0, x: 24 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ delay: 0.45, duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
      className={`pointer-events-auto absolute top-20 right-6 z-20 w-64 rounded-2xl border border-white/10 bg-white/5 p-4 backdrop-blur-xl ${className}`}
    >
      <div className="mb-3 flex items-center justify-between gap-2 text-xs font-medium text-white/80">
        <div className="flex items-center gap-2">
          <Palette
            size={15}
            className="text-[var(--jarvis-primary)]"
            aria-hidden="true"
          />
          <span>Tone Calibration</span>
        </div>
        <span className="font-mono-hud text-[11px] text-white/50">
          {themeName}
        </span>
      </div>

      <div className="grid grid-cols-4 gap-2.5">
        {JARVIS_THEME_PRESETS.map((preset) => {
          const mappedPalette = preset.id === 'gold' ? 'amber' : preset.id;
          const isActive =
            primaryColor.toLowerCase() === preset.color.toLowerCase() ||
            themeName.toLowerCase() === mappedPalette;
          return (
            <button
              key={preset.id}
              type="button"
              onClick={() => handleSelect(preset)}
              aria-label={`Select ${preset.name} theme`}
              aria-pressed={isActive}
              title={preset.name}
              className={`group flex flex-col items-center gap-1.5 rounded-xl p-1.5 transition-all duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white ${
                isActive ? 'bg-white/10' : 'hover:bg-white/5'
              }`}
            >
              <span
                className={`block h-8 w-8 rounded-full border-2 transition-transform duration-200 group-hover:scale-110 ${
                  isActive
                    ? 'scale-110 border-white shadow-[0_0_16px_currentColor]'
                    : 'border-white/15 opacity-75 group-hover:opacity-100'
                }`}
                style={{
                  backgroundColor: preset.color,
                  color: preset.color,
                }}
              />
              <span className="text-[10px] font-medium text-white/65 whitespace-nowrap">
                {preset.id === 'cyan'
                  ? 'Cyan'
                  : preset.id === 'gold'
                    ? 'Gold'
                    : preset.id === 'purple'
                      ? 'Purple'
                      : 'Red'}
              </span>
            </button>
          );
        })}
      </div>
    </motion.aside>
  );
}
