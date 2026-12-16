import { lazy, Suspense, useEffect } from 'react';
import { useJarvisStore } from './stores/jarvisStore';
import { ErrorBoundary } from './components/ErrorBoundary';
import { PhaseTransition } from './components/PhaseTransition';

// Heavy surfaces split out of the main bundle.
const JarvisLandingPage = lazy(() =>
  import('./landing/JarvisLandingPage').then((m) => ({
    default: m.JarvisLandingPage,
  })),
);
const OSDashboard = lazy(() => import('./os/OSDashboard'));

function BootFallback() {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#030305] text-white/70 font-mono text-sm tracking-widest">
      <span className="animate-pulse">INITIALIZING NEURAL CORE…</span>
    </div>
  );
}

export default function App() {
  const phase = useJarvisStore((s) => s.phase);
  const setPhase = useJarvisStore((s) => s.setPhase);

  useEffect(() => {
    if (typeof document === 'undefined') return;
    try {
      const saved = localStorage.getItem('jarvis-theme');
      if (saved) {
        const { state } = JSON.parse(saved);
        if (state?.tone?.primaryColor) {
          document.documentElement.style.setProperty('--jarvis-primary', state.tone.primaryColor);
          if (state.tone.glowColor) {
            document.documentElement.style.setProperty('--jarvis-glow', state.tone.glowColor);
          }
        }
      }
    } catch {
      // Ignore malformed persisted theme state
    }
  }, []);

  return (
    <ErrorBoundary label="root">
      <Suspense fallback={<BootFallback />}>
        {phase === 'os' ? (
          <ErrorBoundary label="os-dashboard">
            <PhaseTransition>
              <OSDashboard />
            </PhaseTransition>
          </ErrorBoundary>
        ) : (
          <ErrorBoundary label="landing">
            <JarvisLandingPage onEnterCommandCore={() => setPhase('os')} />
          </ErrorBoundary>
        )}
      </Suspense>
    </ErrorBoundary>
  );
}
