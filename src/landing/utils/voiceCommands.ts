import {
  liveAudioTelemetry,
  resetLiveAudioTelemetry,
  type MicStreamStatus,
} from '../store/landingStore';

interface SpeechRecognitionAlternativeLike {
  transcript: string;
  confidence?: number;
}

interface SpeechRecognitionResultLike {
  isFinal: boolean;
  length: number;
  0: SpeechRecognitionAlternativeLike;
}

interface SpeechRecognitionEventLike {
  resultIndex: number;
  results: ArrayLike<SpeechRecognitionResultLike>;
}

interface SpeechRecognitionLike {
  continuous: boolean;
  interimResults: boolean;
  lang: string;
  maxAlternatives?: number;
  onstart: (() => void) | null;
  onresult: ((event: SpeechRecognitionEventLike) => void) | null;
  onerror: ((event: { error?: string }) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
  abort?: () => void;
}

function getSpeechCtor(): (new () => SpeechRecognitionLike) | null {
  if (typeof window === 'undefined') return null;
  const w = window as unknown as {
    SpeechRecognition?: new () => SpeechRecognitionLike;
    webkitSpeechRecognition?: new () => SpeechRecognitionLike;
  };
  return w.SpeechRecognition || w.webkitSpeechRecognition || null;
}

export function isVoiceRecognitionSupported(): boolean {
  return getSpeechCtor() !== null;
}

export function normalizeSpokenCommand(transcript: string): string {
  const lower = transcript
    .trim()
    .toLowerCase()
    .replace(/^(hey\s+)?(jarvis|j\.a\.r\.v\.i\.s\.?)[,\s]*/i, '')
    .trim();

  if (!lower) return '';
  if (
    lower.includes('stop listening') ||
    lower.includes('pause voice') ||
    lower.includes('mute mic') ||
    lower === 'standby'
  ) {
    return 'stop listening';
  }
  if (
    lower.includes('command core') ||
    lower.includes('open dashboard') ||
    lower.includes('launch app') ||
    lower === 'launch' ||
    lower === 'enter'
  ) {
    return 'launch';
  }
  if (
    lower.includes('hologram') ||
    lower.includes('neural core') ||
    lower.includes('core mode')
  ) {
    return 'mode core';
  }
  if (lower.includes('hero mode') || lower.includes('mark 3') || lower.includes('mark three')) {
    return 'mode hero';
  }
  if (lower.includes('3d') || lower.includes('chassis') || lower.includes('armor view')) {
    return 'mode 3d';
  }
  if (lower.includes('unibeam') || lower.includes('uni beam')) return 'unibeam';
  if (lower.includes('charge')) return 'charge';
  if (lower.includes('fire left')) return 'fire left';
  if (lower.includes('fire right')) return 'fire right';
  if (lower.includes('fire') || lower.includes('repulsor')) return 'fire';
  if (lower.includes('eyes off')) return 'eyes off';
  if (lower.includes('eyes on')) return 'eyes on';
  if (lower.includes('cyan') || lower.includes('blue')) return 'palette cyan';
  if (lower.includes('purple') || lower.includes('violet')) return 'palette purple';
  if (lower.includes('gold') || lower.includes('amber')) return 'palette gold';
  if (lower.includes('stealth')) return 'palette stealth';
  if (lower.includes('crimson') || lower.includes('red')) return 'palette crimson';
  if (lower.includes('orbit')) return 'particles orbit';
  if (lower.includes('repel')) return 'particles repel';
  if (lower.includes('float')) return 'particles float';
  if (lower.includes('explode') || lower.includes('open armor')) return 'explode on';
  if (lower.includes('lock armor') || lower.includes('assemble')) return 'explode off';
  if (lower.includes('status')) return 'status';
  if (lower.includes('help')) return 'help';
  return lower;
}

/**
 * Starts a real-time Web Audio API AnalyserNode microphone stream and writes
 * normalized 24-band spectrum levels into `liveAudioTelemetry` at 60fps.
 * Returns a cleanup function that releases microphone tracks and AudioContext.
 */
export function startLiveMicAnalyzer(
  onMicStatus?: (status: MicStreamStatus) => void,
): () => void {
  let stopped = false;
  let rafId = 0;
  let stream: MediaStream | null = null;
  let audioCtx: AudioContext | null = null;

  const cleanup = () => {
    stopped = true;
    if (rafId) {
      window.cancelAnimationFrame(rafId);
      rafId = 0;
    }
    if (stream) {
      stream.getTracks().forEach((track) => track.stop());
      stream = null;
    }
    if (audioCtx) {
      audioCtx.close().catch(() => {});
      audioCtx = null;
    }
    resetLiveAudioTelemetry();
  };

  if (
    typeof navigator === 'undefined' ||
    !navigator.mediaDevices?.getUserMedia
  ) {
    liveAudioTelemetry.hasLiveMic = false;
    onMicStatus?.('fallback');
    return cleanup;
  }

  navigator.mediaDevices
    .getUserMedia({
      audio: {
        echoCancellation: true,
        noiseSuppression: true,
        autoGainControl: true,
      },
    })
    .then((mediaStream) => {
      if (stopped) {
        mediaStream.getTracks().forEach((track) => track.stop());
        return;
      }

      stream = mediaStream;
      const AudioCtxCtor =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext })
          .webkitAudioContext;

      if (!AudioCtxCtor) {
        liveAudioTelemetry.hasLiveMic = false;
        onMicStatus?.('fallback');
        return;
      }

      audioCtx = new AudioCtxCtor();
      const source = audioCtx.createMediaStreamSource(mediaStream);
      const analyser = audioCtx.createAnalyser();
      analyser.fftSize = 128;
      analyser.smoothingTimeConstant = 0.78;
      source.connect(analyser);

      const freqData = new Uint8Array(analyser.frequencyBinCount);
      const barCount = liveAudioTelemetry.bars.length;
      const half = Math.floor(barCount / 2);

      liveAudioTelemetry.hasLiveMic = true;
      onMicStatus?.('live');

      const sampleFrame = () => {
        if (stopped) return;
        analyser.getByteFrequencyData(freqData);

        // Focus on human speech fundamental + harmonic bins (bins 1..30)
        let energySum = 0;
        const usableBins = Math.min(30, freqData.length);

        for (let i = 0; i < half; i++) {
          const binIdx = Math.min(
            usableBins - 1,
            1 + Math.floor((i / half) * (usableBins - 2)),
          );
          const raw = freqData[binIdx] / 255;
          // Boost voice sensitivity gently with gamma curve
          const shaped = Math.min(1, Math.pow(raw * 1.35, 0.85));
          // Symmetric center-weighted spectrum distribution
          const leftIdx = half - 1 - i;
          const rightIdx = half + i;
          liveAudioTelemetry.bars[leftIdx] = shaped;
          liveAudioTelemetry.bars[rightIdx] = shaped;
          energySum += shaped;
        }

        const avg = energySum / half;
        liveAudioTelemetry.level = liveAudioTelemetry.level * 0.65 + avg * 0.35;

        rafId = window.requestAnimationFrame(sampleFrame);
      };

      rafId = window.requestAnimationFrame(sampleFrame);
    })
    .catch(() => {
      if (!stopped) {
        liveAudioTelemetry.hasLiveMic = false;
        onMicStatus?.('fallback');
      }
    });

  return cleanup;
}

