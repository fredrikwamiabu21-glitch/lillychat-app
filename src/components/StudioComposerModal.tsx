import { useState } from 'react';
import { Music, Pause, Play, Search, Upload, Volume2, X } from 'lucide-react';
import { TRENDING_TIKTOK_MUSIC } from '../data/seedData';
import { filterTracks } from '../utils/chatLogic';
import type { ContactItem, MediaEditState } from '../types/chat';

interface StudioComposerModalProps {
  mode: 'story' | 'cover';
  mediaUrl: string | null;
  mediaType: 'video' | 'photo';
  caption: string;
  musicLabel: string;
  tags: string[];
  contacts: ContactItem[];
  edit: MediaEditState;
  onClose: () => void;
  onChangeMedia: (url: string, type: 'video' | 'photo') => void;
  onChangeType: (type: 'video' | 'photo') => void;
  onChangeCaption: (val: string) => void;
  onChangeMusic: (label: string) => void;
  onChangeTags: (tags: string[]) => void;
  onOpenEditor: () => void;
  onUseAudio: () => void;
  onToast: (msg: string) => void;
}

const THUMB_GRADS = [
  'linear-gradient(135deg,#C48B62,#3B4E4C)',
  'linear-gradient(135deg,#4C5B54,#1D221F)',
  'linear-gradient(135deg,#6E726B,#2D2F2D)',
  'linear-gradient(135deg,#5A3D39,#1C1F1D)',
];

const WAVE_HEIGHTS = [28, 44, 32, 58, 72, 48, 36, 64, 86, 54, 40, 76, 92, 62, 48, 80, 96, 68, 52, 70, 88, 60, 42, 74, 56, 38, 66, 82, 46, 30];

