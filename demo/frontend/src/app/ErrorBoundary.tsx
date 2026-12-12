import { Component, type ErrorInfo, type ReactNode } from 'react';
import { AlertTriangle } from 'lucide-react';

interface ErrorBoundaryState {
  hasError: boolean;
}

export class ErrorBoundary extends Component<{ children: ReactNode }, ErrorBoundaryState> {
  state: ErrorBoundaryState = { hasError: false };

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('Skill-Up Showcase UI error', error, info.componentStack);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="flex min-h-screen items-center justify-center bg-canvas p-6">
          <div className="w-full max-w-md rounded-2xl border border-line bg-white p-6 text-center shadow-card">
            <span className="mx-auto inline-flex size-12 items-center justify-center rounded-2xl bg-rose-50 text-rose-600">
              <AlertTriangle className="size-6" aria-hidden="true" />
            </span>
            <h1 className="mt-4 text-lg font-bold text-ink">This page could not be loaded</h1>
            <p className="mt-1 text-sm leading-6 text-slate-500">
              An unexpected interface error occurred in the demo. Reload the page to restore the
              synthetic dataset and try again.
            </p>
            <button
              type="button"
              onClick={() => window.location.assign('/')}
              className="mt-5 inline-flex h-10 items-center justify-center rounded-lg bg-brand-600 px-4 text-sm font-semibold text-white hover:bg-brand-700"
            >
              Back to dashboard
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
