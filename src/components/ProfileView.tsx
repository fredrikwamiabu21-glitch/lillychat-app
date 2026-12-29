import {
  Bell,
  ChevronRight,
  Database,
  Lock,
  LogOut,
  Moon,
  QrCode,
  Radio,
} from 'lucide-react';
import { buildFilterCss, buildTransformCss } from '../utils/chatLogic';
import type {
  LillyStreamActivityType,
  LillyStreamState,
  PresenceState,
  ProfileData,
  ThemeMode,
} from '../types/chat';

interface ProfileViewProps {
  profile: ProfileData;
  theme: ThemeMode;
  notifOn: boolean;
  myPresence: PresenceState;
  lillyStream: LillyStreamState;
  onToggleTheme: () => void;
  onToggleNotif: () => void;
  onOpenQr: () => void;
  onOpenEditProfile: () => void;
  onOpenCoverStudio: () => void;
  onOpenLogin: () => void;
  onToggleLillyStream: () => void;
  onLillyStreamAction: (type: LillyStreamActivityType) => void;
  onOpenMyStory: () => void;
  onToast: (msg: string) => void;
}

const PRESENCE_DOT: Record<PresenceState, string> = {
  in_app: 'bg-[#2ED573] presence-blink',
  away: 'bg-[#F5B700]',
  offline: 'bg-[#7A827D]',
};

