import type {
  CallLogItem,
  ChatThread,
  ContactItem,
  MediaEditState,
  MusicTrack,
  PresenceState,
  StoryThread,
} from '../types/chat';

export const ASSETS = {
  avatarNadia: '/src/assets/images/avatar_nadia_1798555124538.jpg',
  avatarBima: '/src/assets/images/avatar_bima_1798555125571.jpg',
  avatarKirana: '/src/assets/images/avatar_kirana_1798555123878.jpg',
  avatarRendy: '/src/assets/images/avatar_rendy_1798555125885.jpg',
  storyCoffee: '/src/assets/images/story_coffee_1798555126248.jpg',
  storySunset: '/src/assets/images/story_sunset_1798555124259.jpg',
};

export const PROFILE_LINK = 'https://lillychat.app/u/ardi.studio';
export const MAX_STORY_VIDEO_SEC = 105;
export const PHOTO_STORY_SEC = 30;

export const DEFAULT_MEDIA_EDIT: MediaEditState = {
  zoom: 100,
  x: 0,
  y: 0,
  rotate: 0,
  flip: 1,
  bright: 100,
  contrast: 100,
  sat: 100,
  filter: 'none',
};

export const PRESENCE_LABELS: Record<PresenceState, string> = {
  in_app: 'Aktif di aplikasi',
  away: 'Aktif di luar aplikasi',
  offline: 'Tidak aktif',
};

export const INITIAL_PRESENCE_MAP: Record<string, PresenceState> = {
  'Nadia Putri': 'in_app',
  'Desain Produk': 'in_app',
  'Aria Wijaya': 'in_app',
  'Bima Pratama': 'away',
  'Tim Kreatif Lilly': 'away',
  'Sari Wulandari': 'away',
  'Raka Mahendra': 'offline',
};

export const TRENDING_TIKTOK_MUSIC: MusicTrack[] = [
  { id: 't1', title: 'hate that i made you love me', artist: 'Ariana Grande', tag: '#1 Global' },
  { id: 't2', title: 'Raindance', artist: 'Dave & Tems', tag: '#2 Global' },
  { id: 't3', title: 'The One That Got Away', artist: 'Katy Perry', tag: '#3 Global' },
  { id: 't4', title: 'REDRED', artist: 'CORTIS', tag: 'Top 10 Global' },
  { id: 't5', title: 'Sesi Potret', artist: 'eńau ft. Ari Lesmana', tag: '#1 Trend ID' },
  { id: 't6', title: 'Teh Hijau', artist: 'Tulus', tag: 'Trend ID' },
  { id: 't7', title: 'Rollerblade', artist: 'no na', tag: 'Viral' },
  { id: 't8', title: 'Sayangku, Cintaku, Manisku', artist: 'DJ fidel', tag: 'Tokchart #1' },
  { id: 't9', title: 'Jelita (feat. Brayo OG & YauwMepha)', artist: 'YaleeeRoel', tag: 'Tokchart Top 5' },
  { id: 't10', title: 'Last Christmas', artist: 'Wham!', tag: 'Musiman Global' },
];

export const INITIAL_CHATS: ChatThread[] = [
  {
    id: 'nadia',
    name: 'Nadia Putri',
    initials: 'NP',
    color: 'sage',
    avatarUrl: ASSETS.avatarNadia,
    isGroup: false,
    archived: false,
    unread: 2,
    time: '09.38',
    subtitle: 'Aktif di aplikasi',
    messages: [
      { id: 'n1', side: 'in', text: 'Pagi Ardi, draf tampilan mode gelap LillyChat sudah aku rapikan.', time: '09.34' },
      { id: 'n2', side: 'out', text: 'Mantap! Boleh kirim file ringkasannya ke sini?', time: '09.35' },
      {
        id: 'n3',
        side: 'in',
        text: 'Ini berkas terbarunya.',
        time: '09.37',
        doc: { name: 'LillyChat_Dark_v2.pdf', sub: '2,4 MB · PDF' },
      },
      { id: 'n4', side: 'out', text: 'Siap, langsung saya tinjau sekarang ya.', time: '09.38' },
    ],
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
    subtitle: '6 anggota · 4 aktif',
    pinned: true,
    pinnedText: 'Disematkan: Rapat tinjauan Jumat pukul 10.00',
    messages: [
      {
        id: 'd1',
        side: 'in',
        sender: 'Aria',
        senderColor: 'sage',
        text: 'Teman-teman, mau pilih hari apa untuk tinjauan mode gelap & terang?',
        time: '09.20',
      },
      { id: 'd2', side: 'in', isPoll: true, time: '09.21' },
      { id: 'd3', side: 'out', text: 'Saya ikut Jumat pagi ya, lebih lega.', time: '09.25' },
      {
        id: 'd4',
        side: 'in',
        sender: 'Bima',
        senderColor: 'terra',
        text: 'Sip, saya catat di kalender tim.',
        time: '09.26',
      },
    ],
  },
  {
    id: 'bima',
    name: 'Bima Pratama',
    initials: 'BP',
    color: 'sage',
    avatarUrl: ASSETS.avatarBima,
    isGroup: false,
    archived: false,
    unread: 0,
    time: '08.50',
    subtitle: 'Aktif di luar aplikasi',
    messages: [
      { id: 'b1', side: 'out', text: 'Bima, warna tombol sage di mode gelap sudah pas belum?', time: '08.48' },
      { id: 'b2', side: 'in', text: 'Sudah pas banget, nyaman di layar OLED dan tidak bikin silau.', time: '08.50' },
    ],
  },
  {
    id: 'tim',
    name: 'Tim Kreatif Lilly',
    initials: 'TK',
    color: 'terra',
    isGroup: true,
    archived: false,
    unread: 0,
    time: 'Kemarin',
    subtitle: '8 anggota · 2 aktif',
    messages: [
      {
        id: 't1',
        side: 'in',
        sender: 'Sari',
        senderColor: 'terra',
        text: 'Jadwal peluncuran prototipe minggu depan ya!',
        time: 'Kemarin',
      },
    ],
  },
  {
    id: 'raka',
    name: 'Raka Mahendra',
    initials: 'RM',
    color: 'sage',
    avatarUrl: ASSETS.avatarRendy,
    isGroup: false,
    archived: true,
    unread: 0,
    time: '26 Des',
    subtitle: 'Tidak aktif',
    messages: [{ id: 'r1', side: 'in', text: 'Oke, berkas ikon SVG sudah diterima.', time: '26 Des' }],
  },
];

