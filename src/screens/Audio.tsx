import { useRef, type ComponentRef } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Launcher from '../../modules/launcher-apps/src/AppLauncherModule';
import type { InstalledApp } from '../../modules/launcher-apps/src/types';
import type { Equalizer, Profile } from '../profiles';
import { font, type Colors } from '../theme';
import { Touch } from '../ui';

const RANGE = 12;
const bands = ['Bassi', 'Medio-bassi', 'Medi', 'Medio-alti', 'Alti'];
const presets: { label: string; gains: number[]; bass: number }[] = [
  { label: 'Piatto', gains: [0, 0, 0, 0, 0], bass: 0 },
  { label: 'Bassi forti', gains: [7, 4, 0, 1, 2], bass: 0.6 },
  { label: 'Rock', gains: [5, 2, -1, 3, 5], bass: 0.2 },
  { label: 'Voce', gains: [-4, 0, 5, 4, 0], bass: 0 },
  { label: 'Sera', gains: [-3, 1, 2, 0, -3], bass: 0 },
];

export function Audio({ profile, apps, colors, working, update }: {
  profile: Profile; apps: InstalledApp[]; colors: Colors; working: boolean; update: (patch: Partial<Profile>) => void;
}) {
  const eq = profile.eq;
  const set = (patch: Partial<Equalizer>) => update({ eq: { ...eq, on: true, ...patch } });
  // Bilanciamento e fader li gestisce il DSP della radio: si apre la sua app, se c'è.
  const factory = apps.find((a) => /^(eq|dsp)\b|equal/i.test(a.label));

  const chip = (label: string, selected: boolean, onPress: () => void) => (
    <Touch key={label} accessibilityState={{ selected }} onPress={onPress}
      style={[styles.chip, { borderRadius: Math.min(colors.radius, 18), backgroundColor: selected ? colors.accent : colors.card }]}>
      <Text style={[styles.chipText, { color: selected ? colors.onAccent : colors.fg }]}>{label}</Text>
    </Touch>
  );

  return (
    <View style={styles.root}>
      <View style={styles.header}>
        <Text style={[styles.title, { color: colors.fg, fontFamily: colors.title }]}>Audio</Text>
        {factory && chip('Equalizzatore della radio', false, () => Launcher.openApp(factory.packageName))}
        {chip(eq.on ? 'Attivo' : 'Spento', eq.on, () => update({ eq: { ...eq, on: !eq.on } }))}
      </View>

      <View style={[styles.panel, { backgroundColor: colors.card, borderRadius: colors.radius, opacity: eq.on ? 1 : 0.55 }]}>
        {bands.map((label, i) => (
          <Slider key={label} label={label} value={eq.gains[i]} min={-RANGE} max={RANGE} colors={colors}
            text={`${eq.gains[i] > 0 ? '+' : ''}${eq.gains[i]}`}
            onChange={(v) => set({ gains: eq.gains.map((g, n) => (n === i ? v : g)) })} />
        ))}
        <View style={[styles.divider, { backgroundColor: colors.raised }]} />
        <Slider label="Extra bassi" value={Math.round(eq.bass * 10)} min={0} max={10} colors={colors}
          text={`${Math.round(eq.bass * 100)}%`} onChange={(v) => set({ bass: v / 10 })} />
      </View>

      <View style={styles.presets}>
        {presets.map((p) => chip(p.label, eq.on && p.bass === eq.bass && p.gains.every((g, i) => g === eq.gains[i]), () => set({ gains: p.gains, bass: p.bass })))}
      </View>
      {!working && (
        <Text style={[styles.note, { color: colors.fg }]}>
          Questa radio non lascia regolare l’audio alle app. Usa il suo equalizzatore.
        </Text>
      )}
    </View>
  );
}

function Slider({ label, text, value, min, max, colors, onChange }: {
  label: string; text: string; value: number; min: number; max: number; colors: Colors; onChange: (v: number) => void;
}) {
  const track = useRef<ComponentRef<typeof View>>(null);
  const box = useRef({ y: 0, height: 1 });
  const latest = useRef(value);
  latest.current = value;

  const step = (v: number) => {
    const next = Math.round(Math.min(max, Math.max(min, v)));
    if (next !== latest.current) onChange(next);
  };
  const move = (pageY: number) => step(max - ((pageY - box.current.y) / box.current.height) * (max - min));
  const ratio = (value - min) / (max - min);
  const zero = (0 - min) / (max - min);

  return (
    <View style={styles.slider}>
      <Text style={[styles.value, { color: colors.fg, fontFamily: colors.digits }]}>{text}</Text>
      <View ref={track} accessible accessibilityRole="adjustable" accessibilityLabel={label} accessibilityValue={{ min, max, now: value }}
        accessibilityActions={[{ name: 'increment' }, { name: 'decrement' }]}
        onAccessibilityAction={(e) => step(value + (e.nativeEvent.actionName === 'increment' ? 1 : -1))}
        onStartShouldSetResponder={() => true}
        onResponderTerminationRequest={() => false}
        onResponderGrant={(e) => {
          const { pageY } = e.nativeEvent;
          // Misura a schermo, così funziona anche con l'interfaccia scalata.
          track.current?.measureInWindow((_x, y, _w, height) => { box.current = { y, height }; move(pageY); });
        }}
        onResponderMove={(e) => move(e.nativeEvent.pageY)}
        style={styles.touchArea}>
        <View pointerEvents="none" style={[styles.track, { backgroundColor: colors.raised }]} />
        <View pointerEvents="none" style={[styles.fill, {
          backgroundColor: colors.accent, bottom: `${Math.min(ratio, zero) * 100}%`, height: `${Math.abs(ratio - zero) * 100}%`,
        }]} />
        <View pointerEvents="none" style={[styles.thumb, { backgroundColor: colors.fg, bottom: `${ratio * 100}%`, borderRadius: Math.min(colors.radius, 14) }]} />
      </View>
      <Text numberOfLines={1} style={[styles.label, { color: colors.dim }]}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, gap: 14 },
  header: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  title: { flex: 1, fontSize: 30 },
  chip: { height: 64, paddingHorizontal: 24, justifyContent: 'center' },
  chipText: { fontFamily: font.title, fontSize: 20 },
  panel: { flex: 1, flexDirection: 'row', paddingVertical: 16, paddingHorizontal: 12 },
  divider: { width: 2, marginVertical: 12 },
  slider: { flex: 1, alignItems: 'center', gap: 20 },
  value: { fontSize: 32, lineHeight: 38 },
  touchArea: { flex: 1, width: 100, alignItems: 'center' },
  track: { position: 'absolute', top: 0, bottom: 0, width: 12, borderRadius: 6 },
  fill: { position: 'absolute', width: 12, borderRadius: 6 },
  thumb: { position: 'absolute', width: 68, height: 28, marginBottom: -14 },
  label: { fontFamily: font.body, fontSize: 18 },
  presets: { flexDirection: 'row', gap: 10 },
  note: { fontFamily: font.body, fontSize: 18 },
});
