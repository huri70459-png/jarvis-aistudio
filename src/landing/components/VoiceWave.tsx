import { useEffect, useRef } from 'react';
import { motion } from 'motion/react';
import {
  liveAudioTelemetry,
  useLandingJarvisStore,
} from '../store/landingStore';

interface VoiceWaveProps {
  isListening?: boolean;
  barCount?: number;
}

const MAX_BAR_HEIGHT_PX = 56;
const IDLE_SCALE_Y = 4 / MAX_BAR_HEIGHT_PX;

export function VoiceWave({
  isListening: isListeningProp,
  barCount = 24,
}: VoiceWaveProps) {
  const storeListening = useLandingJarvisStore((s) => s.isListening);
  const voiceMode = useLandingJarvisStore((s) => s.voiceMode);
  const micStatus = useLandingJarvisStore((s) => s.micStatus);
  const interimTranscript = useLandingJarvisStore((s) => s.interimTranscript);

  const active = isListeningProp ?? storeListening;
  const isContinuous = voiceMode === 'continuous';

  const barRefs = useRef<Array<HTMLDivElement | null>>([]);
  const smoothedRef = useRef<Float32Array>(new Float32Array(barCount));

  useEffect(() => {
    if (smoothedRef.current.length !== barCount) {
      smoothedRef.current = new Float32Array(barCount);
    }

    let rafId = 0;
    const startTime = performance.now();

    const animateBars = (now: number) => {
      const t = (now - startTime) * 0.001;
      const smoothed = smoothedRef.current;
      const liveBars = liveAudioTelemetry.bars;
      const hasLiveMic = liveAudioTelemetry.hasLiveMic;

      for (let i = 0; i < barCount; i++) {
        let targetNorm = 0;

        if (active) {
          if (hasLiveMic) {
            const srcIdx = Math.min(
              liveBars.length - 1,
              Math.floor((i / barCount) * liveBars.length),
            );
            // Keep a gentle baseline floor so live mic bars remain visibly responsive even in quiet rooms
            const floor = 0.09 + 0.04 * Math.sin(t * 3.4 + i * 0.55);
            targetNorm = Math.max(floor, liveBars[srcIdx]);
          } else {
            // Smooth multi-harmonic acoustic fallback when mic stream isn't granted
            const centerWeight =
              1 - Math.abs((i - (barCount - 1) / 2) / ((barCount - 1) / 2));
            const waveA = Math.sin(t * 5.2 + i * 0.52) * 0.5 + 0.5;
            const waveB = Math.cos(t * 8.1 - i * 0.35) * 0.5 + 0.5;
            targetNorm =
              (0.16 + (waveA * 0.55 + waveB * 0.35) * (0.4 + centerWeight * 0.6)) *
              (isContinuous ? 0.92 : 0.78);
          }
        }

        const lerpRate = active ? (hasLiveMic ? 0.36 : 0.18) : 0.16;
        smoothed[i] += (targetNorm - smoothed[i]) * lerpRate;

        const el = barRefs.current[i];
        if (el) {
          const scaleY = active
            ? Math.max(IDLE_SCALE_Y, Math.min(1, IDLE_SCALE_Y + smoothed[i] * (1 - IDLE_SCALE_Y)))
            : IDLE_SCALE_Y + smoothed[i] * 0.4;
          const opacity = active ? 0.45 + smoothed[i] * 0.55 : 0.35;
          el.style.transform = `scaleY(${scaleY.toFixed(4)})`;
          el.style.opacity = opacity.toFixed(3);
        }
      }

      if (active) {
        rafId = window.requestAnimationFrame(animateBars);
      } else {
        // Settle smoothly back to idle line
        let stillMoving = false;
        for (let i = 0; i < barCount; i++) {
          if (smoothed[i] > 0.005) {
            stillMoving = true;
            break;
          }
        }
        if (stillMoving) {
          rafId = window.requestAnimationFrame(animateBars);
        }
      }
    };

    rafId = window.requestAnimationFrame(animateBars);
    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, [active, barCount, isContinuous]);

  const statusText = active
    ? `${isContinuous ? 'Continuous Listening' : 'Single Voice Capture'} · ${
        micStatus === 'live'
          ? 'Live Mic Waveform'
          : micStatus === 'fallback'
            ? 'Acoustic Fallback'
            : 'Initializing Mic'
      }`
    : null;

  return (
    <div className="flex flex-col items-center">
      {/* Real-time status + live interim transcript */}
      <div className="mb-1.5 flex min-h-6 flex-col items-center justify-end gap-0.5 text-center">
        {interimTranscript ? (
          <motion.p
            key="interim-transcript"
            initial={{ opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            className="max-w-xl truncate text-sm font-medium text-[var(--jarvis-primary)]"
            aria-live="polite"
          >
            &ldquo;{interimTranscript}&rdquo;
          </motion.p>
        ) : statusText ? (
          <span
            className="font-mono-hud text-[11px] tracking-wider text-white/60"
            aria-live="polite"
          >
            {statusText}
          </span>
        ) : null}
      </div>

      {/* 60fps Real-Time Frequency Spectrum Waveform */}
      <div
        className="flex h-14 items-center justify-center gap-1.5"
        role="status"
        aria-label={
          active
            ? isContinuous
              ? 'Continuous voice listening active'
              : 'Voice input active'
            : 'Voice input idle'
        }
      >
        {Array.from({ length: barCount }).map((_, index) => (
          <div
            key={index}
            ref={(node) => {
              barRefs.current[index] = node;
            }}
            style={{
              height: `${MAX_BAR_HEIGHT_PX}px`,
              transform: `scaleY(${IDLE_SCALE_Y})`,
              opacity: 0.35,
              transformOrigin: 'center center',
            }}
            className="w-1 rounded-full bg-[var(--jarvis-primary)] shadow-[0_0_12px_var(--jarvis-glow)] will-change-transform"
          />
        ))}
      </div>
    </div>
  );
}
