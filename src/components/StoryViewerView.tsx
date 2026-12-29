import { useEffect, useState, type FormEvent } from 'react';
import { Heart, Music, Pause, Play, X } from 'lucide-react';
import { buildFilterCss, buildTransformCss } from '../utils/chatLogic';
import type { StorySlide } from '../types/chat';

interface StoryViewerViewProps {
  storyId: string;
  authorName: string;
  authorInitials: string;
  authorAvatar?: string;
  items: StorySlide[];
  onClose: () => void;
  onReply: (storyId: string, text: string) => void;
  onToast: (msg: string) => void;
}

export function StoryViewerView({
  storyId,
  authorName,
  authorInitials,
  authorAvatar,
  items,
  onClose,
  onReply,
  onToast,
}: StoryViewerViewProps) {
  const [index, setIndex] = useState(0);
  const [progress, setProgress] = useState(0);
  const [paused, setPaused] = useState(false);
  const [reply, setReply] = useState('');

  const item = items[index];

  useEffect(() => {
    setIndex(0);
    setProgress(0);
    setPaused(false);
  }, [storyId]);

  useEffect(() => {
    if (!item) {
      onClose();
      return;
    }
    if (paused) return;
    const durationMs = Math.max(5000, Math.min(105, item.durationSec || 30) * 1000);
    const step = 100 / (durationMs / 100);
    const id = window.setInterval(() => {
      setProgress((prev) => {
        if (prev + step >= 100) {
          setIndex((i) => i + 1);
          return 0;
        }
        return prev + step;
      });
    }, 100);
    return () => window.clearInterval(id);
  }, [item, paused, index, onClose]);

  if (!item) return null;

  const mediaStyle = item.edit
    ? { transform: buildTransformCss(item.edit), filter: buildFilterCss(item.edit) }
    : undefined;

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const val = reply.trim();
    if (!val) return;
    onReply(storyId, val);
    setReply('');
    onToast('Balasan story terkirim ke obrolan');
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 lg:p-6">
      <div
        className="relative flex h-full w-full lg:h-[min(760px,92vh)] lg:max-w-[420px] lg:rounded-[28px] lg:border lg:border-white/15 flex-col justify-between overflow-hidden px-3.5 pt-3 pb-4 text-[#F2F0EB]"
        style={{ background: item.bg ?? 'linear-gradient(145deg, #212523 0%, #161918 100%)' }}
      >
        {item.mediaUrl && item.mediaType === 'photo' && (
          <img
            src={item.mediaUrl}
            alt="Story foto"
            referrerPolicy="no-referrer"
            style={mediaStyle}
            className="absolute inset-0 z-[1] h-full w-full object-cover"
          />
        )}
        {item.mediaUrl && item.mediaType === 'video' && (
          <video
            src={item.mediaUrl}
            playsInline
            autoPlay
            loop
            muted
            style={mediaStyle}
            className="absolute inset-0 z-[1] h-full w-full object-cover"
          />
        )}
        <div
          className="absolute inset-0 z-[2] pointer-events-none"
          style={{
            background:
              'linear-gradient(180deg, rgba(0,0,0,0.52) 0%, rgba(0,0,0,0.34) 48%, rgba(0,0,0,0.68) 100%)',
          }}
        />

        <button
          type="button"
          aria-label="Story sebelumnya"
          onClick={() => {
            setIndex((i) => Math.max(0, i - 1));
            setProgress(0);
          }}
          className="absolute left-0 top-[70px] bottom-[84px] z-[6] w-1/3 cursor-pointer"
        />
        <button
          type="button"
          aria-label="Story berikutnya"
          onClick={() => {
            setIndex((i) => i + 1);
            setProgress(0);
          }}
          className="absolute right-0 top-[70px] bottom-[84px] z-[6] w-1/3 cursor-pointer"
        />

        <div className="relative z-[7] pt-safe">
          <div className="mb-2.5 flex gap-1">
            {items.map((_, idx) => (
              <div key={idx} className="h-[2.5px] flex-1 overflow-hidden rounded-full bg-white/30">
                <div
                  className="h-full rounded-full bg-white transition-all duration-100"
                  style={{
                    width: idx < index ? '100%' : idx === index ? `${Math.min(100, progress)}%` : '0%',
                  }}
                />
              </div>
            ))}
          </div>

          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2.5">
              <div className="flex h-9 w-9 items-center justify-center overflow-hidden rounded-full bg-white/20 text-xs font-semibold">
                {authorAvatar ? (
                  <img src={authorAvatar} alt={authorName} referrerPolicy="no-referrer" className="h-full w-full object-cover" />
                ) : (
                  authorInitials
                )}
              </div>
              <div>
                <div className="text-[13.5px] font-semibold leading-tight">{authorName}</div>
                <div className="text-[11px] text-white/75">{item.time}</div>
              </div>
            </div>
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => setPaused((v) => !v)}
                aria-label={paused ? 'Lanjutkan story' : 'Jeda story'}
                className="flex h-9 w-9 items-center justify-center rounded-full bg-black/35 text-white cursor-pointer"
              >
                {paused ? <Play className="h-4 w-4" /> : <Pause className="h-4 w-4" />}
              </button>
              <button
                type="button"
                onClick={onClose}
                aria-label="Tutup story"
                className="flex h-9 w-9 items-center justify-center rounded-full bg-black/35 text-white cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
          </div>
        </div>

        <div className="relative z-[5] flex flex-1 flex-col items-center justify-center px-5 text-center">
          <p className="max-w-[300px] font-display text-[20px] font-semibold leading-snug text-[#F6F4EF] drop-shadow">
            {item.text}
          </p>
          <span className="mt-3 text-[11.5px] text-white/75">{item.badge}</span>
          {item.tags && item.tags.length > 0 && (
            <div className="mt-3 flex flex-wrap justify-center gap-1.5">
              {item.tags.map((t) => (
                <span
                  key={t}
                  className="rounded-full border border-white/25 bg-black/60 px-2.5 py-0.5 text-[11.5px] font-semibold"
                >
                  @{t}
                </span>
              ))}
            </div>
          )}
        </div>

        <div className="relative z-[7] pb-safe">
          {item.music && (
            <div className="mb-2 inline-flex max-w-full items-center gap-1.5 rounded-full border border-white/20 bg-black/65 px-3 py-1 text-[11.5px]">
              <Music className="h-3 w-3 shrink-0" />
              <span className="truncate">{item.music}</span>
            </div>
          )}
          <form onSubmit={handleSubmit} className="flex items-center gap-2">
            <input
              type="text"
              value={reply}
              onChange={(e) => setReply(e.target.value)}
              placeholder="Balas story..."
              aria-label="Balas story"
              className="flex-1 rounded-full border border-white/25 bg-[#111312]/65 px-3.5 py-2.5 text-[13px] text-white placeholder-white/65 outline-none"
            />
            <button
              type="button"
              onClick={() => onToast('Reaksi suka terkirim')}
              aria-label="Suka story"
              className="flex h-10 w-10 items-center justify-center rounded-full border border-white/20 bg-[#111312]/65 text-white cursor-pointer"
            >
              <Heart className="h-[17px] w-[17px]" />
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
