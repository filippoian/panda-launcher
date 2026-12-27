import { memo, useEffect, useRef, type ReactNode } from 'react';
import { Animated, Easing, StyleSheet, Text, View } from 'react-native';
import Svg, { Circle, Line, Path, Polygon, Text as SvgText } from 'react-native-svg';
import Launcher from '../../modules/launcher-apps/src/AppLauncherModule';
import { font, type Colors } from '../theme';
import { Icon, RoundButton, Touch, type IconName } from '../ui';
import { clockTime, useMedia } from '../useMedia';
import { useSpeed } from '../useSpeed';

const MAX = 180;
/** Limite in autostrada: da qui inizia la zona rossa e le luci sono tutte accese. */
const LIMIT = 130;
const LIGHTS = 15;
const SIZE = 372;
const C = SIZE / 2;
const START = -130;
const SWEEP = 260;
const angle = (v: number) => START + (Math.min(MAX, Math.max(0, v)) / MAX) * SWEEP;
const point = (r: number, v: number) => {
  const a = ((angle(v) - 90) * Math.PI) / 180;
  return [C + r * Math.cos(a), C + r * Math.sin(a)] as const;
};
const arc = (r: number, from: number, to: number) => {
  const [x1, y1] = point(r, from);
  const [x2, y2] = point(r, to);
  return `M${x1} ${y1} A${r} ${r} 0 ${angle(to) - angle(from) > 180 ? 1 : 0} 1 ${x2} ${y2}`;
};
const marks = Array.from({ length: MAX / 5 + 1 }, (_, i) => i * 5);

export function RacingHome({ colors, now, startedAt, home, work, go, openCarPlay }: {
  colors: Colors; now: Date; startedAt: number; home: string; work: string; go: (address: string) => void; openCarPlay: () => void;
}) {
  const { speed, allowed, retry } = useSpeed();
  const kmh = Math.round(speed ?? 0);
  const over = kmh >= LIMIT;
  const minutes = Math.max(0, Math.floor((now.getTime() - startedAt) / 60000));

  return (
    <View style={styles.root}>
      <ShiftLights speed={kmh} />
      <View style={styles.row}>
        <View style={styles.side}>
          <Panel colors={colors} style={styles.clockPanel}>
            <Text numberOfLines={1} style={[styles.clock, { color: colors.fg, fontFamily: colors.digits }]}>
              {now.getHours()}:{String(now.getMinutes()).padStart(2, '0')}
            </Text>
            <Text style={[styles.label, { color: colors.dim }]}>Alla guida da</Text>
            <Text style={[styles.stint, { color: colors.fg, fontFamily: colors.digits }]}>
              {Math.floor(minutes / 60)}h {String(minutes % 60).padStart(2, '0')}m
            </Text>
          </Panel>
          <Box icon="car-connected" label="CarPlay" name="Apri CarPlay" set colors={colors} onPress={openCarPlay} />
          <View style={styles.pair}>
            <Box icon="home" label="Casa" set={!!home.trim()} colors={colors} onPress={() => go(home)} small />
            <Box icon="briefcase" label="Lavoro" set={!!work.trim()} colors={colors} onPress={() => go(work)} small />
          </View>
        </View>

        <View style={styles.gauge}>
          <Dial accent={colors.accent} />
          <Svg width={SIZE} height={SIZE} style={StyleSheet.absoluteFill}>
            {kmh > 0 && <Path d={arc(168, 0, Math.min(kmh, MAX))} stroke={over ? '#ffd400' : colors.accent} strokeWidth="14" fill="none" />}
          </Svg>
          <Needle speed={kmh} />
          <View pointerEvents={allowed ? 'none' : 'auto'} style={styles.readout}>
            <Text accessibilityLabel={speed === null ? 'Velocità non disponibile' : `${kmh} chilometri orari`}
              style={[styles.speed, { fontFamily: colors.digits, color: over ? '#ffd400' : '#ffffff' }]}>
              {speed === null ? '--' : kmh}
            </Text>
            {allowed ? (
              <Text style={styles.unit}>{speed === null ? 'Cerco il GPS' : 'km/h'}</Text>
            ) : (
              <Touch onPress={retry} style={[styles.gps, { backgroundColor: colors.accent }]}>
                <Text style={[styles.gpsText, { color: colors.onAccent }]}>Attiva GPS</Text>
              </Touch>
            )}
          </View>
        </View>

        <Radio colors={colors} />
      </View>
    </View>
  );
}

