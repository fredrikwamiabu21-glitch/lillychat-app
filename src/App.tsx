import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { onAuthStateChanged, signInWithPopup, signOut, type User } from 'firebase/auth';
import {
  collection,
  limit,
  onSnapshot,
  query,
  where,
  type Timestamp,
} from 'firebase/firestore';
import { auth, db, googleProvider, handleFirestoreError, OperationType } from './lib/firebase';
import {
  acceptFriendRequest,
  castPollVote,
  createGroupChat,
  declineFriendRequest,
  ensureUserProfile,
  fetchPublicUser,
  logCallEntry,
  publishStory,
  sendChatMessage,
  sendFriendRequestByHandle,
  syncAcceptedOutgoingContact,
  syncLillyStreamState,
  updateMyNotifPreference,
  updateMyPresence,
  updateMyProfile,
} from './services/lillyService';
import { DEFAULT_MEDIA_EDIT } from './data/seedData';
import {
  buildDmChatId,
  countUnreadChats,
  currentClockDot,
  formatRelativeTimeId,
  formatSec,
  getInitials,
  sanitizeHandle,
  tallyPollVotes,
} from './utils/chatLogic';
import { BrandMark } from './components/BrandMark';
import { LoginView } from './components/LoginView';
import { DesktopNavRail, MobileBottomNav } from './components/Navigation';
import { ChatsView } from './components/ChatsView';
import { ChatRoomView, type PollStateEntry } from './components/ChatRoomView';
import { ContactsView } from './components/ContactsView';
import { CallsView } from './components/CallsView';
import { ActiveCallView } from './components/ActiveCallView';
import { StoriesView } from './components/StoriesView';
import { StoryViewerView } from './components/StoryViewerView';
import { ProfileView } from './components/ProfileView';
import { QrProfileView } from './components/QrProfileView';
import { ProfileEditModal } from './components/ProfileEditModal';
import { StudioComposerModal } from './components/StudioComposerModal';
import { FullPreviewModal } from './components/FullPreviewModal';
import { MediaEditorModal } from './components/MediaEditorModal';
import {
  FriendRequestModal,
  SosOverlay,
  ToastBanner,
  VideoNoteRecorderOverlay,
} from './components/Overlays';
import type {
  CallLogItem,
  ChatMessage,
  ChatThread,
  ContactItem,
  FriendRequestDoc,
  LillyStreamActivityType,
  LillyStreamState,
  MainTab,
  MediaEditState,
  PresenceState,
  ProfileData,
  StorySlide,
  StoryThread,
  ThemeMode,
  UserPublicProfile,
} from './types/chat';

function getInitialTheme(): ThemeMode {
  try {
    const saved = window.localStorage.getItem('lillychat_theme');
    if (saved === 'light' || saved === 'dark') return saved;
  } catch {
    // Ignore storage errors
  }
  return 'dark';
}

function getInviteHandleFromUrl(): string | null {
  try {
    const val = new URLSearchParams(window.location.search).get('add');
    return val ? sanitizeHandle(val) : null;
  } catch {
    return null;
  }
}

function tsToMs(val: unknown): number {
  if (!val) return 0;
  if (typeof val === 'number') return val;
  if (typeof (val as Timestamp).toMillis === 'function') return (val as Timestamp).toMillis();
  return 0;
}

