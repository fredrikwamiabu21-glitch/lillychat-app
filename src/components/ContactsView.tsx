import { useState } from 'react';
import { Mail, Search, UserPlus, Users, X } from 'lucide-react';
import { Avatar } from './Avatar';
import { filterContacts } from '../utils/chatLogic';
import { PRESENCE_LABELS } from '../data/seedData';
import type { ContactItem, PresenceState } from '../types/chat';

interface ContactsViewProps {
  contacts: ContactItem[];
  presenceMap: Record<string, PresenceState>;
  onOpenChat: (chatId: string) => void;
  onToast: (msg: string) => void;
}

export function ContactsView({ contacts, presenceMap, onOpenChat, onToast }: ContactsViewProps) {
  const [searchOpen, setSearchOpen] = useState(false);
  const [query, setQuery] = useState('');

  const filtered = filterContacts(contacts, query);
  let lastGroup = '';

  return (
    <div className="flex h-full w-full flex-col overflow-hidden" style={{ backgroundColor: 'var(--lc-bg)' }}>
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
              placeholder="Cari nama atau nomor..."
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
          onClick={() => onOpenChat('desain')}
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
          onClick={() => onToast('Formulir tambah kontak (prototipe)')}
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
          onClick={() => onToast('Tautan undangan disalin')}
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
          <div className="px-5 py-12 text-center text-[13px]" style={{ color: 'var(--lc-text-muted)' }}>
            Kontak tidak ditemukan.
          </div>
        ) : (
          filtered.map((contact) => {
            const showHeader = contact.group !== lastGroup;
            lastGroup = contact.group;
            const presence = presenceMap[contact.name] ?? 'offline';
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
                    size="md"
                    presence={presence}
                  />
                  <div className="min-w-0 flex-1">
                    <div className="truncate text-[14.5px] font-semibold" style={{ color: 'var(--lc-text)' }}>
                      {contact.name}
                    </div>
                    <div className="truncate text-[12.5px]" style={{ color: 'var(--lc-text-secondary)' }}>
                      {PRESENCE_LABELS[presence]}
                    </div>
                  </div>
                </button>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
