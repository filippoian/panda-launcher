// Dati finti: servono solo a provare l'interfaccia nel browser con `npx expo start --web`.
import type { InstalledApp, LauncherApi, Notice } from './types';

const icon = (color: string, letter: string) =>
  'data:image/svg+xml,' +
  encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" width="112" height="112"><rect width="112" height="112" rx="28" fill="${color}"/><text x="56" y="74" font-family="sans-serif" font-size="52" font-weight="700" fill="#fff" text-anchor="middle">${letter}</text></svg>`
  );

const demo: [string, string][] = [
  ['Bluetooth', '#3556c9'], ['Browser', '#5b6b7f'], ['CarLink', '#1f2937'], ['Equalizzatore', '#a3492f'],
  ['File', '#8a6d1f'], ['Fotocamera', '#4b5563'], ['Impostazioni', '#475569'], ['Mappe', '#1d8a4e'],
  ['Musica', '#b03060'], ['Podcast', '#7a3fb0'], ['Radio FM', '#c2571a'], ['Telefono', '#2a7d5f'],
  ['Traffico', '#1f7fa8'], ['Video', '#b3261e'],
];
const apps: InstalledApp[] = demo.map(([label, color]) => ({ packageName: label, label, icon: icon(color, label[0]) }));

let notices: Notice[] = [
  { key: '1', packageName: 'Traffico', title: 'Coda sul tuo percorso', text: 'Notifica di esempio: 12 minuti in più del solito.', time: Date.now() - 2 * 60000 },
  { key: '2', packageName: 'Podcast', title: 'Nuova puntata', text: 'Notifica di esempio: è uscito un nuovo episodio.', time: Date.now() - 48 * 60000 },
  { key: '3', packageName: 'Impostazioni', title: 'Aggiornamento disponibile', text: '', time: Date.now() - 5 * 3600000 },
];

const songs = [['Strada di casa', 'Artista demo', 214], ['Galleria', 'Artista demo', 187], ['Lungomare', 'Altro artista', 242]] as const;
let song = 0;
let playing = true;
let position = 61;
let last = Date.now();
let volume = 0.6;

const tick = () => {
  if (playing) position += (Date.now() - last) / 1000;
  last = Date.now();
  if (position > songs[song][2]) { song = (song + 1) % songs.length; position = 0; }
};

const api: LauncherApi = {
  hideSystemBars: async () => {},
  getApps: async () => apps,
  openApp: () => true,
  navigateTo: () => true,
  openSettings: () => true,
  hasMediaAccess: () => true,
  getMedia: async () => {
    tick();
    const [title, artist, seconds] = songs[song];
    return { track: title, packageName: 'Musica', title, artist, playing, position: position * 1000, duration: seconds * 1000, art: null };
  },
  mediaCommand: async (c) => {
    tick();
    if (c === 'next' || c === 'previous') { song = (song + (c === 'next' ? 1 : songs.length - 1)) % songs.length; position = 0; }
    else playing = c === 'play';
    return true;
  },
  getVolume: () => volume,
  changeVolume: (up) => (volume = Math.min(1, Math.max(0, volume + (up ? 0.1 : -0.1)))),
  setEqualizer: async () => true,
  getNotices: async () => notices,
  openNotice: (key) => { notices = notices.filter((n) => n.key !== key); return true; },
  dismissNotice: (key) => { notices = key ? notices.filter((n) => n.key !== key) : []; },
  getDevices: async () => [
    { type: 'bluetooth', id: '1', name: 'Telefono di esempio 1', connected: true },
    { type: 'bluetooth', id: '2', name: 'Telefono di esempio 2', connected: false },
    { type: 'wifi', id: 'wifi', name: 'Wi-Fi', connected: true },
    { type: 'usb', id: '3', name: 'Chiavetta USB', connected: true },
  ],
  startSpeed: () => true,
  stopSpeed: () => {},
  getSpeed: () => { const t = (Date.now() / 1000) % 40; return 68 - 68 * Math.cos((2 * Math.PI * t) / 40); },
  sleptMs: () => 0,
  deviceInfo: () => ({ sdk: 30, abis: 'anteprima nel browser' }),
  addListener: () => ({ remove() {} }),
};
export default api;
