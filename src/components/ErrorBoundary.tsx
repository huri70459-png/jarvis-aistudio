import { Component, type ErrorInfo, type ReactNode } from 'react';

interface Props { children: ReactNode; fallback?: ReactNode; label?: string; }
interface State { hasError: boolean; }

export class ErrorBoundary extends Component<Props, State> {
  state: State = { hasError: false };
  static getDerivedStateFromError(): State { return { hasError: true }; }
  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('[JARVIS] Module crashed:', this.props.label ?? 'unknown', error, info.componentStack);
  }
  reset = () => this.setState({ hasError: false });
  render() {
    if (this.state.hasError) {
      return (
        this.props.fallback ?? (
          <div className="flex h-full w-full items-center justify-center p-8 font-mono text-sm text-rose-300">
            <div className="rounded-xl border border-rose-500/40 bg-rose-950/30 p-6 text-center space-y-3">
              <p className="uppercase tracking-widest">Module offline: {this.props.label ?? 'component'}</p>
              <button onClick={this.reset} className="rounded border border-white/20 px-3 py-1 text-white/80 hover:bg-white/10">Retry</button>
            </div>
          </div>
        )
      );
    }
    return this.props.children;
  }
}
