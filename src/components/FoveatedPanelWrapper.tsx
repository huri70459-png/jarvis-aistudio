import React from 'react';
import { motion } from 'motion/react';

interface FoveatedPanelWrapperProps {
  id: string;
  hoveredPanelId: string | null;
  setHoveredPanelId: (id: string | null) => void;
  children: React.ReactNode;
}

export const FoveatedPanelWrapper: React.FC<FoveatedPanelWrapperProps> = ({
  id,
  hoveredPanelId,
  setHoveredPanelId,
  children,
}) => {
  const isHovered = hoveredPanelId === id;
  const isAnotherHovered = hoveredPanelId !== null && hoveredPanelId !== id;

  return (
    <motion.div
      onMouseEnter={() => setHoveredPanelId(id)}
      onMouseLeave={() => setHoveredPanelId(null)}
      initial={{ opacity: 0, y: 20, scale: 0.95 }}
      animate={{
        opacity: isAnotherHovered ? 0.6 : 1,
        scale: isAnotherHovered ? 0.95 : 1,
        y: 0,
        filter: isAnotherHovered ? 'blur(4px) brightness(0.7)' : 'blur(0px) brightness(1)',
        z: isHovered ? 10 : 1,
      }}
      transition={{
        type: 'spring',
        stiffness: 300,
        damping: 30,
      }}
      className="relative w-full transition-shadow duration-300 rounded-xl"
      style={{
        boxShadow: isHovered ? '0 25px 50px -12px rgba(0, 0, 0, 0.5)' : 'none'
      }}
    >
      {children}
    </motion.div>
  );
};