export const INITIAL_CALLS: CallLogItem[] = [
  {
    id: 'c1',
    name: 'Nadia Putri',
    initials: 'NP',
    color: 'sage',
    avatarUrl: ASSETS.avatarNadia,
    type: 'in',
    missed: false,
    meta: 'Masuk · 12 mnt · 09.10',
  },
  {
    id: 'c2',
    name: 'Bima Pratama',
    initials: 'BP',
    color: 'terra',
    avatarUrl: ASSETS.avatarBima,
    type: 'missed',
    missed: true,
    meta: 'Tak terjawab · Kemarin 20.42',
  },
  {
    id: 'c3',
    name: 'Desain Produk',
    initials: 'DP',
    color: 'sage',
    type: 'group',
    missed: false,
    meta: 'Panggilan grup · 35 mnt · Kemarin',
  },
  {
    id: 'c4',
    name: 'Sari Wulandari',
    initials: 'SW',
    color: 'sage',
    avatarUrl: ASSETS.avatarKirana,
    type: 'out',
    missed: false,
    meta: 'Keluar · 6 mnt · 26 Des',
  },
  {
    id: 'c5',
    name: 'Raka Mahendra',
    initials: 'RM',
    color: 'terra',
    avatarUrl: ASSETS.avatarRendy,
    type: 'missed',
    missed: true,
    meta: 'Tak terjawab · 25 Des',
  },
];

export const INITIAL_CONTACTS: ContactItem[] = [
  { id: 'ct-aria', group: 'A', name: 'Aria Wijaya', initials: 'AW', chatId: 'desain' },
  { id: 'ct-bima', group: 'B', name: 'Bima Pratama', initials: 'BP', avatarUrl: ASSETS.avatarBima, chatId: 'bima' },
  { id: 'ct-nadia', group: 'N', name: 'Nadia Putri', initials: 'NP', avatarUrl: ASSETS.avatarNadia, chatId: 'nadia' },
  { id: 'ct-raka', group: 'R', name: 'Raka Mahendra', initials: 'RM', avatarUrl: ASSETS.avatarRendy, chatId: 'raka' },
  { id: 'ct-sari', group: 'S', name: 'Sari Wulandari', initials: 'SW', avatarUrl: ASSETS.avatarKirana, chatId: 'tim' },
];

export const INITIAL_STORIES: StoryThread[] = [
  {
    id: 'nadia',
    name: 'Nadia Putri',
    initials: 'NP',
    color: 'sage',
    avatarUrl: ASSETS.avatarNadia,
    seen: false,
    items: [
      {
        id: 'ns-1',
        text: 'Pagi! Tampilan mode gelap LillyChat sudah terasa tenang di mata.',
        time: '10 menit lalu',
        mediaType: 'photo',
        mediaUrl: ASSETS.storyCoffee,
        durationSec: 30,
        badge: 'Foto',
        music: 'hate that i made you love me — Ariana Grande',
      },
      {
        id: 'ns-2',
        text: 'Uji coba story video maksimal 1 menit 45 detik siap dipakai.',
        time: '6 menit lalu',
        mediaType: 'video',
        mediaUrl: ASSETS.storySunset,
        durationSec: 45,
        badge: 'Video',
        music: 'Teh Hijau — Tulus',
      },
    ],
  },
  {
    id: 'desain',
    name: 'Desain Produk',
    initials: 'DP',
    color: 'sage',
    seen: false,
    items: [
      {
        id: 'ds-1',
        text: 'Dasbor Story & Musik Global Trend TikTok sudah aktif.',
        time: '25 menit lalu',
        mediaType: 'photo',
        mediaUrl: ASSETS.storySunset,
        durationSec: 30,
        badge: 'Foto',
        music: 'Raindance — Dave & Tems',
      },
    ],
  },
  {
    id: 'bima',
    name: 'Bima Pratama',
    initials: 'BP',
    color: 'sage',
    avatarUrl: ASSETS.avatarBima,
    seen: true,
    items: [
      {
        id: 'bs-1',
        text: 'Mantap, tampilan bersih dan fokus ke media asli.',
        time: '2 jam lalu',
        mediaType: 'photo',
        durationSec: 30,
        badge: 'Dilihat',
        music: null,
      },
    ],
  },
];
