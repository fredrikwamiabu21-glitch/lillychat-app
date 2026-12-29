import { useState } from 'react';
import type { PresenceState } from '../types/chat';
import { PRESENCE_LABELS } from '../data/seedData';

interface AvatarProps {
  initials: string;
  name: string;
  avatarUrl?: string | null;
  color?: 'sage' | 'terra' | 'slate';
  size?: 'sm' | 'md' | 'lg' | 'xl';
  presence?: PresenceState;
  ringBorderColor?: string;
}

const SIZE_MAP = {
  sm: 'w-9 h-9 text-xs',
  md: 'w-11 h-11 text-[13.5px]',
  lg: 'w-[60px] h-[60px] text-[19px]',
  xl: 'w-24 h-24 text-3xl',
};

const DOT_SIZE_MAP = {
  sm: 'w-2.5 h-2.5 border-[1.5px]',
  md: 'w-[11px] h-[11px] border-2',
  lg: 'w-3.5 h-3.5 border-[2.5px]',
  xl: 'w-4 h-4 border-[2.5px]',
};

const PRESENCE_COLOR_MAP: Record<PresenceState, string> = {
  in_app: 'bg-[#2ED573] presence-blink',
  away: 'bg-[#F5B700]',
  offline: 'bg-[#7A827D]',
};

export function Avatar({
  initials,
  name,
  avatarUrl,
  color = 'sage',
  size = 'md',
  presence,
  ringBorderColor,
}: AvatarProps) {
  const [imgFailed, setImgFailed] = useState(false);

  const toneStyle =
    color === 'terra'
      ? {
          backgroundColor: 'var(--lc-terracotta-soft)',
          color: 'var(--lc-terracotta)',
        }
      : color === 'slate'
      ? {
          backgroundColor: 'var(--lc-surface-alt)',
          color: 'var(--lc-text-secondary)',
        }
      : {
          backgroundColor: 'var(--lc-accent-soft)',
          color: 'var(--lc-accent-fg)',
        };

  const showImg = Boolean(avatarUrl && !imgFailed);

  return (
    <div className={`relative inline-flex shrink-0 items-center justify-center rounded-full ${SIZE_MAP[size]}`}>
      <div
        className="flex h-full w-full items-center justify-center overflow-hidden rounded-full font-display font-semibold"
        style={toneStyle}
      >
        {showImg ? (
          <img
            src={avatarUrl!}
            alt={name}
            referrerPolicy="no-referrer"
            onError={() => setImgFailed(true)}
            className="h-full w-full object-cover"
          />
        ) : (
          <span>{initials}</span>
        )}
      </div>
      {presence && (
        <span
          title={PRESENCE_LABELS[presence]}
          aria-label={PRESENCE_LABELS[presence]}
          className={`absolute right-0 bottom-0 rounded-full ${DOT_SIZE_MAP[size]} ${PRESENCE_COLOR_MAP[presence]}`}
          style={{ borderColor: ringBorderColor ?? 'var(--lc-bg)' }}
        />
      )}
    </div>
  );
}
