export type InstalledApp = { packageName: string; label: string; icon: string };

export type Media = {
  track: string;
  packageName: string;
  title: string;
  artist: string;
  playing: boolean;
  position: number;
  duration: number;
  /** null quando il brano è lo stesso già noto, o non c'è copertina */
  art: string | null;
};

export type Notice = { key: string; packageName: string; title: string; text: string; time: number };

export type Device = { type: 'bluetooth' | 'wifi' | 'usb'; id: string; name: string; connected: boolean };

export type MediaCommand = 'play' | 'pause' | 'next' | 'previous';

export type LauncherApi = {
  hideSystemBars(): Promise<void>;
  getApps(): Promise<InstalledApp[]>;
  openApp(packageName: string): boolean;
  navigateTo(address: string): boolean;
  openSettings(page: 'home' | 'media' | 'bluetooth' | 'wifi' | 'all'): boolean;
  hasMediaAccess(): boolean;
  getMedia(knownTrack: string): Promise<Media | null>;
  mediaCommand(command: MediaCommand): Promise<boolean>;
  getVolume(): number;
  changeVolume(up: boolean): number;
  /** Guadagni in dB su cinque bande, bassi extra da 0 a 1. false se la radio non lo permette. */
  setEqualizer(on: boolean, gains: number[], bass: number): Promise<boolean>;
  getNotices(): Promise<Notice[]>;
  openNotice(key: string): boolean;
  /** null le cancella tutte */
  dismissNotice(key: string | null): void;
  getDevices(): Promise<Device[]>;
  /** false se manca il permesso o la radio non ha il GPS */
  startSpeed(): boolean;
  stopSpeed(): void;
  /** km/h, null senza segnale recente */
  getSpeed(): number | null;
  sleptMs(): number;
  deviceInfo(): { sdk: number; abis: string };
  addListener(event: 'onScreenOff' | 'onAppsChanged' | 'onNotices' | 'onDevices', listener: () => void): { remove(): void };
};