const ShiftLights = memo(function ShiftLights({ speed }: { speed: number }) {
  const lit = Math.min(LIGHTS, Math.floor((speed / LIMIT) * LIGHTS));
  return (
    <View style={styles.lights}>
      {Array.from({ length: LIGHTS }, (_, i) => {
        const color = i < 5 ? '#19e35b' : i < 10 ? '#ff2a2a' : '#3f7bff';
        return <View key={i} style={[styles.light, { backgroundColor: i < lit ? color : '#26262b', borderColor: i < lit ? '#ffffff' : '#3a3a40' }]} />;
      })}
    </View>
  );
});

const Dial = memo(function Dial({ accent }: { accent: string }) {
  return (
    <Svg width={SIZE} height={SIZE} style={StyleSheet.absoluteFill}>
      <Circle cx={C} cy={C} r={C - 2} fill="#09090b" stroke="#4a4a52" strokeWidth="4" />
      <Path d={arc(168, 0, MAX)} stroke="#2a2a30" strokeWidth="14" fill="none" />
      <Path d={arc(155, LIMIT, MAX)} stroke={accent} strokeWidth="6" fill="none" />
      {marks.map((v) => {
        const major = v % 20 === 0;
        const [x1, y1] = point(159, v);
        const [x2, y2] = point(major ? 138 : 149, v);
        return <Line key={v} x1={x1} y1={y1} x2={x2} y2={y2} stroke={v >= LIMIT ? accent : '#ffffff'} strokeWidth={major ? 5 : 2} />;
      })}
      {marks.filter((v) => v % 20 === 0).map((v) => {
        const [x, y] = point(117, v);
        return <SvgText key={v} x={x} y={y + 9} fontSize="26" fontFamily="BarlowCondensed_800ExtraBold_Italic" fill={v >= LIMIT ? accent : '#ffffff'} textAnchor="middle">{v}</SvgText>;
      })}
    </Svg>
  );
});

function Needle({ speed }: { speed: number }) {
  const value = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    Animated.timing(value, { toValue: Math.min(speed, MAX), duration: 480, easing: Easing.out(Easing.quad), useNativeDriver: true }).start();
  }, [speed, value]);
  const rotate = value.interpolate({ inputRange: [0, MAX], outputRange: [`${START}deg`, `${START + SWEEP}deg`] });
  return (
    <Animated.View pointerEvents="none" style={[StyleSheet.absoluteFill, { transform: [{ rotate }] }]}>
      <Svg width={SIZE} height={SIZE}><Polygon points={`${C - 5},${C - 88} ${C + 5},${C - 88} ${C + 2},${C - 160} ${C - 2},${C - 160}`} fill="#ffd400" /></Svg>
    </Animated.View>
  );
}

function Panel({ colors, style, children }: { colors: Colors; style: object; children: ReactNode }) {
  return <View style={[styles.panel, { backgroundColor: colors.card, borderColor: colors.accent }, style]}>{children}</View>;
}

function Box({ icon, label, name, set, small, colors, onPress }: { icon: IconName; label: string; name?: string; set: boolean; small?: boolean; colors: Colors; onPress: () => void }) {
  return (
    <Touch accessibilityLabel={name ?? (set ? `Naviga verso ${label}` : `Imposta ${label}`)} onPress={onPress} style={[styles.box, small && styles.boxSmall, { backgroundColor: colors.accent }]}>
      <Icon name={set ? icon : 'plus'} size={small ? 24 : 30} color={colors.onAccent} />
      <Text numberOfLines={1} style={[styles.boxText, small && styles.boxTextSmall, { color: colors.onAccent, fontFamily: colors.title }]}>{label}</Text>
    </Touch>
  );
}