export default function App() {
  const [theme, setTheme] = useState<ThemeMode>(getInitialTheme);
  const [authReady, setAuthReady] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [loginError, setLoginError] = useState<string | null>(null);
  const [myPublic, setMyPublic] = useState<UserPublicProfile | null>(null);

  const [activeTab, setActiveTab] = useState<MainTab>('chats');
  const [mobileRoomOpen, setMobileRoomOpen] = useState(false);

  const [contacts, setContacts] = useState<ContactItem[]>([]);
  const [calls, setCalls] = useState<CallLogItem[]>([]);
  const [rawChats, setRawChats] = useState<ChatThread[]>([]);
  const [activeChatId, setActiveChatId] = useState<string | null>(null);
  const [activeMessages, setActiveMessages] = useState<ChatMessage[]>([]);
  const [pollStateMap, setPollStateMap] = useState<Record<string, PollStateEntry>>({});
  const [seenStoryIds, setSeenStoryIds] = useState<Record<string, boolean>>({});
  const [storyDocs, setStoryDocs] = useState<
    Array<{
      id: string;
      authorUid: string;
      authorName: string;
      authorInitials: string;
      authorPhotoURL?: string;
      slide: StorySlide;
      createdAtMs: number;
    }>
  >([]);
  const [peerProfiles, setPeerProfiles] = useState<Record<string, UserPublicProfile>>({});
  const [incomingRequests, setIncomingRequests] = useState<FriendRequestDoc[]>([]);
  const [myPresence, setMyPresence] = useState<PresenceState>('in_app');
  const [notifOn, setNotifOn] = useState(true);

  const [profile, setProfile] = useState<ProfileData>({
    name: '',
    handle: '@pengguna',
    phone: '',
    email: '',
    initials: 'LC',
    coverUrl: null,
    coverType: 'none',
    coverEdit: { ...DEFAULT_MEDIA_EDIT },
    coverMusicLabel: 'Senja di Pantai',
    avatarUrl: null,
    avatarType: 'none',
    avatarEdit: { ...DEFAULT_MEDIA_EDIT },
  });

  const [lillyStream, setLillyStream] = useState<LillyStreamState>({
    connected: false,
    activity: null,
  });

  // Modals & overlays
  const [activeCall, setActiveCall] = useState<{
    peerUid?: string;
    name: string;
    initials: string;
    avatarUrl?: string;
  } | null>(null);
  const [viewerStoryId, setViewerStoryId] = useState<string | null>(null);
  const [qrOpen, setQrOpen] = useState(false);
  const [profileEditOpen, setProfileEditOpen] = useState(false);
  const [sosTarget, setSosTarget] = useState<string | null>(null);
  const [videoRecOpen, setVideoRecOpen] = useState(false);

  // Story & Cover Studio drafts
  const [studioMode, setStudioMode] = useState<'story' | 'cover' | null>(null);
  const [fullPreviewMode, setFullPreviewMode] = useState<'story' | 'cover' | null>(null);
  const [storyDraftType, setStoryDraftType] = useState<'video' | 'photo'>('video');
  const [storyDraftUrl, setStoryDraftUrl] = useState<string | null>(null);
  const [storyDraftCaption, setStoryDraftCaption] = useState('');
  const [storyDraftMusic, setStoryDraftMusic] = useState('hate that i made you love me — Ariana Grande');
  const [storyDraftTags, setStoryDraftTags] = useState<string[]>([]);
  const [storyDraftEdit, setStoryDraftEdit] = useState<MediaEditState>({ ...DEFAULT_MEDIA_EDIT });

  const [mediaEditorTarget, setMediaEditorTarget] = useState<{
    target: 'profile' | 'cover' | 'story';
    returnTo: 'profile-edit' | 'studio' | 'full-preview' | null;
  } | null>(null);

  const [toast, setToast] = useState<string | null>(null);
  const toastTimerRef = useRef<number | null>(null);
  const inviteHandledRef = useRef(false);
  const msgInitDoneRef = useRef<string | null>(null);
  const seenPingIdsRef = useRef<Set<string>>(new Set());
  const lastPresenceSentRef = useRef<PresenceState>('in_app');
  const syncedAcceptedRef = useRef<Set<string>>(new Set());

  const showToast = useCallback((msg: string) => {
    setToast(msg);
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => setToast(null), 2400);
  }, []);

  // Sync Tailwind .dark class and theme-color meta tag
  useEffect(() => {
    const root = document.documentElement;
    root.classList.toggle('dark', theme === 'dark');
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute('content', theme === 'dark' ? '#111312' : '#FBF9F5');
    try {
      window.localStorage.setItem('lillychat_theme', theme);
    } catch {
      // Ignore
    }
  }, [theme]);

  const toggleTheme = useCallback(() => {
    setTheme((prev) => {
      const next = prev === 'dark' ? 'light' : 'dark';
      showToast(next === 'dark' ? 'Mode Gelap aktif' : 'Mode Terang aktif');
      return next;
    });
  }, [showToast]);

  // 1. Auth readiness gate & profile bootstrap
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (fbUser) => {
      setUser(fbUser);
      if (!fbUser) {
        setMyPublic(null);
        setContacts([]);
        setCalls([]);
        setRawChats([]);
        setActiveMessages([]);
        setStoryDocs([]);
        setIncomingRequests([]);
        setActiveChatId(null);
        setAuthReady(true);
        return;
      }

      try {
        const { publicProfile, phone, notifOn: savedNotif } = await ensureUserProfile(fbUser);
        setMyPublic(publicProfile);
        setNotifOn(savedNotif);
        setProfile((prev) => ({
          ...prev,
          uid: publicProfile.uid,
          name: publicProfile.name,
          handle: publicProfile.handle,
          phone,
          email: fbUser.email || '',
          initials: publicProfile.initials,
          coverMusicLabel: publicProfile.coverMusicLabel || 'Senja di Pantai',
          avatarUrl: publicProfile.photoURL || null,
          avatarType: publicProfile.photoURL ? 'image' : 'none',
        }));
        setLillyStream({
          connected: Boolean(publicProfile.lillyStreamConnected),
          activity: publicProfile.lillyStreamActivity
            ? { type: publicProfile.lillyStreamActivity, time: 'Aktif' }
            : null,
        });
        lastPresenceSentRef.current = 'in_app';
        setLoginError(null);

        // Handle ?add=@handle invite link automatically after login
        const inviteHandle = getInviteHandleFromUrl();
        if (inviteHandle && !inviteHandledRef.current) {
          inviteHandledRef.current = true;
          const res = await sendFriendRequestByHandle(publicProfile, inviteHandle);
          if (res.status === 'sent') {
            showToast(`Permintaan pertemanan dikirim ke ${res.targetName || `@${inviteHandle}`}`);
          } else if (res.status === 'already_contact') {
            showToast(`Anda sudah terhubung dengan ${res.targetName}`);
          } else if (res.status === 'not_found') {
            showToast(`Pengguna @${inviteHandle} belum ditemukan`);
          }
          try {
            window.history.replaceState({}, '', window.location.pathname);
          } catch {
            // Ignore
          }
        }
      } catch (err) {
        console.error('Bootstrap profile failed:', err);
        setLoginError('Gagal memuat profil akun. Pastikan koneksi internet aktif lalu coba lagi.');
      } finally {
        setAuthReady(true);
      }
    });
    return unsubscribe;
  }, [showToast]);

  // 2. Automatic 3-State Presence Detection synced to Firestore (debounced & change-gated)
  useEffect(() => {
    const uid = user?.uid;
    if (!authReady || !uid) return;

    let timer: number | null = null;
    const syncPresence = (next: PresenceState) => {
      setMyPresence(next);
      if (next === lastPresenceSentRef.current) return;
      if (timer) window.clearTimeout(timer);
      timer = window.setTimeout(() => {
        lastPresenceSentRef.current = next;
        updateMyPresence(uid, next).catch(() => {});
      }, 1200);
    };

    const evaluate = () => {
      if (navigator.onLine === false) syncPresence('offline');
      else if (document.hidden || !document.hasFocus()) syncPresence('away');
      else syncPresence('in_app');
    };

    evaluate();
    document.addEventListener('visibilitychange', evaluate);
    window.addEventListener('focus', evaluate);
    window.addEventListener('blur', evaluate);
    window.addEventListener('online', evaluate);
    window.addEventListener('offline', evaluate);
    return () => {
      if (timer) window.clearTimeout(timer);
      document.removeEventListener('visibilitychange', evaluate);
      window.removeEventListener('focus', evaluate);
      window.removeEventListener('blur', evaluate);
      window.removeEventListener('online', evaluate);
      window.removeEventListener('offline', evaluate);
    };
  }, [authReady, user?.uid]);

  // 3. Live Firestore Subscriptions (strictly scoped & bounded)
  const uid = user?.uid;

  useEffect(() => {
    if (!authReady || !uid) return;
    const q = query(collection(db, 'users', uid, 'contacts'), limit(100));
    return onSnapshot(
      q,
      (snap) => {
        const list: ContactItem[] = snap.docs.map((d) => {
          const data = d.data();
          const name = String(data.name || 'Teman');
          return {
            id: d.id,
            contactUid: String(data.contactUid || d.id),
            group: name[0]?.toUpperCase() || '#',
            name,
            handle: typeof data.handle === 'string' ? data.handle : undefined,
            initials: String(data.initials || getInitials(name)),
            avatarUrl: typeof data.photoURL === 'string' ? data.photoURL : undefined,
            color: (data.color as 'sage' | 'terra' | 'slate') || 'sage',
            chatId: String(data.chatId || buildDmChatId(uid, d.id)),
          };
        });
        list.sort((a, b) => a.name.localeCompare(b.name));
        setContacts(list);
      },
      (err) => handleFirestoreError(err, OperationType.LIST, `users/${uid}/contacts`)
    );
  }, [authReady, uid]);

  useEffect(() => {
    if (!authReady || !uid) return;
    const q = query(collection(db, 'users', uid, 'calls'), limit(50));
    return onSnapshot(
      q,
      (snap) => {
        const list = snap.docs
          .map((d) => {
            const data = d.data();
            return {
              ts: tsToMs(data.createdAt),
              item: {
                id: d.id,
                peerUid: typeof data.peerUid === 'string' ? data.peerUid : undefined,
                name: String(data.peerName || 'Pengguna'),
                initials: String(data.peerInitials || 'LC'),
                color: (data.color as 'sage' | 'terra' | 'slate') || 'sage',
                avatarUrl: typeof data.peerAvatarUrl === 'string' ? data.peerAvatarUrl : undefined,
                type: (data.type as 'in' | 'out') || 'out',
                missed: Boolean(data.missed),
                meta: String(data.meta || 'Keluar'),
              } as CallLogItem,
            };
          })
          .sort((a, b) => b.ts - a.ts)
          .map((x) => x.item);
        setCalls(list);
      },
      (err) => handleFirestoreError(err, OperationType.LIST, `users/${uid}/calls`)
    );
  }, [authReady, uid]);

  // Friend requests (incoming pending & outgoing accepted auto-sync)
  useEffect(() => {
    if (!authReady || !uid) return;
    const inQ = query(collection(db, 'friendRequests'), where('toUid', '==', uid), limit(25));
    const unsubIn = onSnapshot(
      inQ,
      (snap) => {
        const list: FriendRequestDoc[] = snap.docs
          .map((d) => ({ id: d.id, ...(d.data() as Omit<FriendRequestDoc, 'id'>) }))
          .filter((r) => r.status === 'pending');
        setIncomingRequests(list);
      },
      (err) => handleFirestoreError(err, OperationType.LIST, 'friendRequests')
    );

    const outQ = query(collection(db, 'friendRequests'), where('fromUid', '==', uid), limit(25));
    const unsubOut = onSnapshot(
      outQ,
      (snap) => {
        for (const d of snap.docs) {
          const data = d.data() as Omit<FriendRequestDoc, 'id'>;
          if (data.status === 'accepted' && !syncedAcceptedRef.current.has(d.id)) {
            syncedAcceptedRef.current.add(d.id);
            void syncAcceptedOutgoingContact(uid, { id: d.id, ...data });
          }
        }
      },
      (err) => handleFirestoreError(err, OperationType.LIST, 'friendRequests')
    );

    return () => {
      unsubIn();
      unsubOut();
    };
  }, [authReady, uid]);

  // Live chats inbox
  useEffect(() => {
    if (!authReady || !uid) return;
    const q = query(collection(db, 'chats'), where('memberUids', 'array-contains', uid), limit(40));
    return onSnapshot(
      q,
      (snap) => {
        const threads: ChatThread[] = snap.docs
          .map((d) => {
            const data = d.data();
            const members = Array.isArray(data.memberUids) ? (data.memberUids as string[]) : [];
            const isGroup = Boolean(data.isGroup);
            const peerUid = !isGroup ? members.find((m) => m !== uid) : undefined;
            const updatedAtMs = tsToMs(data.updatedAt);
            return {
              id: d.id,
              name: String(data.name || 'Obrolan'),
              initials: String(data.initials || 'LC'),
              color: (data.color as 'sage' | 'terra' | 'slate') || 'sage',
              avatarUrl: typeof data.avatarUrl === 'string' ? data.avatarUrl : undefined,
              isGroup,
              archived: false,
              pinned: Boolean(data.pinned),
              pinnedText: typeof data.pinnedText === 'string' ? data.pinnedText : undefined,
              unread: 0,
              time: updatedAtMs ? currentClockDot(new Date(updatedAtMs)) : '',
              updatedAtMs,
              subtitle: typeof data.subtitle === 'string' ? data.subtitle : isGroup ? `${members.length} anggota` : 'Obrolan pribadi',
              lastMessagePreview: typeof data.lastMessage === 'string' ? data.lastMessage : 'Belum ada pesan',
              memberUids: members,
              peerUid,
              messages: [],
            };
          })
          .sort((a, b) => (b.updatedAtMs || 0) - (a.updatedAtMs || 0));

        setRawChats(threads);
        setActiveChatId((prev) => {
          if (prev && threads.some((t) => t.id === prev)) return prev;
          return threads[0]?.id ?? null;
        });
      },
      (err) => handleFirestoreError(err, OperationType.LIST, 'chats')
    );
  }, [authReady, uid]);

  // Fetch public profiles (name, avatar, presence) for contacts and DM peers
  useEffect(() => {
    if (!authReady || !uid) return;
    const needed = new Set<string>();
    for (const c of contacts) if (c.contactUid) needed.add(c.contactUid);
    for (const ch of rawChats) if (ch.peerUid) needed.add(ch.peerUid);
    for (const s of storyDocs) if (s.authorUid && s.authorUid !== uid) needed.add(s.authorUid);

    const missing = Array.from(needed).filter((id) => !peerProfiles[id]);
    if (missing.length === 0) return;

    let cancelled = false;
    Promise.all(missing.map((id) => fetchPublicUser(id))).then((results) => {
      if (cancelled) return;
      setPeerProfiles((prev) => {
        const next = { ...prev };
        for (const p of results) if (p) next[p.uid] = p;
        return next;
      });
    });
    return () => {
      cancelled = true;
    };
  }, [authReady, uid, contacts, rawChats, storyDocs, peerProfiles]);

  // Live messages for active chat (+ real-time incoming PING!!! SOS trigger)
  useEffect(() => {
    if (!authReady || !uid || !activeChatId) {
      setActiveMessages([]);
      return;
    }
    msgInitDoneRef.current = null;
    const path = `chats/${activeChatId}/messages`;
    const q = query(collection(db, path), limit(120));
    return onSnapshot(
      q,
      (snap) => {
        const list: ChatMessage[] = snap.docs
          .map((d) => {
            const data = d.data();
            const createdAtMs = tsToMs(data.createdAt);
            const kind = String(data.kind || 'text');
            const senderUid = String(data.senderUid || '');
            return {
              id: d.id,
              side: (senderUid === uid ? 'out' : 'in') as 'in' | 'out',
              senderUid,
              sender: String(data.senderName || 'Pengguna'),
              senderColor: (data.senderColor as 'sage' | 'terra') || 'sage',
              text: typeof data.text === 'string' ? data.text : '',
              time: createdAtMs ? currentClockDot(new Date(createdAtMs)) : currentClockDot(),
              createdAtMs,
              isPing: kind === 'ping',
              isPoll: kind === 'poll',
              pollQuestion: typeof data.pollQuestion === 'string' ? data.pollQuestion : undefined,
              pollOptions:
                kind === 'poll'
                  ? ([String(data.pollOption0 || 'Opsi 1'), String(data.pollOption1 || 'Opsi 2')] as [string, string])
                  : undefined,
              voiceNote:
                kind === 'voice' ? { id: d.id, dur: String(data.attachmentMeta || '0:05') } : undefined,
              videoNote:
                kind === 'video' ? { id: d.id, dur: String(data.attachmentMeta || '0:06') } : undefined,
              doc:
                kind === 'doc'
                  ? { name: String(data.attachmentName || 'Berkas'), sub: String(data.attachmentMeta || 'Dokumen') }
                  : undefined,
            };
          })
          .sort((a, b) => (a.createdAtMs || 0) - (b.createdAtMs || 0));

        if (msgInitDoneRef.current !== activeChatId) {
          msgInitDoneRef.current = activeChatId;
          for (const m of list) {
            if (m.isPing) seenPingIdsRef.current.add(m.id);
          }
        } else {
          for (const m of list) {
            if (m.isPing && m.side === 'in' && !seenPingIdsRef.current.has(m.id)) {
              seenPingIdsRef.current.add(m.id);
              setSosTarget(m.sender || 'Teman');
            }
          }
        }
        setActiveMessages(list);
      },
      (err) => handleFirestoreError(err, OperationType.LIST, path)
    );
  }, [authReady, uid, activeChatId]);

  // Live poll votes for poll messages inside active chat
  const pollIdsKey = activeMessages
    .filter((m) => m.isPoll)
    .map((m) => m.id)
    .join(',');

  useEffect(() => {
    if (!authReady || !uid || !activeChatId || !pollIdsKey) return;
    const pollIds = pollIdsKey.split(',').filter(Boolean);
    const unsubs = pollIds.map((msgId) => {
      const path = `chats/${activeChatId}/messages/${msgId}/votes`;
      return onSnapshot(
        query(collection(db, path), limit(100)),
        (snap) => {
          const allVotes = snap.docs.map((d) => ({ uid: d.id, choice: Number(d.data().choice) }));
          const counts = tallyPollVotes(allVotes);
          const mine = allVotes.find((v) => v.uid === uid);
          const myChoice: 0 | 1 | null = mine ? (mine.choice === 0 ? 0 : 1) : null;
          setPollStateMap((prev) => ({ ...prev, [msgId]: { counts, myChoice } }));
        },
        (err) => handleFirestoreError(err, OperationType.LIST, path)
      );
    });
    return () => {
      for (const u of unsubs) u();
    };
  }, [authReady, uid, activeChatId, pollIdsKey]);

  // Live stories visible to me
  useEffect(() => {
    if (!authReady || !uid) return;
    const q = query(collection(db, 'stories'), where('visibleTo', 'array-contains', uid), limit(60));
    return onSnapshot(
      q,
      (snap) => {
        const docs = snap.docs
          .map((d) => {
            const data = d.data();
            const createdAtMs = tsToMs(data.createdAt);
            return {
              id: d.id,
              authorUid: String(data.authorUid || ''),
              authorName: String(data.authorName || 'Pengguna'),
              authorInitials: String(data.authorInitials || 'LC'),
              authorPhotoURL: typeof data.authorPhotoURL === 'string' ? data.authorPhotoURL : undefined,
              createdAtMs,
              slide: {
                id: d.id,
                text: String(data.text || ''),
                time: formatRelativeTimeId(createdAtMs),
                mediaType: (data.mediaType as 'photo' | 'video') || 'photo',
                durationSec: Number(data.durationSec || 30),
                badge: String(data.badge || 'Story'),
                music: typeof data.music === 'string' ? data.music : null,
                tags: Array.isArray(data.tags) ? (data.tags as string[]) : undefined,
                source: (data.source as 'lillychat' | 'lillystream') || 'lillychat',
                isLive: Boolean(data.isLive),
                bg: String(data.bg || 'linear-gradient(155deg,#243830 0%,#151C19 60%,#111312 100%)'),
              } as StorySlide,
            };
          })
          .sort((a, b) => a.createdAtMs - b.createdAtMs);
        setStoryDocs(docs);
      },
      (err) => handleFirestoreError(err, OperationType.LIST, 'stories')
    );
  }, [authReady, uid]);

  // Derive hydrated chats, presence map, and stories
  const presenceMap = useMemo(() => {
    const map: Record<string, PresenceState> = {};
    for (const [pUid, p] of Object.entries(peerProfiles)) {
      map[pUid] = p.presence;
      map[p.name] = p.presence;
    }
    if (uid) map[uid] = myPresence;
    return map;
  }, [peerProfiles, uid, myPresence]);

  const chats = useMemo<ChatThread[]>(() => {
    return rawChats.map((ch) => {
      const peer = ch.peerUid ? peerProfiles[ch.peerUid] : undefined;
      return {
        ...ch,
        name: peer ? peer.name : ch.name,
        initials: peer ? peer.initials : ch.initials,
        avatarUrl: peer?.photoURL || ch.avatarUrl,
        messages: ch.id === activeChatId ? activeMessages : [],
      };
    });
  }, [rawChats, peerProfiles, activeChatId, activeMessages]);

  const { myStories, friendStories } = useMemo(() => {
    const mine: StorySlide[] = [];
    const grouped = new Map<string, StoryThread>();
    for (const entry of storyDocs) {
      if (entry.authorUid === uid) {
        mine.push(entry.slide);
      } else {
        const peer = peerProfiles[entry.authorUid];
        const existing = grouped.get(entry.authorUid);
        if (existing) {
          existing.items.push(entry.slide);
        } else {
          grouped.set(entry.authorUid, {
            id: entry.authorUid,
            authorUid: entry.authorUid,
            name: peer?.name || entry.authorName,
            initials: peer?.initials || entry.authorInitials,
            color: 'sage',
            avatarUrl: peer?.photoURL || entry.authorPhotoURL,
            seen: Boolean(seenStoryIds[entry.authorUid]),
            items: [entry.slide],
          });
        }
      }
    }
    return { myStories: mine, friendStories: Array.from(grouped.values()) };
  }, [storyDocs, uid, peerProfiles, seenStoryIds]);

  const activeChat = chats.find((c) => c.id === activeChatId) ?? null;
  const unreadTotal = countUnreadChats(chats);
  const shareUrl = `${window.location.origin}/?add=${encodeURIComponent(profile.handle)}`;
  const activeFriendRequest = incomingRequests[0] ?? null;

  // --- Handlers ---
  const handleGoogleSignIn = async () => {
    setLoginError(null);
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (error) {
      const msg = error instanceof Error ? error.message : String(error);
      if (msg.includes('popup-closed-by-user')) {
        setLoginError('Jendela login ditutup sebelum selesai.');
      } else {
        setLoginError('Gagal masuk dengan Google. Izinkan popup browser lalu coba kembali.');
      }
    }
  };

  const handleSignOut = async () => {
    try {
      if (uid) {
        await updateMyPresence(uid, 'offline').catch(() => {});
      }
      await signOut(auth);
      showToast('Berhasil keluar dari akun');
    } catch {
      showToast('Gagal keluar dari akun');
    }
  };

  const handleOpenChat = (chatId: string) => {
    setActiveChatId(chatId);
    setActiveTab('chats');
    setMobileRoomOpen(true);
  };

  const handleAddByHandle = async (rawHandle: string) => {
    if (!myPublic) return;
    try {
      const res = await sendFriendRequestByHandle(myPublic, rawHandle);
      if (res.status === 'sent') showToast(`Permintaan pertemanan dikirim ke ${res.targetName}`);
      else if (res.status === 'already_contact') showToast(`Sudah berteman dengan ${res.targetName}`);
      else if (res.status === 'self') showToast('Itu adalah username Anda sendiri');
      else showToast('Username tidak ditemukan di LillyChat');
    } catch {
      showToast('Gagal mengirim permintaan pertemanan');
    }
  };

  const handleCreateGroup = async (name: string, memberUids: string[]) => {
    if (!myPublic) return;
    try {
      const chatId = await createGroupChat(myPublic, name, memberUids);
      setActiveChatId(chatId);
      setActiveTab('chats');
      setMobileRoomOpen(true);
      showToast(`Grup "${name}" dibuat`);
    } catch {
      showToast('Gagal membuat grup');
    }
  };

  const handleAcceptRequest = async () => {
    if (!myPublic || !activeFriendRequest) return;
    try {
      const chatId = await acceptFriendRequest(myPublic, activeFriendRequest);
      setActiveChatId(chatId);
      setActiveTab('chats');
      setMobileRoomOpen(true);
      showToast(`${activeFriendRequest.fromName} ditambahkan ke Kontak & Obrolan!`);
    } catch {
      showToast('Gagal menerima permintaan');
    }
  };

  const handleDeclineRequest = async () => {
    if (!activeFriendRequest) return;
    try {
      await declineFriendRequest(activeFriendRequest.id);
      showToast('Permintaan pertemanan ditolak');
    } catch {
      showToast('Gagal menolak permintaan');
    }
  };

  const handleSendMessage = async (text: string) => {
    if (!myPublic || !activeChat) return;
    await sendChatMessage(activeChat.id, myPublic, { kind: 'text', text });
  };

  const handleSendVoiceNote = async (duration: string) => {
    if (!myPublic || !activeChat) return;
    await sendChatMessage(activeChat.id, myPublic, {
      kind: 'voice',
      text: `Voice note (${duration})`,
      attachmentMeta: duration,
    });
  };

  const handleSendVideoNote = async (duration: string) => {
    setVideoRecOpen(false);
    if (!myPublic || !activeChat) return;
    await sendChatMessage(activeChat.id, myPublic, {
      kind: 'video',
      text: `Video instan (${duration})`,
      attachmentMeta: duration,
    });
    showToast('Pesan video instan terkirim');
  };

  const handleSendPing = async () => {
    if (!myPublic || !activeChat) return;
    await sendChatMessage(activeChat.id, myPublic, {
      kind: 'ping',
      text: 'PING!!! · S.O.S. Flash & Getar',
    });
    setSosTarget(activeChat.name);
  };

  const handleCreatePoll = async (question: string, opt0: string, opt1: string) => {
    if (!myPublic || !activeChat) return;
    await sendChatMessage(activeChat.id, myPublic, {
      kind: 'poll',
      text: question,
      pollQuestion: question,
      pollOption0: opt0,
      pollOption1: opt1,
    });
    showToast('Polling live terkirim');
  };

  const handleVotePoll = async (messageId: string, choice: 0 | 1) => {
    if (!uid || !activeChat) return;
    await castPollVote(activeChat.id, messageId, uid, choice);
    showToast('Pilihan polling disimpan');
  };

  const handleStartCall = (name: string, initials: string, avatarUrl?: string, peerUid?: string) => {
    setActiveCall({ name, initials, avatarUrl, peerUid });
  };

  const handleEndCall = async (durationSec: number) => {
    if (activeCall && uid) {
      await logCallEntry(uid, {
        peerUid: activeCall.peerUid,
        peerName: activeCall.name,
        peerInitials: activeCall.initials,
        peerAvatarUrl: activeCall.avatarUrl,
        durationSec,
        meta: `Keluar · ${formatSec(durationSec)} · ${currentClockDot()}`,
      });
    }
    setActiveCall(null);
  };

  const handleOpenStory = (storyId: string) => {
    if (storyId !== '__mine__') {
      setSeenStoryIds((prev) => ({ ...prev, [storyId]: true }));
    }
    setViewerStoryId(storyId);
  };

  const handleReplyToStory = async (storyId: string, text: string) => {
    if (!myPublic || storyId === '__mine__') return;
    const chatId = buildDmChatId(myPublic.uid, storyId);
    const matchingChat = chats.find((c) => c.id === chatId);
    if (!matchingChat) {
      showToast('Balasan hanya bisa dikirim ke kontak yang sudah terhubung');
      return;
    }
    await sendChatMessage(chatId, myPublic, { kind: 'text', text: `Balasan story: ${text}` });
  };

  const handlePublishStoryFromPreview = async () => {
    if (!myPublic) return;
    await publishStory(myPublic, contacts, {
      text: storyDraftCaption.trim() || (storyDraftType === 'video' ? 'Story video baru' : 'Story foto baru'),
      mediaType: storyDraftType,
      badge: storyDraftType === 'video' ? 'Video' : 'Foto',
      music: storyDraftMusic || null,
      tags: storyDraftTags.length ? [...storyDraftTags] : undefined,
      bg: 'linear-gradient(155deg,#243830 0%,#151C19 60%,#111312 100%)',
      source: 'lillychat',
      isLive: false,
      durationSec: storyDraftType === 'video' ? 45 : 30,
    });
    setStoryDraftCaption('');
    setStoryDraftUrl(null);
    setStoryDraftTags([]);
    setStoryDraftEdit({ ...DEFAULT_MEDIA_EDIT });
    setFullPreviewMode(null);
    setActiveTab('stories');
    showToast('Story live berhasil dibagikan ke kontak Anda');
  };

  const handleLillyStreamToggle = async () => {
    if (!myPublic) return;
    const nextConnected = !lillyStream.connected;
    setLillyStream({ connected: nextConnected, activity: null });
    await syncLillyStreamState(myPublic, contacts, nextConnected, null);
    showToast(
      nextConnected
        ? `Terhubung dengan LillyStream (${myPublic.handle})`
        : 'Tautan LillyStream diputus'
    );
  };

  const handleLillyStreamAction = async (type: LillyStreamActivityType) => {
    if (!myPublic) return;
    setLillyStream({
      connected: true,
      activity: type ? { type, time: 'Baru saja' } : null,
    });
    await syncLillyStreamState(myPublic, contacts, true, type);
    showToast(
      !type
        ? 'Aktivitas LillyStream dihentikan'
        : type === 'live'
        ? 'Status LIVE LillyStream tersinkron ke Story kontak Anda'
        : `Status upload ${type === 'photo' ? 'Foto' : 'Video'} tersinkron ke Story`
    );
  };

  const copyProfileLink = () => {
    if (navigator.clipboard?.writeText) {
      navigator.clipboard.writeText(shareUrl).catch(() => {});
    }
    showToast('Tautan undangan disalin!');
  };

  const shareProfileLink = () => {
    if (navigator.share) {
      navigator
        .share({
          title: `LillyChat — ${profile.name}`,
          text: `Tambahkan saya di LillyChat (${profile.handle})!`,
          url: shareUrl,
        })
        .catch(() => {});
    } else {
      copyProfileLink();
    }
  };

  const viewerStory =
    viewerStoryId === '__mine__'
      ? { id: '__mine__', name: 'Status saya', initials: profile.initials, avatarUrl: profile.avatarUrl || undefined, items: myStories }
      : friendStories.find((s) => s.id === viewerStoryId);

  // Loading gate
  if (!authReady) {
    return (
      <div
        className="flex h-full w-full flex-col items-center justify-center gap-3"
        style={{ backgroundColor: 'var(--lc-bg)', color: 'var(--lc-text-secondary)' }}
      >
        <BrandMark size={40} />
        <div className="text-[13px] font-medium">Menghubungkan LillyChat...</div>
      </div>
    );
  }

  if (!user) {
    return (
      <>
        <LoginView
          theme={theme}
          error={loginError}
          onToggleTheme={toggleTheme}
          onGoogleSignIn={handleGoogleSignIn}
        />
        <ToastBanner message={toast} />
      </>
    );
  }

  return (
    <div
      className={`flex h-full w-full flex-col lg:flex-row overflow-hidden ${sosTarget ? 'animate-sos-shake' : ''}`}
      style={{ backgroundColor: 'var(--lc-bg)', color: 'var(--lc-text)' }}
    >
      <DesktopNavRail
        activeTab={activeTab}
        unreadTotal={unreadTotal}
        theme={theme}
        onSelectTab={(tab) => {
          setActiveTab(tab);
          setMobileRoomOpen(false);
        }}
        onToggleTheme={toggleTheme}
      />

      <main className="flex flex-1 min-h-0 min-w-0 overflow-hidden">
        <div
          className={`${
            activeTab === 'profile' || activeTab === 'stories'
              ? 'w-full lg:max-w-none'
              : mobileRoomOpen
              ? 'hidden lg:flex lg:w-[360px] xl:w-[390px] lg:shrink-0 lg:border-r'
              : 'flex w-full lg:w-[360px] xl:w-[390px] lg:shrink-0 lg:border-r'
          } h-full min-h-0 flex-col`}
          style={{ borderColor: 'var(--lc-border)' }}
        >
          {activeTab === 'chats' && (
            <ChatsView
              chats={chats}
              activeChatId={activeChatId}
              theme={theme}
              presenceMap={presenceMap}
              onSelectChat={handleOpenChat}
              onToggleTheme={toggleTheme}
            />
          )}

          {activeTab === 'contacts' && (
            <ContactsView
              contacts={contacts}
              presenceMap={presenceMap}
              onOpenChat={handleOpenChat}
              onAddByHandle={handleAddByHandle}
              onCreateGroup={handleCreateGroup}
              onCopyInvite={copyProfileLink}
            />
          )}

          {activeTab === 'calls' && (
            <CallsView
              calls={calls}
              contacts={contacts}
              presenceMap={presenceMap}
              onStartCall={handleStartCall}
              onToast={showToast}
            />
          )}

          {activeTab === 'stories' && (
            <StoriesView
              userInitials={profile.initials}
              userAvatarUrl={profile.avatarUrl}
              myStories={myStories}
              stories={friendStories}
              myPresence={myPresence}
              presenceMap={presenceMap}
              lillyStream={lillyStream}
              onOpenStory={handleOpenStory}
              onOpenCreator={(type) => {
                setStoryDraftType(type);
                setStoryDraftUrl(null);
                setStudioMode('story');
              }}
              onOpenCoverStudio={() => setStudioMode('cover')}
            />
          )}

          {activeTab === 'profile' && (
            <ProfileView
              profile={profile}
              theme={theme}
              notifOn={notifOn}
              myPresence={myPresence}
              lillyStream={lillyStream}
              onToggleTheme={toggleTheme}
              onToggleNotif={async () => {
                const next = !notifOn;
                setNotifOn(next);
                if (uid) {
                  await updateMyNotifPreference(uid, profile.email || '', profile.phone, next);
                }
                showToast(next ? 'Notifikasi diaktifkan' : 'Notifikasi dibisukan');
              }}
              onOpenQr={() => setQrOpen(true)}
              onOpenEditProfile={() => setProfileEditOpen(true)}
              onOpenCoverStudio={() => setStudioMode('cover')}
              onOpenLogin={handleSignOut}
              onToggleLillyStream={handleLillyStreamToggle}
              onLillyStreamAction={handleLillyStreamAction}
              onOpenMyStory={() => myStories.length && handleOpenStory('__mine__')}
              onToast={showToast}
            />
          )}
        </div>

        {(activeTab === 'chats' || activeTab === 'contacts' || activeTab === 'calls') && (
          <div className={`${mobileRoomOpen ? 'flex' : 'hidden lg:flex'} flex-1 min-w-0 h-full`}>
            {activeChat ? (
              <ChatRoomView
                chat={activeChat}
                presence={activeChat.isGroup ? 'in_app' : presenceMap[activeChat.peerUid || activeChat.name] ?? 'offline'}
                pollStateMap={pollStateMap}
                onBack={() => setMobileRoomOpen(false)}
                onSendMessage={handleSendMessage}
                onSendVoiceNote={handleSendVoiceNote}
                onSendPing={handleSendPing}
                onCreatePoll={handleCreatePoll}
                onOpenVideoRecorder={() => setVideoRecOpen(true)}
                onStartCall={() =>
                  handleStartCall(activeChat.name, activeChat.initials, activeChat.avatarUrl, activeChat.peerUid)
                }
                onVotePoll={handleVotePoll}
                onToast={showToast}
              />
            ) : (
              <div className="flex flex-1 flex-col items-center justify-center gap-3 p-8 text-center">
                <BrandMark size={40} />
                <div className="font-display text-lg font-semibold">Selamat datang, {profile.name || 'di LillyChat'}</div>
                <p className="max-w-[340px] text-[13px]" style={{ color: 'var(--lc-text-secondary)' }}>
                  Tambahkan teman lewat tab <strong>Kontak</strong> menggunakan <strong>@username</strong> atau bagikan
                  tautan undangan Anda dari <strong>Profil → Kode QR</strong>.
                </p>
                <button
                  type="button"
                  onClick={() => setActiveTab('contacts')}
                  className="mt-1 rounded-[12px] px-4 py-2 text-[13px] font-semibold text-white cursor-pointer"
                  style={{ backgroundColor: 'var(--lc-accent)' }}
                >
                  Buka Kontak
                </button>
              </div>
            )}
          </div>
        )}
      </main>

      {!mobileRoomOpen && (
        <MobileBottomNav
          activeTab={activeTab}
          unreadTotal={unreadTotal}
          onSelectTab={(tab) => setActiveTab(tab)}
        />
      )}

      {activeCall && (
        <ActiveCallView
          callerName={activeCall.name}
          callerInitials={activeCall.initials}
          callerAvatar={activeCall.avatarUrl}
          presence={presenceMap[activeCall.peerUid || activeCall.name] ?? 'in_app'}
          profile={profile}
          onEndCall={handleEndCall}
          onToast={showToast}
        />
      )}

      {viewerStory && viewerStory.items.length > 0 && (
        <StoryViewerView
          storyId={viewerStory.id}
          authorName={viewerStory.name}
          authorInitials={viewerStory.initials}
          authorAvatar={viewerStory.avatarUrl}
          items={viewerStory.items}
          onClose={() => setViewerStoryId(null)}
          onReply={handleReplyToStory}
          onToast={showToast}
        />
      )}

      {qrOpen && (
        <QrProfileView
          profile={profile}
          shareUrl={shareUrl}
          onBack={() => setQrOpen(false)}
          onCopyLink={copyProfileLink}
          onShareLink={shareProfileLink}
        />
      )}

      {profileEditOpen && (
        <ProfileEditModal
          profile={profile}
          onClose={() => setProfileEditOpen(false)}
          onSave={async (nextName, nextHandle, nextPhone) => {
            if (!myPublic) return;
            try {
              const saved = await updateMyProfile(
                myPublic.uid,
                myPublic.handleLower,
                nextName,
                nextHandle,
                nextPhone,
                profile.email || '',
                notifOn,
                myPublic.photoURL
              );
              setMyPublic((prev) => (prev ? { ...prev, ...saved } : prev));
              setProfile((prev) => ({
                ...prev,
                name: saved.name,
                handle: saved.handle,
                initials: saved.initials,
                phone: saved.phone,
              }));
              setProfileEditOpen(false);
              showToast('Profil tersimpan ke cloud');
            } catch (err) {
              if (err instanceof Error && err.message === 'USERNAME_TAKEN') {
                showToast('Username sudah dipakai pengguna lain');
              } else {
                showToast('Gagal menyimpan profil');
              }
            }
          }}
          onUploadAvatar={(url, type) => {
            setProfile((prev) => ({ ...prev, avatarUrl: url, avatarType: type }));
            showToast('Pratinjau media lokal diterapkan');
          }}
          onClearAvatar={() => {
            setProfile((prev) => ({ ...prev, avatarUrl: null, avatarType: 'none' }));
            showToast('Pratinjau media dihapus');
          }}
          onOpenAvatarEditor={() => {
            setProfileEditOpen(false);
            setMediaEditorTarget({ target: 'profile', returnTo: 'profile-edit' });
          }}
        />
      )}

      {studioMode && (
        <StudioComposerModal
          mode={studioMode}
          mediaUrl={studioMode === 'cover' ? profile.coverUrl : storyDraftUrl}
          mediaType={
            studioMode === 'cover'
              ? profile.coverType === 'image'
                ? 'photo'
                : 'video'
              : storyDraftType
          }
          caption={storyDraftCaption}
          musicLabel={studioMode === 'cover' ? profile.coverMusicLabel : storyDraftMusic}
          tags={storyDraftTags}
          contacts={contacts}
          edit={studioMode === 'cover' ? profile.coverEdit : storyDraftEdit}
          onClose={() => setStudioMode(null)}
          onChangeMedia={(url, type) => {
            if (studioMode === 'cover') {
              setProfile((prev) => ({ ...prev, coverUrl: url, coverType: type === 'photo' ? 'image' : 'video' }));
            } else {
              setStoryDraftUrl(url);
              setStoryDraftType(type);
            }
          }}
          onChangeType={(type) => {
            setStoryDraftType(type);
            setStoryDraftUrl(null);
          }}
          onChangeCaption={setStoryDraftCaption}
          onChangeMusic={(label) => {
            if (studioMode === 'cover') {
              setProfile((prev) => ({ ...prev, coverMusicLabel: label }));
            } else {
              setStoryDraftMusic(label);
            }
          }}
          onChangeTags={setStoryDraftTags}
          onOpenEditor={() => {
            const current = studioMode;
            setStudioMode(null);
            setMediaEditorTarget({ target: current, returnTo: 'studio' });
          }}
          onUseAudio={() => {
            const current = studioMode;
            setStudioMode(null);
            setFullPreviewMode(current);
          }}
          onToast={showToast}
        />
      )}

      {fullPreviewMode && (
        <FullPreviewModal
          mode={fullPreviewMode}
          mediaUrl={fullPreviewMode === 'cover' ? profile.coverUrl : storyDraftUrl}
          mediaType={
            fullPreviewMode === 'cover'
              ? profile.coverType === 'image'
                ? 'photo'
                : 'video'
              : storyDraftType
          }
          musicLabel={fullPreviewMode === 'cover' ? profile.coverMusicLabel : storyDraftMusic}
          caption={fullPreviewMode === 'cover' ? '' : storyDraftCaption}
          onClose={() => setFullPreviewMode(null)}
          onOpenCrop={() => {
            const current = fullPreviewMode;
            setFullPreviewMode(null);
            setMediaEditorTarget({ target: current, returnTo: 'full-preview' });
          }}
          onOpenMusic={() => {
            const current = fullPreviewMode;
            setFullPreviewMode(null);
            setStudioMode(current);
          }}
          onChangeCaption={setStoryDraftCaption}
          onConfirmSend={() => {
            if (fullPreviewMode === 'cover') {
              setFullPreviewMode(null);
              setActiveTab('profile');
              showToast('Pratinjau sampul disimpan di perangkat');
            } else {
              void handlePublishStoryFromPreview();
            }
          }}
          onToast={showToast}
        />
      )}

      {mediaEditorTarget && (
        <MediaEditorModal
          target={mediaEditorTarget.target}
          initialUrl={
            mediaEditorTarget.target === 'profile'
              ? profile.avatarUrl
              : mediaEditorTarget.target === 'cover'
              ? profile.coverUrl
              : storyDraftUrl
          }
          initialType={
            mediaEditorTarget.target === 'profile'
              ? profile.avatarType
              : mediaEditorTarget.target === 'cover'
              ? profile.coverType
              : storyDraftUrl
              ? storyDraftType === 'photo'
                ? 'image'
                : 'video'
              : 'none'
          }
          initialEdit={
            mediaEditorTarget.target === 'profile'
              ? profile.avatarEdit
              : mediaEditorTarget.target === 'cover'
              ? profile.coverEdit
              : storyDraftEdit
          }
          placeholderLabel={
            mediaEditorTarget.target === 'profile'
              ? profile.initials
              : mediaEditorTarget.target === 'cover'
              ? 'Sampul'
              : 'Pratinjau Story'
          }
          onCancel={() => {
            const ret = mediaEditorTarget.returnTo;
            const tgt = mediaEditorTarget.target;
            setMediaEditorTarget(null);
            if (ret === 'profile-edit') setProfileEditOpen(true);
            else if (ret === 'studio' && (tgt === 'story' || tgt === 'cover')) setStudioMode(tgt);
            else if (ret === 'full-preview' && (tgt === 'story' || tgt === 'cover')) setFullPreviewMode(tgt);
          }}
          onApply={(edit, url, type) => {
            const ret = mediaEditorTarget.returnTo;
            const tgt = mediaEditorTarget.target;
            if (tgt === 'profile') {
              setProfile((prev) => ({
                ...prev,
                avatarEdit: edit,
                avatarUrl: url ?? prev.avatarUrl,
                avatarType: url ? type : prev.avatarType,
              }));
              showToast('Penyesuaian pratinjau profil diterapkan');
            } else if (tgt === 'cover') {
              setProfile((prev) => ({
                ...prev,
                coverEdit: edit,
                coverUrl: url ?? prev.coverUrl,
                coverType: url ? type : prev.coverType,
              }));
              showToast('Penyesuaian sampul diterapkan');
            } else {
              setStoryDraftEdit(edit);
              if (url) {
                setStoryDraftUrl(url);
                setStoryDraftType(type === 'image' ? 'photo' : 'video');
              }
              showToast('Hasil edit story diterapkan');
            }
            setMediaEditorTarget(null);
            if (ret === 'profile-edit') setProfileEditOpen(true);
            else if (ret === 'studio' && (tgt === 'story' || tgt === 'cover')) setStudioMode(tgt);
            else if (ret === 'full-preview' && (tgt === 'story' || tgt === 'cover')) setFullPreviewMode(tgt);
          }}
        />
      )}

      {videoRecOpen && (
        <VideoNoteRecorderOverlay
          onCancel={() => setVideoRecOpen(false)}
          onSend={handleSendVideoNote}
        />
      )}

      {sosTarget && <SosOverlay targetName={sosTarget} onStop={() => setSosTarget(null)} />}

      {activeFriendRequest && (
        <FriendRequestModal
          request={{
            id: activeFriendRequest.id,
            fromUid: activeFriendRequest.fromUid,
            name: activeFriendRequest.fromName,
            handle: activeFriendRequest.fromHandle,
            initials: activeFriendRequest.fromInitials,
            reason: `${activeFriendRequest.fromHandle} ingin terhubung dengan Anda di LillyChat.`,
          }}
          onDecline={handleDeclineRequest}
          onAccept={handleAcceptRequest}
        />
      )}

      <ToastBanner message={toast} />
    </div>
  );
}
