import { useState } from 'react';
import { Moon, ShieldCheck, Sun } from 'lucide-react';
import { BrandMark } from './BrandMark';
import type { ThemeMode } from '../types/chat';

interface LoginViewProps {
  theme: ThemeMode;
  loading?: boolean;
  error?: string | null;
  onToggleTheme: () => void;
  onGoogleSignIn: () => void;
}

export function LoginView({
  theme,
  loading = false,
  error = null,
  onToggleTheme,
  onGoogleSignIn,
}: LoginViewProps) {
  const [busy, setBusy] = useState(false);

  const handleGoogle = () => {
    setBusy(true);
    Promise.resolve(onGoogleSignIn()).finally(() => setBusy(false));
  };

  return (
    <div
      className="flex min-h-full w-full flex-col items-center justify-center px-4 py-6 sm:py-10"
      style={{ backgroundColor: 'var(--lc-outer-bg)' }}
    >
      <div
        className="w-full max-w-[420px] rounded-[28px] border px-6 pt-5 pb-7 animate-fade-in"
        style={{
          backgroundColor: 'var(--lc-bg)',
          borderColor: 'var(--lc-border)',
          boxShadow: theme === 'dark' ? '0 24px 60px rgba(0,0,0,0.55)' : '0 20px 50px rgba(24,26,25,0.1)',
        }}
      >
        <div className="mb-8 flex min-h-[44px] items-center justify-between">
          <div className="flex items-center gap-2.5">
            <BrandMark size={32} />
            <span className="font-display text-[22px] font-semibold tracking-tight" style={{ color: 'var(--lc-text)' }}>
              LillyChat
            </span>
          </div>

          <button
            type="button"
            onClick={onToggleTheme}
            aria-label={theme === 'dark' ? 'Ganti ke mode terang' : 'Ganti ke mode gelap'}
            className="flex h-11 w-11 -mr-2 items-center justify-center rounded-full transition-colors cursor-pointer"
            style={{ color: 'var(--lc-text-secondary)' }}
          >
            {theme === 'dark' ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
          </button>
        </div>

        <h1
          className="font-display text-[26px] leading-tight font-semibold tracking-tight mb-2"
          style={{ color: 'var(--lc-text)' }}
        >
          Masuk ke LillyChat
        </h1>
        <p className="text-[13.5px] leading-relaxed mb-6" style={{ color: 'var(--lc-text-secondary)' }}>
          Pesan real-time, status kehadiran otomatis, Story, LillyStream, dan PING!!! SOS tersinkron langsung antar
          perangkat dengan akun Google Anda.
        </p>

        {error && (
          <div
            role="alert"
            className="mb-4 rounded-[12px] border px-3.5 py-2.5 text-[12.5px] leading-snug"
            style={{
              borderColor: 'var(--lc-terracotta)',
              backgroundColor: 'var(--lc-terracotta-soft)',
              color: 'var(--lc-terracotta)',
            }}
          >
            {error}
          </div>
        )}

        <button
          type="button"
          disabled={loading || busy}
          onClick={handleGoogle}
          className="flex w-full min-h-[50px] items-center justify-center gap-3 rounded-[12px] px-4 py-3 text-[15px] font-semibold text-white transition-transform active:scale-[0.99] disabled:opacity-60 cursor-pointer"
          style={{ backgroundColor: 'var(--lc-accent)' }}
        >
          <span className="flex h-7 w-7 items-center justify-center rounded-full bg-white">
            <svg width="17" height="17" viewBox="0 0 24 24" aria-hidden="true">
              <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
              <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
              <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" />
              <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" />
            </svg>
          </span>
          <span>{loading || busy ? 'Menghubungkan akun...' : 'Lanjutkan dengan Google'}</span>
        </button>

        <div
          className="mt-6 flex items-start gap-2.5 rounded-[14px] border p-3.5 text-[12px] leading-relaxed"
          style={{
            backgroundColor: 'var(--lc-surface)',
            borderColor: 'var(--lc-border)',
            color: 'var(--lc-text-secondary)',
          }}
        >
          <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0" style={{ color: 'var(--lc-accent-fg)' }} />
          <span>
            Email dan nomor telepon Anda disimpan terpisah secara privat. Hanya nama tampilan,{' '}
            <strong style={{ color: 'var(--lc-text)' }}>@username</strong>, dan status online yang terlihat oleh teman.
          </span>
        </div>
      </div>
    </div>
  );
}
