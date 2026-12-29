import test from 'node:test';
import assert from 'node:assert/strict';
import {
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
  votePoll,
} from './chatLogic';
import type { CallLogItem, ChatThread, ContactItem, MediaEditState } from '../types/chat';

const sampleChats: ChatThread[] = [
  {
    id: 'nadia',
    name: 'Nadia Putri',
    initials: 'NP',
    color: 'sage',
    isGroup: false,
    archived: false,
    unread: 2,
    time: '09.38',
    subtitle: 'Aktif',
    messages: [{ id: '1', side: 'in', text: 'Draf siap', time: '09.38' }],
  },
  {
    id: 'desain',
    name: 'Desain Produk',
    initials: 'DP',
    color: 'sage',
    isGroup: true,
    archived: false,
    unread: 5,
    time: '09.25',
    subtitle: '6 anggota',
    messages: [{ id: '2', side: 'in', isPoll: true, time: '09.25' }],
  },
  {
    id: 'raka',
    name: 'Raka Mahendra',
    initials: 'RM',
    color: 'sage',
    isGroup: false,
    archived: true,
    unread: 1,
    time: '26 Des',
    subtitle: 'Tidak aktif',
    messages: [{ id: '3', side: 'in', text: 'Arsip', time: '26 Des' }],
  },
];

test('filterChats handles all, unread, group, archived, and search', () => {
  assert.deepEqual(filterChats(sampleChats, 'all', '').map((c) => c.id), ['nadia', 'desain']);
  assert.deepEqual(filterChats(sampleChats, 'unread', '').map((c) => c.id), ['nadia', 'desain']);
  assert.deepEqual(filterChats(sampleChats, 'group', '').map((c) => c.id), ['desain']);
  assert.deepEqual(filterChats(sampleChats, 'archived', '').map((c) => c.id), ['raka']);
  assert.deepEqual(filterChats(sampleChats, 'all', 'polling').map((c) => c.id), ['desain']);
});

test('countUnreadChats ignores archived chats', () => {
  assert.equal(countUnreadChats(sampleChats), 7);
});

test('votePoll updates counts cleanly without going negative', () => {
  const first = votePoll([2, 3], 1, 0);
  assert.deepEqual(first, { votes: [3, 2], selected: 0 });
  const same = votePoll(first.votes, 0, 0);
  assert.deepEqual(same, { votes: [3, 2], selected: 0 });
});

test('getChatPreview formats special message types', () => {
  assert.equal(getChatPreview({ id: 'p', side: 'out', isPing: true, time: '10.00' }), 'PING!!! · S.O.S. Flash & Getar');
  assert.equal(
    getChatPreview({ id: 'd', side: 'in', doc: { name: 'A.pdf', sub: '1 MB' }, time: '10.00' }),
    'PDF: A.pdf'
  );
  assert.equal(
    getChatPreview({ id: 'v', side: 'out', voiceNote: { id: 'v1', dur: '0:12' }, time: '10.00' }),
    'Voice note · 0:12'
  );
});

test('filterCalls, filterContacts, and filterTracks work accurately', () => {
  const calls: CallLogItem[] = [
    { id: 'c1', name: 'Nadia', initials: 'NP', color: 'sage', type: 'in', missed: false, meta: 'Masuk' },
    { id: 'c2', name: 'Bima', initials: 'BP', color: 'terra', type: 'missed', missed: true, meta: 'Tak terjawab' },
  ];
  assert.deepEqual(filterCalls(calls, 'missed').map((c) => c.id), ['c2']);

  const contacts: ContactItem[] = [
    { id: '2', group: 'S', name: 'Sari', initials: 'SW', chatId: 'tim' },
    { id: '1', group: 'A', name: 'Aria', initials: 'AW', chatId: 'desain' },
  ];
  assert.deepEqual(filterContacts(contacts, '').map((c) => c.name), ['Aria', 'Sari']);
  assert.deepEqual(filterContacts(contacts, 'ari').map((c) => c.name), ['Aria', 'Sari']);

  const tracks = [{ id: '1', title: 'Teh Hijau', artist: 'Tulus', tag: 'Trend ID' }];
  assert.equal(filterTracks(tracks, 'tulus').length, 1);
  assert.equal(filterTracks(tracks, 'missing').length, 0);
});

test('format helpers and media css builders output valid values', () => {
  assert.equal(formatSec(75), '1:15');
  assert.equal(formatCallClock(65), '01:05');
  assert.equal(getInitials('Budi Santoso'), 'BS');

  const ed: MediaEditState = {
    zoom: 120,
    x: 10,
    y: -5,
    rotate: 90,
    flip: -1,
    bright: 110,
    contrast: 105,
    sat: 90,
    filter: 'warm',
  };
  assert.equal(buildTransformCss(ed), 'translate(10px, -5px) scale(1.2) rotate(90deg) scaleX(-1)');
  assert.equal(buildFilterCss(ed), 'brightness(110%) contrast(105%) saturate(90%)');
});