export function StudioComposerModal({
  mode,
  mediaUrl,
  mediaType,
  caption,
  musicLabel,
  tags,
  contacts,
  onClose,
  onChangeMedia,
  onChangeType,
  onChangeCaption,
  onChangeMusic,
  onChangeTags,
  onOpenEditor,
  onUseAudio,
  onToast,
}: StudioComposerModalProps) {
  const [search, setSearch] = useState('');
  const [dur, setDur] = useState<'pendek' | 'sedang' | 'panjang' | 'penuh'>('sedang');
  const [vol, setVol] = useState(80);
  const [fadeIn, setFadeIn] = useState(true);
  const [fadeOut, setFadeOut] = useState(true);
  const [tagModalOpen, setTagModalOpen] = useState(false);

  const isCover = mode === 'cover';
  const trackList = isCover ? TRENDING_TIKTOK_MUSIC.slice(0, 3) : filterTracks(TRENDING_TIKTOK_MUSIC, search);

  const trimWidth = dur === 'pendek' ? '26%' : dur === 'sedang' ? '54%' : dur === 'panjang' ? '72%' : '94%';
  const trimLeft = dur === 'penuh' ? '3%' : '18%';

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 lg:p-6">
      <div className="relative flex h-full w-full lg:h-[min(780px,93vh)] lg:max-w-[430px] lg:rounded-[28px] lg:border lg:border-white/15 flex-col overflow-hidden bg-[#0E100F]">
        {/* Top Preview Stage */}
        <div
          className="relative flex-[0_0_38%] min-h-[210px] w-full overflow-hidden"
          style={{
            background: 'linear-gradient(180deg, #4A3F38 0%, #6F5643 40%, #2A2420 100%)',
          }}
        >
          {mediaUrl && mediaType === 'photo' && (
            <img src={mediaUrl} alt="Pratinjau" className="h-full w-full object-cover" />
          )}
          {mediaUrl && mediaType === 'video' && (
            <video src={mediaUrl} muted playsInline autoPlay loop className="h-full w-full object-cover" />
          )}
          <div
            className="absolute inset-0 pointer-events-none"
            style={{
              background:
                'linear-gradient(180deg, rgba(12,14,13,0.48) 0%, rgba(12,14,13,0.06) 35%, rgba(12,14,13,0.52) 100%)',
            }}
          />

          <div className="absolute top-3 left-3 right-3 z-10 flex items-center justify-between pt-safe">
            <button
              type="button"
              onClick={onClose}
              aria-label="Tutup"
              className="flex h-8 w-8 items-center justify-center rounded-full border border-white/15 bg-[#121413]/60 text-[#F2F0EB] backdrop-blur-md cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
            <span className="rounded-full border border-white/10 bg-[#121413]/55 px-3.5 py-1 text-[12.5px] font-semibold text-[#F2F0EB] backdrop-blur-md">
              LillyChat
            </span>
            <button
              type="button"
              onClick={onUseAudio}
              className="rounded-[9px] px-3.5 py-1.5 text-[12.5px] font-semibold text-white cursor-pointer"
              style={{ backgroundColor: 'var(--lc-accent)' }}
            >
              Selesai
            </button>
          </div>

          {!mediaUrl && (
            <label className="absolute inset-0 z-[2] flex flex-col items-center justify-center gap-1 px-4 text-center text-[#F2F0EB]/90 cursor-pointer">
              <Upload className="h-6 w-6" />
              <span className="text-[12.5px] font-semibold">
                {isCover ? 'Ketuk untuk unggah Sampul' : `Ketuk untuk unggah ${mediaType === 'video' ? 'Video' : 'Foto'}`}
              </span>
              <span className="text-[11px] opacity-75">
                {mediaType === 'video' ? 'Format MP4 / WebM' : 'Format JPG / PNG / WebP'}
              </span>
              <input
                type="file"
                accept={isCover ? 'video/*,image/*' : mediaType === 'video' ? 'video/*' : 'image/*'}
                className="hidden"
                onChange={(e) => {
                  const f = e.target.files?.[0];
                  if (!f) return;
                  const type = f.type.startsWith('image/') ? 'photo' : 'video';
                  onChangeMedia(URL.createObjectURL(f), type);
                  onToast(`${type === 'photo' ? 'Foto' : 'Video'} siap digunakan`);
                }}
              />
            </label>
          )}

          <div className="absolute bottom-11 left-3 right-3 z-10 flex items-center justify-between gap-2">
            <div className="flex gap-1.5">
              {isCover ? (
                <label className="rounded-full border border-white/20 bg-[#121413]/65 px-2.5 py-1 text-[11px] font-medium text-[#F2F0EB] backdrop-blur-md cursor-pointer">
                  Ganti Sampul
                  <input
                    type="file"
                    accept="video/*,image/*"
                    className="hidden"
                    onChange={(e) => {
                      const f = e.target.files?.[0];
                      if (!f) return;
                      onChangeMedia(URL.createObjectURL(f), f.type.startsWith('image/') ? 'photo' : 'video');
                    }}
                  />
                </label>
              ) : (
                (['video', 'photo'] as const).map((t) => (
                  <button
                    key={t}
                    type="button"
                    onClick={() => onChangeType(t)}
                    className="rounded-full border px-2.5 py-1 text-[11px] font-medium backdrop-blur-md cursor-pointer"
                    style={{
                      backgroundColor: mediaType === t ? 'rgba(63,139,109,0.85)' : 'rgba(18,20,19,0.62)',
                      borderColor: mediaType === t ? 'rgba(111,207,169,0.55)' : 'rgba(255,255,255,0.18)',
                      color: '#F2F0EB',
                    }}
                  >
                    {t === 'video' ? 'Video' : 'Foto'}
                  </button>
                ))
              )}
            </div>

            <div className="flex gap-1.5">
              <button
                type="button"
                onClick={onOpenEditor}
                className="rounded-full border border-white/20 bg-[#121413]/65 px-2.5 py-1 text-[11px] font-medium text-[#F2F0EB] backdrop-blur-md cursor-pointer"
              >
                Edit
              </button>
              {!isCover && (
                <button
                  type="button"
                  onClick={() => setTagModalOpen(true)}
                  className="rounded-full border border-white/20 bg-[#121413]/65 px-2.5 py-1 text-[11px] font-medium text-[#F2F0EB] backdrop-blur-md cursor-pointer"
                >
                  @ Tag
                </button>
              )}
            </div>
          </div>

          <div className="absolute bottom-2.5 left-1/2 z-10 max-w-[82%] -translate-x-1/2 truncate rounded-full border border-white/15 bg-[#121413]/70 px-3 py-1 text-[11.5px] font-medium text-[#F2F0EB] backdrop-blur-md">
            ♪ {musicLabel || 'hate that i made you love me'}
          </div>
        </div>

        {/* Bottom Sheet */}
        <div
          className="relative z-10 -mt-3 flex flex-1 flex-col gap-2.5 overflow-y-auto rounded-t-[20px] px-3.5 pt-2 pb-4 chat-scroll"
          style={{ backgroundColor: 'var(--lc-surface)' }}
        >
          <div className="mx-auto h-1 w-9 shrink-0 rounded-full" style={{ backgroundColor: 'var(--lc-border)' }} />

          {!isCover && (
            <>
              {tags.length > 0 && (
                <div className="flex flex-wrap gap-1.5">
                  {tags.map((t) => (
                    <span
                      key={t}
                      className="rounded-full border px-2.5 py-0.5 text-[11px] font-semibold"
                      style={{
                        borderColor: 'var(--lc-border)',
                        backgroundColor: 'var(--lc-bg)',
                        color: 'var(--lc-text)',
                      }}
                    >
                      @{t}
                    </span>
                  ))}
                </div>
              )}
              <input
                type="text"
                value={caption}
                onChange={(e) => onChangeCaption(e.target.value)}
                placeholder="Tulis keterangan story..."
                className="w-full rounded-[12px] border px-3 py-2 text-[12.5px] outline-none"
                style={{
                  backgroundColor: 'var(--lc-bg)',
                  borderColor: 'var(--lc-border)',
                  color: 'var(--lc-text)',
                }}
              />
            </>
          )}

          <div className="flex items-center justify-between gap-2">
            <div className="inline-flex items-center gap-1.5 font-display text-[16px] font-bold" style={{ color: 'var(--lc-text)' }}>
              <span>{isCover ? 'Musik Sampul' : 'Musik Story'}</span>
              <span className="mb-1.5 h-[5px] w-[5px] rounded-full" style={{ backgroundColor: 'var(--lc-terracotta)' }} />
            </div>
            <label
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-[9px] border px-2.5 py-1.5 text-[11.5px] font-medium"
              style={{
                backgroundColor: 'var(--lc-surface-alt)',
                borderColor: 'var(--lc-border)',
                color: 'var(--lc-text)',
              }}
            >
              <Upload className="h-3 w-3" />
              Unggah Audio
              <input
                type="file"
                accept="audio/*"
                className="hidden"
                onChange={(e) => {
                  const f = e.target.files?.[0];
                  if (!f) return;
                  const clean = f.name.replace(/\.[^.]+$/, '');
                  onChangeMusic(clean);
                  onToast(`Audio diunggah: ${clean}`);
                }}
              />
            </label>
          </div>

          <div className="text-[11px] font-medium" style={{ color: 'var(--lc-text-secondary)' }}>
            Trending TikTok Global
          </div>

          <div className="flex flex-col gap-1">
            {trackList.map((track, idx) => {
              const active = musicLabel.startsWith(track.title);
              return (
                <button
                  key={track.id}
                  type="button"
                  onClick={() => onChangeMusic(`${track.title} — ${track.artist}`)}
                  className="flex w-full items-center gap-2.5 rounded-[11px] border px-2.5 py-1.5 text-left transition-colors cursor-pointer"
                  style={{
                    borderColor: active ? 'var(--lc-accent)' : 'transparent',
                    backgroundColor: active ? 'var(--lc-accent-soft)' : 'transparent',
                  }}
                >
                  <div
                    className="flex h-8 w-8 shrink-0 items-center justify-center rounded-[7px] text-[#F2F0EB]"
                    style={{ background: THUMB_GRADS[idx % THUMB_GRADS.length] }}
                  >
                    <Music className="h-3.5 w-3.5" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="truncate text-[12.5px] font-semibold" style={{ color: 'var(--lc-text)' }}>
                      {track.title}
                    </div>
                    <div className="truncate text-[11px]" style={{ color: 'var(--lc-text-secondary)' }}>
                      {track.artist}
                    </div>
                  </div>
                  {active ? (
                    <div className="flex items-center gap-1.5" style={{ color: 'var(--lc-accent-fg)' }}>
                      <div className="flex h-3 items-end gap-[2px]">
                        <span className="h-1.5 w-[2.5px] rounded-sm eq-bar-1" style={{ backgroundColor: 'var(--lc-accent)' }} />
                        <span className="h-2.5 w-[2.5px] rounded-sm eq-bar-2" style={{ backgroundColor: 'var(--lc-accent)' }} />
                        <span className="h-2 w-[2.5px] rounded-sm eq-bar-3" style={{ backgroundColor: 'var(--lc-accent)' }} />
                      </div>
                      <Pause className="h-3.5 w-3.5 fill-current" />
                    </div>
                  ) : (
                    <Play className="h-3.5 w-3.5 shrink-0 fill-current" style={{ color: 'var(--lc-text-muted)' }} />
                  )}
                </button>
              );
            })}
          </div>

          {!isCover && (
            <div
              className="flex items-center gap-2 rounded-[12px] border px-2.5 py-1.5"
              style={{ backgroundColor: 'var(--lc-bg)', borderColor: 'var(--lc-border)' }}
            >
              <Search className="h-3.5 w-3.5" style={{ color: 'var(--lc-text-muted)' }} />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Cari musik lainnya..."
                className="w-full bg-transparent text-[12px] outline-none"
                style={{ color: 'var(--lc-text)' }}
              />
            </div>
          )}

          {/* Waveform Clip Trimmer */}
          <div className="mt-1 flex flex-col gap-2 border-t pt-2.5" style={{ borderColor: 'var(--lc-border)' }}>
            <div className="text-[12.5px] font-semibold" style={{ color: 'var(--lc-text)' }}>
              Pangkas Klip
            </div>
            <div
              className="relative flex h-11 items-center justify-between gap-[2px] overflow-hidden rounded-[9px] border px-2"
              style={{ backgroundColor: 'var(--lc-bg)', borderColor: 'var(--lc-border)' }}
            >
              {WAVE_HEIGHTS.map((h, i) => {
                const inRange = i >= 6 && i <= 21;
                return (
                  <span
                    key={i}
                    className="w-[2.5px] rounded-sm"
                    style={{
                      height: `${Math.max(6, Math.round(h * 0.32))}px`,
                      backgroundColor: inRange ? '#9CCCB7' : 'var(--lc-text-muted)',
                      opacity: inRange ? 0.92 : 0.4,
                    }}
                  />
                );
              })}
              <div
                className="pointer-events-none absolute top-0 bottom-0 flex items-center justify-between rounded-[8px] border-2"
                style={{
                  left: trimLeft,
                  width: trimWidth,
                  borderColor: 'var(--lc-accent)',
                  backgroundColor: 'rgba(63,139,109,0.14)',
                }}
              >
                <span className="h-full w-1.5" style={{ backgroundColor: 'var(--lc-accent)' }} />
                <span className="h-full w-1.5" style={{ backgroundColor: 'var(--lc-accent)' }} />
              </div>
            </div>

            <div className="grid grid-cols-4 gap-1.5">
              {(['pendek', 'sedang', 'panjang', 'penuh'] as const).map((d) => {
                const active = dur === d;
                return (
                  <button
                    key={d}
                    type="button"
                    onClick={() => setDur(d)}
                    className="rounded-full border py-1.5 text-[11px] font-medium capitalize cursor-pointer"
                    style={{
                      backgroundColor: active ? 'var(--lc-accent)' : 'transparent',
                      borderColor: active ? 'var(--lc-accent)' : 'var(--lc-border)',
                      color: active ? '#FFFFFF' : 'var(--lc-text-secondary)',
                    }}
                  >
                    {d}
                  </button>
                );
              })}
            </div>

            <div className="flex items-center gap-2.5" style={{ color: 'var(--lc-text-secondary)' }}>
              <Volume2 className="h-4 w-4 shrink-0" />
              <input
                type="range"
                min={0}
                max={100}
                value={vol}
                onChange={(e) => setVol(Number(e.target.value))}
                className="flex-1 cursor-pointer accent-[#3F8B6D]"
              />
            </div>

            <div className="flex items-center justify-between gap-3">
              <button
                type="button"
                onClick={() => setFadeIn((v) => !v)}
                className="flex flex-1 items-center justify-between text-[12px] font-medium cursor-pointer"
                style={{ color: 'var(--lc-text)' }}
              >
                <span>Fade In</span>
                <MiniToggle on={fadeIn} />
              </button>
              <button
                type="button"
                onClick={() => setFadeOut((v) => !v)}
                className="flex flex-1 items-center justify-between text-[12px] font-medium cursor-pointer"
                style={{ color: 'var(--lc-text)' }}
              >
                <span>Fade Out</span>
                <MiniToggle on={fadeOut} />
              </button>
            </div>

            <button
              type="button"
              onClick={onUseAudio}
              className="w-full rounded-[10px] py-3 text-[13.5px] font-semibold text-white cursor-pointer"
              style={{ backgroundColor: 'var(--lc-accent)' }}
            >
              Gunakan Audio
            </button>
          </div>
        </div>

        {/* Friend Tag Picker Sub-Modal */}
        {tagModalOpen && (
          <div className="absolute inset-0 z-30 flex items-end bg-black/60">
            <div
              className="flex w-full flex-col gap-3 rounded-t-[22px] border-t px-4 pt-4 pb-6"
              style={{ backgroundColor: 'var(--lc-surface)', borderColor: 'var(--lc-border)' }}
            >
              <div className="flex items-center justify-between">
                <strong className="text-[15px]" style={{ color: 'var(--lc-text)' }}>
                  Tag Teman di Story
                </strong>
                <button
                  type="button"
                  onClick={() => setTagModalOpen(false)}
                  aria-label="Tutup tag"
                  className="flex h-8 w-8 items-center justify-center rounded-full cursor-pointer"
                  style={{ color: 'var(--lc-text)' }}
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
              <div className="flex max-h-[220px] flex-col gap-1.5 overflow-y-auto chat-scroll">
                {contacts.map((c) => {
                  const selected = tags.includes(c.name);
                  return (
                    <button
                      key={c.id}
                      type="button"
                      onClick={() => {
                        onChangeTags(
                          selected ? tags.filter((x) => x !== c.name) : [...tags, c.name]
                        );
                      }}
                      className="flex w-full items-center justify-between rounded-[12px] border px-3 py-2 text-[13px] cursor-pointer"
                      style={{
                        backgroundColor: selected ? 'var(--lc-accent-soft)' : 'var(--lc-bg)',
                        borderColor: selected ? 'var(--lc-accent)' : 'var(--lc-border)',
                        color: 'var(--lc-text)',
                      }}
                    >
                      <span>{c.name}</span>
                      <span className="font-bold" style={{ color: 'var(--lc-accent-fg)' }}>
                        {selected ? '✓' : '+'}
                      </span>
                    </button>
                  );
                })}
              </div>
              <button
                type="button"
                onClick={() => setTagModalOpen(false)}
                className="w-full rounded-[12px] py-2.5 text-[13.5px] font-semibold text-white cursor-pointer"
                style={{ backgroundColor: 'var(--lc-accent)' }}
              >
                Simpan Tag Teman
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

function MiniToggle({ on }: { on: boolean }) {
  return (
    <span
      className="relative h-5 w-9 shrink-0 rounded-full transition-colors"
      style={{ backgroundColor: on ? 'var(--lc-accent)' : 'var(--lc-border)' }}
    >
      <span
        className={`absolute top-[2px] left-[2px] h-4 w-4 rounded-full bg-white transition-transform ${
          on ? 'translate-x-4' : 'translate-x-0'
        }`}
      />
    </span>
  );
}
