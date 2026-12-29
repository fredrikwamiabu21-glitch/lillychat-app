import { useState } from 'react';
import { ArrowLeft, Share2 } from 'lucide-react';
import { PROFILE_LINK } from '../data/seedData';
import type { ProfileData } from '../types/chat';

interface QrProfileViewProps {
  profile: ProfileData;
  onBack: () => void;
  onCopyLink: () => void;
  onShareLink: () => void;
  onSimulateInvite: (recipientName: string) => void;
}

export function QrProfileView({
  profile,
  onBack,
  onCopyLink,
  onShareLink,
  onSimulateInvite,
}: QrProfileViewProps) {
  const [showLanding, setShowLanding] = useState(false);
  const [recipientName, setRecipientName] = useState('Budi Santoso');

  if (showLanding) {
    return (
      <div className="fixed inset-0 z-40 flex items-center justify-center bg-[#0A0B0A]/80 lg:p-6">
        <div
          className="flex h-full w-full lg:h-[min(700px,90vh)] lg:max-w-[420px] lg:rounded-[28px] lg:border flex-col overflow-hidden"
          style={{ backgroundColor: 'var(--lc-bg)', borderColor: 'var(--lc-border)' }}
        >
          <header
            className="flex h-[60px] shrink-0 items-center gap-2 border-b px-3 pt-safe"
            style={{ borderColor: 'var(--lc-border)' }}
          >
            <button
              type="button"
              onClick={() => setShowLanding(false)}
              aria-label="Kembali"
              className="flex h-10 w-10 items-center justify-center rounded-full cursor-pointer"
              style={{ color: 'var(--lc-text)' }}
            >
              <ArrowLeft className="h-5 w-5" />
            </button>
            <h2 className="font-display text-[16.5px] font-bold" style={{ color: 'var(--lc-text)' }}>
              Tautan Undangan LillyChat
            </h2>
          </header>

          <div className="flex flex-1 flex-col items-center justify-center gap-4 px-6 py-8 text-center">
            <div
              className="flex h-[68px] w-[68px] items-center justify-center rounded-full font-display text-[22px] font-bold"
              style={{ backgroundColor: 'var(--lc-accent-soft)', color: 'var(--lc-accent-fg)' }}
            >
              {profile.initials}
            </div>
            <div>
              <div className="font-display text-[18px] font-bold" style={{ color: 'var(--lc-text)' }}>
                {profile.name}
              </div>
              <div className="mt-0.5 text-[12.5px]" style={{ color: 'var(--lc-text-secondary)' }}>
                {profile.handle} mengundang Anda ke LillyChat
              </div>
            </div>
            <div
              className="rounded-[14px] border p-3.5 text-[12.5px] leading-relaxed"
              style={{
                backgroundColor: 'var(--lc-surface)',
                borderColor: 'var(--lc-border)',
                color: 'var(--lc-text-secondary)',
              }}
            >
              Anda belum memiliki aplikasi <strong style={{ color: 'var(--lc-text)' }}>LillyChat</strong>. Unduh
              terlebih dahulu untuk membuka profil {profile.name.split(' ')[0]} dan terhubung otomatis.
            </div>
            <div className="w-full flex flex-col gap-2 text-left mt-1">
              <label htmlFor="recipientName" className="text-[12px] font-medium" style={{ color: 'var(--lc-text-secondary)' }}>
                Nama Penerima (Simulasi Daftar)
              </label>
              <input
                id="recipientName"
                type="text"
                value={recipientName}
                onChange={(e) => setRecipientName(e.target.value)}
                className="w-full rounded-[14px] border px-3.5 py-2.5 text-[14px] outline-none"
                style={{
                  backgroundColor: 'var(--lc-surface)',
                  borderColor: 'var(--lc-border)',
                  color: 'var(--lc-text)',
                }}
              />
              <button
                type="button"
                onClick={() => onSimulateInvite(recipientName.trim() || 'Budi Santoso')}
                className="mt-1 w-full rounded-[14px] py-3 text-[14px] font-semibold text-white cursor-pointer"
                style={{ backgroundColor: 'var(--lc-accent)' }}
              >
                Unduh LillyChat &amp; Selesai Daftar
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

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
              onClick={onBack}
              aria-label="Kembali"
              className="flex h-10 w-10 items-center justify-center rounded-full cursor-pointer"
              style={{ color: 'var(--lc-text)' }}
            >
              <ArrowLeft className="h-5 w-5" />
            </button>
            <h2 className="font-display text-[17px] font-bold" style={{ color: 'var(--lc-text)' }}>
              Kode QR Profil
            </h2>
          </div>
          <button
            type="button"
            onClick={onShareLink}
            aria-label="Bagikan Link Profil"
            className="flex h-10 w-10 items-center justify-center rounded-full cursor-pointer"
            style={{ color: 'var(--lc-text)' }}
          >
            <Share2 className="h-[18px] w-[18px]" />
          </button>
        </header>

        <div className="flex-1 overflow-y-auto px-5 py-6 chat-scroll">
          <div className="flex flex-col items-center gap-2.5 rounded-[22px] border border-[#E5E2DC] bg-white px-5 py-6 text-[#181A19] shadow-xl">
            <div className="text-[12px] font-bold tracking-wider text-[#1A4D3E]">LILLYCHAT QR</div>
            <div className="flex h-[190px] w-[190px] items-center justify-center rounded-[16px] border-[1.5px] border-[#E5E2DC] bg-white p-2.5">
              <svg width="166" height="166" viewBox="0 0 120 120" fill="none" aria-label={`Kode QR ${profile.name}`}>
                <rect width="120" height="120" fill="#FFFFFF" />
                <rect x="6" y="6" width="32" height="32" rx="4" stroke="#181A19" strokeWidth="5" />
                <rect x="14" y="14" width="16" height="16" rx="2" fill="#181A19" />
                <rect x="82" y="6" width="32" height="32" rx="4" stroke="#181A19" strokeWidth="5" />
                <rect x="90" y="14" width="16" height="16" rx="2" fill="#181A19" />
                <rect x="6" y="82" width="32" height="32" rx="4" stroke="#181A19" strokeWidth="5" />
                <rect x="14" y="90" width="16" height="16" rx="2" fill="#181A19" />
                <g fill="#181A19">
                  <rect x="46" y="6" width="7" height="7" rx="1" />
                  <rect x="57" y="6" width="7" height="7" rx="1" />
                  <rect x="68" y="14" width="7" height="7" rx="1" />
                  <rect x="46" y="19" width="7" height="7" rx="1" />
                  <rect x="60" y="25" width="7" height="7" rx="1" />
                  <rect x="46" y="33" width="7" height="7" rx="1" />
                  <rect x="6" y="48" width="7" height="7" rx="1" />
                  <rect x="19" y="48" width="7" height="7" rx="1" />
                  <rect x="31" y="56" width="7" height="7" rx="1" />
                  <rect x="12" y="62" width="7" height="7" rx="1" />
                  <rect x="26" y="69" width="7" height="7" rx="1" />
                  <rect x="6" y="69" width="7" height="7" rx="1" />
                  <rect x="82" y="48" width="7" height="7" rx="1" />
                  <rect x="95" y="48" width="7" height="7" rx="1" />
                  <rect x="107" y="56" width="7" height="7" rx="1" />
                  <rect x="88" y="62" width="7" height="7" rx="1" />
                  <rect x="102" y="69" width="7" height="7" rx="1" />
                  <rect x="82" y="75" width="7" height="7" rx="1" />
                  <rect x="46" y="84" width="7" height="7" rx="1" />
                  <rect x="60" y="84" width="7" height="7" rx="1" />
                  <rect x="70" y="92" width="7" height="7" rx="1" />
                  <rect x="50" y="98" width="7" height="7" rx="1" />
                  <rect x="64" y="106" width="7" height="7" rx="1" />
                  <rect x="82" y="94" width="7" height="7" rx="1" />
                  <rect x="94" y="94" width="7" height="7" rx="1" />
                  <rect x="106" y="88" width="7" height="7" rx="1" />
                  <rect x="98" y="106" width="7" height="7" rx="1" />
                  <rect x="82" y="106" width="7" height="7" rx="1" />
                  <rect x="107" y="104" width="7" height="7" rx="1" />
                </g>
                <rect x="46" y="46" width="28" height="28" rx="7" fill="#FFFFFF" stroke="#E5E2DC" strokeWidth="1.5" />
                <g transform="translate(49, 49) scale(0.62)">
                  <path d="M18 6C14 11 12 18 18 28C24 18 22 11 18 6Z" fill="#1A4D3E" />
                  <path d="M16.5 28C9.5 25 6 19 6 12C12 13 15.5 18 16.5 28Z" fill="#1A4D3E" opacity="0.9" />
                  <path d="M19.5 28C26.5 25 30 19 30 12C24 13 20.5 18 19.5 28Z" fill="#1A4D3E" opacity="0.9" />
                  <circle cx="24" cy="9" r="3" fill="#D46A5E" />
                </g>
              </svg>
            </div>
            <div className="font-display text-[16px] font-bold">{profile.name}</div>
            <div className="-mt-1.5 text-[12px] text-[#6B706C]">{profile.handle} · Pindai untuk terhubung</div>
          </div>

          <div
            className="mt-3.5 flex items-center justify-between gap-2 rounded-[12px] border px-3 py-2.5 text-[12px]"
            style={{ backgroundColor: 'var(--lc-surface)', borderColor: 'var(--lc-border)' }}
          >
            <span className="truncate font-mono" style={{ color: 'var(--lc-accent-fg)' }}>
              {PROFILE_LINK}
            </span>
            <button
              type="button"
              onClick={onCopyLink}
              className="shrink-0 rounded-full px-3 py-1 text-[11px] font-medium text-white cursor-pointer"
              style={{ backgroundColor: 'var(--lc-accent)' }}
            >
              Salin
            </button>
          </div>

          <button
            type="button"
            onClick={onShareLink}
            className="mt-2.5 w-full rounded-[14px] py-3 text-[14px] font-semibold text-white cursor-pointer"
            style={{ backgroundColor: 'var(--lc-accent)' }}
          >
            Bagikan Link Profil
          </button>

          <button
            type="button"
            onClick={() => setShowLanding(true)}
            className="mt-2.5 w-full rounded-[14px] border py-2.5 text-[13px] font-medium cursor-pointer"
            style={{
              backgroundColor: 'var(--lc-surface)',
              borderColor: 'var(--lc-border)',
              color: 'var(--lc-text)',
            }}
          >
            Simulasi Penerima Membuka Link
          </button>
        </div>
      </div>
    </div>
  );
}
