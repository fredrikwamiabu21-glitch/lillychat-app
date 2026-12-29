import { useCallback, useEffect, useRef, useState } from 'react';
import {
  DEFAULT_MEDIA_EDIT,
  INITIAL_CALLS,
  INITIAL_CHATS,
  INITIAL_CONTACTS,
  INITIAL_PRESENCE_MAP,
  INITIAL_STORIES,
  PROFILE_LINK,
} from './data/seedData';
import {
  countUnreadChats,
  currentClockDot,
  formatSec,
  getInitials,
  votePoll,
} from './utils/chatLogic';
import { BrandMark } from './components/BrandMark';
import { LoginView } from './components/LoginView';
import { DesktopNavRail, MobileBottomNav } from './components/Navigation';
import { ChatsView } from './components/ChatsView';
import { ChatRoomView } from './components/ChatRoomView';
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
  ChatThread,
  ContactItem,
  LillyStreamActivityType,
  LillyStreamState,
  MainTab,
  MediaEditState,
  PendingFriendRequest,
  PresenceState,
  ProfileData,
  StorySlide,
  StoryThread,
  ThemeMode,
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

function shouldAutoStart(): boolean {
  try {
    return new URLSearchParams(window.location.search).get('autostart') === '1';
  } catch {
    return false;
  }
}

