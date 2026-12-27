import { useEffect, useState } from 'react';
import { AppState } from 'react-native';
import Launcher from '../modules/launcher-apps/src/AppLauncherModule';
import { askLocation } from './permissions';

/** Velocità GPS in km/h; null finché non c'è segnale. */
export function useSpeed() {
  const [speed, setSpeed] = useState<number | null>(null);
  const [allowed, setAllowed] = useState(true);
  const start = () => askLocation().then((ok) => setAllowed(ok && Launcher.startSpeed())).catch(console.warn);

  useEffect(() => {
    start();
    const timer = setInterval(() => AppState.currentState === 'active' && setSpeed(Launcher.getSpeed()), 500);
    return () => {
      clearInterval(timer);
      Launcher.stopSpeed();
    };
  }, []);

  return { speed, allowed, retry: start };
}
