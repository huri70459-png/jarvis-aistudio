import React, { useEffect } from 'react';
import { motion, useReducedMotion } from 'motion/react';

export interface PhaseTransitionProps {
  children: React.ReactNode;
  className?: string;
  /** Triggers the subtle Web Audio system boot chime on mount. Defaults to true. */
  playBootSound?: boolean;
}

/**
 * Plays a restrained, futuristic dual-harmonic boot chime via Web Audio API,
 * gracefully falling back to a console trace when browser autoplay is restricted.
 */
function triggerSystemBootCue(): void {
  if (typeof window === 'undefined') return;
  try {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) {
      console.info('[JARVIS] System boot cue triggered (Web Audio unavailable)');
      return;
    }

    const ctx = new AudioCtx();
    if (ctx.state === 'suspended') {
      ctx.resume().catch(() => {});
    }

    const now = ctx.currentTime;
    const tones = [261.63, 392.0, 523.25];
    tones.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now + idx * 0.055);
      osc.frequency.exponentialRampToValueAtTime(freq * 1.015, now + idx * 0.055 + 0.28);
      gain.gain.setValueAtTime(0.0001, now + idx * 0.055);
      gain.gain.linearRampToValueAtTime(0.045, now + idx * 0.055 + 0.03);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + idx * 0.055 + 0.34);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + idx * 0.055);
      osc.stop(now + idx * 0.055 + 0.36);
    });

    window.setTimeout(() => {
      ctx.close().catch(() => {});
    }, 850);
  } catch {
    console.info('[JARVIS] System boot cue triggered');
  }
}

export const PhaseTransition: React.FC<PhaseTransitionProps> = ({
  children,
  className = '',
  playBootSound = true,
}) => {
  const prefersReducedMotion = useReducedMotion();

  // Trigger subtle system boot chime on mount
  useEffect(() => {
    if (!playBootSound) return;
    triggerSystemBootCue();
  }, [playBootSound]);

  return (
    <motion.div
      initial={
        prefersReducedMotion
          ? { opacity: 0 }
          : { opacity: 0, scale: 0.95, filter: 'blur(10px)' }
      }
      animate={
        prefersReducedMotion
          ? { opacity: 1 }
          : { opacity: 1, scale: 1, filter: 'blur(0px)' }
      }
      transition={{ duration: 0.8, ease: 'circOut' }}
      className={className}
    >
      {children}
    </motion.div>
  );
};
