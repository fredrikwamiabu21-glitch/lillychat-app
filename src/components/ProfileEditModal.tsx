import { useState } from 'react';
import { ArrowLeft, Video } from 'lucide-react';
import { buildFilterCss, buildTransformCss, getInitials, sanitizeHandle } from '../utils/chatLogic';
import type { ProfileData } from '../types/chat';

interface ProfileEditModalProps {
  profile: ProfileData;
  onClose: () => void;
  onSave: (name: string, handle: string, phone: string) => Promise<void>;
  onUploadAvatar: (url: string, type: 'image' | 'video') => void;
  onClearAvatar: () => void;
  onOpenAvatarEditor: () => void;
}

export function ProfileEditModal({
  profile,
  onClose,
  onSave,
  onUploadAvatar,
  onClearAvatar,
  onOpenAvatarEditor,
}: ProfileEditModalProps) {
  const [name, setName] = useState(profile.name);
  const [handle, setHandle] = useState(profile.handle);
  const [phone, setPhone] = useState(profile.phone);
  const [saving, setSaving] = useState(false);

  const avatarStyle = {
    transform: buildTransformCss(profile.avatarEdit),
    filter: buildFilterCss(profile.avatarEdit),
  };

  const handleSubmit = async () => {
    setSaving(true);
    try {
      const cleanHandle = `@${sanitizeHandle(handle)}`;
      await onSave(name.trim() || profile.name, cleanHandle, phone.trim());
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center bg-[#0A0B0A]/80 lg:p-6">
      <div
        className="flex h-full w-full lg:h-[min(720px,90vh)] lg:max-w-[420px] lg:rounded-[28px] lg:border flex-col overflow-hidden"
        style={{ backgroundColor: 'var(--lc-bg)', borderColor: 'var(--lc-border)' }}
      >
        <header
          className="flex h-[60px] shrink-0 items-center justify-between border-b px-3 pt-safe"
          style={{ borderColor: 'var(--lc-border)' }}
        >
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onClose}
              aria-label="Kembali"
              className="flex h-10 w-10 items-center justify-center rounded-full cursor-pointer"
              style={{ color: 'var(--lc-text)' }}
            >
              <ArrowLeft className="h-5 w-5" />
            </button>
            <h2 className="font-display text-[17px] font-bold" style={{ color: 'var(--lc-text)' }}>
              Edit Profil
            </h2>
          </div>
          <button
            type="button"
            disabled={saving}
            onClick={handleSubmit}
            className="rounded-full px-3.5 py-1.5 text-[12.5px] font-semibold text-white disabled:opacity-60 cursor-pointer"
            style={{ backgroundColor: 'var(--lc-accent)' }}
          >
            {saving ? 'Menyimpan...' : 'Simpan'}
          </button>
        </header>

        <div className="flex-1 overflow-y-auto px-4 py-5 chat-scroll">
          <div className="flex flex-col items-center pb-4">
            <div
              className="flex h-[108px] w-[108px] items-center justify-center overflow-hidden rounded-full border-[3px] font-display text-3xl font-bold"
              style={{
                borderColor: 'var(--lc-accent)',
                backgroundColor: 'var(--lc-surface-alt)',
                color: 'var(--lc-text)',
              }}
            >
              {profile.avatarUrl && profile.avatarType === 'image' ? (
                <img src={profile.avatarUrl} alt={name} style={avatarStyle} referrerPolicy="no-referrer" className="h-full w-full object-cover" />
              ) : profile.avatarUrl && profile.avatarType === 'video' ? (
                <video src={profile.avatarUrl} loop muted playsInline autoPlay style={avatarStyle} className="h-full w-full object-cover" />
              ) : (
                <span>{getInitials(name)}</span>
              )}
            </div>
            <p className="mt-2.5 text-center text-[12px]" style={{ color: 'var(--lc-text-secondary)' }}>
              Nama &amp; username tersimpan langsung di database LillyChat.
            </p>
          </div>

          <label
            className="flex cursor-pointer flex-col items-center gap-1.5 rounded-[14px] border-[1.5px] border-dashed px-4 py-4 text-center"
            style={{ borderColor: 'var(--lc-border)', backgroundColor: 'var(--lc-surface)' }}
          >
            <Video className="h-5 w-5" style={{ color: 'var(--lc-accent-fg)' }} />
            <span className="text-[13px] font-semibold" style={{ color: 'var(--lc-text)' }}>
              Pratinjau Foto atau Video Profil Lokal
            </span>
            <span className="text-[11.5px]" style={{ color: 'var(--lc-text-secondary)' }}>
              Foto akun Google otomatis tersinkron ke teman
            </span>
            <input
              type="file"
              accept="video/*,image/*"
              className="hidden"
              onChange={(e) => {
                const f = e.target.files?.[0];
                if (!f) return;
                onUploadAvatar(URL.createObjectURL(f), f.type.startsWith('image/') ? 'image' : 'video');
              }}
            />
          </label>

          <button
            type="button"
            onClick={onOpenAvatarEditor}
            className="mt-2.5 w-full rounded-[14px] border py-2.5 text-[13px] font-medium cursor-pointer"
            style={{
              backgroundColor: 'var(--lc-surface)',
              borderColor: 'var(--lc-border)',
              color: 'var(--lc-text)',
            }}
          >
            Sesuaikan &amp; Edit Media
          </button>

          {profile.avatarUrl && (
            <button
              type="button"
              onClick={onClearAvatar}
              className="mt-2 w-full rounded-[14px] border py-2.5 text-[13px] font-medium cursor-pointer"
              style={{
                backgroundColor: 'var(--lc-surface)',
                borderColor: 'var(--lc-border)',
                color: 'var(--lc-terracotta)',
              }}
            >
              Hapus Pratinjau Media
            </button>
          )}

          <div className="mt-5 flex flex-col gap-3.5">
            <div>
              <label htmlFor="editName" className="mb-1.5 block text-[12px] font-medium" style={{ color: 'var(--lc-text-secondary)' }}>
                Nama tampilan
              </label>
              <input
                id="editName"
                type="text"
                maxLength={60}
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full rounded-[14px] border px-3.5 py-2.5 text-[14px] outline-none"
                style={{
                  backgroundColor: 'var(--lc-surface)',
                  borderColor: 'var(--lc-border)',
                  color: 'var(--lc-text)',
                }}
              />
            </div>
            <div>
              <label htmlFor="editHandle" className="mb-1.5 block text-[12px] font-medium" style={{ color: 'var(--lc-text-secondary)' }}>
                Username unik (dipakai teman untuk mencari Anda)
              </label>
              <input
                id="editHandle"
                type="text"
                maxLength={30}
                value={handle}
                onChange={(e) => setHandle(e.target.value)}
                className="w-full rounded-[14px] border px-3.5 py-2.5 text-[14px] outline-none"
                style={{
                  backgroundColor: 'var(--lc-surface)',
                  borderColor: 'var(--lc-border)',
                  color: 'var(--lc-text)',
                }}
              />
              <span className="mt-1 block text-[11px]" style={{ color: 'var(--lc-text-muted)' }}>
                Disimpan sebagai: @{sanitizeHandle(handle)}
              </span>
            </div>
            <div>
              <label htmlFor="editPhone" className="mb-1.5 block text-[12px] font-medium" style={{ color: 'var(--lc-text-secondary)' }}>
                Nomor telepon (opsional &amp; privat)
              </label>
              <input
                id="editPhone"
                type="tel"
                maxLength={32}
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+62 8xx-xxxx-xxxx"
                className="w-full rounded-[14px] border px-3.5 py-2.5 text-[14px] outline-none"
                style={{
                  backgroundColor: 'var(--lc-surface)',
                  borderColor: 'var(--lc-border)',
                  color: 'var(--lc-text)',
                }}
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
