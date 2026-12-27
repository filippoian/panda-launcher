import { useEffect, useRef, useState } from 'react';
import { AppState } from 'react-native';
import Launcher from '../modules/launcher-apps/src/AppLauncherModule';
import type { Media, MediaCommand } from '../modules/launcher-apps/src/types';

export const clockTime = (ms: number) => {
  const s = Math.max(0, Math.floor(ms / 1000));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
};

export function useMedia() {
  const [access, setAccess] = useState(() => Launcher.hasMediaAccess());
  const [media, setMedia] = useState<Media | null>(null);
  const [volume, setVolume] = useState(() => Launcher.getVolume());
  const known = useRef<{ track: string; art: string | null }>({ track: '', art: null });

  const refresh = async () => {
    // Con un'altra app davanti non serve aggiornare.
    if (AppState.currentState !== 'active') return;
    setAccess(Launcher.hasMediaAccess());
    setVolume(Launcher.getVolume());
    const next = await Launcher.getMedia(known.current.track);
    if (next && next.track !== known.current.track) known.current = { track: next.track, art: next.art };
    // Alcuni player pubblicano la copertina dopo il titolo: finché manca, si richiede di nuovo.
    if (!known.current.art) known.current.track = '';
    setMedia(next && { ...next, art: next.art ?? known.current.art });
  };

  useEffect(() => {
    const run = () => refresh().catch(console.warn);
    run();
    const timer = setInterval(run, 1000);
    return () => clearInterval(timer);
  }, []);

  return {
    access, media, volume,
    progress: media && media.duration > 0 ? Math.min(1, media.position / media.duration) : 0,
    command: (c: MediaCommand) => { Launcher.mediaCommand(c).then(refresh).catch(console.warn); },
    changeVolume: (up: boolean) => setVolume(Launcher.changeVolume(up)),
  };
}
