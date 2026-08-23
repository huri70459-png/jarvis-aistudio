import React, { useState, useEffect } from 'react';
import { Volume2, Sliders, Activity, Sparkles, Mic, Zap, ShieldAlert } from 'lucide-react';
import { EqAcousticTelemetry, JarvisSettings } from '../types';
import { eqAcousticModulator } from '../utils/eqAcousticModulator';
import { playSoundEffect } from '../utils/soundEffects';

interface EqAcousticModulatorPanelProps {
  settings?: JarvisSettings;
  soundEnabled?: boolean;
  onClose?: () => void;
}

export const EqAcousticModulatorPanel: React.FC<EqAcousticModulatorPanelProps> = ({
  settings,
  soundEnabled = true,
  onClose,
}) => {
  const [telemetry, setTelemetry] = useState<EqAcousticTelemetry>(eqAcousticModulator.getTelemetry());
  const [testInputText, setTestInputText] = useState('');

  useEffect(() => {
    const unsub = eqAcousticModulator.subscribe((t) => setTelemetry(t));
    return unsub;
  }, []);

  const handleTestModulation = (sampleText: string) => {
    setTestInputText(sampleText);
    eqAcousticModulator.analyzeInput(sampleText);
    playSoundEffect('confirm', soundEnabled);
  };

  return (
    <div className="bg-[#0a0f11]/95 border border-amber-500/30 rounded-xl p-5 shadow-2xl backdrop-blur-md relative overflow-hidden text-gray-200">
      {/* Ambient Glow */}
      <div className="absolute top-0 right-0 w-80 h-80 bg-amber-500/5 rounded-full blur-3xl pointer-events-none" />

      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 border-b border-amber-500/20 pb-4 mb-5 relative z-10">
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 rounded-lg bg-amber-950/80 border border-amber-500/40 flex items-center justify-center shadow-[0_0_15px_rgba(245,158,11,0.2)]">
            <Sliders className="w-5 h-5 text-amber-400" />
          </div>
          <div>
            <div className="flex items-center space-x-2">
              <h2 className="text-base font-bold tracking-wider text-white font-mono uppercase">
                MVP 8: EQ-Adaptive Acoustic Modulator
              </h2>
              <span className="px-2 py-0.5 rounded text-[10px] font-mono bg-amber-950 border border-amber-500/50 text-amber-300">
                Emotional IQ
              </span>
            </div>
            <p className="text-xs text-gray-400 mt-0.5 font-mono">
              Real-Time Voice Stress, Cadence & SNR Modulation for Adaptive TTS Delivery
            </p>
          </div>
        </div>

        {/* Quick Test Actions */}
        <div className="flex items-center space-x-2">
          <button
            onClick={() => handleTestModulation('EMERGENCY HALT SYSTEM NOW')}
            className="px-3 py-1.5 rounded bg-red-950/80 hover:bg-red-900 border border-red-500/40 text-red-300 text-xs font-mono flex items-center space-x-1"
          >
            <ShieldAlert className="w-3.5 h-3.5" />
            <span>Test Urgent Tone</span>
          </button>
          <button
            onClick={() => handleTestModulation('Please execute routine diagnostics with calm cadence')}
            className="px-3 py-1.5 rounded bg-amber-950 hover:bg-amber-900 border border-amber-500/40 text-amber-300 text-xs font-mono flex items-center space-x-1"
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>Test Calm Tone</span>
          </button>
        </div>
      </div>

      {/* Top Stats Grid */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 relative z-10 mb-5">
        <div className="bg-[#050805] border border-amber-500/20 rounded-lg p-3">
          <div className="flex items-center justify-between text-gray-400 text-xs font-mono mb-1">
            <span>Acoustic Mood</span>
            <Sparkles className="w-3.5 h-3.5 text-amber-400" />
          </div>
          <div className="text-sm font-bold font-mono text-amber-300">
            {telemetry.activeAcousticMood}
          </div>
          <div className="text-[10px] text-gray-500 font-mono mt-1">
            Dynamic Voice Persona
          </div>
        </div>

        <div className="bg-[#050805] border border-cyan-500/20 rounded-lg p-3">
          <div className="flex items-center justify-between text-gray-400 text-xs font-mono mb-1">
            <span>Voice Stress Level</span>
            <Activity className="w-3.5 h-3.5 text-cyan-400" />
          </div>
          <div className="text-xl font-bold font-mono text-cyan-300">
            {(telemetry.detectedVoiceStress * 100).toFixed(0)}%
          </div>
          <div className="text-[10px] text-gray-500 font-mono mt-1">
            BVP / Pitch Variation
          </div>
        </div>

        <div className="bg-[#050805] border border-indigo-500/20 rounded-lg p-3">
          <div className="flex items-center justify-between text-gray-400 text-xs font-mono mb-1">
            <span>Cadence WPM</span>
            <Zap className="w-3.5 h-3.5 text-indigo-400" />
          </div>
          <div className="text-xl font-bold font-mono text-indigo-300">
            {telemetry.cadenceWpm} wpm
          </div>
          <div className="text-[10px] text-gray-500 font-mono mt-1">
            Speech Rate Multiplier: {telemetry.ttsModulation.rateMultiplier}x
          </div>
        </div>

        <div className="bg-[#050805] border border-emerald-500/20 rounded-lg p-3">
          <div className="flex items-center justify-between text-gray-400 text-xs font-mono mb-1">
            <span>SNR Ratio</span>
            <Volume2 className="w-3.5 h-3.5 text-emerald-400" />
          </div>
          <div className="text-xl font-bold font-mono text-emerald-300">
            {telemetry.snrRatioDb} dB
          </div>
          <div className="text-[10px] text-gray-500 font-mono mt-1">
            Crystal Clear Acoustic
          </div>
        </div>
      </div>

      {/* Modulation Details */}
      <div className="bg-[#050805] border border-white/10 rounded-lg p-4 font-mono text-xs relative z-10">
        <div className="flex items-center justify-between border-b border-white/10 pb-2 mb-3">
          <span className="font-bold text-gray-300 uppercase">Real-Time TTS Modulation Parameters</span>
          <span className="text-amber-400">EQ Active</span>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <div className="text-gray-500 mb-1">Pitch Multiplier</div>
            <div className="text-base font-bold text-gray-200">{telemetry.ttsModulation.pitchMultiplier}x</div>
          </div>
          <div>
            <div className="text-gray-500 mb-1">Speaking Rate Multiplier</div>
            <div className="text-base font-bold text-gray-200">{telemetry.ttsModulation.rateMultiplier}x</div>
          </div>
          <div>
            <div className="text-gray-500 mb-1">Emphasis Gain Boost</div>
            <div className="text-base font-bold text-gray-200">+{telemetry.ttsModulation.emphasisGain} dB</div>
          </div>
        </div>
      </div>
    </div>
  );
};
