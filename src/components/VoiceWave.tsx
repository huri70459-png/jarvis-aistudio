import React, { useMemo } from 'react';
import { motion } from 'motion/react';
import { useJarvisStore } from '../stores/jarvisStore';
import type { EdgeVoiceTelemetry } from '../types';

export type VoiceWaveState = 'IDLE' | 'LISTENING' | 'PROCESSING';

interface ExtendedVoiceTelemetry extends EdgeVoiceTelemetry {
  decibelLevel?: number;
  state?: VoiceWaveState;
}

export interface VoiceWaveProps {
  className?: string;
  /** Optional explicit override when parent components track active mic/processing state. */
  stateOverride?: VoiceWaveState;
  compact?: boolean;
}

const BAR_COUNT = 24;
const BAR_INDICES = Array.from({ length: BAR_COUNT }, (_, idx) => idx);

function normalizeVoiceState(
  telemetry: ExtendedVoiceTelemetry,
  override?: VoiceWaveState
): VoiceWaveState {
  if (override) return override;
  if (telemetry.state) return telemetry.state;

  switch (telemetry.sttState) {
    case 'LISTENING':
    case 'BARGE_IN_TRIGGERED':
      return 'LISTENING';
    case 'STREAMING_TOKENS':
    case 'JARVIS_SPEAKING':
    case 'TURN_COMPLETED':
      return 'PROCESSING';
    default:
      return telemetry.isMicActive ? 'LISTENING' : 'IDLE';
  }
}

function normalizeDecibelPercent(telemetry: ExtendedVoiceTelemetry): number {
  if (typeof telemetry.decibelLevel === 'number' && !Number.isNaN(telemetry.decibelLevel)) {
    return Math.max(0, Math.min(100, telemetry.decibelLevel));
  }
  // Map EdgeVoiceTelemetry audioDbLevel (-90..0 dBFS) onto 0..100 scale
  const db = typeof telemetry.audioDbLevel === 'number' ? telemetry.audioDbLevel : -90;
  const fromDb = ((db + 90) / 90) * 100;
  const vadBoost = (telemetry.vadProbability ?? 0) * 45;
  return Math.max(0, Math.min(100, Math.round(Math.max(fromDb, vadBoost))));
}

export const VoiceWave: React.FC<VoiceWaveProps> = ({
  className = '',
  stateOverride,
  compact = false,
}) => {
  const voiceTelemetry = useJarvisStore(
    (s) => s.voiceTelemetry as ExtendedVoiceTelemetry
  );
  const shaderTint = useJarvisStore((s) => s.shaderTint);

  const activeState = normalizeVoiceState(voiceTelemetry, stateOverride);
  const decibelLevel = normalizeDecibelPercent(voiceTelemetry);
  const pcmSamples = voiceTelemetry.pcmWaveform ?? [];

  const barHeights = useMemo(() => {
    const center = (BAR_COUNT - 1) / 2;
    return BAR_INDICES.map((idx) => {
      if (activeState === 'IDLE') return 10;

      // Symmetric acoustic envelope favoring center formants
      const distNorm = Math.abs(idx - center) / center;
      const envelope = 0.55 + (1 - distNorm) * 0.45;
      const sample =
        pcmSamples.length > 0
          ? Math.min(1, Math.abs(pcmSamples[idx % pcmSamples.length]) * 2.4)
          : 0.45 + 0.35 * Math.sin(idx * 0.72);

      if (activeState === 'PROCESSING') {
        const wave = 0.5 + 0.5 * Math.sin(idx * 0.55);
        return Math.round(24 + wave * envelope * 48);
      }

      // LISTENING: dynamically scale between 20% and decibelLevel%
      const ceiling = Math.max(24, decibelLevel);
      const dynamicSpan = ceiling - 20;
      const computed = 20 + dynamicSpan * (0.35 * envelope + 0.65 * sample);
      return Math.max(20, Math.min(100, Math.round(computed)));
    });
  }, [activeState, decibelLevel, pcmSamples]);

  const containerHeightClass = compact ? 'h-10' : 'h-14';
  const stateLabel =
    activeState === 'LISTENING'
      ? 'Listening'
      : activeState === 'PROCESSING'
      ? 'Processing'
      : 'Standby';

  return (
    <div
      className={`flex flex-col gap-2 ${className}`}
      role="status"
      aria-label={`Voice telemetry waveform: ${stateLabel}, ${decibelLevel} decibels`}
      style={
        shaderTint
          ? ({ '--jarvis-primary': shaderTint } as React.CSSProperties)
          : undefined
      }
    >
      <div
        className={`flex w-full items-center justify-center gap-1 ${containerHeightClass}`}
      >
        {BAR_INDICES.map((idx) => {
          const targetPct = barHeights[idx];
          const baseScale = targetPct / 100;

          const animateTarget =
            activeState === 'IDLE'
              ? { scaleY: [0.1, 0.14, 0.1], opacity: [0.35, 0.55, 0.35] }
              : activeState === 'PROCESSING'
              ? {
                  scaleY: [
                    Math.max(0.18, baseScale * 0.55),
                    Math.min(0.92, baseScale * 1.1),
                    Math.max(0.18, baseScale * 0.55),
                  ],
                  opacity: [0.6, 1, 0.6],
                }
              : {
                  scaleY: Math.max(0.2, Math.min(1, baseScale)),
                  opacity: 0.65 + baseScale * 0.35,
                };

          const transitionConfig =
            activeState === 'IDLE'
              ? {
                  duration: 2.4,
                  repeat: Infinity,
                  delay: idx * 0.06,
                  ease: 'easeInOut' as const,
                }
              : activeState === 'PROCESSING'
              ? {
                  duration: 0.9,
                  repeat: Infinity,
                  delay: idx * 0.04,
                  ease: 'easeInOut' as const,
                }
              : {
                  duration: 0.12,
                  ease: 'easeOut' as const,
                };

          return (
            <motion.div
              key={idx}
              initial={false}
              animate={animateTarget}
              transition={transitionConfig}
              className="h-full w-1 rounded-full will-change-transform"
              style={{
                transformOrigin: 'center center',
                backgroundColor: 'var(--jarvis-primary)',
                boxShadow:
                  activeState === 'IDLE'
                    ? 'none'
                    : '0 0 10px var(--jarvis-glow)',
              }}
            />
          );
        })}
      </div>

      {!compact && (
        <div className="flex items-center justify-center gap-2 font-mono text-[11px] text-slate-400 tabular-nums">
          <span style={{ color: 'var(--jarvis-primary)' }}>{stateLabel}</span>
          <span aria-hidden="true">·</span>
          <span>{decibelLevel} dB</span>
          <span aria-hidden="true">·</span>
          <span>24-ch Telemetry</span>
        </div>
      )}
    </div>
  );
};
