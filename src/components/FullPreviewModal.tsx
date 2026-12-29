import { useState } from 'react';
import {
  ChevronDown,
  ChevronUp,
  Crop,
  Music,
  PenTool,
  Send,
  Smile,
  X,
} from 'lucide-react';

interface FullPreviewModalProps {
  mode: 'story' | 'cover';
  mediaUrl: string | null;
  mediaType: 'video' | 'photo';
  musicLabel: string;
  caption: string;
  onClose: () => void;
  onOpenCrop: () => void;
  onOpenMusic: () => void;
  onChangeCaption: (val: string) => void;
  onConfirmSend: () => void;
  onToast: (msg: string) => void;
}

const FP_FILTERS = [
  { name: 'Filter', css: 'none' },
  { name: 'Hangat', css: 'sepia(0.24) saturate(1.18) brightness(1.03)' },
  { name: 'Monokrom', css: 'grayscale(1) contrast(1.08)' },
  { name: 'Tegas', css: 'contrast(1.18) saturate(1.15)' },
  { name: 'Lembut', css: 'brightness(1.06) contrast(0.92) saturate(0.92)' },
];

const AUDIENCES = ['Kontak Saya', 'Teman Dekat', 'Semua'];

export function FullPreviewModal({
  mode,
  mediaUrl,
  mediaType,
  musicLabel,
  caption,
  onClose,
  onOpenCrop,
  onOpenMusic,
  onChangeCaption,
  onConfirmSend,
  onToast,
}: FullPreviewModalProps) {
  const [hdOn, setHdOn] = useState(false);
  const [filterIdx, setFilterIdx] = useState(0);
  const [audIdx, setAudIdx] = useState(0);

  const isCover = mode === 'cover';
  const currentFilter = FP_FILTERS[filterIdx];

  return (
    <div className="fixed inset-0 z-[55] flex items-center justify-center bg-black/90 lg:p-6">
      <div className="relative flex h-full w-full lg:h-[min(780px,93vh)] lg:max-w-[430px] lg:rounded-[28px] lg:border lg:border-white/15 flex-col overflow-hidden bg-[#0E100F]">
        <div
          className="relative flex-1 w-full overflow-hidden"
          style={{ background: 'linear-gradient(165deg, #9EB8C9 0%, #C8BFA8 46%, #3D423A 100%)' }}
        >
          {mediaUrl && mediaType === 'photo' && (
            <img
              src={mediaUrl}
              alt="Pratinjau penuh"
              style={{ filter: currentFilter.css }}
              className="h-full w-full object-cover transition-all duration-200"
            />
          )}
          {mediaUrl && mediaType === 'video' && (
            <video
              src={mediaUrl}
              loop
              muted
              playsInline
              autoPlay
              style={{ filter: currentFilter.css }}
              className="h-full w-full object-cover transition-all duration-200"
            />
          )}

          <div
            className="absolute inset-x-0 top-0 h-[86px] pointer-events-none"
            style={{ background: 'linear-gradient(180deg, rgba(12,14,13,0.48) 0%, transparent 100%)' }}
          />
          <div
            className="absolute inset-x-0 bottom-0 h-[92px] pointer-events-none"
            style={{ background: 'linear-gradient(0deg, rgba(12,14,13,0.58) 0%, transparent 100%)' }}
          />

          <div className="absolute top-3 left-3 right-3 z-10 flex items-center justify-between pt-safe">
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={onClose}
                aria-label="Tutup"
                className="flex h-8 w-8 items-center justify-center rounded-full border border-white/15 bg-[#141715]/65 text-[#F2F0EB] backdrop-blur-md cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
              <span className="rounded-full border border-white/15 bg-[#141715]/65 px-3 py-1 text-[11.5px] font-medium text-[#F2F0EB] backdrop-blur-md">
                {isCover ? 'Sampul' : mediaType === 'photo' ? 'Foto' : 'Video'}
              </span>
            </div>

            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => {
                  setHdOn((v) => !v);
                  onToast(!hdOn ? 'Kualitas HD aktif' : 'Kualitas standar');
                }}
                className="flex h-8 w-8 items-center justify-center rounded-full border text-[10.5px] font-bold backdrop-blur-md cursor-pointer"
                style={{
                  backgroundColor: hdOn ? 'var(--lc-accent)' : 'rgba(20,23,21,0.64)',
                  borderColor: hdOn ? 'rgba(156,204,183,0.7)' : 'rgba(255,255,255,0.16)',
                  color: '#FFFFFF',
                }}
              >
                HD
              </button>
              <button
                type="button"
                onClick={onOpenCrop}
                aria-label="Potong dan sesuaikan"
                className="flex h-8 w-8 items-center justify-center rounded-full border border-white/15 bg-[#141715]/65 text-[#F2F0EB] backdrop-blur-md cursor-pointer"
              >
                <Crop className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={() => onToast('Tag teman siap ditambahkan')}
                aria-label="Tag teman"
                className="flex h-8 w-8 items-center justify-center rounded-full border border-white/15 bg-[#141715]/65 text-[#F2F0EB] backdrop-blur-md cursor-pointer"
              >
                <Smile className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={() => onToast('Mode coret siap digunakan')}
                aria-label="Coret"
                className="flex h-8 w-8 items-center justify-center rounded-full border border-white/15 bg-[#141715]/65 text-[#F2F0EB] backdrop-blur-md cursor-pointer"
              >
                <PenTool className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={onOpenMusic}
                aria-label="Musik"
                className="flex h-8 w-8 items-center justify-center rounded-full border text-white backdrop-blur-md cursor-pointer"
                style={{
                  backgroundColor: 'var(--lc-accent)',
                  borderColor: 'rgba(156,204,183,0.7)',
                }}
              >
                <Music className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>

          {musicLabel && (
            <div className="absolute bottom-3 left-3 z-10 max-w-[58%] truncate rounded-full border border-white/15 bg-[#121413]/70 px-2.5 py-1 text-[11px] font-medium text-[#F2F0EB] backdrop-blur-md">
              ♪ {musicLabel}
            </div>
          )}

          <button
            type="button"
            onClick={() => setFilterIdx((i) => (i + 1) % FP_FILTERS.length)}
            className="absolute bottom-3 left-1/2 z-10 flex -translate-x-1/2 flex-col items-center text-[11.5px] font-medium text-[#F2F0EB] drop-shadow cursor-pointer"
          >
            <ChevronUp className="h-3.5 w-3.5" />
            <span>{currentFilter.name}</span>
          </button>
        </div>

        <div className="flex flex-col gap-2.5 border-t border-white/10 bg-[#141715] px-3 pt-2.5 pb-3.5 pb-safe">
          <div className="flex items-center gap-2 rounded-full border border-[#2C322E] bg-[#1B1F1D] px-3.5 py-2">
            <input
              type="text"
              value={caption}
              onChange={(e) => onChangeCaption(e.target.value)}
              placeholder="Tambahkan keterangan..."
              className="w-full bg-transparent text-[13px] text-[#F2F0EB] placeholder-[#8D9590] outline-none"
            />
          </div>

          <div className="flex items-center justify-between">
            <button
              type="button"
              onClick={() => !isCover && setAudIdx((i) => (i + 1) % AUDIENCES.length)}
              className="inline-flex items-center gap-1.5 rounded-full border border-[#2C322E] bg-[#1B1F1D] px-3 py-1.5 text-[12px] font-medium text-[#F2F0EB] cursor-pointer"
            >
              <span>{isCover ? 'Profil Saya' : AUDIENCES[audIdx]}</span>
              <ChevronDown className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={onConfirmSend}
              aria-label="Kirim"
              className="flex h-10 w-10 items-center justify-center rounded-full text-white cursor-pointer transition-transform active:scale-95"
              style={{ backgroundColor: 'var(--lc-accent)' }}
            >
              <Send className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
