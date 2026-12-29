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

export function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'LC';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

export function getChatPreview(msg?: ChatMessage): string {
  if (!msg) return 'Belum ada pesan';
  if (msg.isPoll) return 'Polling: Jadwal tinjauan sprint';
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
    const lastText = getChatPreview(c.messages[c.messages.length - 1]).toLowerCase();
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
    .filter((c) => !q || c.name.toLowerCase().includes(q))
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

export function buildTransformCss(ed: MediaEditState): string {
  return `translate(${ed.x}px, ${ed.y}px) scale(${ed.zoom / 100}) rotate(${ed.rotate}deg) scaleX(${ed.flip})`;
}

export function buildFilterCss(ed: MediaEditState): string {
  return `brightness(${ed.bright}%) contrast(${ed.contrast}%) saturate(${ed.sat}%)`;
}

export function countUnreadChats(chats: ChatThread[]): number {
  return chats.filter((c) => !c.archived).reduce((sum, c) => sum + c.unread, 0);
}
