import { useEffect, useState } from 'react';
import { ChevronLeft, Lock, Mic, PhoneOff, Video, Volume2 } from 'lucide-react';
import { formatCallClock } from '../utils/chatLogic';
import type { PresenceState, ProfileData } from '../types/chat';

interface ActiveCallViewProps {
  callerName: string;
  callerInitials: string;
  callerAvatar?: string;
  presence: PresenceState;
  profile: ProfileData;
  onEndCall: (durationSec: number) => void;
  onToast: (msg: string) => void;
}

const PRESENCE_DOT: Record<PresenceState, string> = {
  in_app: 'bg-[#2ED573] presence-blink',
  away: 'bg-[#F5B700]',
  offline: 'bg-[#7A827D]',
};

export function ActiveCallView({
  callerName,
  callerInitials,
  callerAvatar,
  presence,
  profile,
  onEndCall,
  onToast,
}: ActiveCallViewProps) {
  const [seconds, setSeconds] = useState(0);
  const [muted, setMuted] = useState(false);
  const [speaker, setSpeaker] = useState(false);

  useEffect(() => {
    const id = window.setInterval(() => setSeconds((s) => s + 1), 1000);
    return () => window.clearInterval(id);
  }, []);

  const coverIsVideo = Boolean(profile.coverUrl && profile.coverType === 'video');
  const coverIsImg = Boolean(profile.coverUrl && profile.coverType === 'image');

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#0A0B0A]/90 lg:p-8">
      <div className="relative flex h-full w-full lg:h-[min(740px,92vh)] lg:max-w-[440px] lg:rounded-[30px] lg:border lg:border-white/15 flex-col items-center justify-between overflow-hidden bg-[#101312] px-6 pt-6 pb-8 text-[#F2F0EB]">
        <div
          className="absolute -inset-5 z-0 overflow-hidden animate-call-bg"
          style={{
            background: 'linear-gradient(135deg, #1b2822 0%, #2c3e35 50%, #161d1a 100%)',
          }}
        >
          {coverIsVideo && (
            <video
              src={profile.coverUrl!}
              loop
              muted
              playsInline
              autoPlay
              className="h-full w-full object-cover blur-[15px] brightness-[0.62] saturate-[1.1] scale-110"
            />
          )}
          {coverIsImg && (
            <img
              src={profile.coverUrl!}
              alt=""
              referrerPolicy="no-referrer"
              className="h-full w-full object-cover blur-[15px] brightness-[0.62] saturate-[1.1] scale-110"
            />
          )}
        </div>
        <div
          className="absolute inset-0 z-[1] pointer-events-none"
          style={{
            background:
              'linear-gradient(180deg, rgba(12,14,13,0.48) 0%, rgba(12,14,13,0.26) 45%, rgba(12,14,13,0.68) 100%)',
          }}
        />

        <div className="relative z-[3] flex w-full items-center justify-between pt-safe">
          <button
            type="button"
            onClick={() => onEndCall(seconds)}
            aria-label="Tutup layar panggilan"
            className="flex h-10 w-10 items-center justify-center rounded-full bg-[#111312]/50 text-white cursor-pointer"
          >
            <ChevronLeft className="h-5 w-5" />
          </button>
          <div className="inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-[#111312]/60 px-3 py-1 text-[11.5px] font-medium">
            <Lock className="h-3 w-3" />
            <span>Enkripsi aktif</span>
          </div>
          <div className="w-10" />
        </div>

        <div className="relative z-[3] flex flex-col items-center gap-3 text-center">
          <div className="relative">
            <div
              className="flex h-[116px] w-[116px] items-center justify-center overflow-hidden rounded-full border-[3px] border-white/85 font-display text-3xl font-bold text-white shadow-2xl"
              style={{ backgroundColor: 'var(--lc-accent)' }}
            >
              {callerAvatar ? (
                <img src={callerAvatar} alt={callerName} referrerPolicy="no-referrer" className="h-full w-full object-cover" />
              ) : (
                <span>{callerInitials}</span>
              )}
            </div>
            <span
              className={`absolute right-1 bottom-1 h-4 w-4 rounded-full border-[2.5px] border-[#111312] ${PRESENCE_DOT[presence]}`}
            />
          </div>

          <div>
            <div className="font-display text-[22px] font-bold text-white">{callerName}</div>
            <div className="mt-0.5 text-[13px] text-white/85">Panggilan suara LillyChat</div>
            <div className="mt-1.5 text-[17px] font-bold text-[#7AE0B8] tabular-nums">
              {formatCallClock(seconds)}
            </div>
            <span className="mt-2 inline-block rounded-full border border-white/20 bg-[#111312]/55 px-2.5 py-0.5 text-[10.5px] text-white/85">
              {coverIsImg
                ? 'Latar: Foto Sampul Penelpon (Blur)'
                : coverIsVideo
                ? 'Latar: Video Sampul Penelpon (Blur)'
                : 'Latar: Sampul Video Penelpon (Blur)'}
            </span>
          </div>
        </div>

        <div className="relative z-[3] flex w-full flex-col items-center gap-4 rounded-[22px] border border-white/15 bg-[#121514]/75 p-4 backdrop-blur-md">
          <div className="flex w-full justify-around">
            <div className="flex flex-col items-center gap-1.5 text-[11.5px] text-white/85">
              <button
                type="button"
                onClick={() => setMuted((v) => !v)}
                aria-label="Bisukan mikrofon"
                className="flex h-[50px] w-[50px] items-center justify-center rounded-full border transition-colors cursor-pointer"
                style={{
                  backgroundColor: muted ? 'rgba(63,139,109,0.28)' : 'rgba(255,255,255,0.12)',
                  borderColor: muted ? '#3F8B6D' : 'rgba(255,255,255,0.2)',
                  color: muted ? '#8CD3B6' : '#FFFFFF',
                }}
              >
                <Mic className="h-5 w-5" />
              </button>
              <span>{muted ? 'Aktifkan' : 'Bisukan'}</span>
            </div>
            <div className="flex flex-col items-center gap-1.5 text-[11.5px] text-white/85">
              <button
                type="button"
                onClick={() => setSpeaker((v) => !v)}
                aria-label="Speaker"
                className="flex h-[50px] w-[50px] items-center justify-center rounded-full border transition-colors cursor-pointer"
                style={{
                  backgroundColor: speaker ? 'rgba(63,139,109,0.28)' : 'rgba(255,255,255,0.12)',
                  borderColor: speaker ? '#3F8B6D' : 'rgba(255,255,255,0.2)',
                  color: speaker ? '#8CD3B6' : '#FFFFFF',
                }}
              >
                <Volume2 className="h-5 w-5" />
              </button>
              <span>Speaker</span>
            </div>
            <div className="flex flex-col items-center gap-1.5 text-[11.5px] text-white/85">
              <button
                type="button"
                onClick={() => onToast('Kamera video disiapkan')}
                aria-label="Video"
                className="flex h-[50px] w-[50px] items-center justify-center rounded-full border border-white/20 bg-white/10 text-white cursor-pointer"
              >
                <Video className="h-5 w-5" />
              </button>
              <span>Video</span>
            </div>
          </div>

          <button
            type="button"
            onClick={() => onEndCall(seconds)}
            aria-label="Akhiri panggilan"
            className="flex h-14 w-14 items-center justify-center rounded-full text-white cursor-pointer transition-transform active:scale-95"
            style={{ backgroundColor: 'var(--lc-danger)' }}
          >
            <PhoneOff className="h-6 w-6" />
          </button>
        </div>
      </div>
    </div>
  );
}
