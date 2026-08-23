import React from 'react';

interface BackgroundCpuGridProps {
  cpuLoadPercent: number;
}

export const BackgroundCpuGrid: React.FC<BackgroundCpuGridProps> = ({ cpuLoadPercent }) => {
  // Compute pulse speed: 4 seconds when idle (10%), speeding up to 0.8 seconds at high load (80%+)
  const pulseDurationSec = Math.max(0.8, 4.0 - (cpuLoadPercent / 100) * 3.2);

  // Compute color theme based on CPU load
  let strokeColor = '#22d3ee'; // Cyan
  let glowColor = 'rgba(34, 211, 238, ';
  if (cpuLoadPercent > 50) {
    strokeColor = '#f59e0b'; // Amber
    glowColor = 'rgba(245, 158, 11, ';
  } else if (cpuLoadPercent > 25) {
    strokeColor = '#a855f7'; // Purple
    glowColor = 'rgba(168, 85, 247, ';
  }

  const baseOpacity = 0.08 + (cpuLoadPercent / 100) * 0.12;

  return (
    <div className="fixed inset-0 pointer-events-none overflow-hidden z-0">
      {/* Dynamic CSS keyframe animation injected inline for pulse */}
      <style>{`
        @keyframes radialPulse {
          0%, 100% {
            opacity: ${baseOpacity};
            transform: scale(1);
          }
          50% {
            opacity: ${baseOpacity * 1.8};
            transform: scale(1.03);
          }
        }
        @keyframes spinSlow {
          0% { transform: rotate(0deg); }
          100% { transform: rotate(360deg); }
        }
        .animate-cpu-pulse {
          animation: radialPulse ${pulseDurationSec.toFixed(2)}s ease-in-out infinite;
        }
        .animate-spin-slow {
          animation: spinSlow 60s linear infinite;
        }
      `}</style>

      {/* Grid Pattern Background */}
      <div
        className="absolute inset-0 transition-opacity duration-1000"
        style={{
          backgroundImage: `radial-gradient(${strokeColor} 1px, transparent 1px)`,
          backgroundSize: '28px 28px',
          opacity: baseOpacity,
        }}
      />

      {/* Radial HUD Orbit Rings */}
      <div className="absolute inset-0 flex items-center justify-center animate-cpu-pulse">
        <svg className="w-[800px] h-[800px] opacity-20 animate-spin-slow" viewBox="0 0 800 800">
          <circle cx="400" cy="400" r="180" fill="none" stroke={strokeColor} strokeWidth="1" strokeDasharray="4 8" />
          <circle cx="400" cy="400" r="280" fill="none" stroke={strokeColor} strokeWidth="1.5" strokeDasharray="12 12" />
          <circle cx="400" cy="400" r="370" fill="none" stroke={strokeColor} strokeWidth="0.8" />
          <line x1="400" y1="20" x2="400" y2="780" stroke={strokeColor} strokeWidth="0.5" strokeDasharray="2 4" />
          <line x1="20" y1="400" x2="780" y2="400" stroke={strokeColor} strokeWidth="0.5" strokeDasharray="2 4" />
        </svg>
      </div>

      {/* Ambient Gradient Glow Flare */}
      <div
        className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] rounded-full blur-[120px] transition-all duration-1000 animate-cpu-pulse"
        style={{
          background: `radial-gradient(circle, ${glowColor}0.15) 0%, ${glowColor}0) 70%)`,
        }}
      />
    </div>
  );
};
