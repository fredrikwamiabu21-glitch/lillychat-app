import { useEffect, useRef, useState } from 'react';
import { formatSec } from '../utils/chatLogic';
import type { PendingFriendRequest } from '../types/chat';

const SOS_STEPS = [200, 140, 200, 140, 200, 260, 520, 160, 520, 160, 520, 260, 200, 140, 200, 140, 200, 600];

export function SosOverlay({
  targetName,
  onStop,
}: {
  targetName: string;
  onStop: () => void;
}) {
  const [flashOn, setFlashOn] = useState(true);
  const [symIdx, setSymIdx] = useState(0);

  useEffect(() => {
    try {
      if (navigator.vibrate) {
        navigator.vibrate([200, 100, 200, 100, 200, 200, 500, 120, 500, 120, 500, 200, 200, 100, 200, 100, 200]);
      }
    } catch {
      // Ignore on browsers without vibrate
    }

    let step = 0;
    let timer = 0;

    const tick = () => {
      const isOn = step % 2 === 0;
      const dur = SOS_STEPS[step];
      setFlashOn(isOn);
      setSymIdx(Math.floor(step / 2));
      step = (step + 1) % SOS_STEPS.length;
      timer = window.setTimeout(tick, dur);
    };

    tick();

    return () => {
      window.clearTimeout(timer);
      try {
        if (navigator.vibrate) navigator.vibrate(0);
      } catch {
        // Ignore
      }
    };
  }, []);

  const morse = ['dot', 'dot', 'dot', 'dash', 'dash', 'dash', 'dot', 'dot', 'dot'] as const;

  return (
    <div
      className="fixed inset-0 z-[90] flex flex-col items-center justify-center gap-3.5 px-6 text-center transition-colors duration-75"
      style={{
        backgroundColor: flashOn ? 'rgba(255,255,255,0.96)' : 'rgba(12,14,13,0.9)',
        color: flashOn ? '#181A19' : '#FFFFFF',
      }}
    >
      <div className="font-display text-[32px] font-extrabold tracking-widest">PING!!!</div>
      <div className="text-[14.5px] font-semibold">Sinyal SOS dikirim ke {targetName}</div>
      <div className="my-1 flex items-center gap-1.5" aria-label="Pola Morse SOS">
        {morse.map((kind, i) => (
          <span
            key={i}
            className={`${kind === 'dot' ? 'w-2.5' : 'w-7'} ${i === 3 || i === 6 ? 'ml-2' : ''} h-2.5 rounded-full bg-current transition-opacity`}
            style={{ opacity: i === symIdx && flashOn ? 1 : 0.3 }}
          />
        ))}
      </div>
      <p className="max-w-[280px] text-[12.5px] leading-relaxed opacity-85">
        Mode <strong>S.O.S. Flash &amp; Getar</strong> aktif (pola ··· --- ···). Di aplikasi Android asli, ini menyalakan
        lampu flash kamera penerima.
      </p>
      <button
        type="button"
        onClick={onStop}
        className="mt-2 rounded-[14px] px-6 py-2.5 text-[14px] font-semibold text-white cursor-pointer"
        style={{ backgroundColor: 'var(--lc-terracotta)' }}
      >
        Hentikan SOS
      </button>
    </div>
  );
}

