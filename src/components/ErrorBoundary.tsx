import { Component, type ErrorInfo, type ReactNode } from 'react';
import { RefreshCw } from 'lucide-react';

interface ErrorBoundaryProps {
  children: ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  state: ErrorBoundaryState = { hasError: false, message: '' };

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    let readable = 'Terjadi gangguan koneksi atau izin data.';
    try {
      const parsed = JSON.parse(error.message) as { error?: string; path?: string };
      if (parsed.error) {
        readable = parsed.error.includes('Quota')
          ? 'Kuota harian database tercapai. Silakan coba kembali besok.'
          : `${parsed.error}${parsed.path ? ` (${parsed.path})` : ''}`;
      }
    } catch {
      if (error.message) readable = error.message;
    }
    return { hasError: true, message: readable };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('App ErrorBoundary caught:', error, info);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div
          className="flex min-h-full w-full flex-col items-center justify-center p-6 text-center"
          style={{ backgroundColor: 'var(--lc-bg)', color: 'var(--lc-text)' }}
        >
          <div
            className="w-full max-w-[420px] rounded-[24px] border p-6"
            style={{ backgroundColor: 'var(--lc-surface)', borderColor: 'var(--lc-border)' }}
          >
            <h1 className="font-display text-[20px] font-bold">LillyChat Perlu Dimuat Ulang</h1>
            <p className="mt-2 text-[13px] leading-relaxed" style={{ color: 'var(--lc-text-secondary)' }}>
              {this.state.message}
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="mt-5 inline-flex items-center justify-center gap-2 rounded-[12px] px-5 py-2.5 text-[13.5px] font-semibold text-white cursor-pointer"
              style={{ backgroundColor: 'var(--lc-accent)' }}
            >
              <RefreshCw className="h-4 w-4" />
              Muat Ulang
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