export interface ContinuousVoiceCallbacks {
  onFinalCommand: (command: string, rawTranscript: string) => void;
  onInterimTranscript?: (transcript: string) => void;
  onStatusChange: (listening: boolean, note?: string) => void;
  onMicStatusChange?: (status: MicStreamStatus) => void;
}

/**
 * Starts a dedicated continuous Web Speech API voice listening session paired
 * with a real-time Web Audio AnalyserNode waveform stream and auto-restart watchdog.
 */
export function startContinuousVoiceSession(
  callbacks: ContinuousVoiceCallbacks,
): () => void {
  const {
    onFinalCommand,
    onInterimTranscript,
    onStatusChange,
    onMicStatusChange,
  } = callbacks;

  let active = true;
  let restartTimer: number | null = null;
  let recognition: SpeechRecognitionLike | null = null;

  const stopMicAnalyzer = startLiveMicAnalyzer(onMicStatusChange);
  const Ctor = getSpeechCtor();

  if (!Ctor) {
    onStatusChange(
      true,
      'Continuous acoustic waveform active (browser Web Speech API unavailable — type commands below).',
    );
    return () => {
      active = false;
      stopMicAnalyzer();
      onInterimTranscript?.('');
      onStatusChange(false, 'Continuous listening stopped.');
    };
  }

  const launchRecognition = () => {
    if (!active) return;

    const rec = new Ctor();
    rec.continuous = true;
    rec.interimResults = true;
    rec.lang = 'en-US';
    rec.maxAlternatives = 1;
    recognition = rec;

    rec.onstart = () => {
      if (!active) return;
      onStatusChange(
        true,
        'Continuous listening active — speak commands naturally (say "stop listening" to pause).',
      );
    };

    rec.onresult = (event) => {
      if (!active) return;
      let interim = '';

      for (let i = event.resultIndex; i < event.results.length; i++) {
        const result = event.results[i];
        const transcript = result[0]?.transcript?.trim() ?? '';
        if (!transcript) continue;

        if (result.isFinal) {
          onInterimTranscript?.('');
          const mapped = normalizeSpokenCommand(transcript);
          if (mapped) {
            onFinalCommand(mapped, transcript);
          }
        } else {
          interim = interim ? `${interim} ${transcript}` : transcript;
        }
      }

      if (interim) {
        onInterimTranscript?.(interim);
      }
    };

    rec.onerror = (ev) => {
      if (!active) return;
      const errCode = ev.error ?? 'unknown';

      // Fatal permission / hardware errors: stop session cleanly
      if (
        errCode === 'not-allowed' ||
        errCode === 'service-not-allowed' ||
        errCode === 'audio-capture'
      ) {
        active = false;
        stopMicAnalyzer();
        onMicStatusChange?.('error');
        onInterimTranscript?.('');
        onStatusChange(
          false,
          'Microphone permission denied or no audio capture device found.',
        );
        return;
      }

      // Transient errors (no-speech, network, aborted) are handled by onend restart
    };

    rec.onend = () => {
      if (!active) return;
      onInterimTranscript?.('');
      restartTimer = window.setTimeout(() => {
        if (active) {
          launchRecognition();
        }
      }, 260);
    };

    try {
      rec.start();
    } catch {
      if (active) {
        restartTimer = window.setTimeout(() => {
          if (active) launchRecognition();
        }, 500);
      }
    }
  };

  launchRecognition();

  return () => {
    active = false;
    if (restartTimer !== null) {
      window.clearTimeout(restartTimer);
      restartTimer = null;
    }
    if (recognition) {
      recognition.onend = null;
      recognition.onerror = null;
      recognition.onresult = null;
      try {
        recognition.stop();
      } catch {
        // ignore stop errors
      }
      recognition = null;
    }
    stopMicAnalyzer();
    onInterimTranscript?.('');
    onStatusChange(false, 'Continuous voice listening paused.');
  };
}

