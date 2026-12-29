import assert from 'node:assert/strict';
import test from 'node:test';
import {
  buildDmChatId,
  buildFilterCss,
  buildTransformCss,
  countUnreadChats,
  filterCalls,
  filterChats,
  filterContacts,
  filterTracks,
  formatCallClock,
  formatSec,
  getChatPreview,
  getInitials,
  sanitizeHandle,
  tallyPollVotes,
  votePoll,
} from './chatLogic.ts';
import type { CallLogItem, ChatThread, ContactItem, MusicTrack } from '../types/chat.ts';

const sampleChats: ChatThread[] = [
  {
    id: 'a',
    name: 'Nadia Putri',
    initials: 'NP',
    color: 'sage',
    isGroup: false,
    archived: false,
    unread: 2,
    time: '09.38',
    subtitle: 'Online',
    messages: [{ id: 'm1', side: 'in', text: 'Halo desain baru', time: '09.38' }],
  },
  {
    id: 'b',
    name: 'Desain Produk',
    initials: 'DP',
    color: 'sage',
    isGroup: true,
    archived: false,
    unread: 5,
    time: '09.25',
    subtitle: '6 anggota',
    messages: [{ id: 'm2', side: 'in', isPoll: true, pollQuestion: 'Jadwal meeting?', time: '09.25' }],
  },
  {
    id: 'c',
    name: 'Raka Mahendra',
    initials: 'RM',
    color: 'sage',
    isGroup: false,
    archived: true,
    unread: 1,
    time: '12/04',
    subtitle: 'Arsip',
    messages: [{ id: 'm3', side: 'out', text: 'Makasih', time: '12/04' }],
  },
];

test('filterChats handles all, unread, group, archived, and search', () => {
  assert.equal(filterChats(sampleChats, 'all', '').length, 2);
  assert.equal(filterChats(sampleChats, 'unread', '').length, 2);
  assert.deepEqual(filterChats(sampleChats, 'group', '').map((c) => c.id), ['b']);
  assert.deepEqual(filterChats(sampleChats, 'archived', '').map((c) => c.id), ['c']);
  assert.deepEqual(filterChats(sampleChats, 'all', 'desain baru').map((c) => c.id), ['a']);
});

test('countUnreadChats ignores archived chats', () => {
  assert.equal(countUnreadChats(sampleChats), 7);
});

test('votePoll updates counts cleanly without going negative', () => {
  const res = votePoll([2, 3], 1, 0);
  assert.deepEqual(res.votes, [3, 2]);
  assert.equal(res.selected, 0);

  const same = votePoll([3, 2], 0, 0);
  assert.deepEqual(same.votes, [3, 2]);
});

test('tallyPollVotes counts per-user votes accurately', () => {
  assert.deepEqual(tallyPollVotes([{ choice: 0 }, { choice: 1 }, { choice: 1 }]), [1, 2]);
  assert.deepEqual(tallyPollVotes([]), [0, 0]);
});

test('getChatPreview formats special message types', () => {
  assert.equal(getChatPreview({ id: '1', side: 'out', isPing: true, time: '10.00' }), 'PING!!! · S.O.S. Flash & Getar');
  assert.equal(
    getChatPreview({ id: '2', side: 'in', doc: { name: 'Spec.pdf', sub: '1 MB' }, time: '10.00' }),
    'PDF: Spec.pdf'
  );
  assert.equal(
    getChatPreview({ id: '3', side: 'out', voiceNote: { id: 'v', dur: '0:07' }, time: '10.00' }),
    'Voice note · 0:07'
  );
});

test('filterCalls, filterContacts, and filterTracks work accurately', () => {
  const calls: CallLogItem[] = [
    { id: '1', name: 'A', initials: 'A', color: 'sage', type: 'out', missed: false, meta: 'Keluar' },
    { id: '2', name: 'B', initials: 'B', color: 'terra', type: 'missed', missed: true, meta: 'Tak terjawab' },
  ];
  assert.deepEqual(filterCalls(calls, 'missed').map((c) => c.id), ['2']);

  const contacts: ContactItem[] = [
    { id: '1', group: 'Z', name: 'Zara', handle: '@zara', initials: 'ZA', chatId: 'z' },
    { id: '2', group: 'A', name: 'Aldi', handle: '@aldi_dev', initials: 'AL', chatId: 'a' },
  ];
  assert.deepEqual(filterContacts(contacts, '').map((c) => c.name), ['Aldi', 'Zara']);
  assert.deepEqual(filterContacts(contacts, 'aldi_dev').map((c) => c.name), ['Aldi']);

  const tracks: MusicTrack[] = [
    { id: '1', title: 'End of Beginning', artist: 'Djo', tag: 'Viral' },
    { id: '2', title: 'Birds of a Feather', artist: 'Billie Eilish', tag: 'Pop' },
  ];
  assert.deepEqual(filterTracks(tracks, 'billie').map((t) => t.id), ['2']);
});

test('format helpers, handle sanitization, DM id, and media css builders work', () => {
  assert.equal(formatSec(65), '1:05');
  assert.equal(formatCallClock(72), '01:12');
  assert.equal(getInitials('Ardi Rahman'), 'AR');
  assert.equal(sanitizeHandle('@Fredrik.Wami!'), 'fredrik_wami');
  assert.equal(sanitizeHandle('ab'), 'abuser');
  assert.equal(buildDmChatId('uidB', 'uidA'), 'dm_uidA_uidB');
  assert.match(buildTransformCss({ zoom: 120, x: 10, y: -5, rotate: 90, flip: -1, bright: 100, contrast: 100, sat: 100, filter: 'none' }), /scale\(1.2\)/);
  assert.equal(buildFilterCss({ zoom: 100, x: 0, y: 0, rotate: 0, flip: 1, bright: 105, contrast: 110, sat: 95, filter: 'warm' }), 'brightness(105%) contrast(110%) saturate(95%)');
});