export default function App() {
  const [theme, setTheme] = useState<ThemeMode>(getInitialTheme);
  const [isLoggedIn, setIsLoggedIn] = useState<boolean>(shouldAutoStart);
  const [activeTab, setActiveTab] = useState<MainTab>('chats');
  const [mobileRoomOpen, setMobileRoomOpen] = useState(false);

  const [chats, setChats] = useState<ChatThread[]>(INITIAL_CHATS);
  const [activeChatId, setActiveChatId] = useState<string>('nadia');
  const [contacts, setContacts] = useState<ContactItem[]>(INITIAL_CONTACTS);
  const [calls, setCalls] = useState<CallLogItem[]>(INITIAL_CALLS);
  const [stories, setStories] = useState<StoryThread[]>(INITIAL_STORIES);
  const [myStories, setMyStories] = useState<StorySlide[]>([]);
  const [presenceMap, setPresenceMap] = useState<Record<string, PresenceState>>(INITIAL_PRESENCE_MAP);
  const [myPresence, setMyPresence] = useState<PresenceState>('in_app');

  const [pollVotes, setPollVotes] = useState<[number, number]>([2, 3]);
  const [pollSelected, setPollSelected] = useState<0 | 1>(1);
  const [notifOn, setNotifOn] = useState(true);

  const [profile, setProfile] = useState<ProfileData>({
    name: 'Ardi Rahman',
    handle: '@ardi.studio',
    phone: '+62 812-3456-7890',
    initials: 'AR',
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
    name: string;
    initials: string;
    avatarUrl?: string;
  } | null>(null);
  const [viewerStoryId, setViewerStoryId] = useState<string | null>(null);
  const [qrOpen, setQrOpen] = useState(false);
  const [profileEditOpen, setProfileEditOpen] = useState(false);
  const [sosTarget, setSosTarget] = useState<string | null>(null);
  const [videoRecOpen, setVideoRecOpen] = useState(false);
  const [friendRequest, setFriendRequest] = useState<PendingFriendRequest | null>(null);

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

  const showToast = useCallback((msg: string) => {
    setToast(msg);
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => setToast(null), 2000);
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

  // Automatic 3-State Presence Detection
  useEffect(() => {
    const updatePresence = () => {
      if (navigator.onLine === false) {
        setMyPresence('offline');
      } else if (document.hidden || !document.hasFocus()) {
        setMyPresence('away');
      } else {
        setMyPresence('in_app');
      }
    };
    updatePresence();
    document.addEventListener('visibilitychange', updatePresence);
    window.addEventListener('focus', updatePresence);
    window.addEventListener('blur', updatePresence);
    window.addEventListener('online', updatePresence);
    window.addEventListener('offline', updatePresence);
    return () => {
      document.removeEventListener('visibilitychange', updatePresence);
      window.removeEventListener('focus', updatePresence);
      window.removeEventListener('blur', updatePresence);
      window.removeEventListener('online', updatePresence);
      window.removeEventListener('offline', updatePresence);
    };
  }, []);

  const toggleTheme = useCallback(() => {
    setTheme((prev) => {
      const next = prev === 'dark' ? 'light' : 'dark';
      showToast(next === 'dark' ? 'Mode Gelap aktif' : 'Mode Terang aktif');
      return next;
    });
  }, [showToast]);

  const activeChat = chats.find((c) => c.id === activeChatId) ?? chats[0];
  const unreadTotal = countUnreadChats(chats);

  // On desktop split-view, the open chat thread is already visible, so clear its unread badge.
  useEffect(() => {
    if (!isLoggedIn || activeTab !== 'chats') return;
    if (typeof window !== 'undefined' && window.innerWidth >= 1024) {
      setChats((prev) =>
        prev.some((c) => c.id === activeChatId && c.unread > 0)
          ? prev.map((c) => (c.id === activeChatId ? { ...c, unread: 0 } : c))
          : prev
      );
    }
  }, [isLoggedIn, activeTab, activeChatId]);

  const handleOpenChat = (chatId: string) => {
    setActiveChatId(chatId);
    setActiveTab('chats');
    setMobileRoomOpen(true);
    setChats((prev) => prev.map((c) => (c.id === chatId ? { ...c, unread: 0 } : c)));
  };

  const handleSendMessage = (text: string) => {
    const t = currentClockDot();
    setChats((prev) =>
      prev.map((c) =>
        c.id === activeChat.id
          ? {
              ...c,
              time: t,
              messages: [...c.messages, { id: `m-${Date.now()}`, side: 'out', text, time: t }],
            }
          : c
      )
    );
  };

  const handleSendVoiceNote = (duration: string) => {
    const t = currentClockDot();
    setChats((prev) =>
      prev.map((c) =>
        c.id === activeChat.id
          ? {
              ...c,
              time: t,
              messages: [
                ...c.messages,
                { id: `vn-${Date.now()}`, side: 'out', time: t, voiceNote: { id: `v-${Date.now()}`, dur: duration } },
              ],
            }
          : c
      )
    );
  };

  const handleSendVideoNote = (duration: string) => {
    const t = currentClockDot();
    setVideoRecOpen(false);
    setChats((prev) =>
      prev.map((c) =>
        c.id === activeChat.id
          ? {
              ...c,
              time: t,
              messages: [
                ...c.messages,
                { id: `vid-${Date.now()}`, side: 'out', time: t, videoNote: { id: `vn-${Date.now()}`, dur: duration } },
              ],
            }
          : c
      )
    );
    showToast('Pesan video instan terkirim');
  };

  const handleSendPing = () => {
    const t = currentClockDot();
    setChats((prev) =>
      prev.map((c) =>
        c.id === activeChat.id
          ? {
              ...c,
              time: t,
              messages: [...c.messages, { id: `ping-${Date.now()}`, side: 'out', isPing: true, time: t }],
            }
          : c
      )
    );
    setSosTarget(activeChat.name);
  };

  const handleVotePoll = (choice: 0 | 1) => {
    if (choice === pollSelected) return;
    const next = votePoll(pollVotes, pollSelected, choice);
    setPollVotes(next.votes);
    setPollSelected(next.selected);
    showToast('Pilihan polling diperbarui');
  };

  const handleStartCall = (name: string, initials: string, avatarUrl?: string) => {
    setActiveCall({ name, initials, avatarUrl });
  };

  const handleEndCall = (durationSec: number) => {
    if (activeCall) {
      const entry: CallLogItem = {
        id: `call-${Date.now()}`,
        name: activeCall.name,
        initials: activeCall.initials,
        color: 'sage',
        avatarUrl: activeCall.avatarUrl,
        type: 'out',
        missed: false,
        meta: `Keluar · ${formatSec(durationSec)} · ${currentClockDot()}`,
      };
      setCalls((prev) => [entry, ...prev]);
    }
    setActiveCall(null);
  };

  const handleOpenStory = (storyId: string) => {
    if (storyId !== '__mine__') {
      setStories((prev) => prev.map((s) => (s.id === storyId ? { ...s, seen: true } : s)));
    }
    setViewerStoryId(storyId);
  };

  const handleReplyToStory = (storyId: string, text: string) => {
    if (storyId === '__mine__') return;
    const t = currentClockDot();
    setChats((prev) =>
      prev.map((c) =>
        c.id === storyId
          ? {
              ...c,
              time: t,
              messages: [...c.messages, { id: `sr-${Date.now()}`, side: 'out', text: `Balasan story: ${text}`, time: t }],
            }
          : c
      )
    );
  };

  const handlePublishStoryFromPreview = () => {
    const slide: StorySlide = {
      id: `ms-${Date.now()}`,
      text: storyDraftCaption.trim() || (storyDraftType === 'video' ? 'Story video baru' : 'Story foto baru'),
      time: 'Baru saja',
      mediaType: storyDraftType,
      mediaUrl: storyDraftUrl,
      durationSec: storyDraftType === 'video' ? 45 : 30,
      badge: storyDraftType === 'video' ? 'Video' : 'Foto',
      music: storyDraftMusic || null,
      tags: storyDraftTags.length ? [...storyDraftTags] : undefined,
      bg: 'linear-gradient(155deg,#243830 0%,#151C19 60%,#111312 100%)',
      edit: { ...storyDraftEdit },
    };
    setMyStories((prev) => [...prev, slide]);
    setStoryDraftCaption('');
    setStoryDraftUrl(null);
    setStoryDraftTags([]);
    setStoryDraftEdit({ ...DEFAULT_MEDIA_EDIT });
    setFullPreviewMode(null);
    setActiveTab('stories');
    showToast('Story berhasil dibagikan');
  };

  const handleLillyStreamToggle = () => {
    setLillyStream((prev) => {
      if (prev.connected) {
        setMyStories((s) => s.filter((x) => x.source !== 'lillystream'));
        showToast('Tautan LillyStream diputus');
        return { connected: false, activity: null };
      }
      showToast(`Terhubung dengan LillyStream (${profile.handle})`);
      return { connected: true, activity: null };
    });
  };

  const handleLillyStreamAction = (type: LillyStreamActivityType) => {
    setMyStories((prev) => prev.filter((item) => item.source !== 'lillystream'));
    if (!type) {
      setLillyStream((prev) => ({ ...prev, activity: null }));
      showToast('Aktivitas LillyStream dihentikan');
      return;
    }

    setLillyStream({ connected: true, activity: { type, time: 'Baru saja' } });

    const newSlide: StorySlide =
      type === 'live'
        ? {
            id: `ls-${Date.now()}`,
            bg: 'linear-gradient(155deg,#3A1F1D 0%,#181B19 60%,#111312 100%)',
            badge: 'LIVE · LillyStream',
            text: `Sedang melakukan Live Streaming di LillyStream (${profile.handle})`,
            time: 'Baru saja',
            mediaType: 'video',
            durationSec: 30,
            source: 'lillystream',
            isLive: true,
          }
        : type === 'photo'
        ? {
            id: `ls-${Date.now()}`,
            bg: 'linear-gradient(155deg,#1E332A 0%,#181B19 65%,#111312 100%)',
            badge: 'Foto · LillyStream',
            text: 'Mengupload Foto baru di LillyStream',
            time: 'Baru saja',
            mediaType: 'photo',
            durationSec: 30,
            source: 'lillystream',
          }
        : {
            id: `ls-${Date.now()}`,
            bg: 'linear-gradient(155deg,#243830 0%,#151C19 60%,#111312 100%)',
            badge: 'Video · LillyStream',
            text: 'Mengupload Video baru di LillyStream',
            time: 'Baru saja',
            mediaType: 'video',
            durationSec: 30,
            source: 'lillystream',
          };

    setMyStories((prev) => [...prev, newSlide]);
    showToast(
      type === 'live'
        ? 'Status LIVE LillyStream otomatis tampil di Status LillyChat'
        : `Status upload ${type === 'photo' ? 'Foto' : 'Video'} otomatis tampil di Status LillyChat`
    );
  };

  const copyProfileLink = () => {
    if (navigator.clipboard?.writeText) {
      navigator.clipboard.writeText(PROFILE_LINK).catch(() => {});
    }
    showToast('Link profil disalin!');
  };

  const shareProfileLink = () => {
    if (navigator.share) {
      navigator
        .share({
          title: `Profil LillyChat — ${profile.name}`,
          text: 'Ayo berteman dengan saya di LillyChat!',
          url: PROFILE_LINK,
        })
        .catch(() => {});
    } else {
      copyProfileLink();
    }
  };

  const handleSimulateInvite = (recipientName: string) => {
    showToast(`Mengunduh & mendaftarkan ${recipientName}...`);
    window.setTimeout(() => {
      setQrOpen(false);
      setFriendRequest({
        name: recipientName,
        initials: getInitials(recipientName),
        reason: 'Baru saja mengunduh LillyChat dari link Anda & selesai mendaftar! Otomatis mengirim permintaan pertemanan.',
      });
    }, 650);
  };

  const handleAcceptFriend = () => {
    if (!friendRequest) return;
    const { name, initials } = friendRequest;
    const exists = contacts.some((c) => c.name.toLowerCase() === name.toLowerCase());
    if (!exists) {
      const chatId = `friend-${Date.now()}`;
      setPresenceMap((prev) => ({ ...prev, [name]: 'in_app' }));
      setChats((prev) => [
        {
          id: chatId,
          name,
          initials,
          color: 'sage',
          isGroup: false,
          archived: false,
          unread: 1,
          time: currentClockDot(),
          subtitle: 'Aktif di aplikasi',
          messages: [
            {
              id: `fr-${Date.now()}`,
              side: 'in',
              text: 'Halo Ardi! Saya sudah terhubung dari link profil Anda.',
              time: currentClockDot(),
            },
          ],
        },
        ...prev,
      ]);
      setContacts((prev) =>
        [...prev, { id: `ct-${Date.now()}`, group: name[0].toUpperCase(), name, initials, chatId }].sort((a, b) =>
          a.name.localeCompare(b.name)
        )
      );
    }
    setFriendRequest(null);
    showToast(`${name} ditambahkan ke Kontak & Obrolan!`);
  };

  const viewerStory =
    viewerStoryId === '__mine__'
      ? { id: '__mine__', name: 'Status saya', initials: profile.initials, avatarUrl: undefined, items: myStories }
      : stories.find((s) => s.id === viewerStoryId);

  if (!isLoggedIn) {
    return (
      <>
        <LoginView
          theme={theme}
          onToggleTheme={toggleTheme}
          onLoginSuccess={(msg) => {
            setIsLoggedIn(true);
            showToast(msg);
          }}
          onToast={showToast}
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

      {/* Main Responsive Content Area */}
      <main className="flex flex-1 min-h-0 min-w-0 overflow-hidden">
        {/* Left pane on Desktop (or full screen on Mobile) */}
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
              onToast={showToast}
            />
          )}

          {activeTab === 'calls' && (
            <CallsView calls={calls} presenceMap={presenceMap} onStartCall={handleStartCall} />
          )}

          {activeTab === 'stories' && (
            <StoriesView
              myStories={myStories}
              stories={stories}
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
              onToggleNotif={() => {
                setNotifOn((v) => {
                  showToast(!v ? 'Notifikasi diaktifkan' : 'Notifikasi dibisukan');
                  return !v;
                });
              }}
              onOpenQr={() => setQrOpen(true)}
              onOpenEditProfile={() => setProfileEditOpen(true)}
              onOpenCoverStudio={() => setStudioMode('cover')}
              onOpenLogin={() => setIsLoggedIn(false)}
              onToggleLillyStream={handleLillyStreamToggle}
              onLillyStreamAction={handleLillyStreamAction}
              onOpenMyStory={() => myStories.length && handleOpenStory('__mine__')}
              onToast={showToast}
            />
          )}
        </div>

        {/* Right Chat Room Pane (always visible on Desktop for Chats/Contacts/Calls, toggled on Mobile) */}
        {(activeTab === 'chats' || activeTab === 'contacts' || activeTab === 'calls') && (
          <div className={`${mobileRoomOpen ? 'flex' : 'hidden lg:flex'} flex-1 min-w-0 h-full`}>
            {activeChat ? (
              <ChatRoomView
                chat={activeChat}
                presence={presenceMap[activeChat.name] ?? 'offline'}
                pollVotes={pollVotes}
                pollSelected={pollSelected}
                onBack={() => setMobileRoomOpen(false)}
                onSendMessage={handleSendMessage}
                onSendVoiceNote={handleSendVoiceNote}
                onSendPing={handleSendPing}
                onOpenVideoRecorder={() => setVideoRecOpen(true)}
                onStartCall={() => handleStartCall(activeChat.name, activeChat.initials, activeChat.avatarUrl)}
                onVotePoll={handleVotePoll}
                onToast={showToast}
              />
            ) : (
              <div className="flex flex-1 flex-col items-center justify-center gap-3 p-8 text-center">
                <BrandMark size={40} />
                <div className="font-display text-lg font-semibold">Pilih obrolan untuk mulai mengirim pesan</div>
              </div>
            )}
          </div>
        )}
      </main>

      {/* Mobile Bottom Navigation (hidden inside active chat room on mobile) */}
      {!mobileRoomOpen && (
        <MobileBottomNav
          activeTab={activeTab}
          unreadTotal={unreadTotal}
          onSelectTab={(tab) => setActiveTab(tab)}
        />
      )}

      {/* Overlays & Modals */}
      {activeCall && (
        <ActiveCallView
          callerName={activeCall.name}
          callerInitials={activeCall.initials}
          callerAvatar={activeCall.avatarUrl}
          presence={presenceMap[activeCall.name] ?? 'in_app'}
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
          onBack={() => setQrOpen(false)}
          onCopyLink={copyProfileLink}
          onShareLink={shareProfileLink}
          onSimulateInvite={handleSimulateInvite}
        />
      )}

      {profileEditOpen && (
        <ProfileEditModal
          profile={profile}
          onClose={() => setProfileEditOpen(false)}
          onSave={(name, handle) => {
            setProfile((prev) => ({ ...prev, name, handle, initials: getInitials(name) }));
            setProfileEditOpen(false);
            showToast('Profil disimpan');
          }}
          onUploadAvatar={(url, type) => {
            setProfile((prev) => ({ ...prev, avatarUrl: url, avatarType: type }));
            showToast('Media profil siap digunakan');
          }}
          onClearAvatar={() => {
            setProfile((prev) => ({ ...prev, avatarUrl: null, avatarType: 'none' }));
            showToast('Media profil dihapus');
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
              showToast('Sampul disimpan & aktif di Profil');
            } else {
              handlePublishStoryFromPreview();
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
              showToast('Penyesuaian foto profil disimpan');
            } else if (tgt === 'cover') {
              setProfile((prev) => ({
                ...prev,
                coverEdit: edit,
                coverUrl: url ?? prev.coverUrl,
                coverType: url ? type : prev.coverType,
              }));
              showToast('Penyesuaian sampul disimpan');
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

      {friendRequest && (
        <FriendRequestModal
          request={friendRequest}
          onDecline={() => {
            setFriendRequest(null);
            showToast('Permintaan pertemanan ditolak');
          }}
          onAccept={handleAcceptFriend}
        />
      )}

      <ToastBanner message={toast} />
    </div>
  );
}
