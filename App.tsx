import { Barlow_500Medium } from '@expo-google-fonts/barlow/500Medium';
import { Barlow_600SemiBold } from '@expo-google-fonts/barlow/600SemiBold';
import { BarlowCondensed_600SemiBold } from '@expo-google-fonts/barlow-condensed/600SemiBold';
import { BarlowCondensed_800ExtraBold_Italic } from '@expo-google-fonts/barlow-condensed/800ExtraBold_Italic';
import { ChakraPetch_600SemiBold } from '@expo-google-fonts/chakra-petch/600SemiBold';
import { Fredoka_600SemiBold } from '@expo-google-fonts/fredoka/600SemiBold';
import { JosefinSans_400Regular } from '@expo-google-fonts/josefin-sans/400Regular';
import { Marcellus_400Regular } from '@expo-google-fonts/marcellus/400Regular';
import { TiltNeon_400Regular } from '@expo-google-fonts/tilt-neon/400Regular';
import { useFonts } from 'expo-font';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useRef, useState } from 'react';
import { AppState, BackHandler, StyleSheet, View } from 'react-native';
import { initialWindowMetrics, SafeAreaProvider, useSafeAreaFrame, useSafeAreaInsets } from 'react-native-safe-area-context';
import Launcher from './modules/launcher-apps/src/AppLauncherModule';
import type { InstalledApp, Notice } from './modules/launcher-apps/src/types';
import { Backdrop } from './src/Backdrop';
import { displayName, recognize, loadProfiles, saveProfiles, newProfile, type Profile } from './src/profiles';
import { Apps } from './src/screens/Apps';
import { Audio } from './src/screens/Audio';
import { Connections } from './src/screens/Connections';
import { DriverSelect } from './src/screens/DriverSelect';
import { Home } from './src/screens/Home';
import { Settings } from './src/screens/Settings';
import { Themes } from './src/screens/Themes';
import { StartLights } from './src/StartLights';
import { getColors } from './src/theme';
import { Icon, Touch, type IconName, Text } from './src/ui';

type Screen = 'home' | 'apps' | 'audio' | 'connections' | 'themes' | 'settings';
const DESIGN_WIDTH = 1024;
const DESIGN_HEIGHT = 600;
const nav: { id: Screen; icon: IconName; label: string }[] = [
  { id: 'home', icon: 'home-variant', label: 'Home' },
  { id: 'apps', icon: 'apps', label: 'Tutte le app' },
  { id: 'audio', icon: 'equalizer', label: 'Audio' },
  { id: 'connections', icon: 'bell', label: 'Connessioni e notifiche' },
  { id: 'themes', icon: 'palette', label: 'Temi' },
  { id: 'settings', icon: 'tune-variant', label: 'Profilo' },
];

export default function App() {
  return (
    <SafeAreaProvider initialMetrics={initialWindowMetrics}>
      <Launchpad />
    </SafeAreaProvider>
  );
}

