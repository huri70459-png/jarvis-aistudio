import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type FormEvent,
} from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  ArrowRight,
  AudioLines,
  Maximize2,
  Mic,
  MicOff,
  Minus,
  Send,
  X,
} from 'lucide-react';
import { playJarvisCue, speakJarvis } from './audio/jarvisAudio';
import { BootSequenceOverlay } from './components/BootSequenceOverlay';
import { ConstellationParticles } from './components/ConstellationParticles';
import { ControlDock } from './components/ControlDock';
import { DiagnosticsOverlay } from './components/DiagnosticsOverlay';
import { HeroShaderStage } from './components/HeroShaderStage';
import { JarvisCore } from './components/JarvisCore';
import { MarkIIICanvas } from './components/MarkIIICanvas';
import { SparkBurstOverlay } from './components/motion-blocks/MotionBlocks';
import { ReferenceBlueprintModal } from './components/ReferenceBlueprintModal';
import { ShadeTunerPanel } from './components/ShadeTunerPanel';
import { TelemetryPanel } from './components/TelemetryPanel';
import { ThemeCalibrator } from './components/ThemeCalibrator';
import { TopHudBar } from './components/TopHudBar';
import { VoiceWave } from './components/VoiceWave';
import { hudContainerVariants } from './logic/hudMotionVariants';
import {
  DEFAULT_SHADER_TONE,
  INITIAL_SUIT_STATE,
  PALETTES,
  clampShaderTone,
  executeJarvisCommand,
  type CameraPresetId,
  type HotspotId,
  type ShaderToneConfig,
  type SuitState,
  type ViewMode,
} from './logic/jarvisCommands';
import {
  JARVIS_THEME_PRESETS,
  applyJarvisCssVars,
  useLandingJarvisStore,
  type ThemePreset,
} from './store/landingStore';
import {
  startContinuousVoiceSession,
  startVoiceListener,
} from './utils/voiceCommands';

function shouldSkipBoot(): boolean {
  if (typeof window === 'undefined') return false;
  const params = new URLSearchParams(window.location.search);
  return params.get('autostart') === '1';
}

function getInitialSuitState(): SuitState {
  const width = typeof window !== 'undefined' ? window.innerWidth : 1440;
  return {
    ...INITIAL_SUIT_STATE,
    diagnosticsOpen: width >= 768,
    shadeTunerOpen: width >= 1024,
  };
}

interface JarvisLandingPageProps {
  onEnterCommandCore: () => void;
  skipBoot?: boolean;
}

