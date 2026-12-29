export type ThemeMode = 'dark' | 'light';

export type PresenceState = 'in_app' | 'away' | 'offline';

export type MainTab = 'chats' | 'contacts' | 'stories' | 'calls' | 'profile';

export type ScreenView =
  | 'login'
  | 'chats'
  | 'room'
  | 'contacts'
  | 'stories'
  | 'story-viewer'
  | 'cover-dashboard'
  | 'full-preview'
  | 'profile-edit'
  | 'media-editor'
  | 'calls'
  | 'active-call'
  | 'profile'
  | 'qr-profile'
  | 'download-landing';

export type ChatFilter = 'all' | 'unread' | 'group' | 'archived';
export type CallFilter = 'all' | 'missed';

export interface ChatDoc {
  name: string;
  sub: string;
}

export interface ChatMessage {
  id: string;
  side: 'in' | 'out';
  sender?: string;
  senderColor?: 'sage' | 'terra';
  text?: string;
  time: string;
  doc?: ChatDoc;
  isPoll?: boolean;
  isPing?: boolean;
  voiceNote?: { id: string; dur: string };
  videoNote?: { id: string; dur: string; url?: string | null };
}

export interface ChatThread {
  id: string;
  name: string;
  initials: string;
  color: 'sage' | 'terra';
  avatarUrl?: string;
  isGroup: boolean;
  archived: boolean;
  pinned?: boolean;
  pinnedText?: string;
  unread: number;
  time: string;
  subtitle: string;
  messages: ChatMessage[];
}

export interface CallLogItem {
  id: string;
  name: string;
  initials: string;
  color: 'sage' | 'terra';
  avatarUrl?: string;
  type: 'in' | 'out' | 'missed' | 'group';
  missed: boolean;
  meta: string;
}

export interface ContactItem {
  id: string;
  group: string;
  name: string;
  initials: string;
  avatarUrl?: string;
  chatId: string;
}

export interface StorySlide {
  id: string;
  text: string;
  time: string;
  mediaType: 'photo' | 'video';
  mediaUrl?: string | null;
  durationSec: number;
  badge: string;
  music?: string | null;
  musicUrl?: string | null;
  tags?: string[];
  source?: 'lillystream';
  isLive?: boolean;
  bg?: string;
  edit?: MediaEditState;
}

export interface StoryThread {
  id: string;
  name: string;
  initials: string;
  color: 'sage' | 'terra';
  avatarUrl?: string;
  seen: boolean;
  items: StorySlide[];
}

export interface MusicTrack {
  id: string;
  title: string;
  artist: string;
  tag: string;
}

export type FilterPreset = 'none' | 'warm' | 'mono' | 'vivid' | 'soft';

export interface MediaEditState {
  zoom: number;
  x: number;
  y: number;
  rotate: number;
  flip: 1 | -1;
  bright: number;
  contrast: number;
  sat: number;
  filter: FilterPreset;
}

export type LillyStreamActivityType = 'photo' | 'video' | 'live' | null;

export interface LillyStreamState {
  connected: boolean;
  activity: { type: Exclude<LillyStreamActivityType, null>; time: string } | null;
}

export interface ProfileData {
  name: string;
  handle: string;
  phone: string;
  initials: string;
  coverUrl: string | null;
  coverType: 'none' | 'image' | 'video';
  coverEdit: MediaEditState;
  coverMusicLabel: string;
  avatarUrl: string | null;
  avatarType: 'none' | 'image' | 'video';
  avatarEdit: MediaEditState;
}

export interface PendingFriendRequest {
  name: string;
  initials: string;
  reason: string;
}
