import { useState } from 'react';
import { Moon, Pin, Search, Sun, X } from 'lucide-react';
import { BrandMark } from './BrandMark';
import { Avatar } from './Avatar';
import { filterChats, getChatPreview } from '../utils/chatLogic';
import type { ChatFilter, ChatThread, PresenceState, ThemeMode } from '../types/chat';

interface ChatsViewProps {
  chats: ChatThread[];
  activeChatId: string | null;
  theme: ThemeMode;
  presenceMap: Record<string, PresenceState>;
  onSelectChat: (chatId: string) => void;
  onToggleTheme: () => void;
}

const FILTER_TABS: { id: ChatFilter; label: string }[] = [
  { id: 'all', label: 'Semua' },
  { id: 'unread', label: 'Belum dibaca' },
  { id: 'group', label: 'Grup' },
  { id: 'archived', label: 'Arsip' },
];

export function ChatsView({
  chats,
  activeChatId,
  theme,
  presenceMap,
  onSelectChat,
  onToggleTheme,
}: ChatsViewProps) {
  const [filter, setFilter] = useState<ChatFilter>('all');
  const [searchOpen, setSearchOpen] = useState(false);
  const [query, setQuery] = useState('');

  const filtered = filterChats(chats, filter, query);

  return (
    <div className="flex h-full w-full flex-col overflow-hidden" style={{ backgroundColor: 'var(--lc-bg)' }}>
      <header
        className="flex h-[60px] shrink-0 items-center justify-between border-b px-4 pt-safe"
        style={{ borderColor: 'var(--lc-border)' }}
      >
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="shrink-0 lg:hidden">
            <BrandMark size={24} />
          </div>
          <h1 className="font-display text-[20px] font-bold tracking-tight truncate" style={{ color: 'var(--lc-text)' }}>
            Obrolan
          </h1>
        </div>
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => {
              setSearchOpen((v) => !v);
              if (searchOpen) setQuery('');
            }}
            aria-label="Cari obrolan"
            className="flex h-10 w-10 items-center justify-center rounded-full transition-colors cursor-pointer"
            style={{ color: 'var(--lc-text)' }}
          >
            {searchOpen ? <X className="h-[18px] w-[18px]" /> : <Search className="h-[18px] w-[18px]" />}
          </button>
          <button
            type="button"
            onClick={onToggleTheme}
            aria-label="Ganti mode terang atau gelap"
            className="flex h-10 w-10 items-center justify-center rounded-full transition-colors cursor-pointer lg:hidden"
            style={{ color: 'var(--lc-text)' }}
          >
            {theme === 'dark' ? <Sun className="h-[18px] w-[18px]" /> : <Moon className="h-[18px] w-[18px]" />}
          </button>
        </div>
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
              placeholder="Cari obrolan atau pesan..."
              autoFocus
              aria-label="Kata kunci pencarian obrolan"
              className="w-full bg-transparent text-[13.5px] outline-none"
              style={{ color: 'var(--lc-text)' }}
            />
          </div>
        </div>
      )}

      <div className="flex shrink-0 gap-1.5 overflow-x-auto px-4 py-2.5 no-scrollbar">
        {FILTER_TABS.map((tab) => {
          const active = filter === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setFilter(tab.id)}
              className="whitespace-nowrap shrink-0 rounded-full border px-3.5 py-1.5 text-[12.5px] font-medium transition-colors cursor-pointer"
              style={{
                backgroundColor: active ? 'var(--lc-accent)' : 'var(--lc-surface)',
                borderColor: active ? 'var(--lc-accent)' : 'var(--lc-border)',
                color: active ? '#FFFFFF' : 'var(--lc-text-secondary)',
              }}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      <div className="flex-1 overflow-y-auto chat-scroll">
        {filtered.length === 0 ? (
          <div className="px-5 py-12 text-center text-[13px]" style={{ color: 'var(--lc-text-muted)' }}>
            Tidak ada obrolan yang cocok.
          </div>
        ) : (
          filtered.map((chat) => {
            const isSelected = activeChatId === chat.id;
            const lastMsg = chat.messages[chat.messages.length - 1];
            const previewText = lastMsg ? getChatPreview(lastMsg) : chat.lastMessagePreview || 'Belum ada pesan';
            const presence = chat.isGroup
              ? 'in_app'
              : presenceMap[chat.peerUid || chat.name] ?? 'offline';
            return (
              <button
                key={chat.id}
                type="button"
                onClick={() => onSelectChat(chat.id)}
                className={`flex w-full min-h-[68px] items-center gap-3 border-b px-4 py-3 text-left transition-colors cursor-pointer ${
                  isSelected ? 'lg:bg-[var(--lc-accent-soft)]' : 'hover:bg-[var(--lc-surface-alt)]/50'
                }`}
                style={{
                  borderColor: 'var(--lc-border)',
                }}
              >
                <Avatar
                  initials={chat.initials}
                  name={chat.name}
                  avatarUrl={chat.avatarUrl}
                  color={chat.color}
                  size="md"
                  presence={presence}
                />
                <div className="min-w-0 flex-1">
                  <div className="mb-0.5 flex items-center justify-between gap-2">
                    <span className="truncate text-[14.5px] font-semibold flex items-center gap-1.5" style={{ color: 'var(--lc-text)' }}>
                      {chat.name}
                      {chat.pinned && <Pin className="h-3 w-3 shrink-0" style={{ color: 'var(--lc-text-muted)' }} />}
                    </span>
                    <span className="shrink-0 text-[11.5px] tabular-nums" style={{ color: 'var(--lc-text-muted)' }}>
                      {chat.time}
                    </span>
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="truncate text-[13px]" style={{ color: 'var(--lc-text-secondary)' }}>
                      {previewText}
                    </span>
                    {chat.unread > 0 && (
                      <span
                        className="inline-flex h-5 min-w-[20px] shrink-0 items-center justify-center rounded-full px-1.5 text-[11px] font-semibold text-white tabular-nums"
                        style={{ backgroundColor: 'var(--lc-terracotta)' }}
                      >
                        {chat.unread}
                      </span>
                    )}
                  </div>
                </div>
              </button>
            );
          })
        )}
      </div>
    </div>
  );
}
