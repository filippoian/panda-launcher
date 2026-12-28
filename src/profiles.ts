import { read, write } from './storage';
import type { ThemeId } from './theme';

/** Guadagni in dB, dai bassi agli alti; bass va da 0 a 1. */
export type Equalizer = { on: boolean; gains: number[]; bass: number };

export type Profile = {
  id: string;
  name: string;
  avatar: string;
  accent: string;
  theme: ThemeId;
  favorites: string[];
  /** App aperta da sola appena si sceglie il guidatore */
  autoOpen: string | null;
  home: string;
  work: string;
  eq: Equalizer;
  /** Telefono che identifica questo guidatore */
  phone: { id: string; name: string } | null;
  /** App CarPlay scelta a mano; null = trovata in automatico */
  carplay: string | null;
};

export const MAX_FAVORITES = 6;
export const MAX_DRIVERS = 4;
export const accents = ['#2f6bff', '#ff8fb8', '#3ecf8e', '#ffb224', '#8b6cff', '#ff6b4a', '#ff1e1e', '#ff3ea5', '#19e0d2', '#7cf5a5', '#d9ab57', '#f4f2ee'];
export const avatars = ['🦊', '🐼', '🐶', '🐱', '🦁', '🐸', '🐨', '🦄', '🚗', '🏎️', '🚀', '⭐'];

const base = { favorites: [], autoOpen: null, home: '', work: '', eq: { on: false, gains: [0, 0, 0, 0, 0], bass: 0 }, phone: null, carplay: null };
export const defaults: Profile[] = [
  { ...base, id: 'a', name: 'Guidatore 1', avatar: '🦊', theme: 'racing', accent: '#ff1e1e' },
  { ...base, id: 'b', name: 'Guidatore 2', avatar: '🐼', theme: 'neon', accent: '#ff3ea5' },
];

export function loadProfiles(): Profile[] {
  try {
    const saved = JSON.parse(read('profiles') ?? '[]') as Partial<Profile>[];
    return saved.length ? saved.map((s, i) => ({ ...defaults[i % defaults.length], ...s })) : defaults;
  } catch {
    return defaults;
  }
}

export function saveProfiles(profiles: Profile[]) {
  try {
    write('profiles', JSON.stringify(profiles));
  } catch (e) {
    console.warn('Profili non salvati', e);
  }
}

/** Un guidatore nuovo, con nome, avatar e colore non ancora usati. */
export function newProfile(others: Profile[]): Profile {
  let n = others.length + 1;
  while (others.some((p) => p.name === `Guidatore ${n}`)) n++;
  const avatar = avatars.find((a) => !others.some((p) => p.avatar === a)) ?? avatars[0];
  return { ...base, id: `g${Date.now()}`, name: `Guidatore ${n}`, avatar, theme: 'dark', accent: accents[(n - 1) % accents.length] };
}

export const displayName = (p: Profile) => p.name.trim() || 'Senza nome';

/** Le radio chiamano l'app di CarPlay in modi diversi (ZLink, TLink, CarLink, AutoKit...). */
export function findCarPlay(profile: Profile, apps: { packageName: string; label: string }[]) {
  return (
    apps.find((a) => a.packageName === profile.carplay) ??
    apps.find((a) => /(car|apple) ?play/i.test(a.label) || /\.carplay$/i.test(a.packageName)) ??
    apps.find((a) => /z-?link|t-?link|car-?link|auto ?kit|phonemirror/i.test(`${a.label} ${a.packageName}`))
  );
}

/** Il guidatore il cui telefono è connesso. Se ci sono entrambi i telefoni non si può sapere: null. */
export function recognize(profiles: Profile[], devices: { id: string; type: string; connected: boolean }[]) {
  const present = profiles.filter((p) => p.phone && devices.some((d) => d.type === 'bluetooth' && d.connected && d.id === p.phone?.id));
  return present.length === 1 ? present[0] : null;
}
