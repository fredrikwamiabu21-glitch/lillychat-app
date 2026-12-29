import { CircleDot, MessageSquare, Moon, Phone, Sun, User, Users } from 'lucide-react';
import { BrandMark } from './BrandMark';
import type { MainTab, ThemeMode } from '../types/chat';

interface NavigationProps {
  activeTab: MainTab;
  unreadTotal: number;
  theme: ThemeMode;
  onSelectTab: (tab: MainTab) => void;
  onToggleTheme: () => void;
}

const NAV_ITEMS: { id: MainTab; label: string }[] = [
  { id: 'chats', label: 'Obrolan' },
  { id: 'contacts', label: 'Kontak' },
  { id: 'stories', label: 'Story' },
  { id: 'calls', label: 'Panggilan' },
  { id: 'profile', label: 'Profil' },
];

function TabIcon({ id, active }: { id: MainTab; active: boolean }) {
  const cls = active ? 'h-[19px] w-[19px] stroke-[2.3]' : 'h-[19px] w-[19px] stroke-[1.9]';
  switch (id) {
    case 'chats':
      return <MessageSquare className={cls} />;
    case 'contacts':
      return <Users className={cls} />;
    case 'stories':
      return <CircleDot className={cls} />;
    case 'calls':
      return <Phone className={cls} />;
    case 'profile':
      return <User className={cls} />;
  }
}

export function DesktopNavRail({ activeTab, unreadTotal, theme, onSelectTab, onToggleTheme }: NavigationProps) {
  return (
    <aside
      aria-label="Navigasi desktop"
      className="hidden lg:flex w-[76px] shrink-0 flex-col items-center justify-between border-r py-5"
      style={{
        backgroundColor: 'var(--lc-surface)',
        borderColor: 'var(--lc-border)',
      }}
    >
      <div className="flex flex-col items-center gap-6">
        <button
          type="button"
          onClick={() => onSelectTab('chats')}
          aria-label="LillyChat Beranda"
          className="flex h-11 w-11 items-center justify-center rounded-2xl cursor-pointer transition-transform active:scale-95"
          style={{ backgroundColor: 'var(--lc-accent-soft)' }}
        >
          <BrandMark size={26} />
        </button>

        <nav className="flex flex-col items-center gap-2" aria-label="Menu utama">
          {NAV_ITEMS.map((item) => {
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectTab(item.id)}
                aria-label={item.label}
                aria-current={active ? 'page' : undefined}
                title={item.label}
                className="relative flex h-12 w-14 flex-col items-center justify-center gap-1 rounded-xl text-[10px] font-medium transition-colors cursor-pointer"
                style={{
                  backgroundColor: active ? 'var(--lc-accent-soft)' : 'transparent',
                  color: active ? 'var(--lc-accent-fg)' : 'var(--lc-text-muted)',
                }}
              >
                <TabIcon id={item.id} active={active} />
                <span className="leading-none">{item.label}</span>
                {item.id === 'chats' && unreadTotal > 0 && (
                  <span
                    className="absolute right-1.5 top-1 min-w-[16px] h-4 px-1 rounded-full text-[9.5px] font-semibold text-white flex items-center justify-center tabular-nums"
                    style={{ backgroundColor: 'var(--lc-terracotta)' }}
                  >
                    {unreadTotal}
                  </span>
                )}
              </button>
            );
          })}
        </nav>
      </div>

      <button
        type="button"
        onClick={onToggleTheme}
        aria-label={theme === 'dark' ? 'Mode Terang' : 'Mode Gelap'}
        title={theme === 'dark' ? 'Ganti ke Mode Terang' : 'Ganti ke Mode Gelap'}
        className="flex h-11 w-11 items-center justify-center rounded-xl border transition-colors cursor-pointer"
        style={{
          backgroundColor: 'var(--lc-surface-alt)',
          borderColor: 'var(--lc-border)',
          color: 'var(--lc-text)',
        }}
      >
        {theme === 'dark' ? <Sun className="h-[18px] w-[18px]" /> : <Moon className="h-[18px] w-[18px]" />}
      </button>
    </aside>
  );
}

export function MobileBottomNav({ activeTab, unreadTotal, onSelectTab }: Omit<NavigationProps, 'theme' | 'onToggleTheme'>) {
  return (
    <nav
      aria-label="Navigasi utama"
      className="lg:hidden grid grid-cols-5 items-center border-t pt-1.5 pb-2 pb-safe shrink-0 z-30"
      style={{
        backgroundColor: 'var(--lc-surface)',
        borderColor: 'var(--lc-border)',
      }}
    >
      {NAV_ITEMS.map((item) => {
        const active = activeTab === item.id;
        if (item.id === 'stories') {
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onSelectTab('stories')}
              aria-current={active ? 'page' : undefined}
              className="flex min-h-[48px] flex-col items-center justify-center gap-0.5 text-[10.5px] font-medium cursor-pointer"
              style={{ color: active ? 'var(--lc-accent-fg)' : 'var(--lc-text)' }}
            >
              <span
                className="-mt-2.5 flex h-9 w-9 items-center justify-center rounded-full border-[1.5px] transition-colors"
                style={{
                  backgroundColor: active ? 'var(--lc-accent)' : 'var(--lc-accent-soft)',
                  borderColor: 'var(--lc-accent)',
                  color: active ? '#FFFFFF' : 'var(--lc-accent-fg)',
                }}
              >
                <CircleDot className="h-[17px] w-[17px]" />
              </span>
              <span className="leading-none">{item.label}</span>
            </button>
          );
        }

        return (
          <button
            key={item.id}
            type="button"
            onClick={() => onSelectTab(item.id)}
            aria-current={active ? 'page' : undefined}
            className="relative flex min-h-[48px] flex-col items-center justify-center gap-1 text-[10.5px] font-medium cursor-pointer"
            style={{ color: active ? 'var(--lc-accent-fg)' : 'var(--lc-text-muted)' }}
          >
            <TabIcon id={item.id} active={active} />
            <span className="leading-none">{item.label}</span>
            {item.id === 'chats' && unreadTotal > 0 && (
              <span
                className="absolute right-[22%] top-0.5 min-w-[16px] h-4 px-1 rounded-full text-[9.5px] font-semibold text-white flex items-center justify-center tabular-nums"
                style={{ backgroundColor: 'var(--lc-terracotta)' }}
              >
                {unreadTotal}
              </span>
            )}
          </button>
        );
      })}
    </nav>
  );
}