export function ProfileView({
  profile,
  theme,
  notifOn,
  myPresence,
  lillyStream,
  onToggleTheme,
  onToggleNotif,
  onOpenQr,
  onOpenEditProfile,
  onOpenCoverStudio,
  onOpenLogin,
  onToggleLillyStream,
  onLillyStreamAction,
  onOpenMyStory,
  onToast,
}: ProfileViewProps) {
  const act = lillyStream.activity;
  const isLive = act?.type === 'live';

  const lsSubText = !lillyStream.connected
    ? 'Belum disandingkan'
    : !act
    ? `Terhubung · ${profile.handle}`
    : act.type === 'live'
    ? 'LIVE di LillyStream · Tersinkron ke Status'
    : act.type === 'photo'
    ? 'Mengupload Foto di LillyStream · Tersinkron'
    : 'Mengupload Video di LillyStream · Tersinkron';

  const tickerText =
    act?.type === 'live'
      ? `LIVE di LillyStream · Sedang melakukan Live Streaming · Ketuk untuk lihat di Status   •   LIVE · ${profile.handle} di LillyStream`
      : act?.type === 'photo'
      ? 'LillyStream · Mengupload Foto baru · Otomatis tampil di Status LillyChat   •   Ketuk untuk lihat'
      : 'LillyStream · Mengupload Video baru · Otomatis tampil di Status LillyChat   •   Ketuk untuk lihat';

  const coverStyle = {
    transform: buildTransformCss(profile.coverEdit),
    filter: buildFilterCss(profile.coverEdit),
  };
  const avatarStyle = {
    transform: buildTransformCss(profile.avatarEdit),
    filter: buildFilterCss(profile.avatarEdit),
  };

  return (
    <div className="flex h-full w-full flex-col overflow-hidden" style={{ backgroundColor: 'var(--lc-bg)' }}>
      <header
        className="flex h-[60px] shrink-0 items-center justify-between border-b px-4 pt-safe"
        style={{ borderColor: 'var(--lc-border)' }}
      >
        <h1 className="font-display text-[20px] font-bold tracking-tight" style={{ color: 'var(--lc-text)' }}>
          Profil
        </h1>
        <button
          type="button"
          onClick={onOpenQr}
          aria-label="Kode QR Saya"
          title="Kode QR Saya"
          className="flex h-10 w-10 items-center justify-center rounded-full cursor-pointer"
          style={{ color: 'var(--lc-text)' }}
        >
          <QrCode className="h-[19px] w-[19px]" />
        </button>
      </header>

      <div className="flex-1 overflow-y-auto px-4 pt-4 pb-16 chat-scroll">
        <div className="mx-auto w-full max-w-[560px] flex flex-col gap-3.5">
          {/* Profile Hero Card */}
          <div
            className="overflow-hidden rounded-[20px] border"
            style={{ backgroundColor: 'var(--lc-surface)', borderColor: 'var(--lc-border)' }}
          >
            <div className="relative h-[140px] w-full overflow-hidden" style={{ background: 'var(--lc-cover-grad)' }}>
              {profile.coverUrl && profile.coverType === 'image' && (
                <img
                  src={profile.coverUrl}
                  alt="Sampul profil"
                  style={coverStyle}
                  className="h-full w-full object-cover"
                />
              )}
              {profile.coverUrl && profile.coverType === 'video' && (
                <video
                  src={profile.coverUrl}
                  loop
                  muted
                  playsInline
                  autoPlay
                  style={coverStyle}
                  className="h-full w-full object-cover"
                />
              )}
              <button
                type="button"
                onClick={onOpenCoverStudio}
                className="absolute right-2.5 top-2.5 rounded-full border border-white/25 bg-[#111312]/70 px-3 py-1 text-[11px] font-medium text-white backdrop-blur-sm cursor-pointer"
              >
                Ubah Sampul
              </button>
            </div>

            <div className="px-4 pb-4">
              <div className="-mt-8 mb-2.5 flex items-end justify-between">
                <div className="relative shrink-0">
                  <button
                    type="button"
                    onClick={onOpenEditProfile}
                    aria-label="Ubah foto profil"
                    className="flex h-[68px] w-[68px] items-center justify-center overflow-hidden rounded-full border-[3px] font-display text-xl font-bold cursor-pointer"
                    style={{
                      borderColor: 'var(--lc-surface)',
                      backgroundColor: 'var(--lc-surface-alt)',
                      color: 'var(--lc-text)',
                    }}
                  >
                    {profile.avatarUrl && profile.avatarType === 'image' ? (
                      <img src={profile.avatarUrl} alt={profile.name} style={avatarStyle} className="h-full w-full object-cover" />
                    ) : profile.avatarUrl && profile.avatarType === 'video' ? (
                      <video src={profile.avatarUrl} loop muted playsInline autoPlay style={avatarStyle} className="h-full w-full object-cover" />
                    ) : (
                      <span>{profile.initials}</span>
                    )}
                  </button>
                  <span
                    className={`absolute right-0.5 bottom-0.5 h-3.5 w-3.5 rounded-full border-[2.5px] ${PRESENCE_DOT[myPresence]}`}
                    style={{ borderColor: 'var(--lc-surface)' }}
                  />
                </div>
                <button
                  type="button"
                  onClick={onOpenEditProfile}
                  className="rounded-full border px-3.5 py-1.5 text-[12.5px] font-medium cursor-pointer"
                  style={{
                    backgroundColor: 'var(--lc-surface)',
                    borderColor: 'var(--lc-border)',
                    color: 'var(--lc-text-secondary)',
                  }}
                >
                  Edit Profil
                </button>
              </div>

              <div className="font-display text-[17px] font-bold" style={{ color: 'var(--lc-text)' }}>
                {profile.name}
              </div>
              <div className="mt-0.5 text-[12px]" style={{ color: 'var(--lc-text-secondary)' }}>
                {profile.handle}
                {profile.phone ? ` · ${profile.phone}` : profile.email ? ` · ${profile.email}` : ''}
              </div>

              {lillyStream.connected && act && (
                <button
                  type="button"
                  onClick={onOpenMyStory}
                  className="mt-3 flex w-full items-center gap-2 overflow-hidden rounded-full border px-3 py-1.5 text-left text-[11.5px] font-medium cursor-pointer"
                  style={{
                    borderColor: isLive ? 'rgba(212,106,94,0.55)' : 'rgba(63,139,109,0.45)',
                    backgroundColor: isLive ? 'var(--lc-terracotta-soft)' : 'var(--lc-accent-soft)',
                    color: 'var(--lc-text)',
                  }}
                >
                  <span
                    className={`h-[7px] w-[7px] shrink-0 rounded-full ${isLive ? 'animate-live-dot' : ''}`}
                    style={{ backgroundColor: isLive ? 'var(--lc-terracotta)' : 'var(--lc-accent)' }}
                  />
                  <span className="flex-1 overflow-hidden whitespace-nowrap">
                    <span className="animate-marquee">
                      <span className="pr-10">{tickerText}</span>
                      <span className="pr-10" aria-hidden="true">{tickerText}</span>
                    </span>
                  </span>
                </button>
              )}
            </div>
          </div>

          {/* LillyStream Integration Card */}
          <div
            className="overflow-hidden rounded-[20px] border"
            style={{ backgroundColor: 'var(--lc-surface)', borderColor: 'var(--lc-border)' }}
          >
            <button
              type="button"
              onClick={onToggleLillyStream}
              className="flex w-full items-center justify-between px-4 py-3.5 text-left cursor-pointer"
            >
              <div className="flex items-center gap-3">
                <Radio className="h-[18px] w-[18px] shrink-0" style={{ color: 'var(--lc-accent-fg)' }} />
                <div>
                  <div className="text-[13.5px] font-medium" style={{ color: 'var(--lc-text)' }}>
                    Sandingkan dengan LillyStream
                  </div>
                  <div className="text-[11px]" style={{ color: 'var(--lc-text-secondary)' }}>
                    {lsSubText}
                  </div>
                </div>
              </div>
              <ToggleSwitch on={lillyStream.connected} />
            </button>

            {lillyStream.connected && (
              <div
                className="border-t px-3.5 py-3"
                style={{ borderColor: 'var(--lc-border)', backgroundColor: 'var(--lc-bg)' }}
              >
                <div className="mb-2.5 text-[11px] font-medium" style={{ color: 'var(--lc-text-secondary)' }}>
                  Aktivitas otomatis tampil di Status LillyChat &amp; berjalan di Profil
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => onLillyStreamAction('photo')}
                    className="rounded-[10px] border px-2.5 py-2 text-[12px] font-medium cursor-pointer"
                    style={{
                      backgroundColor: 'var(--lc-surface)',
                      borderColor: 'var(--lc-border)',
                      color: 'var(--lc-text)',
                    }}
                  >
                    Upload Foto
                  </button>
                  <button
                    type="button"
                    onClick={() => onLillyStreamAction('video')}
                    className="rounded-[10px] border px-2.5 py-2 text-[12px] font-medium cursor-pointer"
                    style={{
                      backgroundColor: 'var(--lc-surface)',
                      borderColor: 'var(--lc-border)',
                      color: 'var(--lc-text)',
                    }}
                  >
                    Upload Video
                  </button>
                  <button
                    type="button"
                    onClick={() => onLillyStreamAction(isLive ? null : 'live')}
                    className="rounded-[10px] border px-2.5 py-2 text-[12px] font-medium cursor-pointer"
                    style={{
                      backgroundColor: isLive ? 'var(--lc-terracotta)' : 'var(--lc-surface)',
                      borderColor: isLive ? 'var(--lc-terracotta)' : 'rgba(212,106,94,0.4)',
                      color: isLive ? '#FFFFFF' : 'var(--lc-terracotta)',
                    }}
                  >
                    {isLive ? 'Hentikan Live' : 'Mulai Live'}
                  </button>
                  <button
                    type="button"
                    onClick={() => onLillyStreamAction(null)}
                    className="rounded-[10px] border px-2.5 py-2 text-[12px] font-medium cursor-pointer"
                    style={{
                      backgroundColor: 'var(--lc-surface)',
                      borderColor: 'var(--lc-border)',
                      color: 'var(--lc-text-secondary)',
                    }}
                  >
                    Selesai / Hentikan
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Core Settings Group */}
          <div
            className="overflow-hidden rounded-[20px] border divide-y"
            style={{
              backgroundColor: 'var(--lc-surface)',
              borderColor: 'var(--lc-border)',
            }}
          >
            <button
              type="button"
              onClick={onToggleTheme}
              className="flex w-full items-center justify-between px-4 py-3.5 text-left text-[13.5px] cursor-pointer"
              style={{ color: 'var(--lc-text)', borderColor: 'var(--lc-border)' }}
            >
              <span className="flex items-center gap-3">
                <Moon className="h-[18px] w-[18px]" style={{ color: 'var(--lc-accent-fg)' }} />
                <span>Mode Gelap</span>
              </span>
              <ToggleSwitch on={theme === 'dark'} />
            </button>

            <button
              type="button"
              onClick={onToggleNotif}
              className="flex w-full items-center justify-between px-4 py-3.5 text-left text-[13.5px] cursor-pointer"
              style={{ color: 'var(--lc-text)', borderColor: 'var(--lc-border)' }}
            >
              <span className="flex items-center gap-3">
                <Bell className="h-[18px] w-[18px]" style={{ color: 'var(--lc-accent-fg)' }} />
                <span>Notifikasi Pesan</span>
              </span>
              <ToggleSwitch on={notifOn} />
            </button>

            <button
              type="button"
              onClick={() => onToast('Enkripsi ujung-ke-ujung aktif')}
              className="flex w-full items-center justify-between px-4 py-3.5 text-left text-[13.5px] cursor-pointer"
              style={{ color: 'var(--lc-text)', borderColor: 'var(--lc-border)' }}
            >
              <span className="flex items-center gap-3">
                <Lock className="h-[18px] w-[18px]" style={{ color: 'var(--lc-accent-fg)' }} />
                <span>Privasi &amp; Enkripsi</span>
              </span>
              <span className="text-[12px]" style={{ color: 'var(--lc-text-secondary)' }}>
                Aktif
              </span>
            </button>

            <button
              type="button"
              onClick={() => onToast('Cache media: 184 MB')}
              className="flex w-full items-center justify-between px-4 py-3.5 text-left text-[13.5px] cursor-pointer"
              style={{ color: 'var(--lc-text)', borderColor: 'var(--lc-border)' }}
            >
              <span className="flex items-center gap-3">
                <Database className="h-[18px] w-[18px]" style={{ color: 'var(--lc-accent-fg)' }} />
                <span>Penyimpanan &amp; Data</span>
              </span>
              <span className="text-[12px] tabular-nums" style={{ color: 'var(--lc-text-secondary)' }}>
                184 MB
              </span>
            </button>
          </div>

          <div
            className="overflow-hidden rounded-[20px] border"
            style={{ backgroundColor: 'var(--lc-surface)', borderColor: 'var(--lc-border)' }}
          >
            <button
              type="button"
              onClick={onOpenLogin}
              className="flex w-full items-center justify-between px-4 py-3.5 text-left text-[13.5px] font-medium cursor-pointer"
              style={{ color: 'var(--lc-terracotta)' }}
            >
              <span className="flex items-center gap-3">
                <LogOut className="h-[18px] w-[18px]" />
                <span>Keluar Akun</span>
              </span>
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

function ToggleSwitch({ on }: { on: boolean }) {
  return (
    <span
      className="relative h-[22px] w-[40px] shrink-0 rounded-full transition-colors"
      style={{ backgroundColor: on ? 'var(--lc-accent)' : 'var(--lc-border)' }}
    >
      <span
        className={`absolute top-[3px] left-[3px] h-4 w-4 rounded-full bg-white transition-transform ${
          on ? 'translate-x-[18px]' : 'translate-x-0'
        }`}
      />
    </span>
  );
}
