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
  senderUid?: string;
  sender?: string;
  senderColor?: 'sage' | 'terra';
  text?: string;
  time: string;
  createdAtMs?: number;
  doc?: ChatDoc;
  isPoll?: boolean;
  pollQuestion?: string;
  pollOptions?: [string, string];
  isPing?: boolean;
  voiceNote?: { id: string; dur: string };
  videoNote?: { id: string; dur: string; url?: string | null };
}

export interface ChatThread {
  id: string;
  name: string;
  initials: string;
  color: 'sage' | 'terra' | 'slate';
  avatarUrl?: string;
  isGroup: boolean;
  archived: boolean;
  pinned?: boolean;
  pinnedText?: string;
  unread: number;
  time: string;
  updatedAtMs?: number;
  subtitle: string;
  lastMessagePreview?: string;
  memberUids?: string[];
  peerUid?: string;
  messages: ChatMessage[];
}

export interface CallLogItem {
  id: string;
  peerUid?: string;
  name: string;
  initials: string;
  color: 'sage' | 'terra' | 'slate';
  avatarUrl?: string;
  type: 'in' | 'out' | 'missed' | 'group';
  missed: boolean;
  meta: string;
}

export interface ContactItem {
  id: string;
  contactUid?: string;
  group: string;
  name: string;
  handle?: string;
  initials: string;
  avatarUrl?: string;
  color?: 'sage' | 'terra' | 'slate';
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
  source?: 'lillychat' | 'lillystream';
  isLive?: boolean;
  bg?: string;
  edit?: MediaEditState;
}

export interface StoryThread {
  id: string;
  authorUid?: string;
  name: string;
  initials: string;
  color: 'sage' | 'terra' | 'slate';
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
  uid?: string;
  name: string;
  handle: string;
  phone: string;
  email?: string;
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
  id?: string;
  fromUid?: string;
  name: string;
  handle?: string;
  initials: string;
  reason: string;
}

export interface UserPublicProfile {
  uid: string;
  name: string;
  handle: string;
  handleLower: string;
  initials: string;
  color: 'sage' | 'terra' | 'slate';
  presence: PresenceState;
  photoURL?: string;
  lillyStreamConnected?: boolean;
  lillyStreamActivity?: '' | 'live' | 'photo' | 'video';
  lillyStreamText?: string;
  coverMusicLabel?: string;
}

export interface FriendRequestDoc {
  id: string;
  fromUid: string;
  fromName: string;
  fromInitials: string;
  fromHandle: string;
  fromPhotoURL?: string;
  toUid: string;
  toName: string;
  status: 'pending' | 'accepted' | 'declined';
  chatId?: string;
}
