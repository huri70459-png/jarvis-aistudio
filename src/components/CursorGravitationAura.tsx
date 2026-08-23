import React, { useEffect, useState, useRef } from 'react';
import { motion, useSpring, useMotionValue } from 'motion/react';

interface CursorGravitationAuraProps {
  enabled?: boolean;
  colorPalette?: 'cyan' | 'purple' | 'amber' | 'emerald' | 'crimson' | 'monochrome';
}

export const CursorGravitationAura: React.FC<CursorGravitationAuraProps> = ({
  enabled = true,
  colorPalette = 'cyan',
}) => {
  const [isHovered, setIsHovered] = useState(false);
  const [nearestTargetLabel, setNearestTargetLabel] = useState<string | null>(null);
  
  // High-performance Framer Motion motion values for coordinates
  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);
  
  // Spring physics configuration conforming strictly to stiffness: 300, damping: 30
  const springConfig = { stiffness: 300, damping: 30 };
  const auraX = useSpring(mouseX, springConfig);
  const auraY = useSpring(mouseY, springConfig);

  const activeColorMap = {
    cyan: 'rgba(34, 211, 238, 0.45)',
    purple: 'rgba(168, 85, 247, 0.45)',
    amber: 'rgba(245, 158, 11, 0.45)',
    emerald: 'rgba(16, 185, 129, 0.45)',
    crimson: 'rgba(239, 68, 68, 0.45)',
    monochrome: 'rgba(255, 255, 255, 0.25)',
  };

  const activeGlowColor = activeColorMap[colorPalette] || activeColorMap.cyan;

  useEffect(() => {
    if (!enabled) return;

    const handleMouseMove = (e: MouseEvent) => {
      const x = e.clientX;
      const y = e.clientY;

      // Scan for the nearest gravitateable elements
      const elements = document.querySelectorAll(
        'button, input, [data-gravitate], .interactive-widget, .ui-glass-panel, select, textarea'
      );

      let closestElement: Element | null = null;
      let minDistance = Infinity;
      let targetX = x;
      let targetY = y;
      let foundLabel: string | null = null;

      elements.forEach((el) => {
        const rect = el.getBoundingClientRect();
        const centerX = rect.left + rect.width / 2;
        const centerY = rect.top + rect.height / 2;
        
        // Calculate distance from mouse to center of the element
        const dx = centerX - x;
        const dy = centerY - y;
        const distance = Math.sqrt(dx * dx + dy * dy);

        // Attraction threshold of 100px
        if (distance < 100 && distance < minDistance) {
          minDistance = distance;
          closestElement = el;
          
          // Bend the target center: weight attraction based on distance
          // Closer to center = pulls harder. Max pull is 85% towards center.
          const pullFactor = Math.max(0, 1 - distance / 100) * 0.75;
          targetX = x + dx * pullFactor;
          targetY = y + dy * pullFactor;
          
          // Try to capture a useful label
          foundLabel = el.textContent?.trim().slice(0, 16) || el.getAttribute('title') || el.getAttribute('aria-label') || el.tagName;
        }
      });

      mouseX.set(targetX);
      mouseY.set(targetY);

      if (closestElement) {
        setIsHovered(true);
        setNearestTargetLabel(foundLabel);
      } else {
        setIsHovered(false);
        setNearestTargetLabel(null);
      }
    };

    window.addEventListener('mousemove', handleMouseMove, { passive: true });
    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
    };
  }, [enabled, mouseX, mouseY]);

  if (!enabled) return null;

  return (
    <div className="fixed inset-0 pointer-events-none z-[9999] overflow-hidden">
      {/* Glow aura reticle following cursor with magnetic bending */}
      <motion.div
        style={{
          x: auraX,
          y: auraY,
          translateX: '-50%',
          translateY: '-50%',
        }}
        className="absolute w-12 h-12 flex items-center justify-center pointer-events-none"
      >
        {/* Core Dot */}
        <div 
          className="w-1.5 h-1.5 rounded-full transition-all duration-300"
          style={{
            backgroundColor: activeGlowColor,
            boxShadow: `0 0 10px ${activeGlowColor}, 0 0 20px ${activeGlowColor}`,
          }}
        />

        {/* Inner concentric pulsing circle */}
        <motion.div
          animate={{
            rotate: 360,
            scale: isHovered ? 1.2 : 1,
          }}
          transition={{
            rotate: { duration: 8, repeat: Infinity, ease: 'linear' },
            scale: { type: 'spring', stiffness: 300, damping: 30 }
          }}
          className="absolute inset-0 rounded-full border border-dashed flex items-center justify-center"
          style={{
            borderColor: activeGlowColor,
            opacity: isHovered ? 0.9 : 0.4,
          }}
        >
          {/* Inner ticks */}
          <div className="w-full h-[1px] absolute opacity-30" style={{ backgroundColor: activeGlowColor, transform: 'rotate(45deg)' }} />
          <div className="w-full h-[1px] absolute opacity-30" style={{ backgroundColor: activeGlowColor, transform: 'rotate(-45deg)' }} />
        </motion.div>

        {/* Outer orbital HUD elements */}
        <motion.div
          animate={{
            scale: isHovered ? 1.4 : 1,
            opacity: isHovered ? 0.8 : 0.2,
          }}
          transition={{
            type: 'spring',
            stiffness: 300,
            damping: 30
          }}
          className="absolute w-20 h-20 rounded-full border flex items-center justify-center border-double"
          style={{
            borderColor: activeGlowColor,
            borderWidth: '1px',
          }}
        >
          {/* HUD Crosshairs */}
          <div className="absolute top-0 w-1 h-1.5 bg-cyan-400" style={{ backgroundColor: activeGlowColor }} />
          <div className="absolute bottom-0 w-1 h-1.5 bg-cyan-400" style={{ backgroundColor: activeGlowColor }} />
          <div className="absolute left-0 w-1.5 h-1 bg-cyan-400" style={{ backgroundColor: activeGlowColor }} />
          <div className="absolute right-0 w-1.5 h-1 bg-cyan-400" style={{ backgroundColor: activeGlowColor }} />
        </motion.div>

        {/* Magnetic Attraction telemetry labels */}
        {isHovered && nearestTargetLabel && (
          <motion.div
            initial={{ opacity: 0, scale: 0.8, y: 15 }}
            animate={{ opacity: 1, scale: 1, y: 32 }}
            exit={{ opacity: 0, scale: 0.8, y: 15 }}
            className="absolute whitespace-nowrap bg-black/90 border border-white/10 px-2 py-0.5 rounded text-[8px] font-mono font-bold tracking-widest text-cyan-300 uppercase shadow-lg select-none flex items-center space-x-1"
            style={{
              borderColor: activeGlowColor,
            }}
          >
            <span className="w-1 h-1 rounded-full bg-emerald-400 animate-ping" />
            <span>GRAV_ATTRACT: {nearestTargetLabel.slice(0, 12)}</span>
          </motion.div>
        )}
      </motion.div>
    </div>
  );
};
