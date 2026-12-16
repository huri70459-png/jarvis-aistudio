import React, { useEffect, useRef } from 'react';
import { usePrefersReducedMotion } from '../landing/three/useThreeLifecycle';

interface ArcReactorProps {
  status: 'IDLE' | 'LISTENING' | 'THINKING' | 'GUARDIAN_VOTING' | 'EXECUTING' | 'AWAITING_CONFIRMATION' | 'EMERGENCY_HALT';
  audioLevel?: number; // 0.0 to 1.0
  natsMessageRate?: number; // e.g. 480 msgs/s
  pulsingEnabled?: boolean;
  accentColor?: string;
  onClick?: () => void;
}

export const ArcReactorCanvas: React.FC<ArcReactorProps> = ({
  status,
  audioLevel = 0.2,
  natsMessageRate = 480,
  pulsingEnabled = true,
  accentColor,
  onClick,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const reduceMotion = usePrefersReducedMotion();

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const logicalSize = 280;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(logicalSize * dpr);
    canvas.height = Math.round(logicalSize * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    let animationFrameId: number | null = null;
    let rotation = 0;
    let pulsePhase = 0;

    // Pulse wave rings buffer for health pulse ripple effect
    const pulseRings: Array<{ radiusFactor: number; alpha: number; speed: number }> = [
      { radiusFactor: 0.35, alpha: 0.8, speed: 0.008 },
      { radiusFactor: 0.6, alpha: 0.5, speed: 0.007 },
      { radiusFactor: 0.85, alpha: 0.3, speed: 0.006 },
    ];

    const render = () => {
      if (document.hidden && !reduceMotion) {
        animationFrameId = null;
        return;
      }
      const width = logicalSize;
      const height = logicalSize;
      const centerX = width / 2;
      const centerY = height / 2;
      const maxRadius = Math.min(width, height) * 0.39;

      ctx.clearRect(0, 0, width, height);

      // Pulse frequency dynamically fluctuates with NATS message throughput
      // Baseline 480 msgs/sec -> nominal multiplier 1.0. Lower -> serene pulse, Higher -> rapid energetic pulse
      const natsRate = Math.max(100, Math.min(1200, natsMessageRate));
      const pulseSpeedFactor = pulsingEnabled ? (natsRate / 480) * 0.045 : 0.02;
      if (!reduceMotion) {
        pulsePhase += pulseSpeedFactor;
        rotation += 0.012 + (natsRate / 2000) * 0.008;
      }

      // Harmonic sine pulse modulation for "alive" organic breathing
      const pulseMagnitude =
        pulsingEnabled && !reduceMotion ? Math.sin(pulsePhase) * 0.5 + 0.5 : 0.2;
      const dynamicHealthScale = 1.0 + (pulseMagnitude * 0.08 * (natsRate / 480));
      const dynamicLevel = reduceMotion
        ? audioLevel
        : Math.sin(pulsePhase * 2) * 0.12 + audioLevel;

      // Color Palette based on current status and theme override
      let primaryColor = accentColor || '#06b6d4'; // Cyan
      let secondaryColor = '#3b82f6'; // Blue
      let glowColor = 'rgba(6, 182, 212, 0.4)';
      let pulseRingColor = 'rgba(34, 211, 238, ';

      if (status === 'LISTENING') {
        primaryColor = '#10b981'; // Emerald Green
        secondaryColor = '#06b6d4';
        glowColor = 'rgba(16, 185, 129, 0.55)';
        pulseRingColor = 'rgba(16, 185, 129, ';
      } else if (status === 'THINKING') {
        primaryColor = '#a855f7'; // Purple
        secondaryColor = '#ec4899';
        glowColor = 'rgba(168, 85, 247, 0.55)';
        pulseRingColor = 'rgba(168, 85, 247, ';
      } else if (status === 'GUARDIAN_VOTING') {
        primaryColor = '#eab308'; // Gold Amber
        secondaryColor = '#a855f7';
        glowColor = 'rgba(234, 179, 8, 0.6)';
        pulseRingColor = 'rgba(234, 179, 8, ';
      } else if (status === 'AWAITING_CONFIRMATION') {
        primaryColor = '#f59e0b'; // Amber Gold
        secondaryColor = '#ef4444';
        glowColor = 'rgba(245, 158, 11, 0.65)';
        pulseRingColor = 'rgba(245, 158, 11, ';
      } else if (status === 'EMERGENCY_HALT') {
        primaryColor = '#ef4444'; // Red
        secondaryColor = '#991b1b';
        glowColor = 'rgba(239, 68, 68, 0.85)';
        pulseRingColor = 'rgba(239, 68, 68, ';
      } else if (status === 'EXECUTING') {
        primaryColor = '#38bdf8'; // Sky Blue
        secondaryColor = '#6366f1';
        glowColor = 'rgba(56, 189, 248, 0.55)';
        pulseRingColor = 'rgba(56, 189, 248, ';
      }

      const currentRadius = maxRadius * dynamicHealthScale;

      // 1. OUTWARD HEALTH PULSE RIPPLE WAVES (NATS Synced Alive Status Indicator)
      if (pulsingEnabled) {
        pulseRings.forEach((ring) => {
          if (!reduceMotion) {
            ring.radiusFactor += ring.speed * (natsRate / 480);
            if (ring.radiusFactor > 1.25) {
              ring.radiusFactor = 0.35;
            }
          }
          // Fade alpha as ring expands
          const fadeAlpha = Math.max(0, (1.25 - ring.radiusFactor) / 0.9) * 0.45;
          ctx.beginPath();
          ctx.arc(centerX, centerY, maxRadius * ring.radiusFactor, 0, Math.PI * 2);
          ctx.strokeStyle = `${pulseRingColor}${fadeAlpha})`;
          ctx.lineWidth = 1.5;
          ctx.setLineDash([4, 4]);
          ctx.stroke();
          ctx.setLineDash([]);
        });
      }

      // 2. OUTER GLOWING HALO WITH HEALTH PULSE EXPANSION
      const haloRadius = currentRadius * (1.25 + pulseMagnitude * 0.15);
      const outerGlow = ctx.createRadialGradient(centerX, centerY, currentRadius * 0.3, centerX, centerY, haloRadius);
      outerGlow.addColorStop(0, glowColor);
      outerGlow.addColorStop(0.7, glowColor.replace('0.4', '0.1').replace('0.5', '0.12').replace('0.6', '0.15'));
      outerGlow.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = outerGlow;
      ctx.beginPath();
      ctx.arc(centerX, centerY, haloRadius, 0, Math.PI * 2);
      ctx.fill();

      // 3. OUTER SEGMENTED CALIBRATION RING (Rotates smoothly)
      ctx.save();
      ctx.translate(centerX, centerY);
      ctx.rotate(rotation);
      ctx.strokeStyle = primaryColor;
      ctx.lineWidth = 2.5;
      const numSegments = 16;
      for (let i = 0; i < numSegments; i++) {
        ctx.beginPath();
        const angle = (i * Math.PI * 2) / numSegments;
        ctx.arc(0, 0, currentRadius, angle, angle + Math.PI / numSegments - 0.08);
        ctx.stroke();

        // Small tick marks on perimeter
        const tickX = Math.cos(angle) * (currentRadius + 4);
        const tickY = Math.sin(angle) * (currentRadius + 4);
        ctx.fillStyle = primaryColor;
        ctx.fillRect(tickX - 1, tickY - 1, 2, 2);
      }
      ctx.restore();

      // 4. COUNTER-ROTATING SECONDARY BUS RING
      ctx.save();
      ctx.translate(centerX, centerY);
      ctx.rotate(-rotation * 1.35);
      ctx.strokeStyle = secondaryColor;
      ctx.lineWidth = 2;
      const innerRadius = currentRadius * 0.74;
      const numInnerSegments = 10;
      for (let i = 0; i < numInnerSegments; i++) {
        ctx.beginPath();
        const angle = (i * Math.PI * 2) / numInnerSegments;
        ctx.arc(0, 0, innerRadius, angle, angle + Math.PI / numInnerSegments - 0.15);
        ctx.stroke();
      }
      ctx.restore();

      // 5. NATS MESSAGE FLUX HARMONIC WAVE (Dynamic pulse wave responding to audio + NATS)
      ctx.save();
      ctx.translate(centerX, centerY);
      const waveRadius = currentRadius * (0.52 + dynamicLevel * 0.22 + pulseMagnitude * 0.06);
      ctx.strokeStyle = primaryColor;
      ctx.lineWidth = 1.5;
      ctx.shadowColor = primaryColor;
      ctx.shadowBlur = 8;
      ctx.beginPath();
      ctx.arc(0, 0, waveRadius, 0, Math.PI * 2);
      ctx.stroke();
      ctx.shadowBlur = 0;
      ctx.restore();

      // 6. CENTRAL PALLADIUM CRYSTAL CORE (Organic Glowing Nucleus)
      ctx.save();
      ctx.translate(centerX, centerY);
      const coreRadius = currentRadius * (0.34 + dynamicLevel * 0.1 + pulseMagnitude * 0.05);
      const coreGradient = ctx.createRadialGradient(0, 0, 0, 0, 0, coreRadius);
      coreGradient.addColorStop(0, '#ffffff');
      coreGradient.addColorStop(0.35, primaryColor);
      coreGradient.addColorStop(0.85, secondaryColor);
      coreGradient.addColorStop(1, 'rgba(0,0,0,0.85)');

      ctx.fillStyle = coreGradient;
      ctx.beginPath();
      ctx.arc(0, 0, coreRadius, 0, Math.PI * 2);
      ctx.fill();

      // 7. TRI-FORCE GEOMETRIC ENERGY DEFLECTORS
      ctx.strokeStyle = 'rgba(255,255,255,0.8)';
      ctx.lineWidth = 1.2;
      for (let i = 0; i < 3; i++) {
        ctx.rotate((Math.PI * 2) / 3);
        ctx.beginPath();
        ctx.moveTo(0, -coreRadius * 0.82);
        ctx.lineTo(coreRadius * 0.72, coreRadius * 0.48);
        ctx.lineTo(-coreRadius * 0.72, coreRadius * 0.48);
        ctx.closePath();
        ctx.stroke();
      }
      ctx.restore();

      // 8. CENTER STATUS & HEALTH TELEMETRY TEXT
      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 10px monospace';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.shadowColor = 'rgba(0,0,0,0.9)';
      ctx.shadowBlur = 4;
      ctx.fillText(status.replace(/_/g, ' '), centerX, centerY - 2);

      // Subtle NATS rate subtitle in reactor core
      ctx.font = '8px monospace';
      ctx.fillStyle = 'rgba(255,255,255,0.7)';
      ctx.fillText(`${natsRate} msg/s`, centerX, centerY + 10);
      ctx.shadowBlur = 0;

      if (reduceMotion) {
        animationFrameId = null;
        return;
      }

      animationFrameId = requestAnimationFrame(render);
    };

    const onVisibility = () => {
      if (document.hidden) {
        if (animationFrameId !== null) {
          cancelAnimationFrame(animationFrameId);
          animationFrameId = null;
        }
      } else if (!reduceMotion && animationFrameId === null) {
        render();
      }
    };
    document.addEventListener('visibilitychange', onVisibility);

    render();

    return () => {
      document.removeEventListener('visibilitychange', onVisibility);
      if (animationFrameId !== null) {
        cancelAnimationFrame(animationFrameId);
        animationFrameId = null;
      }
    };
  }, [status, audioLevel, natsMessageRate, pulsingEnabled, accentColor, reduceMotion]);

  return (
    <div
      onClick={onClick}
      className="relative flex flex-col items-center justify-center cursor-pointer group select-none"
      title="JARVIS Neural Arc Reactor // Dynamic Health Pulse active (Click to test diagnostics)"
    >
      <div className="relative">
        <canvas
          ref={canvasRef}
          width={280}
          height={280}
          className="w-60 h-60 transition-transform duration-300 group-hover:scale-105"
        />

        {/* Dynamic Pulse Indicator Dot */}
        <div className="absolute top-2 right-2 flex items-center space-x-1.5 bg-[#050508]/80 border border-cyan-500/30 px-2 py-0.5 rounded-full font-mono text-[9px] text-cyan-300 backdrop-blur-sm shadow-sm">
          <span
            className={`w-1.5 h-1.5 rounded-full bg-emerald-400 ${reduceMotion ? '' : 'animate-ping'}`}
          />
          <span>{natsMessageRate} msgs/s</span>
        </div>
      </div>

      <div className="mt-1 flex flex-col items-center space-y-0.5">
        <div className="text-[10px] tracking-[0.2em] text-cyan-400 font-mono font-bold opacity-85 uppercase group-hover:opacity-100 flex items-center space-x-1.5">
          <span className="w-1 h-1 rounded-full bg-cyan-400" />
          <span>ARC REACTOR // SYSTEM HEALTH PULSE</span>
        </div>
        <span className="text-[9px] text-gray-500 font-mono">
          NATS JetStream Bus Flux: {natsMessageRate} msgs/sec
        </span>
      </div>
    </div>
  );
};
