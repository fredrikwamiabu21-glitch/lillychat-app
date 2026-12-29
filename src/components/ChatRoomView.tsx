import { useEffect, useRef, useState, type FormEvent } from 'react';
import {
  ArrowLeft,
  ArrowUp,
  BarChart2,
  CheckCheck,
  Mic,
  Phone,
  Pin,
  Play,
  Video,
  X,
  Zap,
} from 'lucide-react';
import { Avatar } from './Avatar';
import { formatSec } from '../utils/chatLogic';
import { PRESENCE_LABELS } from '../data/seedData';
import type { ChatThread, PresenceState } from '../types/chat';

export interface PollStateEntry {
  counts: [number, number];
  myChoice: 0 | 1 | null;
}

interface ChatRoomViewProps {
  chat: ChatThread;
  presence: PresenceState;
  pollStateMap: Record<string, PollStateEntry>;
  onBack: () => void;
  onSendMessage: (text: string) => void;
  onSendVoiceNote: (duration: string) => void;
  onSendPing: () => void;
  onCreatePoll: (question: string, option0: string, option1: string) => void;
  onOpenVideoRecorder: () => void;
  onStartCall: () => void;
  onVotePoll: (messageId: string, choice: 0 | 1) => void;
  onToast: (msg: string) => void;
}