/**
 * Single-shot voice command capture paired with live microphone waveform feedback.
 */
export function startVoiceListener(
  onCommand: (cmd: string) => void,
  onStatusChange: (listening: boolean, note?: string) => void,
  options?: {
    onInterimTranscript?: (transcript: string) => void;
    onMicStatusChange?: (status: MicStreamStatus) => void;
  },
): () => void {
  const stopMicAnalyzer = startLiveMicAnalyzer(options?.onMicStatusChange);
  const Ctor = getSpeechCtor();

  if (!Ctor) {
    onStatusChange(
      false,
      'Speech recognition unavailable in this browser. Use the command console below.',
    );
    stopMicAnalyzer();
    return () => {};
  }

  const recognition = new Ctor();
  recognition.continuous = false;
  recognition.interimResults = true;
  recognition.lang = 'en-US';

  const cleanup = () => {
    stopMicAnalyzer();
    options?.onInterimTranscript?.('');
  };

  recognition.onresult = (event) => {
    let interim = '';
    for (let i = event.resultIndex; i < event.results.length; i++) {
      const result = event.results[i];
      const raw = result[0]?.transcript?.trim() ?? '';
      if (!raw) continue;
      if (result.isFinal) {
        options?.onInterimTranscript?.('');
        const mapped = normalizeSpokenCommand(raw);
        if (mapped) onCommand(mapped);
      } else {
        interim = interim ? `${interim} ${raw}` : raw;
      }
    }
    if (interim) {
      options?.onInterimTranscript?.(interim);
    }
  };

  recognition.onerror = (ev) => {
    cleanup();
    onStatusChange(false, `Voice input stopped (${ev.error ?? 'idle'}).`);
  };

  recognition.onend = () => {
    cleanup();
    onStatusChange(false);
  };

  try {
    recognition.start();
    onStatusChange(true, 'Listening for a single voice command...');
  } catch {
    cleanup();
    onStatusChange(false, 'Microphone permission blocked or unavailable.');
  }

  return () => {
    cleanup();
    try {
      recognition.stop();
    } catch {
      // ignore
    }
  };
}