function Launchpad() {
  const [fontsLoaded, fontError] = useFonts({ Barlow_500Medium, Barlow_600SemiBold, BarlowCondensed_600SemiBold, BarlowCondensed_800ExtraBold_Italic,
    ChakraPetch_600SemiBold, Fredoka_600SemiBold, JosefinSans_400Regular, Marcellus_400Regular, TiltNeon_400Regular, ...Icon.font });
  const frame = useSafeAreaFrame();
  const insets = useSafeAreaInsets();
  const [profiles, setProfiles] = useState(loadProfiles);
  const [activeId, setActiveId] = useState<Profile['id'] | null>(null);
  const [screen, setScreen] = useState<Screen>('home');
  const [apps, setApps] = useState<InstalledApp[]>([]);
  const [now, setNow] = useState(() => new Date());
  const [startedAt, setStartedAt] = useState(0);
  const [starting, setStarting] = useState(false);
  const [notices, setNotices] = useState<Notice[]>([]);
  const [eqWorks, setEqWorks] = useState(true);
  const slept = useRef(Launcher.sleptMs());

  const [greeting, setGreeting] = useState(false);
  // Una scelta fatta a mano vale fino al viaggio successivo: il riconoscimento non la cambia.
  const manual = useRef(false);
  const current = useRef({ profiles, activeId });
  current.current = { profiles, activeId };

  const showDrivers = () => {
    setActiveId(null);
    setStarting(false);
    setGreeting(false);
    setScreen('home');
  };
  const changeDriver = () => {
    manual.current = true;
    showDrivers();
  };
  const drive = (p: Profile) => {
    setActiveId(p.id);
    setScreen('home');
    setStartedAt(Date.now());
    if (p.autoOpen) Launcher.openApp(p.autoOpen);
    else setStarting(p.theme === 'racing');
  };
  const detect = async () => {
    const waiting = () => !manual.current && current.current.activeId === null;
    if (!waiting() || !current.current.profiles.some((p) => p.phone)) return;
    const found = recognize(current.current.profiles, await Launcher.getDevices());
    if (!found || !waiting()) return;
    current.current.activeId = found.id;
    drive(found);
    setGreeting(true);
  };
  const newTrip = () => {
    manual.current = false;
    current.current.activeId = null;
    showDrivers();
  };

  const loadNotices = () => { Launcher.getNotices().then(setNotices).catch(console.warn); };
  const eq = profiles.find((p) => p.id === activeId)?.eq;

  // L'equalizzatore segue chi guida; il breve ritardo evita di riapplicarlo a ogni pixel di trascinamento.
  useEffect(() => {
    if (!greeting) return;
    const timer = setTimeout(() => setGreeting(false), 7000);
    return () => clearTimeout(timer);
  }, [greeting]);

  useEffect(() => {
    if (!eq) return;
    const timer = setTimeout(() => Launcher.setEqualizer(eq.on, eq.gains, eq.bass).then(setEqWorks).catch(console.warn), 80);
    return () => clearTimeout(timer);
  }, [eq]);

  useEffect(() => {
    const hide = () => { Launcher.hideSystemBars().catch(console.warn); };
    hide();
    const subscriptions = [
      AppState.addEventListener('focus', hide),
      AppState.addEventListener('change', (s) => s === 'active' && hide()),
    ];
    return () => subscriptions.forEach((s) => s.remove());
  }, []);

  useEffect(() => {
    const loadApps = () => Launcher.getApps().then(setApps).catch(console.warn);
    // Se la radio è rimasta in standby almeno un minuto, è un nuovo viaggio: si richiede chi guida.
    const tick = () => {
      setNow(new Date());
      const total = Launcher.sleptMs();
      if (total - slept.current > 60_000) newTrip();
      slept.current = total;
      detect().catch(console.warn);
    };
    loadApps();
    loadNotices();
    detect().catch(console.warn);
    const timer = setInterval(tick, 5000);
    const subscriptions = [
      Launcher.addListener('onScreenOff', newTrip),
      Launcher.addListener('onDevices', () => { detect().catch(console.warn); }),
      Launcher.addListener('onAppsChanged', loadApps),
      Launcher.addListener('onNotices', loadNotices),
      AppState.addEventListener('change', (s) => s === 'active' && tick()),
      // In un launcher il tasto Indietro torna alla home, non chiude l'app.
      BackHandler.addEventListener('hardwareBackPress', () => {
        setScreen('home');
        return true;
      }),
    ];
    return () => {
      clearInterval(timer);
      subscriptions.forEach((s) => s.remove());
    };
  }, []);

  if (!fontsLoaded && !fontError) return <View style={styles.loading} />;

  // Si disegna su 1024x600 e si scala: le radio dichiarano densità diverse a parità di pixel,
  // e la barra di sistema (spesso in alto) toglie spazio e non deve coprire i comandi.
  const width = frame.width - insets.left - insets.right;
  const height = frame.height - insets.top - insets.bottom;
  const scale = Math.min(width / DESIGN_WIDTH, height / DESIGN_HEIGHT);
  const canvas = {
    position: 'absolute' as const,
    left: insets.left,
    top: insets.top,
    // La larghezza si allarga fino ai bordi: con la barra della radio visibile non restano strisce vuote.
    width: width / scale,
    height: height / scale,
    transform: [{ scale }],
    transformOrigin: 'top left',
  };
  const profile = profiles.find((p) => p.id === activeId);

  const save = (next: Profile[]) => {
    setProfiles(next);
    saveProfiles(next);
  };

  if (!profile) {
    return (
      <View style={styles.loading}>
        <StatusBar hidden />
        <View style={canvas}>
          <DriverSelect
            profiles={profiles}
            now={now}
            onAdd={() => {
              const added = newProfile(profiles);
              save([...profiles, added]);
              manual.current = true; setActiveId(added.id); setStartedAt(Date.now()); setScreen('settings');
            }}
            onEdit={(p) => { manual.current = true; setActiveId(p.id); setStartedAt(Date.now()); setScreen('settings'); }}
            onSelect={(p) => { manual.current = true; drive(p); }}
          />
        </View>
      </View>
    );
  }

  const colors = getColors(profile.theme, profile.accent, now);
  const update = (patch: Partial<Profile>) => {
    const next = profiles.map((p) => {
      if (p.id === profile.id) return { ...p, ...patch };
      // Un telefono identifica una sola persona.
      return patch.phone && p.phone?.id === patch.phone.id ? { ...p, phone: null } : p;
    });
    save(next);
  };
  const remove = () => {
    save(profiles.filter((p) => p.id !== profile.id));
    showDrivers();
  };

  return (
    <View style={[styles.loading, { backgroundColor: colors.bg }]}>
      <StatusBar hidden />
      <Backdrop id={profile.theme} accent={profile.accent} covered={screen === 'home'} />
      {colors.scenic && screen !== 'home' && screen !== 'themes' && (
        <View style={[StyleSheet.absoluteFill, { backgroundColor: colors.bg, opacity: 0.72 }]} />
      )}
      <View style={[canvas, styles.layout]}>
        <View style={styles.rail}>
          <Touch accessibilityLabel={`Cambia guidatore, ora ${displayName(profile)}`} onPress={changeDriver}
            style={[styles.railButton, { backgroundColor: colors.accent, borderRadius: colors.radius }]}>
            <Text style={styles.railAvatar}>{profile.avatar}</Text>
          </Touch>
          <View style={styles.railNav}>
            {nav.map((n) => (
              <Touch key={n.id} accessibilityLabel={n.id === 'connections' && notices.length ? `${n.label}, ${notices.length} da leggere` : n.label} accessibilityState={{ selected: screen === n.id }} onPress={() => setScreen(n.id)}
                style={[styles.railButton, styles.navButton, { borderRadius: colors.radius, backgroundColor: screen === n.id ? colors.raised : colors.scenic ? colors.card : 'transparent' }]}>
                <Icon name={n.icon} size={40} color={screen === n.id ? colors.fg : colors.dim} />
                {n.id === 'connections' && notices.length > 0 && (
                  <View style={[styles.badge, { backgroundColor: colors.accent }]}>
                    <Text style={[styles.badgeText, { color: colors.onAccent }]}>{notices.length > 9 ? '9+' : notices.length}</Text>
                  </View>
                )}
              </Touch>
            ))}
          </View>
        </View>
        <View style={styles.content}>
          {screen === 'home' && (
            <Home profile={profile} colors={colors} apps={apps} now={now} startedAt={startedAt}
              onEditProfile={() => setScreen('settings')} />
          )}
          {screen === 'apps' && <Apps apps={apps} profile={profile} colors={colors} update={update} />}
          {screen === 'audio' && <Audio profile={profile} apps={apps} colors={colors} working={eqWorks} update={update} />}
          {screen === 'connections' && <Connections notices={notices} apps={apps} colors={colors} now={now} reload={loadNotices} />}
          {screen === 'themes' && <Themes profile={profile} colors={colors} now={now} update={update} />}
          {screen === 'settings' && <Settings key={profile.id} profile={profile} apps={apps} colors={colors} update={update} remove={profiles.length > 1 ? remove : undefined} />}
        </View>
      </View>
      {greeting && !starting && (
        <View pointerEvents="none" style={[canvas, styles.greetingLayer]}>
          <View style={[styles.greeting, { backgroundColor: colors.raised, borderRadius: Math.min(colors.radius, 18) }]}>
            <Text style={[styles.greetingText, { color: colors.fg }]}>
              Ciao {displayName(profile)}! Non sei tu? Tocca l’avatar.
            </Text>
          </View>
        </View>
      )}
      {starting && <StartLights onDone={() => setStarting(false)} />}
    </View>
  );
}

const styles = StyleSheet.create({
  loading: { flex: 1, backgroundColor: '#101214', overflow: 'hidden' },
  layout: { flexDirection: 'row', padding: 16, gap: 16 },
  rail: { width: 84, justifyContent: 'space-between' },
  railNav: { gap: 8 },
  railButton: { width: 84, height: 84, borderRadius: 24, alignItems: 'center', justifyContent: 'center' },
  // Accanto all'avatar, sopra l'orologio: non copre pulsanti.
  greetingLayer: { alignItems: 'flex-start', paddingLeft: 116, paddingTop: 12 },
  greeting: { height: 38, paddingHorizontal: 16, justifyContent: 'center' },
  greetingText: { fontFamily: 'Barlow_600SemiBold', fontSize: 19 },
  navButton: { height: 70 },
  badge: { position: 'absolute', top: 6, right: 10, minWidth: 26, height: 26, borderRadius: 13, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 5 },
  badgeText: { fontFamily: 'Barlow_600SemiBold', fontSize: 16 },
  railAvatar: { fontSize: 44 },
  content: { flex: 1 },
});
