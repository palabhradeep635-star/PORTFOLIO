import React from 'react';
import { RotateCcw } from 'lucide-react';
import { ApplicationError } from './ApplicationError';
import './fallback.css';

export interface ErrorBoundaryProps {
  children: React.ReactNode;
  scope?: 'app' | 'wrapped' | 'section';
  sectionTitle?: string;
  resetKey?: string | number;
  onReturnHome?: () => void;
  onReset?: () => void;
}

interface ErrorBoundaryState {
  hasError: boolean;
  isChunkError: boolean;
  errorRef: string;
  devDetails: string | null;
}

function detectChunkError(error: Error): boolean {
  const msg = `${error?.name || ''} ${error?.message || ''}`;
  return /ChunkLoadError|Loading chunk|Failed to fetch dynamically imported module|Importing a module script failed/i.test(
    msg
  );
}

export class ErrorBoundary extends React.Component<ErrorBoundaryProps, ErrorBoundaryState> {
  constructor(props: ErrorBoundaryProps) {
    super(props);
    this.state = {
      hasError: false,
      isChunkError: false,
      errorRef: 'UI-01',
      devDetails: null
    };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    const isChunkError = detectChunkError(error);
    const refCode = isChunkError ? 'CHUNK-SYNC' : 'RENDER-SAFE';
    const devDetails = import.meta.env.DEV
      ? `${error.name}: ${error.message}\n\n${error.stack || ''}`
      : null;

    return {
      hasError: true,
      isChunkError,
      errorRef: refCode,
      devDetails
    };
  }

  componentDidCatch(error: Error, info: React.ErrorInfo): void {
    if (import.meta.env.DEV) {
      console.error('[Optical ErrorBoundary]', error, info.componentStack);
    }
  }

  componentDidUpdate(prevProps: ErrorBoundaryProps): void {
    if (this.state.hasError && prevProps.resetKey !== this.props.resetKey) {
      this.setState({
        hasError: false,
        isChunkError: false,
        errorRef: 'UI-01',
        devDetails: null
      });
    }
  }

  handleRetry = (): void => {
    const { isChunkError } = this.state;
    const { onReset } = this.props;

    this.setState({
      hasError: false,
      isChunkError: false,
      errorRef: 'UI-01',
      devDetails: null
    });

    if (onReset) {
      onReset();
    } else if (isChunkError && typeof window !== 'undefined') {
      window.location.reload();
    }
  };

  handleReturnHome = (): void => {
    const { onReturnHome } = this.props;
    this.setState({
      hasError: false,
      isChunkError: false,
      errorRef: 'UI-01',
      devDetails: null
    });

    if (onReturnHome) {
      onReturnHome();
    } else if (typeof window !== 'undefined') {
      window.history.pushState({}, '', '/');
      window.location.assign('/');
    }
  };

  render(): React.ReactNode {
    if (!this.state.hasError) {
      return this.props.children;
    }

    const scope = this.props.scope ?? 'app';

    if (scope === 'section') {
      return (
        <div className="fallback-inline-card" role="alert">
          <div className="flex flex-col sm:flex-row sm:items-center gap-4">
            <div className="optical-lens-pip" aria-hidden="true" />
            <div className="flex-1 min-w-0">
              <div className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#ff8a4c]">
                500 / {this.props.sectionTitle || 'Module recovery'}
              </div>
              <h4 className="font-serif italic text-lg text-[#f4efe8] mt-0.5">
                Something slipped out of alignment.
              </h4>
              <p className="text-xs text-[#f4efe8]/65 mt-1 leading-relaxed">
                This module paused to preserve the surrounding session.
              </p>
            </div>
            <button
              type="button"
              onClick={this.handleRetry}
              className="inline-flex items-center justify-center gap-1.5 text-xs font-medium text-[#f4efe8] border-b border-[#f4efe8]/35 pb-0.5 hover:text-[#ffb888] hover:border-[#ffb888] transition-colors cursor-pointer shrink-0"
            >
              <RotateCcw size={12} />
              <span>Try again ↗</span>
            </button>
          </div>
        </div>
      );
    }

    return (
      <ApplicationError
        scope={scope}
        isChunkLoadError={this.state.isChunkError}
        errorReference={this.state.errorRef}
        devDiagnostics={this.state.devDetails}
        onRetry={this.handleRetry}
        onReturnHome={this.handleReturnHome}
      />
    );
  }
}
