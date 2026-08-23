// Web Audio API Synthesizer for J.A.R.V.I.S. Audio Feedback Cues & Audible Alert System

let audioCtx: AudioContext | null = null;
let lastClickPan: number = 0;

if (typeof window !== 'undefined') {
  window.addEventListener('click', (e) => {
    const x = e.clientX;
    const width = window.innerWidth || 1;
    // Map click x to -0.85 to 0.85 for beautiful, crisp stereo panned spatial audio feedback
    lastClickPan = ((x / width) * 2 - 1) * 0.85;
  }, { passive: true });
}

function connectTerminalNode(node: AudioNode, ctx: AudioContext, panOverride?: number): void {
  const panValue = panOverride !== undefined ? panOverride : lastClickPan;
  if (panValue !== 0 && ctx.createStereoPanner) {
    try {
      const panner = ctx.createStereoPanner();
      panner.pan.setValueAtTime(panValue, ctx.currentTime);
      node.connect(panner);
      panner.connect(ctx.destination);
      return;
    } catch (e) {
      // Fall back
    }
  }
  node.connect(ctx.destination);
}

export function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  if (!audioCtx) {
    const AudioContextClass = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (AudioContextClass) {
      audioCtx = new AudioContextClass();
    }
  }
  if (audioCtx && audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

export type SoundEffectType = 
  | 'click' 
  | 'state_change' 
  | 'listening' 
  | 'guardian_voting' 
  | 'confirm' 
  | 'deny' 
  | 'error' 
  | 'heartbeat'
  | 'unauthorized_access'
  | 'high_memory_load'
  | 'security_alert'
  | 'reexecute'
  | 'macro_execute'
  | 'boot_startup'
  | 'wake_word_trigger'
  | 'barge_in_duck';

export interface AudibleAlertConfig {
  id: SoundEffectType;
  title: string;
  category: 'SECURITY' | 'PERFORMANCE' | 'SYSTEM' | 'INTERACTION';
  description: string;
  triggerEvent: string;
  severity: 'CRITICAL' | 'WARNING' | 'INFO';
}

export const SYSTEM_AUDIBLE_ALERTS: AudibleAlertConfig[] = [
  {
    id: 'unauthorized_access',
    title: 'Unauthorized Access Alert',
    category: 'SECURITY',
    description: 'Dissonant dual-pulse cybernetic alarm signaling policy violations, invalid PIN attempts, or security breaches.',
    triggerEvent: 'Invalid PIN entered, OPA policy block, Emergency Halt engagement, or unauthorized privilege escalation.',
    severity: 'CRITICAL'
  },
  {
    id: 'high_memory_load',
    title: 'High Memory Load Alert',
    category: 'PERFORMANCE',
    description: 'Resonant amber modulated frequency sweep signaling heap memory pressure (>3000MB) or CPU thermal threshold crossing.',
    triggerEvent: 'RAM usage > 3000MB, CPU spike > 75%, or container memory saturation.',
    severity: 'WARNING'
  },
  {
    id: 'security_alert',
    title: 'Guardian Security Mesh Alert',
    category: 'SECURITY',
    description: 'Multi-harmonic attention chime triggered when a Tier 2 or Tier 3 action requires human biometric/voice confirmation.',
    triggerEvent: 'Tier 2/3 action queue assignment by Guardian Consensus.',
    severity: 'WARNING'
  },
  {
    id: 'reexecute',
    title: 'Command Re-execution Cue',
    category: 'INTERACTION',
    description: 'High-speed ascending acoustic confirmation ping for re-executing historic commands.',
    triggerEvent: 'Re-running commands from the Search History tab.',
    severity: 'INFO'
  }
];

export function playSoundEffect(type: SoundEffectType, enabled: boolean = true, pan?: number): void {
  if (!enabled) return;
  const ctx = getAudioContext();
  if (!ctx) return;

  try {
    const now = ctx.currentTime;

    switch (type) {
      case 'click': {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(800, now);
        osc.frequency.exponentialRampToValueAtTime(400, now + 0.04);
        gain.gain.setValueAtTime(0.08, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.04);
        osc.connect(gain);
        connectTerminalNode(gain, ctx, pan);
        osc.start(now);
        osc.stop(now + 0.04);
        break;
      }

      case 'state_change': {
        const osc1 = ctx.createOscillator();
        const osc2 = ctx.createOscillator();
        const gain = ctx.createGain();
        
        osc1.type = 'sine';
        osc2.type = 'triangle';
        
        osc1.frequency.setValueAtTime(520, now);
        osc1.frequency.exponentialRampToValueAtTime(1040, now + 0.1);
        
        osc2.frequency.setValueAtTime(780, now);
        osc2.frequency.exponentialRampToValueAtTime(1560, now + 0.1);

        gain.gain.setValueAtTime(0.06, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.12);

        osc1.connect(gain);
        osc2.connect(gain);
        connectTerminalNode(gain, ctx, pan);

        osc1.start(now);
        osc2.start(now);
        osc1.stop(now + 0.12);
        osc2.stop(now + 0.12);
        break;
      }

      case 'listening': {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(350, now);
        osc.frequency.exponentialRampToValueAtTime(880, now + 0.15);
        gain.gain.setValueAtTime(0.07, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.15);
        osc.connect(gain);
        connectTerminalNode(gain, ctx, pan);
        osc.start(now);
        osc.stop(now + 0.15);
        break;
      }

      case 'guardian_voting': {
        // Dual harmonic pulse
        [440, 660, 880].forEach((freq, idx) => {
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          osc.type = 'sine';
          osc.frequency.setValueAtTime(freq, now + idx * 0.04);
          gain.gain.setValueAtTime(0.04, now + idx * 0.04);
          gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.04 + 0.08);
          osc.connect(gain);
          connectTerminalNode(gain, ctx, pan);
          osc.start(now + idx * 0.04);
          osc.stop(now + idx * 0.04 + 0.08);
        });
        break;
      }

      case 'confirm': {
        // Major chord affirmation
        [523.25, 659.25, 783.99].forEach((freq) => {
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          osc.type = 'sine';
          osc.frequency.setValueAtTime(freq, now);
          gain.gain.setValueAtTime(0.08, now);
          gain.gain.exponentialRampToValueAtTime(0.001, now + 0.25);
          osc.connect(gain);
          connectTerminalNode(gain, ctx, pan);
          osc.start(now);
          osc.stop(now + 0.25);
        });
        break;
      }

      case 'deny': {
        // Low descending buzz
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(320, now);
        osc.frequency.exponentialRampToValueAtTime(140, now + 0.2);
        gain.gain.setValueAtTime(0.08, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.2);
        osc.connect(gain);
        connectTerminalNode(gain, ctx, pan);
        osc.start(now);
        osc.stop(now + 0.2);
        break;
      }

      case 'error': {
        // Dual alert blip
        [0, 0.1].forEach((delay) => {
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          osc.type = 'square';
          osc.frequency.setValueAtTime(750, now + delay);
          gain.gain.setValueAtTime(0.09, now + delay);
          gain.gain.exponentialRampToValueAtTime(0.001, now + delay + 0.08);
          osc.connect(gain);
          connectTerminalNode(gain, ctx, pan);
          osc.start(now + delay);
          osc.stop(now + delay + 0.08);
        });
        break;
      }

      case 'heartbeat': {
        // Very soft low thud
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(70, now);
        osc.frequency.exponentialRampToValueAtTime(35, now + 0.08);
        gain.gain.setValueAtTime(0.05, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.08);
        osc.connect(gain);
        connectTerminalNode(gain, ctx, pan);
        osc.start(now);
        osc.stop(now + 0.08);
        break;
      }

      case 'unauthorized_access': {
        // AUDIBLE ALERT: Distinct subtle cybernetic warning tone for Unauthorized Access
        // Uses a rapid 3-pulse dissonant interval (minor second 880Hz + 932Hz) with sharp bandpass cutoff
        const filter = ctx.createBiquadFilter();
        filter.type = 'bandpass';
        filter.frequency.setValueAtTime(880, now);
        filter.Q.setValueAtTime(3.5, now);
        connectTerminalNode(filter, ctx, pan);

        [0, 0.11, 0.22].forEach((offset) => {
          const osc1 = ctx.createOscillator();
          const osc2 = ctx.createOscillator();
          const gain = ctx.createGain();

          osc1.type = 'sawtooth';
          osc2.type = 'sine';

          // Dissonant interval pair (A5 and Bb5) creating instant auditory tension
          osc1.frequency.setValueAtTime(880, now + offset);
          osc1.frequency.exponentialRampToValueAtTime(440, now + offset + 0.08);

          osc2.frequency.setValueAtTime(932.33, now + offset);
          osc2.frequency.exponentialRampToValueAtTime(466.16, now + offset + 0.08);

          gain.gain.setValueAtTime(0.12, now + offset);
          gain.gain.exponentialRampToValueAtTime(0.001, now + offset + 0.09);

          osc1.connect(gain);
          osc2.connect(gain);
          osc1.connect(filter);
          osc2.connect(filter);

          osc1.start(now + offset);
          osc2.start(now + offset);
          osc1.stop(now + offset + 0.09);
          osc2.stop(now + offset + 0.09);
        });
        break;
      }

      case 'high_memory_load': {
        // AUDIBLE ALERT: Distinct subtle warm amber pulsing harmonic sweep for High Memory Load
        // Modulated dual triangle sweep with subtle resonance representing resource pressure
        const filter = ctx.createBiquadFilter();
        filter.type = 'lowpass';
        filter.frequency.setValueAtTime(650, now);
        filter.Q.setValueAtTime(4.0, now);
        connectTerminalNode(filter, ctx, pan);

        [0, 0.15].forEach((offset) => {
          const osc = ctx.createOscillator();
          const subOsc = ctx.createOscillator();
          const gain = ctx.createGain();

          osc.type = 'triangle';
          subOsc.type = 'sine';

          // Upward then downward frequency sweep (280Hz -> 560Hz -> 370Hz)
          osc.frequency.setValueAtTime(280, now + offset);
          osc.frequency.exponentialRampToValueAtTime(560, now + offset + 0.06);
          osc.frequency.exponentialRampToValueAtTime(370, now + offset + 0.13);

          subOsc.frequency.setValueAtTime(140, now + offset);
          subOsc.frequency.exponentialRampToValueAtTime(280, now + offset + 0.06);
          subOsc.frequency.exponentialRampToValueAtTime(185, now + offset + 0.13);

          gain.gain.setValueAtTime(0.09, now + offset);
          gain.gain.exponentialRampToValueAtTime(0.001, now + offset + 0.14);

          osc.connect(gain);
          subOsc.connect(gain);
          osc.connect(filter);
          subOsc.connect(filter);

          osc.start(now + offset);
          subOsc.start(now + offset);
          osc.stop(now + offset + 0.14);
          subOsc.stop(now + offset + 0.14);
        });
        break;
      }

      case 'security_alert': {
        // Subtle cybernetic chime for security confirmation alerts
        [587.33, 880, 1174.66].forEach((freq, idx) => {
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          osc.type = 'sine';
          osc.frequency.setValueAtTime(freq, now + idx * 0.05);
          gain.gain.setValueAtTime(0.07, now + idx * 0.05);
          gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.05 + 0.15);
          osc.connect(gain);
          connectTerminalNode(gain, ctx, pan);
          osc.start(now + idx * 0.05);
          osc.stop(now + idx * 0.05 + 0.15);
        });
        break;
      }

      case 'reexecute': {
        // High-tech ascending dual chime for re-executing command history
        [440, 880, 1320].forEach((freq, idx) => {
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          osc.type = 'triangle';
          osc.frequency.setValueAtTime(freq, now + idx * 0.035);
          gain.gain.setValueAtTime(0.06, now + idx * 0.035);
          gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.035 + 0.08);
          osc.connect(gain);
          connectTerminalNode(gain, ctx, pan);
          osc.start(now + idx * 0.035);
          osc.stop(now + idx * 0.035 + 0.08);
        });
        break;
      }

      case 'macro_execute': {
        // Futuristic multi-tier frequency flourish for macro dispatch
        [523.25, 659.25, 783.99, 1046.5].forEach((freq, idx) => {
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          osc.type = 'sine';
          osc.frequency.setValueAtTime(freq, now + idx * 0.03);
          osc.frequency.exponentialRampToValueAtTime(freq * 1.2, now + idx * 0.03 + 0.06);
          gain.gain.setValueAtTime(0.08, now + idx * 0.03);
          gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.03 + 0.12);
          osc.connect(gain);
          connectTerminalNode(gain, ctx, pan);
          osc.start(now + idx * 0.03);
          osc.stop(now + idx * 0.03 + 0.12);
        });
        break;
      }

      case 'boot_startup': {
        // Iconic ascending Arc Reactor activation chime
        [261.63, 329.63, 392.00, 523.25, 659.25, 1046.5].forEach((freq, idx) => {
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          osc.type = 'triangle';
          osc.frequency.setValueAtTime(freq, now + idx * 0.06);
          gain.gain.setValueAtTime(0.07, now + idx * 0.06);
          gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.06 + 0.22);
          osc.connect(gain);
          connectTerminalNode(gain, ctx, pan);
          osc.start(now + idx * 0.06);
          osc.stop(now + idx * 0.06 + 0.22);
        });
        break;
      }

      case 'wake_word_trigger': {
        // High-tech attentiveness chime when 'Jarvis' wake-word is detected
        [587.33, 880.00].forEach((freq, idx) => {
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          osc.type = 'sine';
          osc.frequency.setValueAtTime(freq, now + idx * 0.08);
          osc.frequency.exponentialRampToValueAtTime(freq * 1.05, now + idx * 0.08 + 0.15);
          gain.gain.setValueAtTime(0.09, now + idx * 0.08);
          gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.08 + 0.2);
          osc.connect(gain);
          connectTerminalNode(gain, ctx, pan);
          osc.start(now + idx * 0.08);
          osc.stop(now + idx * 0.08 + 0.2);
        });
        break;
      }

      case 'barge_in_duck': {
        // Ultra-fast sub-10ms downward ducking frequency pulse indicating instant barge-in interruption
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(920, now);
        osc.frequency.exponentialRampToValueAtTime(160, now + 0.06);
        gain.gain.setValueAtTime(0.12, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.06);
        osc.connect(gain);
        connectTerminalNode(gain, ctx, pan);
        osc.start(now);
        osc.stop(now + 0.06);
        break;
      }
    }
  } catch (e) {
    // Ignore audio autoplay restrictions gracefully
  }
}