const Radio = memo(function Radio({ colors }: { colors: Colors }) {
  const { access, media, volume, progress, command, changeVolume } = useMedia();
  if (!access) {
    return (
      <Panel colors={colors} style={styles.radio}>
        <Icon name="music-note" size={48} color={colors.dim} />
        <Text style={[styles.hint, { color: colors.fg }]}>Attiva Panda Launcher nella schermata che si apre per comandare la musica.</Text>
        <Touch onPress={() => Launcher.openSettings('media')} style={[styles.box, { backgroundColor: colors.accent }]}>
          <Text style={[styles.boxText, { color: colors.onAccent, fontFamily: colors.title }]}>Attiva</Text>
        </Touch>
      </Panel>
    );
  }
  return (
    <Panel colors={colors} style={styles.radio}>
      <Touch accessibilityLabel="Apri il player" disabled={!media} onPress={() => media && Launcher.openApp(media.packageName)}>
        <Text numberOfLines={2} style={[styles.song, { color: colors.fg, fontFamily: colors.title }]}>{media?.title || 'Nessun brano'}</Text>
        <Text numberOfLines={1} style={[styles.artist, { color: colors.dim }]}>{media ? media.artist : 'Avvia la musica da un’app'}</Text>
      </Touch>
      <View>
        <View style={[styles.bar, { backgroundColor: colors.raised }]}>
          <View style={[styles.barFill, { backgroundColor: colors.accent, width: `${progress * 100}%` }]} />
        </View>
        <View style={styles.between}>
          <Text style={[styles.label, { color: colors.dim }]}>{clockTime(media?.position ?? 0)}</Text>
          <Text style={[styles.label, { color: colors.dim }]}>{clockTime(media?.duration ?? 0)}</Text>
        </View>
      </View>
      <View style={styles.between}>
        <RoundButton icon="skip-previous" label="Brano precedente" size={64} color={colors.fg} background={colors.raised} onPress={() => command('previous')} />
        <RoundButton icon={media?.playing ? 'pause' : 'play'} label={media?.playing ? 'Pausa' : 'Riproduci'} size={76}
          color={colors.onAccent} background={colors.accent} onPress={() => command(media?.playing ? 'pause' : 'play')} />
        <RoundButton icon="skip-next" label="Brano successivo" size={64} color={colors.fg} background={colors.raised} onPress={() => command('next')} />
      </View>
      <View style={styles.between}>
        <RoundButton icon="volume-minus" label="Abbassa volume" size={64} color={colors.fg} background={colors.raised} onPress={() => changeVolume(false)} />
        <Text style={[styles.volume, { color: colors.fg, fontFamily: colors.digits }]}>{Math.round(volume * 100)}</Text>
        <RoundButton icon="volume-plus" label="Alza volume" size={64} color={colors.fg} background={colors.raised} onPress={() => changeVolume(true)} />
      </View>
    </Panel>
  );
});

const styles = StyleSheet.create({
  root: { flex: 1, gap: 12 },
  lights: { height: 36, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', backgroundColor: '#0b0b0d', borderRadius: 18, paddingHorizontal: 20 },
  light: { width: 40, height: 20, borderRadius: 10, borderWidth: 2 },
  row: { flex: 1, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'stretch' },
  side: { width: 236, gap: 10 },
  panel: { borderRadius: 6, borderTopWidth: 5, padding: 14 },
  clockPanel: { flex: 1, justifyContent: 'center' },
  clock: { fontSize: 82, lineHeight: 90, fontVariant: ['tabular-nums'], paddingRight: 8 },
  label: { fontFamily: font.body, fontSize: 17 },
  stint: { fontSize: 38, lineHeight: 42 },
  box: { height: 72, borderRadius: 6, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 10, paddingHorizontal: 16 },
  pair: { flexDirection: 'row', gap: 10 },
  boxSmall: { flex: 1, paddingHorizontal: 4, gap: 5 },
  boxTextSmall: { fontSize: 25 },
  boxText: { fontSize: 30 },
  gauge: { width: SIZE, height: SIZE, alignItems: 'center', justifyContent: 'center' },
  readout: { alignItems: 'center' },
  speed: { fontSize: 112, lineHeight: 112, fontVariant: ['tabular-nums'], paddingRight: 8 },
  unit: { color: '#c8c8d0', fontFamily: font.title, fontSize: 20 },
  gps: { height: 60, paddingHorizontal: 20, borderRadius: 6, justifyContent: 'center' },
  gpsText: { fontFamily: font.title, fontSize: 20 },
  radio: { width: 252, justifyContent: 'space-between' },
  song: { fontSize: 32, lineHeight: 34 },
  artist: { fontFamily: font.body, fontSize: 18 },
  hint: { fontFamily: font.body, fontSize: 19, lineHeight: 25 },
  bar: { height: 8, overflow: 'hidden' },
  barFill: { height: 8 },
  between: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  volume: { fontSize: 44 },
});
