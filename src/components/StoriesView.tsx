import { Camera, Image as ImageIcon, Pencil, Plus } from 'lucide-react';
import type { LillyStreamState, PresenceState, StorySlide, StoryThread } from '../types/chat';

interface StoriesViewProps {
  userInitials: string;
  userAvatarUrl?: string | null;
  myStories: StorySlide[];
  stories: StoryThread[];
  myPresence: PresenceState;
  presenceMap: Record<string, PresenceState>;
  lillyStream: LillyStreamState;
  onOpenStory: (storyId: string) => void;
  onOpenCreator: (type: 'video' | 'photo') => void;
  onOpenCoverStudio: () => void;
}

const PRESENCE_DOT: Record<PresenceState, string> = {
  in_app: 'bg-[#2ED573] presence-blink',
  away: 'bg-[#F5B700]',
  offline: 'bg-[#7A827D]',
};

export function StoriesView({
  userInitials,
  userAvatarUrl,
  myStories,
  stories,
  myPresence,
  presenceMap,
  lillyStream,
  onOpenStory,
  onOpenCreator,
  onOpenCoverStudio,
}: StoriesViewProps) {
  const unseen = stories.filter((s) => !s.seen);
  const seen = stories.filter((s) => s.seen);
  const isLive = lillyStream.activity?.type === 'live';

  const lastMine = myStories[myStories.length - 1];

  const renderRow = (s: StoryThread) => {
    const last = s.items[s.items.length - 1];
    const presence = presenceMap[s.authorUid || s.name] ?? 'offline';
    const ringStyle = s.seen
      ? { background: 'var(--lc-border)' }
      : s.items.length > 1
      ? { background: 'repeating-conic-gradient(var(--lc-accent) 0deg 108deg, var(--lc-bg) 108deg 120deg)' }
      : { background: 'var(--lc-accent)' };

    return (
      <button
        key={s.id}
        type="button"
        onClick={() => onOpenStory(s.id)}
        className="flex w-full min-h-[70px] items-center gap-3 border-b px-4 py-3 text-left transition-colors cursor-pointer"
        style={{ borderColor: 'var(--lc-border)' }}
      >
        <div className="relative h-[52px] w-[52px] shrink-0 rounded-full p-[2.5px]" style={ringStyle}>
          <div
            className="flex h-full w-full items-center justify-center overflow-hidden rounded-full border-2 font-display text-sm font-semibold"
            style={{
              backgroundColor: 'var(--lc-surface-alt)',
              borderColor: 'var(--lc-bg)',
              color: 'var(--lc-accent-fg)',
            }}
          >
            {s.avatarUrl ? (
              <img src={s.avatarUrl} alt={s.name} referrerPolicy="no-referrer" className="h-full w-full object-cover" />
            ) : (
              <span>{s.initials}</span>
            )}
          </div>
          <span
            className={`absolute left-0 bottom-0 h-3 w-3 rounded-full border-2 ${PRESENCE_DOT[presence]}`}
            style={{ borderColor: 'var(--lc-bg)' }}
          />
        </div>
        <div className="min-w-0 flex-1">
          <div className="truncate text-[14.5px] font-semibold" style={{ color: 'var(--lc-text)' }}>
            {s.name}
          </div>
          <div className="truncate text-[12.5px]" style={{ color: 'var(--lc-text-secondary)' }}>
            {last?.time} · {last?.badge || 'Story'}
          </div>
        </div>
      </button>
    );
  };

  return (
    <div className="relative flex h-full w-full flex-col overflow-hidden" style={{ backgroundColor: 'var(--lc-bg)' }}>
      <header
        className="flex h-[60px] shrink-0 items-center justify-between border-b px-4 pt-safe"
        style={{ borderColor: 'var(--lc-border)' }}
      >
        <h1 className="font-display text-[20px] font-bold tracking-tight" style={{ color: 'var(--lc-text)' }}>
          Story
        </h1>
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={onOpenCoverStudio}
            aria-label="Dasbor Sampul"
            title="Dasbor Sampul"
            className="flex h-10 w-10 items-center justify-center rounded-full cursor-pointer"
            style={{ color: 'var(--lc-text)' }}
          >
            <ImageIcon className="h-[18px] w-[18px]" />
          </button>
          <button
            type="button"
            onClick={() => onOpenCreator('video')}
            aria-label="Tambah Story"
            title="Tambah Story"
            className="flex h-10 w-10 items-center justify-center rounded-full cursor-pointer"
            style={{ color: 'var(--lc-text)' }}
          >
            <Plus className="h-5 w-5" />
          </button>
        </div>
      </header>

      <div className="flex-1 overflow-y-auto chat-scroll pb-24">
        <button
          type="button"
          onClick={() => (myStories.length ? onOpenStory('__mine__') : onOpenCreator('video'))}
          className="flex w-full min-h-[72px] items-center gap-3 border-b px-4 py-3 text-left cursor-pointer"
          style={{ borderColor: 'var(--lc-border)' }}
        >
          <div
            className={`relative h-[52px] w-[52px] shrink-0 rounded-full p-[2.5px] ${isLive ? 'animate-live-ring' : ''}`}
            style={{
              background: isLive
                ? 'var(--lc-terracotta)'
                : myStories.length
                ? 'var(--lc-accent)'
                : 'var(--lc-border)',
            }}
          >
            <div
              className="flex h-full w-full items-center justify-center overflow-hidden rounded-full border-2 font-display text-sm font-semibold"
              style={{
                backgroundColor: 'var(--lc-surface-alt)',
                borderColor: 'var(--lc-bg)',
                color: 'var(--lc-accent-fg)',
              }}
            >
              {userAvatarUrl ? (
                <img src={userAvatarUrl} alt="Status saya" referrerPolicy="no-referrer" className="h-full w-full object-cover" />
              ) : (
                userInitials
              )}
            </div>
            <span
              className="absolute -right-0.5 -bottom-0.5 flex h-5 w-5 items-center justify-center rounded-full border-2 text-xs font-bold text-white"
              style={{ backgroundColor: 'var(--lc-accent)', borderColor: 'var(--lc-bg)' }}
            >
              +
            </span>
            <span
              className={`absolute left-0 bottom-0 h-3 w-3 rounded-full border-2 ${PRESENCE_DOT[myPresence]}`}
              style={{ borderColor: 'var(--lc-bg)' }}
            />
          </div>
          <div className="min-w-0 flex-1">
            <div className="truncate text-[14.5px] font-semibold" style={{ color: 'var(--lc-text)' }}>
              Status saya
            </div>
            <div className="truncate text-[12.5px]" style={{ color: 'var(--lc-text-secondary)' }}>
              {lastMine ? `${lastMine.text || lastMine.badge}${lastMine.music ? ' · ♪' : ''}` : 'Video · Foto · + Musik'}
            </div>
          </div>
        </button>

        <div className="px-4 pt-3 pb-1.5 text-[11.5px] font-semibold" style={{ color: 'var(--lc-text-secondary)' }}>
          Pembaruan terkini
        </div>
        {unseen.length > 0 ? (
          unseen.map(renderRow)
        ) : (
          <div className="px-4 py-3 text-[12.5px]" style={{ color: 'var(--lc-text-muted)' }}>
            Semua pembaruan sudah dilihat.
          </div>
        )}

        <div className="px-4 pt-3 pb-1.5 text-[11.5px] font-semibold" style={{ color: 'var(--lc-text-secondary)' }}>
          Telah dilihat
        </div>
        {seen.map(renderRow)}
      </div>

      <div className="absolute right-4 bottom-4 flex flex-col gap-2.5 z-10">
        <button
          type="button"
          onClick={() => onOpenCreator('photo')}
          aria-label="Buat Story Foto"
          title="Story Foto"
          className="flex h-11 w-11 items-center justify-center rounded-[14px] border shadow-lg cursor-pointer"
          style={{
            backgroundColor: 'var(--lc-surface-elevated)',
            borderColor: 'var(--lc-border)',
            color: 'var(--lc-text)',
          }}
        >
          <Pencil className="h-[18px] w-[18px]" />
        </button>
        <button
          type="button"
          onClick={() => onOpenCreator('video')}
          aria-label="Buat Story Video"
          title="Story Video"
          className="flex h-11 w-11 items-center justify-center rounded-[14px] text-white shadow-lg cursor-pointer"
          style={{ backgroundColor: 'var(--lc-accent)' }}
        >
          <Camera className="h-[18px] w-[18px]" />
        </button>
      </div>
    </div>
  );
}
