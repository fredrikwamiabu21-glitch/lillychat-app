import { useState } from 'react';
import { Phone } from 'lucide-react';
import { Avatar } from './Avatar';
import { filterCalls } from '../utils/chatLogic';
import type { CallFilter, CallLogItem, ContactItem, PresenceState } from '../types/chat';

interface CallsViewProps {
  calls: CallLogItem[];
  contacts: ContactItem[];
  presenceMap: Record<string, PresenceState>;
  onStartCall: (name: string, initials: string, avatarUrl?: string, peerUid?: string) => void;
  onToast: (msg: string) => void;
}

export function CallsView({ calls, contacts, presenceMap, onStartCall, onToast }: CallsViewProps) {
  const [filter, setFilter] = useState<CallFilter>('all');
  const filtered = filterCalls(calls, filter);

  const handleNewCall = () => {
    const first = contacts[0];
    if (!first) {
      onToast('Tambahkan teman terlebih dahulu di tab Kontak');
      return;
    }
    onStartCall(first.name, first.initials, first.avatarUrl, first.contactUid);
  };

  return (
    <div className="flex h-full w-full flex-col overflow-hidden" style={{ backgroundColor: 'var(--lc-bg)' }}>
      <header
        className="flex h-[60px] shrink-0 items-center justify-between border-b px-4 pt-safe"
        style={{ borderColor: 'var(--lc-border)' }}
      >
        <h1 className="font-display text-[20px] font-bold tracking-tight" style={{ color: 'var(--lc-text)' }}>
          Panggilan
        </h1>
        <button
          type="button"
          onClick={handleNewCall}
          aria-label="Panggilan baru"
          className="flex h-10 w-10 items-center justify-center rounded-full cursor-pointer"
          style={{ color: 'var(--lc-text)' }}
        >
          <Phone className="h-[18px] w-[18px]" />
        </button>
      </header>

      <div
        className="mx-4 my-3 flex shrink-0 rounded-[14px] border p-[3px]"
        style={{ backgroundColor: 'var(--lc-surface-alt)', borderColor: 'var(--lc-border)' }}
      >
        {(
          [
            { id: 'all', label: 'Semua' },
            { id: 'missed', label: 'Tak terjawab' },
          ] as const
        ).map((tab) => {
          const active = filter === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setFilter(tab.id)}
              className="flex-1 rounded-[10px] py-1.5 text-[12.5px] font-medium transition-colors cursor-pointer"
              style={{
                backgroundColor: active ? 'var(--lc-surface)' : 'transparent',
                color: active ? 'var(--lc-text)' : 'var(--lc-text-secondary)',
                boxShadow: active ? '0 1px 3px rgba(0,0,0,0.16)' : 'none',
              }}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      <div className="flex-1 overflow-y-auto chat-scroll">
        {filtered.length === 0 ? (
          <div className="px-6 py-12 text-center text-[13px]" style={{ color: 'var(--lc-text-muted)' }}>
            {filter === 'missed'
              ? 'Tidak ada panggilan tak terjawab.'
              : 'Belum ada riwayat panggilan tersimpan.'}
          </div>
        ) : (
          filtered.map((call) => {
            const presence = presenceMap[call.peerUid || call.name] ?? 'offline';
            return (
              <div
                key={call.id}
                className="flex min-h-[68px] items-center gap-3 border-b px-4 py-3"
                style={{ borderColor: 'var(--lc-border)' }}
              >
                <Avatar
                  initials={call.initials}
                  name={call.name}
                  avatarUrl={call.avatarUrl}
                  color={call.color}
                  size="md"
                  presence={presence}
                />
                <div className="min-w-0 flex-1">
                  <div className="truncate text-[14.5px] font-semibold" style={{ color: 'var(--lc-text)' }}>
                    {call.name}
                  </div>
                  <div
                    className="truncate text-[12.5px] tabular-nums"
                    style={{ color: call.missed ? 'var(--lc-terracotta)' : 'var(--lc-text-secondary)' }}
                  >
                    {call.meta}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => onStartCall(call.name, call.initials, call.avatarUrl, call.peerUid)}
                  aria-label={`Panggil ${call.name}`}
                  className="flex h-10 w-10 items-center justify-center rounded-full cursor-pointer"
                  style={{ color: 'var(--lc-accent-fg)' }}
                >
                  <Phone className="h-[18px] w-[18px]" />
                </button>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