export function ChatRoomView({
  chat,
  presence,
  pollStateMap,
  onBack,
  onSendMessage,
  onSendVoiceNote,
  onSendPing,
  onCreatePoll,
  onOpenVideoRecorder,
  onStartCall,
  onVotePoll,
  onToast,
}: ChatRoomViewProps) {
  const [draft, setDraft] = useState('');
  const [recording, setRecording] = useState(false);
  const [recSeconds, setRecSeconds] = useState(0);
  const [pollModalOpen, setPollModalOpen] = useState(false);
  const [pollQ, setPollQ] = useState('');
  const [pollOpt0, setPollOpt0] = useState('');
  const [pollOpt1, setPollOpt1] = useState('');
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [chat.id, chat.messages.length]);

  useEffect(() => {
    if (!recording) return;
    const id = window.setInterval(() => setRecSeconds((s) => s + 1), 1000);
    return () => window.clearInterval(id);
  }, [recording]);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const text = draft.trim();
    if (!text) return;
    onSendMessage(text);
    setDraft('');
  };

  const handleVoiceToggle = () => {
    if (!recording) {
      setRecSeconds(0);
      setRecording(true);
      onToast('Merekam penanda voice note... ketuk mic lagi untuk kirim');
    } else {
      setRecording(false);
      onSendVoiceNote(formatSec(Math.max(1, recSeconds)));
      onToast('Voice note terkirim');
    }
  };

  const handlePollSubmit = (e: FormEvent) => {
    e.preventDefault();
    const q = pollQ.trim();
    const o0 = pollOpt0.trim();
    const o1 = pollOpt1.trim();
    if (!q || !o0 || !o1) return;
    onCreatePoll(q, o0, o1);
    setPollQ('');
    setPollOpt0('');
    setPollOpt1('');
    setPollModalOpen(false);
  };

  return (
    <div className="relative flex h-full w-full flex-col overflow-hidden" style={{ backgroundColor: 'var(--lc-bg)' }}>
      <header
        className="flex h-[60px] shrink-0 items-center justify-between border-b px-2.5 lg:px-5 pt-safe"
        style={{ borderColor: 'var(--lc-border)', backgroundColor: 'var(--lc-bg)' }}
      >
        <div className="flex min-w-0 items-center gap-2.5">
          <button
            type="button"
            onClick={onBack}
            aria-label="Kembali ke obrolan"
            className="flex h-10 w-10 items-center justify-center rounded-full lg:hidden cursor-pointer"
            style={{ color: 'var(--lc-text)' }}
          >
            <ArrowLeft className="h-5 w-5" />
          </button>
          <Avatar
            initials={chat.initials}
            name={chat.name}
            avatarUrl={chat.avatarUrl}
            color={chat.color}
            size="sm"
            presence={chat.isGroup ? 'in_app' : presence}
          />
          <div className="min-w-0">
            <div className="truncate text-[14.5px] font-semibold leading-tight" style={{ color: 'var(--lc-text)' }}>
              {chat.name}
            </div>
            <div className="truncate text-[11.5px]" style={{ color: 'var(--lc-text-secondary)' }}>
              {chat.isGroup ? chat.subtitle : PRESENCE_LABELS[presence]}
            </div>
          </div>
        </div>

        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => setPollModalOpen(true)}
            title="Buat Polling"
            aria-label="Buat Polling"
            className="flex h-9 w-9 items-center justify-center rounded-full transition-colors cursor-pointer"
            style={{ color: 'var(--lc-text-secondary)' }}
          >
            <BarChart2 className="h-[17px] w-[17px]" />
          </button>
          <button
            type="button"
            onClick={onSendPing}
            title="Kirim PING!!! (Getar & Flash SOS)"
            className="inline-flex h-8 items-center gap-1 rounded-full border px-2.5 text-[11px] font-extrabold tracking-wider transition-colors cursor-pointer"
            style={{
              borderColor: 'var(--lc-terracotta)',
              backgroundColor: 'var(--lc-terracotta-soft)',
              color: 'var(--lc-terracotta)',
            }}
          >
            <Zap className="h-3 w-3 fill-current" />
            PING!!!
          </button>
          <button
            type="button"
            onClick={onStartCall}
            aria-label="Panggilan suara"
            className="flex h-10 w-10 items-center justify-center rounded-full transition-colors cursor-pointer"
            style={{ color: 'var(--lc-text)' }}
          >
            <Phone className="h-[18px] w-[18px]" />
          </button>
        </div>
      </header>

      {chat.pinned && chat.pinnedText && (
        <div
          className="shrink-0 border-b px-4 lg:px-8 py-2 text-[12px]"
          style={{
            backgroundColor: 'var(--lc-accent-soft)',
            borderColor: 'var(--lc-border)',
            color: 'var(--lc-text)',
          }}
        >
          <div className="mx-auto flex w-full max-w-[820px] items-center gap-2">
            <Pin className="h-3.5 w-3.5 shrink-0" style={{ color: 'var(--lc-accent-fg)' }} />
            <span className="truncate">{chat.pinnedText}</span>
          </div>
        </div>
      )}

      <div className="flex-1 overflow-y-auto px-4 lg:px-8 py-4 chat-scroll">
        <div className="mx-auto flex w-full max-w-[820px] flex-col gap-2.5">
          {chat.messages.length === 0 ? (
            <div className="my-12 text-center text-[13px]" style={{ color: 'var(--lc-text-muted)' }}>
              Belum ada pesan. Sapa <strong>{chat.name}</strong> atau kirim <strong>PING!!!</strong> sekarang.
            </div>
          ) : (
            <div
              className="self-center rounded-full border px-3 py-1 text-[11px] font-medium my-1"
              style={{
                backgroundColor: 'var(--lc-surface)',
                borderColor: 'var(--lc-border)',
                color: 'var(--lc-text-secondary)',
              }}
            >
              Pesan Live Tersinkron
            </div>
          )}

          {chat.messages.map((m) => {
            if (m.isPoll) {
              const pState = pollStateMap[m.id] ?? { counts: [0, 0], myChoice: null };
              const totalVotes = pState.counts[0] + pState.counts[1];
              const p0 = totalVotes ? Math.round((pState.counts[0] / totalVotes) * 100) : 0;
              const p1 = totalVotes ? Math.round((pState.counts[1] / totalVotes) * 100) : 0;
              const optLabels = m.pollOptions ?? ['Opsi 1', 'Opsi 2'];

              return (
                <div key={m.id} className={`max-w-[85%] sm:max-w-[320px] w-full ${m.side === 'out' ? 'self-end' : 'self-start'}`}>
                  <div
                    className="rounded-[14px] border p-3"
                    style={{
                      backgroundColor: 'var(--lc-surface)',
                      borderColor: 'var(--lc-border)',
                    }}
                  >
                    {m.sender && (
                      <div className="mb-1 text-[11px] font-semibold" style={{ color: 'var(--lc-accent-fg)' }}>
                        {m.sender}
                      </div>
                    )}
                    <div className="text-[13px] font-semibold mb-2.5" style={{ color: 'var(--lc-text)' }}>
                      {m.pollQuestion || m.text || 'Polling'}
                    </div>
                    {[
                      { idx: 0 as const, label: optLabels[0], votes: pState.counts[0], pct: p0 },
                      { idx: 1 as const, label: optLabels[1], votes: pState.counts[1], pct: p1 },
                    ].map((opt) => {
                      const selected = pState.myChoice === opt.idx;
                      return (
                        <button
                          key={opt.idx}
                          type="button"
                          onClick={() => onVotePoll(m.id, opt.idx)}
                          className="mb-2 last:mb-0 w-full rounded-[10px] border px-2.5 py-2 text-left transition-colors cursor-pointer"
                          style={{
                            borderColor: selected ? 'var(--lc-accent)' : 'var(--lc-border)',
                            backgroundColor: selected ? 'var(--lc-accent-soft)' : 'transparent',
                          }}
                        >
                          <div className="mb-1.5 flex justify-between gap-2 text-[12.5px] font-medium" style={{ color: 'var(--lc-text)' }}>
                            <span className="truncate">{opt.label}</span>
                            <span className="shrink-0 tabular-nums text-[11.5px]" style={{ color: 'var(--lc-text-secondary)' }}>
                              {opt.votes} ({opt.pct}%)
                            </span>
                          </div>
                          <div className="h-[5px] w-full overflow-hidden rounded-full" style={{ backgroundColor: 'var(--lc-surface-alt)' }}>
                            <div
                              className="h-full rounded-full transition-all duration-300"
                              style={{ width: `${opt.pct}%`, backgroundColor: 'var(--lc-accent)' }}
                            />
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>
              );
            }

            if (m.isPing) {
              return (
                <div key={m.id} className={`max-w-[82%] ${m.side === 'out' ? 'self-end' : 'self-start'}`}>
                  <div
                    className="rounded-2xl border-[1.5px] px-4 py-2.5 text-center font-bold tracking-wide text-[14px]"
                    style={{
                      borderColor: 'var(--lc-terracotta)',
                      backgroundColor: 'var(--lc-terracotta-soft)',
                      color: 'var(--lc-terracotta)',
                    }}
                  >
                    <div>⚡ PING!!! · S.O.S. Flash &amp; Getar</div>
                    <div className="mt-1 flex items-center justify-center gap-1 text-[10.5px] font-medium opacity-80 tabular-nums">
                      <span>{m.time}</span>
                      {m.side === 'out' && <CheckCheck className="h-3 w-3" />}
                    </div>
                  </div>
                </div>
              );
            }

            if (m.videoNote) {
              return (
                <div key={m.id} className={`flex flex-col max-w-[82%] ${m.side === 'out' ? 'self-end items-end' : 'self-start items-start'}`}>
                  <button
                    type="button"
                    onClick={() => onToast('Pesan video instan tersimpan sebagai penanda durasi')}
                    className="relative flex h-[148px] w-[148px] items-center justify-center overflow-hidden rounded-full border-[2.5px] bg-[#141816] text-white cursor-pointer"
                    style={{ borderColor: 'var(--lc-accent)' }}
                  >
                    <Play className="h-8 w-8 fill-white/90" />
                    <span className="absolute bottom-2.5 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full bg-black/65 px-2.5 py-0.5 text-[10.5px] font-semibold tabular-nums">
                      {m.videoNote.dur} · {m.time}
                    </span>
                  </button>
                </div>
              );
            }

            const isOut = m.side === 'out';
            const waveBars = [8, 14, 10, 18, 12, 16, 9, 15, 11, 17, 10, 13, 8, 14, 10];

            return (
              <div key={m.id} className={`flex flex-col max-w-[82%] sm:max-w-[65%] ${isOut ? 'self-end' : 'self-start'}`}>
                {chat.isGroup && !isOut && m.sender && (
                  <span
                    className="mb-1 ml-1 text-[11px] font-semibold"
                    style={{ color: m.senderColor === 'terra' ? 'var(--lc-terracotta)' : 'var(--lc-accent-fg)' }}
                  >
                    {m.sender}
                  </span>
                )}
                <div
                  className={`rounded-2xl px-3.5 py-2.5 text-[13.5px] leading-relaxed break-words ${
                    isOut ? 'rounded-br-[5px]' : 'rounded-bl-[5px] border'
                  }`}
                  style={{
                    backgroundColor: isOut ? 'var(--lc-bubble-out)' : 'var(--lc-bubble-in)',
                    borderColor: isOut ? 'transparent' : 'var(--lc-bubble-in-border)',
                    color: isOut ? 'var(--lc-bubble-out-text)' : 'var(--lc-text)',
                  }}
                >
                  {m.doc && (
                    <div
                      className="mb-2 flex items-center gap-2.5 rounded-[10px] border p-2.5"
                      style={{ backgroundColor: 'var(--lc-surface-alt)', borderColor: 'var(--lc-border)' }}
                    >
                      <div
                        className="flex h-9 w-8 shrink-0 items-center justify-center rounded-md text-[9.5px] font-bold text-white"
                        style={{ backgroundColor: 'var(--lc-terracotta)' }}
                      >
                        DOC
                      </div>
                      <div className="min-w-0">
                        <div className="truncate text-[12.5px] font-semibold" style={{ color: 'var(--lc-text)' }}>
                          {m.doc.name}
                        </div>
                        <div className="text-[11px]" style={{ color: 'var(--lc-text-secondary)' }}>
                          {m.doc.sub}
                        </div>
                      </div>
                    </div>
                  )}

                  {m.voiceNote ? (
                    <div className="flex min-w-[185px] items-center gap-2.5">
                      <button
                        type="button"
                        onClick={() => onToast('Penanda pesan suara')}
                        aria-label="Putar voice note"
                        className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-white/20 cursor-pointer"
                      >
                        <Play className="h-3.5 w-3.5 fill-current" />
                      </button>
                      <div className="flex h-5 flex-1 items-center gap-[2.5px]">
                        {waveBars.map((h, i) => (
                          <span
                            key={i}
                            className={`w-[3px] rounded-sm bg-current ${i < 5 ? 'opacity-100' : 'opacity-40'}`}
                            style={{ height: `${h}px` }}
                          />
                        ))}
                      </div>
                      <span className="text-[11px] font-semibold tabular-nums">{m.voiceNote.dur}</span>
                    </div>
                  ) : (
                    <div>{m.text}</div>
                  )}

                  <div className="mt-1 flex items-center justify-end gap-1 text-[10.5px] opacity-75 tabular-nums">
                    <span>{m.time}</span>
                    {isOut && <CheckCheck className="h-3 w-3" />}
                  </div>
                </div>
              </div>
            );
          })}
          <div ref={endRef} />
        </div>
      </div>

      <form
        onSubmit={handleSubmit}
        className="shrink-0 border-t px-3 lg:px-8 py-2.5 pb-safe"
        style={{
          backgroundColor: 'var(--lc-surface)',
          borderColor: 'var(--lc-border)',
        }}
      >
        <div className="mx-auto flex w-full max-w-[820px] items-center gap-1.5">
          {recording ? (
            <div
              className="flex flex-1 items-center justify-between rounded-full border px-3.5 py-2 text-[12.5px] font-semibold"
              style={{
                backgroundColor: 'var(--lc-terracotta-soft)',
                borderColor: 'var(--lc-terracotta)',
                color: 'var(--lc-terracotta)',
              }}
            >
              <span className="tabular-nums">● Merekam {formatSec(recSeconds)}</span>
              <button
                type="button"
                onClick={() => {
                  setRecording(false);
                  onToast('Rekaman dibatalkan');
                }}
                className="text-[12px] font-semibold cursor-pointer"
              >
                Batal
              </button>
            </div>
          ) : (
            <div
              className="flex flex-1 items-center rounded-full border px-3.5 py-2"
              style={{ backgroundColor: 'var(--lc-bg)', borderColor: 'var(--lc-border)' }}
            >
              <input
                type="text"
                value={draft}
                onChange={(e) => setDraft(e.target.value)}
                placeholder="Tulis pesan..."
                aria-label="Tulis pesan"
                maxLength={2000}
                className="w-full bg-transparent text-[13.5px] outline-none"
                style={{ color: 'var(--lc-text)' }}
              />
            </div>
          )}

          <button
            type="button"
            onClick={onOpenVideoRecorder}
            title="Pesan Video Instan"
            aria-label="Pesan Video Instan"
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border transition-colors cursor-pointer"
            style={{
              backgroundColor: 'var(--lc-bg)',
              borderColor: 'var(--lc-border)',
              color: 'var(--lc-text)',
            }}
          >
            <Video className="h-[17px] w-[17px]" />
          </button>

          <button
            type="button"
            onClick={handleVoiceToggle}
            title="Rekam Voice Note"
            aria-label={recording ? 'Kirim Voice Note' : 'Rekam Voice Note'}
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border transition-colors cursor-pointer"
            style={{
              backgroundColor: recording ? 'var(--lc-terracotta)' : 'var(--lc-bg)',
              borderColor: recording ? 'var(--lc-terracotta)' : 'var(--lc-border)',
              color: recording ? '#FFFFFF' : 'var(--lc-text)',
            }}
          >
            <Mic className="h-[17px] w-[17px]" />
          </button>

          <button
            type="submit"
            aria-label="Kirim pesan"
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-white transition-transform active:scale-95 cursor-pointer"
            style={{ backgroundColor: 'var(--lc-accent)' }}
          >
            <ArrowUp className="h-[18px] w-[18px]" />
          </button>
        </div>
      </form>

      {pollModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4">
          <form
            onSubmit={handlePollSubmit}
            className="w-full max-w-[360px] rounded-[22px] border p-5"
            style={{ backgroundColor: 'var(--lc-surface)', borderColor: 'var(--lc-border)' }}
          >
            <div className="flex items-center justify-between mb-3">
              <h2 className="font-display text-[17px] font-bold" style={{ color: 'var(--lc-text)' }}>
                Buat Polling Live
              </h2>
              <button
                type="button"
                onClick={() => setPollModalOpen(false)}
                aria-label="Tutup"
                className="flex h-8 w-8 items-center justify-center rounded-full cursor-pointer"
                style={{ color: 'var(--lc-text-secondary)' }}
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="flex flex-col gap-2.5">
              <input
                type="text"
                value={pollQ}
                onChange={(e) => setPollQ(e.target.value)}
                placeholder="Pertanyaan polling..."
                maxLength={160}
                required
                className="w-full rounded-[12px] border px-3.5 py-2.5 text-[13.5px] outline-none"
                style={{ backgroundColor: 'var(--lc-bg)', borderColor: 'var(--lc-border)', color: 'var(--lc-text)' }}
              />
              <input
                type="text"
                value={pollOpt0}
                onChange={(e) => setPollOpt0(e.target.value)}
                placeholder="Opsi 1..."
                maxLength={80}
                required
                className="w-full rounded-[12px] border px-3.5 py-2.5 text-[13.5px] outline-none"
                style={{ backgroundColor: 'var(--lc-bg)', borderColor: 'var(--lc-border)', color: 'var(--lc-text)' }}
              />
              <input
                type="text"
                value={pollOpt1}
                onChange={(e) => setPollOpt1(e.target.value)}
                placeholder="Opsi 2..."
                maxLength={80}
                required
                className="w-full rounded-[12px] border px-3.5 py-2.5 text-[13.5px] outline-none"
                style={{ backgroundColor: 'var(--lc-bg)', borderColor: 'var(--lc-border)', color: 'var(--lc-text)' }}
              />
            </div>
            <div className="mt-4 flex gap-2">
              <button
                type="button"
                onClick={() => setPollModalOpen(false)}
                className="flex-1 rounded-[12px] border py-2.5 text-[13px] font-medium cursor-pointer"
                style={{ borderColor: 'var(--lc-border)', color: 'var(--lc-text-secondary)' }}
              >
                Batal
              </button>
              <button
                type="submit"
                className="flex-1 rounded-[12px] py-2.5 text-[13px] font-semibold text-white cursor-pointer"
                style={{ backgroundColor: 'var(--lc-accent)' }}
              >
                Kirim Polling
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
