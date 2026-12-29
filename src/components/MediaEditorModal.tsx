import { useRef, useState } from 'react';
import { ArrowLeft, FlipHorizontal, RotateCw } from 'lucide-react';
import { DEFAULT_MEDIA_EDIT } from '../data/seedData';
import { FILTER_PRESETS, buildFilterCss, buildTransformCss } from '../utils/chatLogic';
import type { FilterPreset, MediaEditState } from '../types/chat';

interface MediaEditorModalProps {
  target: 'profile' | 'cover' | 'story';
  initialUrl: string | null;
  initialType: 'none' | 'image' | 'video';
  initialEdit: MediaEditState;
  placeholderLabel: string;
  onCancel: () => void;
  onApply: (edit: MediaEditState, url: string | null, type: 'none' | 'image' | 'video') => void;
}

const FILTERS: { id: FilterPreset; label: string }[] = [
  { id: 'none', label: 'Asli' },
  { id: 'warm', label: 'Hangat' },
  { id: 'mono', label: 'Monokrom' },
  { id: 'vivid', label: 'Tegas' },
  { id: 'soft', label: 'Lembut' },
];

export function MediaEditorModal({
  target,
  initialUrl,
  initialType,
  initialEdit,
  placeholderLabel,
  onCancel,
  onApply,
}: MediaEditorModalProps) {
  const [edit, setEdit] = useState<MediaEditState>({ ...initialEdit });
  const [mediaUrl, setMediaUrl] = useState<string | null>(initialUrl);
  const [mediaType, setMediaType] = useState<'none' | 'image' | 'video'>(initialType);
  const [tab, setTab] = useState<'crop' | 'adjust'>('crop');

  const dragRef = useRef<{ active: boolean; sx: number; sy: number; bx: number; by: number }>({
    active: false,
    sx: 0,
    sy: 0,
    bx: 0,
    by: 0,
  });

  const maskClass =
    target === 'profile'
      ? 'w-[176px] h-[176px] rounded-full'
      : target === 'cover'
      ? 'w-[92%] h-[126px] rounded-[12px]'
      : 'w-[124px] h-[210px] rounded-[14px]';

  const targetTitle =
    target === 'profile'
      ? 'Edit Foto Profil'
      : target === 'cover'
      ? 'Edit Sampul Profil'
      : 'Edit Story Sebelum Posting';

  const mediaStyle = {
    transform: buildTransformCss(edit),
    filter: buildFilterCss(edit),
  };

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/85 lg:p-6">
      <div
        className="flex h-full w-full lg:h-[min(760px,92vh)] lg:max-w-[440px] lg:rounded-[28px] lg:border flex-col overflow-hidden"
        style={{ backgroundColor: 'var(--lc-bg)', borderColor: 'var(--lc-border)' }}
      >
        <header
          className="flex h-[58px] shrink-0 items-center justify-between border-b px-3 pt-safe"
          style={{ borderColor: 'var(--lc-border)' }}
        >
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onCancel}
              aria-label="Kembali"
              className="flex h-9 w-9 items-center justify-center rounded-full cursor-pointer"
              style={{ color: 'var(--lc-text)' }}
            >
              <ArrowLeft className="h-5 w-5" />
            </button>
            <h2 className="font-display text-[16px] font-bold" style={{ color: 'var(--lc-text)' }}>
              {targetTitle}
            </h2>
          </div>
          <button
            type="button"
            onClick={() => onApply(edit, mediaUrl, mediaType)}
            className="rounded-full px-3.5 py-1.5 text-[12.5px] font-semibold text-white cursor-pointer"
            style={{ backgroundColor: 'var(--lc-accent)' }}
          >
            Gunakan
          </button>
        </header>

        <div
          className="relative mx-4 mt-3 mb-2 flex h-[232px] shrink-0 items-center justify-center overflow-hidden rounded-[16px] border bg-[#0D0F0E] touch-none cursor-grab active:cursor-grabbing"
          style={{ borderColor: 'var(--lc-border)' }}
          onPointerDown={(e) => {
            dragRef.current = { active: true, sx: e.clientX, sy: e.clientY, bx: edit.x, by: edit.y };
            e.currentTarget.setPointerCapture(e.pointerId);
          }}
          onPointerMove={(e) => {
            if (!dragRef.current.active) return;
            const nx = Math.max(-80, Math.min(80, Math.round(dragRef.current.bx + (e.clientX - dragRef.current.sx))));
            const ny = Math.max(-80, Math.min(80, Math.round(dragRef.current.by + (e.clientY - dragRef.current.sy))));
            setEdit((prev) => ({ ...prev, x: nx, y: ny }));
          }}
          onPointerUp={() => {
            dragRef.current.active = false;
          }}
        >
          <div
            className={`relative flex items-center justify-center overflow-hidden border-2 border-white/80 bg-[#181B19] ${maskClass}`}
            style={{ boxShadow: '0 0 0 999px rgba(0,0,0,0.56)' }}
          >
            {mediaUrl && mediaType === 'image' ? (
              <img
                src={mediaUrl}
                alt="Editor gambar"
                style={mediaStyle}
                draggable={false}
                className="h-full w-full select-none object-cover pointer-events-none"
              />
            ) : mediaUrl && mediaType === 'video' ? (
              <video
                src={mediaUrl}
                loop
                muted
                playsInline
                autoPlay
                style={mediaStyle}
                className="h-full w-full object-cover pointer-events-none"
              />
            ) : (
              <div
                style={{
                  ...mediaStyle,
                  background: 'linear-gradient(145deg, #27312C 0%, #171B19 100%)',
                }}
                className="flex h-full w-full flex-col items-center justify-center gap-1 text-[#D2D5D2]"
              >
                <span className="font-display text-sm font-semibold">{placeholderLabel}</span>
                <span className="text-[10px] opacity-70">Geser untuk sesuaikan</span>
              </div>
            )}
          </div>
        </div>

        <div className="mb-2 flex justify-center gap-2 px-4 shrink-0">
          <button
            type="button"
            onClick={() => setEdit((p) => ({ ...p, rotate: (p.rotate + 90) % 360 }))}
            className="inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-[11.5px] font-medium cursor-pointer"
            style={{ backgroundColor: 'var(--lc-surface)', borderColor: 'var(--lc-border)', color: 'var(--lc-text)' }}
          >
            <RotateCw className="h-3.5 w-3.5" />
            Putar 90°
          </button>
          <button
            type="button"
            onClick={() => setEdit((p) => ({ ...p, flip: p.flip === 1 ? -1 : 1 }))}
            className="inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-[11.5px] font-medium cursor-pointer"
            style={{ backgroundColor: 'var(--lc-surface)', borderColor: 'var(--lc-border)', color: 'var(--lc-text)' }}
          >
            <FlipHorizontal className="h-3.5 w-3.5" />
            Balik
          </button>
          <button
            type="button"
            onClick={() => setEdit({ ...DEFAULT_MEDIA_EDIT })}
            className="inline-flex items-center rounded-full border px-3 py-1.5 text-[11.5px] font-medium cursor-pointer"
            style={{ backgroundColor: 'var(--lc-surface)', borderColor: 'var(--lc-border)', color: 'var(--lc-text)' }}
          >
            Reset
          </button>
        </div>

        <div
          className="mx-4 mb-2 flex shrink-0 rounded-[14px] border p-[3px]"
          style={{ backgroundColor: 'var(--lc-surface-alt)', borderColor: 'var(--lc-border)' }}
        >
          {(
            [
              { id: 'crop', label: 'Posisi & Zoom' },
              { id: 'adjust', label: 'Edit & Filter' },
            ] as const
          ).map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id)}
              className="flex-1 rounded-[10px] py-1.5 text-[12.5px] font-medium cursor-pointer"
              style={{
                backgroundColor: tab === t.id ? 'var(--lc-surface)' : 'transparent',
                color: tab === t.id ? 'var(--lc-text)' : 'var(--lc-text-secondary)',
              }}
            >
              {t.label}
            </button>
          ))}
        </div>

        <div className="flex-1 overflow-y-auto px-4 pb-5 chat-scroll">
          {tab === 'crop' ? (
            <div className="flex flex-col gap-3">
              <SliderRow
                label="Perbesar (Zoom)"
                value={edit.zoom}
                min={100}
                max={250}
                suffix="%"
                onChange={(v) => setEdit((p) => ({ ...p, zoom: v }))}
              />
              <SliderRow
                label="Geser Kiri / Kanan"
                value={edit.x}
                min={-80}
                max={80}
                suffix=""
                onChange={(v) => setEdit((p) => ({ ...p, x: v }))}
              />
              <SliderRow
                label="Geser Atas / Bawah"
                value={edit.y}
                min={-80}
                max={80}
                suffix=""
                onChange={(v) => setEdit((p) => ({ ...p, y: v }))}
              />
              <label
                className="mt-1 flex cursor-pointer items-center justify-center rounded-[14px] border-[1.5px] border-dashed px-3 py-3 text-[12.5px] font-semibold"
                style={{
                  borderColor: 'var(--lc-border)',
                  backgroundColor: 'var(--lc-surface)',
                  color: 'var(--lc-text)',
                }}
              >
                Pilih / Ganti Gambar atau Video
                <input
                  type="file"
                  accept="image/*,video/*"
                  className="hidden"
                  onChange={(e) => {
                    const f = e.target.files?.[0];
                    if (!f) return;
                    setMediaUrl(URL.createObjectURL(f));
                    setMediaType(f.type.startsWith('image/') ? 'image' : 'video');
                  }}
                />
              </label>
            </div>
          ) : (
            <div className="flex flex-col gap-3">
              <div>
                <div className="mb-1.5 text-[11.5px] font-semibold" style={{ color: 'var(--lc-text-secondary)' }}>
                  Filter Cepat
                </div>
                <div className="flex gap-1.5 overflow-x-auto no-scrollbar pb-1">
                  {FILTERS.map((f) => {
                    const active = edit.filter === f.id;
                    return (
                      <button
                        key={f.id}
                        type="button"
                        onClick={() => {
                          const p = FILTER_PRESETS[f.id];
                          setEdit((prev) => ({
                            ...prev,
                            filter: f.id,
                            bright: p.bright,
                            contrast: p.contrast,
                            sat: p.sat,
                          }));
                        }}
                        className="shrink-0 whitespace-nowrap rounded-full border px-3 py-1.5 text-[12px] font-medium cursor-pointer"
                        style={{
                          backgroundColor: active ? 'var(--lc-accent)' : 'var(--lc-surface)',
                          borderColor: active ? 'var(--lc-accent)' : 'var(--lc-border)',
                          color: active ? '#FFFFFF' : 'var(--lc-text-secondary)',
                        }}
                      >
                        {f.label}
                      </button>
                    );
                  })}
                </div>
              </div>
              <SliderRow
                label="Kecerahan"
                value={edit.bright}
                min={60}
                max={150}
                suffix="%"
                onChange={(v) => setEdit((p) => ({ ...p, bright: v }))}
              />
              <SliderRow
                label="Kontras"
                value={edit.contrast}
                min={60}
                max={150}
                suffix="%"
                onChange={(v) => setEdit((p) => ({ ...p, contrast: v }))}
              />
              <SliderRow
                label="Saturasi"
                value={edit.sat}
                min={0}
                max={180}
                suffix="%"
                onChange={(v) => setEdit((p) => ({ ...p, sat: v }))}
              />
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function SliderRow({
  label,
  value,
  min,
  max,
  suffix,
  onChange,
}: {
  label: string;
  value: number;
  min: number;
  max: number;
  suffix: string;
  onChange: (v: number) => void;
}) {
  return (
    <div className="flex flex-col gap-1">
      <div className="flex justify-between text-[12px]" style={{ color: 'var(--lc-text-secondary)' }}>
        <span>{label}</span>
        <strong className="font-semibold tabular-nums" style={{ color: 'var(--lc-text)' }}>
          {value}
          {suffix}
        </strong>
      </div>
      <input
        type="range"
        min={min}
        max={max}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className="w-full cursor-pointer accent-[#3F8B6D]"
      />
    </div>
  );
}
