import type {
  CallFilter,
  CallLogItem,
  ChatFilter,
  ChatMessage,
  ChatThread,
  ContactItem,
  FilterPreset,
  MediaEditState,
  MusicTrack,
} from '../types/chat';

export const FILTER_PRESETS: Record<FilterPreset, Pick<MediaEditState, 'bright' | 'contrast' | 'sat'>> = {
  none: { bright: 100, contrast: 100, sat: 100 },
  warm: { bright: 106, contrast: 104, sat: 118 },
  mono: { bright: 102, contrast: 118, sat: 0 },
  vivid: { bright: 105, contrast: 122, sat: 132 },
  soft: { bright: 112, contrast: 90, sat: 85 },
};

export function formatSec(sec: number): string {
  const s = Math.max(0, Math.round(sec));
  const m = Math.floor(s / 60);
  const r = String(s % 60).padStart(2, '0');
  return `${m}:${r}`;
}

export function formatCallClock(sec: number): string {
  const s = Math.max(0, Math.floor(sec));
  const m = String(Math.floor(s / 60)).padStart(2, '0');
  const r = String(s % 60).padStart(2, '0');
  return `${m}:${r}`;
}

export function currentClockDot(now = new Date()): string {
  return `${String(now.getHours()).padStart(2, '0')}.${String(now.getMinutes()).padStart(2, '0')}`;
}

export function formatRelativeTimeId(tsMs?: number): string {
  if (!tsMs) return 'Baru saja';
  const diffSec = Math.max(0, Math.floor((Date.now() - tsMs) / 1000));
  if (diffSec < 60) return 'Baru saja';
  const diffMin = Math.floor(diffSec / 60);
  if (diffMin < 60) return `${diffMin} menit lalu`;
  const diffHr = Math.floor(diffMin / 60);
  if (diffHr < 24) return `${diffHr} jam lalu`;
  return `${Math.floor(diffHr / 24)} hari lalu`;
}

export function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'LC';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

/**
 * Normalizes a user handle to satisfy Firestore `isValidId` (`^[a-z0-9_-]{3,29}$`).
 */
export function sanitizeHandle(raw: string): string {
  const cleaned = raw
    .trim()
    .toLowerCase()
    .replace(/^@+/, '')
    .replace(/[^a-z0-9_-]+/g, '_')
    .replace(/^_+|_+$/g, '')
    .slice(0, 28);
  if (cleaned.length >= 3) return cleaned;
  return `${cleaned || 'lilly'}user`.slice(0, 28);
}

export function buildDmChatId(uidA: string, uidB: string): string {
  const [first, second] = [uidA, uidB].sort();
  return `dm_${first}_${second}`;
}

export function buildFriendRequestId(fromUid: string, toUid: string): string {
  return `fr_${fromUid}_${toUid}`;
}

export function getChatPreview(msg?: ChatMessage): string {
  if (!msg) return 'Belum ada pesan';
  if (msg.isPoll) return `Polling: ${msg.pollQuestion || 'Tanya grup'}`;
  if (msg.isPing) return 'PING!!! · S.O.S. Flash & Getar';
  if (msg.doc) return `PDF: ${msg.doc.name}`;
  if (msg.voiceNote) return `Voice note · ${msg.voiceNote.dur}`;
  if (msg.videoNote) return `Video instan · ${msg.videoNote.dur}`;
  return msg.text ?? '';
}

export function filterChats(chats: ChatThread[], filter: ChatFilter, query: string): ChatThread[] {
  const q = query.trim().toLowerCase();
  return chats.filter((c) => {
    if (filter === 'unread' && (c.unread === 0 || c.archived)) return false;
    if (filter === 'group' && (!c.isGroup || c.archived)) return false;
    if (filter === 'archived' && !c.archived) return false;
    if (filter === 'all' && c.archived) return false;
    if (!q) return true;
    const lastText = (c.lastMessagePreview || getChatPreview(c.messages[c.messages.length - 1])).toLowerCase();
    return c.name.toLowerCase().includes(q) || lastText.includes(q);
  });
}

export function filterCalls(calls: CallLogItem[], filter: CallFilter): CallLogItem[] {
  if (filter === 'missed') return calls.filter((c) => c.missed);
  return calls;
}

export function filterContacts(contacts: ContactItem[], query: string): ContactItem[] {
  const q = query.trim().toLowerCase();
  return [...contacts]
    .filter(
      (c) =>
        !q ||
        c.name.toLowerCase().includes(q) ||
        (c.handle && c.handle.toLowerCase().includes(q))
    )
    .sort((a, b) => a.name.localeCompare(b.name));
}

export function filterTracks(tracks: MusicTrack[], query: string): MusicTrack[] {
  const q = query.trim().toLowerCase();
  if (!q) return tracks;
  return tracks.filter(
    (t) =>
      t.title.toLowerCase().includes(q) ||
      t.artist.toLowerCase().includes(q) ||
      t.tag.toLowerCase().includes(q)
  );
}

export function votePoll(
  votes: [number, number],
  currentChoice: number,
  nextChoice: 0 | 1
): { votes: [number, number]; selected: 0 | 1 } {
  if (currentChoice === nextChoice) {
    return { votes, selected: nextChoice };
  }
  const updated: [number, number] = [votes[0], votes[1]];
  if (currentChoice === 0 || currentChoice === 1) {
    updated[currentChoice] = Math.max(0, updated[currentChoice] - 1);
  }
  updated[nextChoice] += 1;
  return { votes: updated, selected: nextChoice };
}

export function tallyPollVotes(votes: { choice: number }[]): [number, number] {
  let c0 = 0;
  let c1 = 0;
  for (const v of votes) {
    if (v.choice === 0) c0 += 1;
    else if (v.choice === 1) c1 += 1;
  }
  return [c0, c1];
}

export function buildTransformCss(ed: MediaEditState): string {
  return `translate(${ed.x}px, ${ed.y}px) scale(${ed.zoom / 100}) rotate(${ed.rotate}deg) scaleX(${ed.flip})`;
}

export function buildFilterCss(ed: MediaEditState): string {
  return `brightness(${ed.bright}%) contrast(${ed.contrast}%) saturate(${ed.sat}%)`;
}

export function countUnreadChats(chats: ChatThread[]): number {
  return chats.filter((c) => !c.archived).reduce((sum, c) => sum + c.unread, 0);
}