export function JarvisLandingPage({
  onEnterCommandCore,
  skipBoot = false,
}: JarvisLandingPageProps) {
  const [suitState, setSuitState] = useState<SuitState>(getInitialSuitState);
  const [booted, setBooted] = useState<boolean>(
    () => skipBoot || shouldSkipBoot() || INITIAL_SUIT_STATE.viewMode === 'core',
  );
  const [consoleOutput, setConsoleOutput] = useState<string>(
    'Systems calibrated. Click the mic or type a directive below.',
  );
  const [bannerText, setBannerText] = useState<string>('NEURAL CORE ONLINE');
  const [consoleOk, setConsoleOk] = useState<boolean>(true);
  const [hudHidden, setHudHidden] = useState<boolean>(false);
  const [referenceOpen, setReferenceOpen] = useState<boolean>(false);
  const [commandInput, setCommandInput] = useState<string>('');

  const primaryColor = useLandingJarvisStore((s) => s.primaryColor);
  const isListening = useLandingJarvisStore((s) => s.isListening);
  const voiceMode = useLandingJarvisStore((s) => s.voiceMode);
  const setPrimaryColor = useLandingJarvisStore((s) => s.setPrimaryColor);
  const setIsListening = useLandingJarvisStore((s) => s.setIsListening);
  const setVoiceMode = useLandingJarvisStore((s) => s.setVoiceMode);
  const setMicStatus = useLandingJarvisStore((s) => s.setMicStatus);
  const setInterimTranscript = useLandingJarvisStore((s) => s.setInterimTranscript);
  const setLastFinalTranscript = useLandingJarvisStore((s) => s.setLastFinalTranscript);
  const triggerPulse = useLandingJarvisStore((s) => s.triggerPulse);

  const isContinuousListening = voiceMode === 'continuous';

  const suitStateRef = useRef<SuitState>(suitState);
  const stopVoiceRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    suitStateRef.current = suitState;
  }, [suitState]);

  useEffect(() => {
    applyJarvisCssVars(primaryColor);
  }, [primaryColor]);

  const handleThemePresetSelect = useCallback((preset: ThemePreset) => {
    playJarvisCue('palette', suitStateRef.current.audioEnabled);
    triggerPulse();
    const mappedSuitPalette =
      preset.id === 'gold'
        ? 'gold'
        : preset.id === 'crimson'
          ? 'crimson'
          : 'stealth';
    setSuitState((prev) => ({ ...prev, palette: mappedSuitPalette }));
    setConsoleOutput(`Tone calibrated to ${preset.name} (${preset.color}).`);
    setBannerText(`TONE: ${preset.name.toUpperCase()}`);
    setConsoleOk(true);
  }, [triggerPulse]);

  const runCommand = useCallback(
    (raw: string) => {
      const normalized = raw.trim().toLowerCase();
      if (!normalized) return;

      if (normalized === 'stop listening') {
        stopVoiceRef.current?.();
        stopVoiceRef.current = null;
        setVoiceMode('off');
        setInterimTranscript('');
        setMicStatus('idle');
        setConsoleOutput('Continuous voice listening paused.');
        setBannerText('VOICE STANDBY');
        setConsoleOk(true);
        playJarvisCue('toggle', suitStateRef.current.audioEnabled);
        return;
      }

      if (
        normalized === 'launch' ||
        normalized === 'enter' ||
        normalized === 'open' ||
        normalized === 'hud' ||
        normalized === 'command core' ||
        normalized === 'open command core'
      ) {
        stopVoiceRef.current?.();
        stopVoiceRef.current = null;
        setVoiceMode('off');
        playJarvisCue('toggle', suitStateRef.current.audioEnabled);
        onEnterCommandCore();
        return;
      }

      // Direct Tone Calibration voice/text shortcuts
      const toneMatch = JARVIS_THEME_PRESETS.find(
        (p) =>
          normalized === p.id ||
          normalized === `theme ${p.id}` ||
          normalized === `tone ${p.id}` ||
          normalized === `palette ${p.id}` ||
          (p.id === 'crimson' && normalized === 'palette red'),
      );
      if (toneMatch) {
        setPrimaryColor(toneMatch.color, toneMatch.name);
        handleThemePresetSelect(toneMatch);
        return;
      }

      const res = executeJarvisCommand(raw, suitStateRef.current);
      setSuitState(res.nextState);
      suitStateRef.current = res.nextState;
      setConsoleOutput(res.output);
      setBannerText(res.bannerText);
      setConsoleOk(res.ok);
      triggerPulse();

      if (res.soundCue) {
        playJarvisCue(res.soundCue, res.nextState.audioEnabled);
      }
      if (res.speechText) {
        speakJarvis(res.speechText, res.nextState.audioEnabled);
      }
    },
    [
      handleThemePresetSelect,
      onEnterCommandCore,
      setInterimTranscript,
      setMicStatus,
      setPrimaryColor,
      setVoiceMode,
      triggerPulse,
    ],
  );

  const handleCoreCommandSubmit = useCallback(
    (e: FormEvent) => {
      e.preventDefault();
      if (!commandInput.trim()) return;
      runCommand(commandInput);
      setCommandInput('');
    },
    [commandInput, runCommand],
  );

  const handleHotspotActivate = useCallback(
    (id: HotspotId) => {
      if (id === 'reactor') runCommand('charge');
      else if (id === 'left-palm') runCommand('fire left');
      else if (id === 'right-palm') runCommand('fire right');
      else if (id === 'helmet') {
        runCommand(suitStateRef.current.eyesOn ? 'eyes off' : 'eyes on');
      }
    },
    [runCommand],
  );

  const handleToggleViewMode = useCallback(
    (mode: ViewMode) => {
      runCommand(`mode ${mode}`);
    },
    [runCommand],
  );

  const handleToggleDiagnostics = useCallback(() => {
    runCommand(
      suitStateRef.current.diagnosticsOpen
        ? 'diagnostics off'
        : 'diagnostics on',
    );
  }, [runCommand]);

  const handleToggleShadeTuner = useCallback(() => {
    runCommand(suitStateRef.current.shadeTunerOpen ? 'shade off' : 'shade on');
  }, [runCommand]);

  const handleUpdateShaderTone = useCallback(
    (patch: Partial<ShaderToneConfig>) => {
      setSuitState((prev) => ({
        ...prev,
        shaderTone: clampShaderTone(patch, prev.shaderTone),
      }));
    },
    [],
  );

  const handleResetShaderTone = useCallback(() => {
    setSuitState((prev) => ({
      ...prev,
      shaderTone: DEFAULT_SHADER_TONE,
    }));
    setConsoleOutput(
      'Hero shader contrast and color shades reset to calibrated profile.',
    );
    setBannerText('SHADE CALIBRATED');
  }, []);

  const handleCameraChange = useCallback(
    (id: CameraPresetId) => {
      runCommand(`camera ${id}`);
    },
    [runCommand],
  );

  const handleToggleAudio = useCallback(() => {
    setSuitState((prev) => {
      const next = { ...prev, audioEnabled: !prev.audioEnabled };
      if (next.audioEnabled) playJarvisCue('toggle', true);
      return next;
    });
  }, []);

  const stopActiveVoice = useCallback(() => {
    stopVoiceRef.current?.();
    stopVoiceRef.current = null;
    setVoiceMode('off');
    setInterimTranscript('');
    setMicStatus('idle');
  }, [setInterimTranscript, setMicStatus, setVoiceMode]);

  const handleToggleContinuousVoice = useCallback(() => {
    if (voiceMode === 'continuous') {
      stopActiveVoice();
      playJarvisCue('toggle', suitStateRef.current.audioEnabled);
      setConsoleOutput('Continuous voice listening paused.');
      setBannerText('VOICE STANDBY');
      setConsoleOk(true);
      return;
    }

    // Stop any existing single-shot listener before entering continuous mode
    stopVoiceRef.current?.();
    stopVoiceRef.current = null;

    playJarvisCue('toggle', suitStateRef.current.audioEnabled);
    setVoiceMode('continuous');
    setBannerText('CONTINUOUS LISTENING');

    stopVoiceRef.current = startContinuousVoiceSession({
      onFinalCommand: (cmd, rawTranscript) => {
        setLastFinalTranscript(rawTranscript);
        runCommand(cmd);
      },
      onInterimTranscript: (interim) => {
        setInterimTranscript(interim);
      },
      onMicStatusChange: (status) => {
        setMicStatus(status);
      },
      onStatusChange: (listening, note) => {
        if (!listening) {
          setVoiceMode('off');
        }
        if (note) {
          setConsoleOutput(note);
          setConsoleOk(listening || !note.toLowerCase().includes('denied'));
        }
      },
    });
  }, [
    runCommand,
    setInterimTranscript,
    setLastFinalTranscript,
    setMicStatus,
    setVoiceMode,
    stopActiveVoice,
    voiceMode,
  ]);

  const handleToggleVoice = useCallback(() => {
    if (isListening) {
      stopActiveVoice();
      setConsoleOutput('Voice stream paused.');
      setBannerText('VOICE STANDBY');
      return;
    }

    playJarvisCue('toggle', suitStateRef.current.audioEnabled);
    setVoiceMode('single');
    setBannerText('VOICE CAPTURE');

    const hasSpeechRecognition =
      typeof window !== 'undefined' &&
      ('SpeechRecognition' in window || 'webkitSpeechRecognition' in window);

    if (!hasSpeechRecognition) {
      setMicStatus('fallback');
      setConsoleOutput(
        'Web Speech API unavailable — acoustic listening preview active. Click mic to stop.',
      );
      setConsoleOk(true);
      return;
    }

    stopVoiceRef.current = startVoiceListener(
      (cmd) => {
        setLastFinalTranscript(cmd);
        runCommand(cmd);
      },
      (listening, note) => {
        if (!listening) {
          setVoiceMode('off');
        } else {
          setIsListening(true);
        }
        if (note) {
          setConsoleOutput(note);
          setConsoleOk(true);
        }
      },
      {
        onInterimTranscript: (interim) => setInterimTranscript(interim),
        onMicStatusChange: (status) => setMicStatus(status),
      },
    );
  }, [
    isListening,
    runCommand,
    setInterimTranscript,
    setIsListening,
    setLastFinalTranscript,
    setMicStatus,
    setVoiceMode,
    stopActiveVoice,
  ]);

  const handleToggleFullscreen = useCallback(() => {
    if (typeof document === 'undefined') return;
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen?.().catch(() => {});
    } else {
      document.exitFullscreen?.().catch(() => {});
    }
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA') return;
      if (e.key === 'h' || e.key === 'H') {
        setHudHidden((c) => !c);
      } else if (e.key === 'v' || e.key === 'V') {
        handleToggleContinuousVoice();
      } else if (e.key === 'Escape' && referenceOpen) {
        setReferenceOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [handleToggleContinuousVoice, referenceOpen]);

  useEffect(() => {
    return () => {
      stopVoiceRef.current?.();
      setVoiceMode('off');
      setInterimTranscript('');
      setMicStatus('idle');
    };
  }, [setInterimTranscript, setMicStatus, setVoiceMode]);

  const palette = PALETTES[suitState.palette];
  const hudCssVars = {
    '--hud-primary': palette.uiPrimary,
    '--hud-accent': palette.uiAccent,
  } as CSSProperties;

  const isCoreMode = suitState.viewMode === 'core';

  if (isCoreMode) {
    return (
      <main
        data-mode="core"
        data-listening={String(isListening)}
        className="jarvis-landing-root fixed inset-0 z-50 h-screen w-screen overflow-hidden bg-[#050505] text-white"
      >
        {/* Subtle radial depth glow matched to active tone */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-0 opacity-25 transition-opacity duration-500"
          style={{
            background:
              'radial-gradient(circle at 50% 48%, var(--jarvis-glow), transparent 60%)',
          }}
        />

        {/* 1. 3D Holographic Core Background Layer (z-0) */}
        <div className="absolute inset-0 z-0">
          <JarvisCore />
        </div>

        {/* 2. Foreground Desktop HUD Layer (z-10) */}
        <div className="pointer-events-none relative z-10 flex h-full flex-col items-center justify-between p-6 md:p-8">
          {/* Top Bar (Desktop Window Controls + View Mode Switcher + Command Core CTA) */}
          <motion.header
            data-tauri-drag-region
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
            className="pointer-events-auto flex w-full items-center justify-between gap-4"
          >
            {/* Zone 1: Brand Title */}
            <div className="flex items-center gap-3 shrink-0">
              <span className="font-display text-lg font-semibold tracking-[0.28em] text-white whitespace-nowrap shrink-0">
                J.A.R.V.I.S.
              </span>
            </div>

            {/* Zone 2: Interactive Viewport Mode Switcher */}
            <nav
              aria-label="Viewport Mode"
              className="hidden items-center gap-1 rounded-xl border border-white/10 bg-white/5 p-1 backdrop-blur-md md:flex"
            >
              {(
                [
                  { id: 'core', label: 'Hologram Core' },
                  { id: 'hero', label: 'Mark III Hero' },
                  { id: '3d', label: '3D Armor' },
                ] as const
              ).map((tab) => {
                const active = suitState.viewMode === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => handleToggleViewMode(tab.id)}
                    aria-pressed={active}
                    className={`rounded-lg px-3.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                      active
                        ? 'bg-white/15 text-white'
                        : 'text-white/60 hover:bg-white/5 hover:text-white'
                    }`}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </nav>

            {/* Zone 3: Command Core CTA + Desktop Window Controls */}
            <div className="flex items-center gap-3 shrink-0">
              <button
                type="button"
                onClick={onEnterCommandCore}
                className="flex items-center gap-2 rounded-xl border border-[var(--jarvis-primary)] bg-white/5 px-4 py-2 text-xs font-semibold tracking-wider text-white uppercase shadow-[0_0_16px_var(--jarvis-glow)] transition-all duration-200 hover:bg-white/15 whitespace-nowrap shrink-0"
              >
                <span>Command Core</span>
                <ArrowRight size={14} aria-hidden="true" />
              </button>

              <div
                className="hidden items-center gap-1.5 sm:flex"
                aria-label="Desktop Window Controls"
              >
                <button
                  type="button"
                  onClick={() => setHudHidden((h) => !h)}
                  title={hudHidden ? 'Restore HUD' : 'Minimize HUD (H)'}
                  aria-label={hudHidden ? 'Restore HUD' : 'Minimize HUD'}
                  className="flex h-7 w-7 items-center justify-center rounded-full border border-white/10 bg-white/5 text-white/60 transition-colors hover:border-white/25 hover:bg-white/15 hover:text-white"
                >
                  <Minus size={12} aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={handleToggleFullscreen}
                  title="Toggle Fullscreen"
                  aria-label="Toggle Fullscreen"
                  className="flex h-7 w-7 items-center justify-center rounded-full border border-white/10 bg-white/5 text-white/60 transition-colors hover:border-white/25 hover:bg-white/15 hover:text-white"
                >
                  <Maximize2 size={11} aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={onEnterCommandCore}
                  title="Proceed to Command Core"
                  aria-label="Proceed to Command Core"
                  className="flex h-7 w-7 items-center justify-center rounded-full border border-white/10 bg-white/5 text-white/60 transition-colors hover:border-rose-400/50 hover:bg-rose-500/20 hover:text-rose-200"
                >
                  <X size={12} aria-hidden="true" />
                </button>
              </div>
            </div>
          </motion.header>

          {/* Center Prompt */}
          {!hudHidden && (
            <motion.section
              aria-label="Assistant Greeting"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2, duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
              className="pointer-events-none flex flex-col items-center text-center"
            >
              <h1 className="font-display text-3xl font-semibold tracking-tight text-white md:text-5xl">
                How can I assist you?
              </h1>
              <p
                aria-live="polite"
                className={`mt-3 max-w-xl text-sm tracking-wide md:text-base ${
                  consoleOk ? 'text-white/65' : 'text-rose-300'
                }`}
              >
                {consoleOutput}
              </p>
            </motion.section>
          )}

          {/* Bottom Center: VoiceWave + Glassmorphic Command Input */}
          {!hudHidden && (
            <motion.section
              aria-label="Voice and Command Input"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4, duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
              className="pointer-events-auto w-full max-w-2xl"
            >
              <VoiceWave isListening={isListening} />

              <form onSubmit={handleCoreCommandSubmit} className="group relative mt-3">
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute -inset-0.5 rounded-2xl opacity-30 blur-md transition-opacity duration-300 group-focus-within:opacity-80 group-hover:opacity-55"
                  style={{
                    background:
                      'linear-gradient(90deg, var(--jarvis-primary), transparent 65%, var(--jarvis-primary))',
                  }}
                />
                <div className="relative flex items-center gap-2 rounded-2xl border border-white/15 bg-black/65 p-2 backdrop-blur-xl transition-colors duration-200 focus-within:border-[var(--jarvis-primary)] focus-within:shadow-[0_0_24px_var(--jarvis-glow)]">
                  <button
                    type="button"
                    onClick={handleToggleVoice}
                    aria-pressed={voiceMode === 'single'}
                    aria-label={
                      isListening ? 'Stop voice listening' : 'Single voice command'
                    }
                    title={
                      isListening ? 'Stop voice listening' : 'Single voice command'
                    }
                    className={`flex h-11 w-11 items-center justify-center rounded-xl transition-all duration-200 shrink-0 ${
                      voiceMode === 'single'
                        ? 'bg-[var(--jarvis-primary)] text-black shadow-[0_0_20px_var(--jarvis-glow)]'
                        : 'text-white/75 hover:bg-white/10 hover:text-white'
                    }`}
                  >
                    {isListening ? (
                      <Mic size={19} aria-hidden="true" />
                    ) : (
                      <MicOff size={19} aria-hidden="true" />
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={handleToggleContinuousVoice}
                    aria-pressed={isContinuousListening}
                    aria-label={
                      isContinuousListening
                        ? 'Stop continuous listening mode'
                        : 'Start continuous listening mode'
                    }
                    title="Dedicated Continuous Voice Listening Mode (Shortcut: V)"
                    className={`flex h-11 items-center gap-1.5 rounded-xl border px-3 text-xs font-semibold tracking-wide transition-all duration-200 whitespace-nowrap shrink-0 ${
                      isContinuousListening
                        ? 'border-[var(--jarvis-primary)] bg-[var(--jarvis-primary)] text-black shadow-[0_0_20px_var(--jarvis-glow)]'
                        : 'border-white/10 bg-white/5 text-white/80 hover:border-white/25 hover:bg-white/10 hover:text-white'
                    }`}
                  >
                    <AudioLines size={15} aria-hidden="true" />
                    <span>{isContinuousListening ? 'Listening' : 'Continuous'}</span>
                  </button>

                  <input
                    type="text"
                    value={commandInput}
                    onChange={(e) => setCommandInput(e.target.value)}
                    placeholder="Ask J.A.R.V.I.S. or try: mode hero · mode 3d · palette gold · launch"
                    aria-label="Command input"
                    className="w-full bg-transparent px-2 py-2 text-sm text-white placeholder:text-white/35 focus:outline-none md:text-base"
                  />

                  <button
                    type="submit"
                    aria-label="Send command"
                    className="flex h-11 w-11 items-center justify-center rounded-xl text-white/75 transition-colors duration-200 hover:bg-white/10 hover:text-[var(--jarvis-primary)] shrink-0"
                  >
                    <Send size={18} aria-hidden="true" />
                  </button>
                </div>
              </form>

              {isContinuousListening && (
                <p className="mt-2 text-center font-mono-hud text-[11px] text-white/55">
                  Hands-free active · Try &ldquo;palette gold&rdquo;, &ldquo;mode hero&rdquo;, &ldquo;mode 3d&rdquo;, &ldquo;launch&rdquo;, or &ldquo;stop listening&rdquo; · Press V to toggle
                </p>
              )}

              {/* Mobile viewport switcher */}
              <div className="mt-3 flex items-center justify-center gap-2 md:hidden">
                <button
                  type="button"
                  onClick={() => handleToggleViewMode('hero')}
                  className="rounded-lg border border-white/15 bg-white/5 px-3 py-1.5 text-xs text-white/80"
                >
                  Mark III Hero
                </button>
                <button
                  type="button"
                  onClick={() => handleToggleViewMode('3d')}
                  className="rounded-lg border border-white/15 bg-white/5 px-3 py-1.5 text-xs text-white/80"
                >
                  3D Armor
                </button>
              </div>
            </motion.section>
          )}
        </div>

        {/* 3. Floating Tone Calibration HUD */}
        {!hudHidden && (
          <ThemeCalibrator onSelectPreset={handleThemePresetSelect} />
        )}
      </main>
    );
  }

  return (
    <main
      data-palette={suitState.palette}
      data-eyes={suitState.eyesOn ? 'on' : 'off'}
      data-exploded={String(suitState.exploded)}
      data-diagnostics={String(suitState.diagnosticsOpen)}
      data-booted={String(booted)}
      data-particles={suitState.particles}
      data-camera={suitState.cameraPreset}
      data-mode={suitState.viewMode}
      data-burst={suitState.activeBurst}
      data-charge={suitState.reactorCharge}
      style={hudCssVars}
      className="jarvis-landing-root fixed inset-0 z-50 h-screen w-screen overflow-hidden bg-[#030305] text-[#f3e9ea]"
    >
      {/* Active Viewport: Hero GLSL Shader Stage OR Full 3D Rotatable Mark III Chassis */}
      {suitState.viewMode === 'hero' ? (
        <HeroShaderStage
          suitState={suitState}
          onHotspotActivate={handleHotspotActivate}
        />
      ) : (
        <MarkIIICanvas
          suitState={suitState}
          onHotspotActivate={handleHotspotActivate}
          showHotspotMarkers={booted && !hudHidden}
        />
      )}

      {/* Constellation Particle Network Overlay */}
      <ConstellationParticles suitState={suitState} />

      {/* Radial Spark Burst FX on weapon / reactor activation */}
      <SparkBurstOverlay
        burstNonce={suitState.burstNonce}
        accentHex={palette.uiAccent}
      />

      {/* Orchestrated Staggered HUD Entrance Layer */}
      <motion.div
        data-testid="hud-stagger-container"
        variants={hudContainerVariants}
        initial="hidden"
        animate={booted ? 'visible' : 'hidden'}
        className="pointer-events-none fixed inset-0 z-25"
      >
        <TopHudBar
          suitState={suitState}
          bannerText={bannerText}
          voiceListening={isListening}
          continuousListening={isContinuousListening}
          hudHidden={hudHidden}
          onToggleViewMode={handleToggleViewMode}
          onToggleDiagnostics={handleToggleDiagnostics}
          onToggleShadeTuner={handleToggleShadeTuner}
          onToggleAudio={handleToggleAudio}
          onToggleVoice={handleToggleVoice}
          onToggleContinuousVoice={handleToggleContinuousVoice}
          onToggleHudHidden={() => setHudHidden((v) => !v)}
          onOpenReference={() => setReferenceOpen(true)}
          onEnterCommandCore={onEnterCommandCore}
        />

        <TelemetryPanel
          suitState={suitState}
          hudHidden={hudHidden}
          onCameraChange={handleCameraChange}
        />

        <AnimatePresence>
          {suitState.shadeTunerOpen && !hudHidden && (
            <ShadeTunerPanel
              key="shade-tuner-panel"
              suitState={suitState}
              onUpdateTone={handleUpdateShaderTone}
              onResetTone={handleResetShaderTone}
              onClose={() => runCommand('shade off')}
            />
          )}
        </AnimatePresence>

        <AnimatePresence>
          {suitState.diagnosticsOpen && !hudHidden && (
            <DiagnosticsOverlay
              suitState={suitState}
              onClose={() => runCommand('diagnostics off')}
            />
          )}
        </AnimatePresence>

        <ControlDock
          suitState={suitState}
          consoleOutput={consoleOutput}
          consoleOk={consoleOk}
          collapsed={hudHidden}
          onRunCommand={runCommand}
        />
      </motion.div>

      {/* Suit Schematic & Live Core Diagnostics Modal */}
      <ReferenceBlueprintModal
        open={referenceOpen}
        onClose={() => setReferenceOpen(false)}
        suitState={suitState}
      />

      {/* Calibration Boot Sequence Overlay */}
      <AnimatePresence>
        {!booted && (
          <BootSequenceOverlay
            onComplete={() => setBooted(true)}
            accentHex={palette.uiAccent}
          />
        )}
      </AnimatePresence>
    </main>
  );
}
