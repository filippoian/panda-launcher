export type ThemeId = 'auto' | 'light' | 'dark' | 'racing' | 'neon' | 'abisso' | 'aurora' | 'ossidiana' | 'gattini';

export const font = { title: 'Barlow_600SemiBold', body: 'Barlow_500Medium' };

const base = { digits: 'BarlowCondensed_600SemiBold', digitSize: 134, title: font.title, radius: 24 };
const night = { ...base, bg: '#101214', card: '#1d2125', raised: '#2b3036', fg: '#f4f2ee', dim: '#a5abb2' };
const day = { ...base, bg: '#e4e2dd', card: '#f7f6f3', raised: '#d8d5ce', fg: '#1a1c1e', dim: '#5a5f65' };

const scenic: Partial<Record<ThemeId, typeof night>> = {
  racing: {
    digits: 'BarlowCondensed_800ExtraBold_Italic', digitSize: 96, title: 'BarlowCondensed_800ExtraBold_Italic', radius: 6,
    bg: '#0a0a0c', card: 'rgba(20,20,23,0.95)', raised: '#303036', fg: '#ffffff', dim: '#b0b0b8',
  },
  neon: {
    digits: 'TiltNeon_400Regular', digitSize: 122, title: 'TiltNeon_400Regular', radius: 18,
    bg: '#12061f', card: 'rgba(27,9,46,0.88)', raised: '#4a226f', fg: '#ffffff', dim: '#d0b8ea',
  },
  abisso: {
    digits: 'ChakraPetch_600SemiBold', digitSize: 108, title: 'ChakraPetch_600SemiBold', radius: 30,
    bg: '#01080d', card: 'rgba(4,30,42,0.9)', raised: '#13495b', fg: '#e8fbff', dim: '#93bfcd',
  },
  aurora: {
    digits: 'JosefinSans_400Regular', digitSize: 122, title: font.title, radius: 28,
    bg: '#050d1a', card: 'rgba(9,26,42,0.88)', raised: '#21485c', fg: '#f1fbff', dim: '#a3c1cc',
  },
  gattini: {
    digits: 'Fredoka_600SemiBold', digitSize: 116, title: 'Fredoka_600SemiBold', radius: 34,
    bg: '#2a0f2b', card: 'rgba(70,24,62,0.9)', raised: '#87406f', fg: '#fff4f8', dim: '#f0bfd4',
  },
  ossidiana: {
    digits: 'Marcellus_400Regular', digitSize: 118, title: 'Marcellus_400Regular', radius: 4,
    bg: '#070707', card: 'rgba(19,18,17,0.94)', raised: '#39332b', fg: '#f6efe2', dim: '#b8ae9a',
  },
};

export type Colors = typeof night & { id: ThemeId; scenic: boolean; accent: string; onAccent: string };

/** Ogni tema propone un suo colore; il guidatore può comunque cambiarlo. */
export const themes: { id: ThemeId; label: string; accent: string }[] = [
  { id: 'racing', label: 'Racing', accent: '#ff1e1e' },
  { id: 'neon', label: 'Neon', accent: '#ff3ea5' },
  { id: 'abisso', label: 'Abisso', accent: '#19e0d2' },
  { id: 'aurora', label: 'Aurora', accent: '#7cf5a5' },
  { id: 'ossidiana', label: 'Ossidiana', accent: '#d9ab57' },
  { id: 'gattini', label: 'Gattini', accent: '#ff8fb8' },
  { id: 'dark', label: 'Scuro', accent: '#8b6cff' },
  { id: 'light', label: 'Chiaro', accent: '#2f6bff' },
  { id: 'auto', label: 'Giorno e notte', accent: '#ffb224' },
];

/** Testo scuro o bianco, in base a quanto è chiaro il colore. */
export function inkOn(hex: string) {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
  return 0.299 * r + 0.587 * g + 0.114 * b > 140 ? '#1a1c1e' : '#ffffff';
}

/** Alba e tramonto approssimati per l'Italia (circa 42° N): non serve il GPS. */
export function isNight(now: Date) {
  const dayOfYear = (now.getTime() - new Date(now.getFullYear(), 0, 0).getTime()) / 864e5;
  const daylight = 12 + 3.1 * Math.sin((2 * Math.PI * (dayOfYear - 80)) / 365);
  const noon = 12.1 + (-now.getTimezoneOffset() / 60 - 1);
  return Math.abs(now.getHours() + now.getMinutes() / 60 - noon) > daylight / 2;
}

export function getColors(id: ThemeId, accent: string, now: Date): Colors {
  const plain = id === 'light' || (id === 'auto' && !isNight(now)) ? day : night;
  return { ...(scenic[id] ?? plain), id, scenic: id in scenic, accent, onAccent: inkOn(accent) };
}