export function VideoNoteRecorderOverlay({
  onCancel,
  onSend,
}: {
  onCancel: () => void;
  onSend: (duration: string) => void;
}) {
  const [seconds, setSeconds] = useState(0);
  const [hasCamera, setHasCamera] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    let activeStream: MediaStream | null = null;
    const timer = window.setInterval(() => setSeconds((s) => Math.min(60, s + 1)), 1000);

    if (navigator.mediaDevices?.getUserMedia) {
      navigator.mediaDevices
        .getUserMedia({ video: { facingMode: 'user' }, audio: false })
        .then((stream) => {
          activeStream = stream;
          if (videoRef.current) {
            videoRef.current.srcObject = stream;
            setHasCamera(true);
          }
        })
        .catch(() => setHasCamera(false));
    }

    return () => {
      window.clearInterval(timer);
      activeStream?.getTracks().forEach((t) => t.stop());
    };
  }, []);

  return (
    <div className="fixed inset-0 z-[75] flex flex-col items-center justify-center gap-4 bg-[#0C0E0D]/85 p-6 text-white backdrop-blur-sm">
      <div className="text-[13px] font-semibold opacity-90">Pesan Video Instan</div>
      <div
        className="relative flex h-[210px] w-[210px] items-center justify-center overflow-hidden rounded-full border-4 bg-[#1D2421]"
        style={{ borderColor: 'var(--lc-accent)' }}
      >
        <video
          ref={videoRef}
          autoPlay
          muted
          playsInline
          className="h-full w-full -scale-x-100 object-cover"
        />
        {!hasCamera && (
          <div className="absolute px-4 text-center text-[12px] text-[#CBD3CE]">
            Merekam video lingkaran...
          </div>
        )}
      </div>
      <div className="text-[15px] font-bold tabular-nums">● {formatSec(seconds)} / 1:00</div>
      <div className="flex gap-3">
        <button
          type="button"
          onClick={onCancel}
          className="rounded-[14px] border border-white/30 bg-white/15 px-5 py-2.5 text-[13.5px] font-medium text-white cursor-pointer"
        >
          Batal
        </button>
        <button
          type="button"
          onClick={() => onSend(formatSec(Math.max(1, seconds)))}
          className="rounded-[14px] px-5 py-2.5 text-[13.5px] font-semibold text-white cursor-pointer"
          style={{ backgroundColor: 'var(--lc-accent)' }}
        >
          Kirim Video
        </button>
      </div>
    </div>
  );
}

export function FriendRequestModal({
  request,
  onDecline,
  onAccept,
}: {
  request: PendingFriendRequest;
  onDecline: () => void;
  onAccept: () => void;
}) {
  return (
    <div className="fixed inset-0 z-[85] flex items-center justify-center bg-black/65 p-5 backdrop-blur-sm">
      <div
        className="flex w-full max-w-[320px] flex-col items-center gap-2.5 rounded-[22px] border p-5 text-center shadow-2xl"
        style={{ backgroundColor: 'var(--lc-surface)', borderColor: 'var(--lc-border)' }}
      >
        <div className="text-[11px] font-bold tracking-wider uppercase" style={{ color: 'var(--lc-accent-fg)' }}>
          Permintaan Pertemanan Baru
        </div>
        <div
          className="flex h-[60px] w-[60px] items-center justify-center rounded-full font-display text-[19px] font-bold"
          style={{ backgroundColor: 'var(--lc-accent-soft)', color: 'var(--lc-accent-fg)' }}
        >
          {request.initials}
        </div>
        <div className="font-display text-[17px] font-bold" style={{ color: 'var(--lc-text)' }}>
          {request.name}
        </div>
        <p className="text-[12.5px] leading-relaxed" style={{ color: 'var(--lc-text-secondary)' }}>
          {request.reason}
        </p>
        <div className="mt-1.5 flex w-full gap-2">
          <button
            type="button"
            onClick={onDecline}
            className="flex-1 rounded-[14px] border py-2.5 text-[13.5px] font-medium cursor-pointer"
            style={{
              backgroundColor: 'var(--lc-bg)',
              borderColor: 'var(--lc-border)',
              color: 'var(--lc-text)',
            }}
          >
            Tolak
          </button>
          <button
            type="button"
            onClick={onAccept}
            className="flex-1 rounded-[14px] py-2.5 text-[13.5px] font-semibold text-white cursor-pointer"
            style={{ backgroundColor: 'var(--lc-accent)' }}
          >
            Terima
          </button>
        </div>
      </div>
    </div>
  );
}

export function ToastBanner({ message }: { message: string | null }) {
  if (!message) return null;
  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed bottom-20 lg:bottom-6 left-1/2 z-[100] -translate-x-1/2 whitespace-nowrap rounded-full border px-4 py-2 text-[12px] font-medium shadow-xl animate-fade-in"
      style={{
        backgroundColor: 'var(--lc-surface-elevated)',
        borderColor: 'var(--lc-border)',
        color: 'var(--lc-text)',
      }}
    >
      {message}
    </div>
  );
}
