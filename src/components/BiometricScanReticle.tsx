import React from 'react';
import { motion } from 'motion/react';
import { Fingerprint } from 'lucide-react';

export interface BiometricScanReticleProps {
  scanState: 'idle' | 'scanning' | 'verified';
  scanProgress: number;
  tierLabel: string;
}

export const BiometricScanReticle: React.FC<BiometricScanReticleProps> = ({
  scanState,
  scanProgress,
  tierLabel,
}) => {
  const isScanning = scanState === 'scanning';

  return (
    <div className="relative flex flex-col items-center justify-center overflow-hidden rounded-lg border border-white/10 bg-[#04060b] py-7">
      <div
        className="relative flex h-24 w-24 items-center justify-center overflow-hidden rounded-full border bg-black/60 transition-shadow duration-300"
        style={{
          borderColor: isScanning ? 'var(--jarvis-primary)' : 'rgba(255,255,255,0.16)',
          boxShadow: isScanning ? '0 0 28px var(--jarvis-glow)' : 'none',
        }}
      >
        <Fingerprint
          className="h-12 w-12 transition-opacity duration-300"
          style={{
            color: 'var(--jarvis-primary)',
            opacity: isScanning ? 1 : 0.65,
          }}
        />

        {isScanning && (
          <motion.div
            initial={{ y: -44 }}
            animate={{ y: 44 }}
            transition={{
              duration: 0.9,
              repeat: Infinity,
              repeatType: 'reverse',
              ease: 'easeInOut',
            }}
            className="pointer-events-none absolute inset-x-0 h-0.5"
            style={{
              backgroundColor: 'var(--jarvis-primary)',
              boxShadow: '0 0 14px 2px var(--jarvis-glow)',
            }}
          />
        )}
      </div>

      <div className="mt-4 text-center font-mono text-xs">
        <p className="text-slate-200">
          {isScanning
            ? 'Verifying Biometric Signature…'
            : scanState === 'verified'
            ? 'Clearance Verified'
            : 'Awaiting Operator Confirmation'}
        </p>
        <p className="mt-1 text-slate-400 tabular-nums">
          {isScanning
            ? `Scan Progress · ${scanProgress}%`
            : `${tierLabel} Policy · Hardware TPM Attested`}
        </p>
      </div>
    </div>
  );
};
