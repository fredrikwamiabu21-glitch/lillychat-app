import { useState, type FormEvent } from 'react';
import { Check, Mail, Search, UserPlus, Users, X } from 'lucide-react';
import { Avatar } from './Avatar';
import { filterContacts } from '../utils/chatLogic';
import { PRESENCE_LABELS } from '../data/seedData';
import type { ContactItem, PresenceState } from '../types/chat';

interface ContactsViewProps {
  contacts: ContactItem[];
  presenceMap: Record<string, PresenceState>;
  onOpenChat: (chatId: string) => void;
  onAddByHandle: (rawHandle: string) => Promise<void>;
  onCreateGroup: (name: string, memberUids: string[]) => Promise<void>;
  onCopyInvite: () => void;
}

export function ContactsView({
  contacts,
  presenceMap,
  onOpenChat,
  onAddByHandle,
  onCreateGroup,
  onCopyInvite,
}: ContactsViewProps) {
  const [searchOpen, setSearchOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [addOpen, setAddOpen] = useState(false);
  const [handleInput, setHandleInput] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const [groupOpen, setGroupOpen] = useState(false);
  const [groupName, setGroupName] = useState('');
  const [selectedUids, setSelectedUids] = useState<string[]>([]);

  const filtered = filterContacts(contacts, query);
  let lastGroup = '';

  const handleSubmitAdd = async (e: FormEvent) => {
    e.preventDefault();
    if (!handleInput.trim()) return;
    setSubmitting(true);
    try {
      await onAddByHandle(handleInput.trim());
      setHandleInput('');
      setAddOpen(false);
    } finally {
      setSubmitting(false);
    }
  };

  const handleSubmitGroup = async (e: FormEvent) => {
    e.preventDefault();
    if (!groupName.trim()) return;
    setSubmitting(true);
    try {
      await onCreateGroup(groupName.trim(), selectedUids);
      setGroupName('');
      setSelectedUids([]);
      setGroupOpen(false);
    } finally {
      setSubmitting(false);
    }
  };

  const toggleMember = (uid: string) => {
    setSelectedUids((prev) => (prev.includes(uid) ? prev.filter((x) => x !== uid) : [...prev, uid]));
  };

  return (
    <div className="relative flex h-full w-full flex-col overflow-hidden" style={{ backgroundColor: 'var(--lc-bg)' }}>
      <header
        className="flex h-[60px] shrink-0 items-center justify-between border-b px-4 pt-safe"
        style={{ borderColor: 'var(--lc-border)' }}
      >
        <h1 className="font-display text-[20px] font-bold tracking-tight" style={{ color: 'var(--lc-text)' }}>
          Kontak
        </h1>
        <button
          type="button"
          onClick={() => {
            setSearchOpen((v) => !v);
            if (searchOpen) setQuery('');
          }}
          aria-label="Cari kontak"
          className="flex h-10 w-10 items-center justify-center rounded-full cursor-pointer"
          style={{ color: 'var(--lc-text)' }}
        >
          {searchOpen ? <X className="h-[18px] w-[18px]" /> : <Search className="h-[18px] w-[18px]" />}
        </button>
      </header>

      {searchOpen && (
        <div className="px-4 pt-2.5 shrink-0">
          <div
            className="flex items-center gap-2 rounded-[14px] border px-3 py-2"
            style={{ backgroundColor: 'var(--lc-surface)', borderColor: 'var(--lc-border)' }}
          >
            <Search className="h-4 w-4 shrink-0" style={{ color: 'var(--lc-text-muted)' }} />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Cari nama atau @username..."
              autoFocus
              aria-label="Cari kontak"
              className="w-full bg-transparent text-[13.5px] outline-none"
              style={{ color: 'var(--lc-text)' }}
            />
          </div>
        </div>
      )}

      <div className="grid shrink-0 grid-cols-3 gap-2 px-4 py-3">
        <button
          type="button"
          onClick={() => setGroupOpen(true)}
          className="flex min-h-[64px] flex-col items-center justify-center gap-1.5 rounded-[14px] border px-2 py-2.5 text-[11.5px] font-medium cursor-pointer"
          style={{
            backgroundColor: 'var(--lc-surface)',
            borderColor: 'var(--lc-border)',
            color: 'var(--lc-text)',
          }}
        >
          <Users className="h-[18px] w-[18px]" style={{ color: 'var(--lc-accent-fg)' }} />
          <span>Grup Baru</span>
        </button>
        <button
          type="button"
          onClick={() => setAddOpen(true)}
          className="flex min-h-[64px] flex-col items-center justify-center gap-1.5 rounded-[14px] border px-2 py-2.5 text-[11.5px] font-medium cursor-pointer"
          style={{
            backgroundColor: 'var(--lc-surface)',
            borderColor: 'var(--lc-border)',
            color: 'var(--lc-text)',
          }}
        >
          <UserPlus className="h-[18px] w-[18px]" style={{ color: 'var(--lc-accent-fg)' }} />
          <span>Tambah</span>
        </button>
        <button
          type="button"
          onClick={onCopyInvite}
          className="flex min-h-[64px] flex-col items-center justify-center gap-1.5 rounded-[14px] border px-2 py-2.5 text-[11.5px] font-medium cursor-pointer"
          style={{
            backgroundColor: 'var(--lc-surface)',
            borderColor: 'var(--lc-border)',
            color: 'var(--lc-text)',
          }}
        >
          <Mail className="h-[18px] w-[18px]" style={{ color: 'var(--lc-accent-fg)' }} />
          <span>Undang</span>
        </button>
      </div>

      <div className="flex-1 overflow-y-auto chat-scroll">
        {filtered.length === 0 ? (
          <div className="px-6 py-12 text-center">
            <div className="text-[13.5px] font-medium" style={{ color: 'var(--lc-text)' }}>
              Belum ada kontak terhubung
            </div>
            <p className="mt-1.5 text-[12.5px] leading-relaxed" style={{ color: 'var(--lc-text-muted)' }}>
              Ketuk <strong>Tambah</strong> untuk mencari teman lewat <strong>@username</strong>, atau{' '}
              <strong>Undang</strong> untuk membagikan tautan profil Anda.
            </p>
          </div>
        ) : (
          filtered.map((contact) => {
            const showHeader = contact.group !== lastGroup;
            lastGroup = contact.group;
            const presence = presenceMap[contact.contactUid || contact.name] ?? 'offline';
            return (
              <div key={contact.id}>
                {showHeader && (
                  <div
                    className="px-4 py-1 text-[11.5px] font-bold"
                    style={{
                      backgroundColor: 'var(--lc-surface-alt)',
                      color: 'var(--lc-accent-fg)',
                    }}
                  >
                    {contact.group}
                  </div>
                )}
                <button
                  type="button"
                  onClick={() => onOpenChat(contact.chatId)}
                  className="flex w-full min-h-[64px] items-center gap-3 border-b px-4 py-3 text-left transition-colors cursor-pointer"
                  style={{ borderColor: 'var(--lc-border)' }}
                >
                  <Avatar
                    initials={contact.initials}
                    name={contact.name}
                    avatarUrl={contact.avatarUrl}
                    color={contact.color}
                    size="md"
                    presence={presence}
                  />
                  <div className="min-w-0 flex-1">
                    <div className="truncate text-[14.5px] font-semibold" style={{ color: 'var(--lc-text)' }}>
                      {contact.name}
                    </div>
                    <div className="truncate text-[12.5px]" style={{ color: 'var(--lc-text-secondary)' }}>
                      {contact.handle ? `${contact.handle} · ` : ''}
                      {PRESENCE_LABELS[presence]}
                    </div>
                  </div>
                </button>
              </div>
            );
          })
        )}
      </div>

      {/* Add Friend by @handle Modal */}
      {addOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4">
          <form
            onSubmit={handleSubmitAdd}
            className="w-full max-w-[360px] rounded-[22px] border p-5"
            style={{ backgroundColor: 'var(--lc-surface)', borderColor: 'var(--lc-border)' }}
          >
            <div className="flex items-center justify-between mb-3">
              <h2 className="font-display text-[17px] font-bold" style={{ color: 'var(--lc-text)' }}>
                Tambah Teman
              </h2>
              <button
                type="button"
                onClick={() => setAddOpen(false)}
                aria-label="Tutup"
                className="flex h-8 w-8 items-center justify-center rounded-full cursor-pointer"
                style={{ color: 'var(--lc-text-secondary)' }}
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <p className="mb-3 text-[12.5px]" style={{ color: 'var(--lc-text-secondary)' }}>
              Masukkan <strong>@username</strong> teman LillyChat Anda untuk mengirim permintaan pertemanan secara live.
            </p>
            <input
              type="text"
              value={handleInput}
              onChange={(e) => setHandleInput(e.target.value)}
              placeholder="@nama_teman"
              autoFocus
              required
              aria-label="Username teman"
              className="w-full rounded-[12px] border px-3.5 py-2.5 text-[14px] outline-none"
              style={{
                backgroundColor: 'var(--lc-bg)',
                borderColor: 'var(--lc-border)',
                color: 'var(--lc-text)',
              }}
            />
            <div className="mt-4 flex gap-2">
              <button
                type="button"
                onClick={() => setAddOpen(false)}
                className="flex-1 rounded-[12px] border py-2.5 text-[13px] font-medium cursor-pointer"
                style={{ borderColor: 'var(--lc-border)', color: 'var(--lc-text-secondary)' }}
              >
                Batal
              </button>
              <button
                type="submit"
                disabled={submitting}
                className="flex-1 rounded-[12px] py-2.5 text-[13px] font-semibold text-white disabled:opacity-60 cursor-pointer"
                style={{ backgroundColor: 'var(--lc-accent)' }}
              >
                {submitting ? 'Mengirim...' : 'Kirim Permintaan'}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Create Group Chat Modal */}
      {groupOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4">
          <form
            onSubmit={handleSubmitGroup}
            className="w-full max-w-[380px] rounded-[22px] border p-5"
            style={{ backgroundColor: 'var(--lc-surface)', borderColor: 'var(--lc-border)' }}
          >
            <div className="flex items-center justify-between mb-3">
              <h2 className="font-display text-[17px] font-bold" style={{ color: 'var(--lc-text)' }}>
                Buat Grup Baru
              </h2>
              <button
                type="button"
                onClick={() => setGroupOpen(false)}
                aria-label="Tutup"
                className="flex h-8 w-8 items-center justify-center rounded-full cursor-pointer"
                style={{ color: 'var(--lc-text-secondary)' }}
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <input
              type="text"
              value={groupName}
              onChange={(e) => setGroupName(e.target.value)}
              placeholder="Nama grup..."
              maxLength={60}
              required
              autoFocus
              aria-label="Nama grup"
              className="w-full rounded-[12px] border px-3.5 py-2.5 text-[14px] outline-none"
              style={{
                backgroundColor: 'var(--lc-bg)',
                borderColor: 'var(--lc-border)',
                color: 'var(--lc-text)',
              }}
            />

            <div className="mt-3 text-[12px] font-medium" style={{ color: 'var(--lc-text-secondary)' }}>
              Pilih anggota ({selectedUids.length} dipilih):
            </div>
            <div className="mt-2 max-h-[180px] overflow-y-auto flex flex-col gap-1.5 chat-scroll">
              {contacts.length === 0 ? (
                <div className="rounded-[10px] border p-3 text-[12px]" style={{ borderColor: 'var(--lc-border)', color: 'var(--lc-text-muted)' }}>
                  Belum ada kontak. Grup tetap bisa dibuat untuk Anda sendiri dulu.
                </div>
              ) : (
                contacts.map((c) => {
                  const uid = c.contactUid || c.id;
                  const checked = selectedUids.includes(uid);
                  return (
                    <button
                      key={c.id}
                      type="button"
                      onClick={() => toggleMember(uid)}
                      className="flex items-center justify-between rounded-[12px] border px-3 py-2 text-left text-[13px] cursor-pointer"
                      style={{
                        borderColor: checked ? 'var(--lc-accent)' : 'var(--lc-border)',
                        backgroundColor: checked ? 'var(--lc-accent-soft)' : 'transparent',
                        color: 'var(--lc-text)',
                      }}
                    >
                      <span className="truncate font-medium">{c.name}</span>
                      {checked && <Check className="h-4 w-4 shrink-0" style={{ color: 'var(--lc-accent-fg)' }} />}
                    </button>
                  );
                })
              )}
            </div>

            <div className="mt-4 flex gap-2">
              <button
                type="button"
                onClick={() => setGroupOpen(false)}
                className="flex-1 rounded-[12px] border py-2.5 text-[13px] font-medium cursor-pointer"
                style={{ borderColor: 'var(--lc-border)', color: 'var(--lc-text-secondary)' }}
              >
                Batal
              </button>
              <button
                type="submit"
                disabled={submitting}
                className="flex-1 rounded-[12px] py-2.5 text-[13px] font-semibold text-white disabled:opacity-60 cursor-pointer"
                style={{ backgroundColor: 'var(--lc-accent)' }}
              >
                {submitting ? 'Membuat...' : 'Buat Grup'}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
