import { Image, StyleSheet, View } from 'react-native';
import Svg, { Circle, Path } from 'react-native-svg';
import Launcher from '../../modules/launcher-apps/src/AppLauncherModule';
import { Kitten } from '../Backdrop';
import { font, type Colors } from '../theme';
import { Icon, RoundButton, Text, Touch } from '../ui';
import { clockTime, useMedia } from '../useMedia';

const ART = 270;

/** Anteprima musicale del tema Gattini: copertina con le orecchie e un musetto che segna il punto del brano. */
export function KittyPlayer({ colors }: { colors: Colors }) {
  const { access, media, volume, progress, command, changeVolume } = useMedia();
  const card = [styles.card, { backgroundColor: colors.card, borderRadius: colors.radius }];

  if (!access) {
    return (
      <View style={[card, styles.empty]}>
        <Cat />
        <Text style={[styles.hint, { color: colors.fg }]}>Per vedere e comandare la musica da qui, attiva Panda Launcher.</Text>
        <Touch onPress={() => Launcher.openSettings('media')} style={[styles.action, { backgroundColor: colors.accent }]}>
          <Text style={[styles.actionText, { color: colors.onAccent, fontFamily: colors.title }]}>Attiva controlli musica</Text>
        </Touch>
      </View>
    );
  }

  return (
    <View style={card}>
      <View style={styles.top}>
        <Touch accessibilityLabel="Apri il player" disabled={!media} style={styles.frame}
          onPress={() => media && Launcher.openApp(media.packageName)}>
          <Svg width={ART} height={60} viewBox={`0 0 ${ART} 60`} style={styles.ears}>
            <Path d="M16 60 L34 6 Q38 0 44 5 L100 46 Z M254 60 L236 6 Q232 0 226 5 L170 46 Z" fill={colors.accent} />
            <Path d="M34 50 L42 20 L74 44 Z M236 50 L228 20 L196 44 Z" fill="#ffd9e6" />
          </Svg>
          <View style={[styles.art, { borderColor: colors.accent, backgroundColor: colors.raised }]}>
            {media?.art ? <Image source={{ uri: media.art }} style={StyleSheet.absoluteFill} /> : <Cat />}
          </View>
        </Touch>
        <View style={styles.side}>
          <RoundButton icon="volume-plus" label="Alza volume" size={64} color={colors.fg} background={colors.raised} onPress={() => changeVolume(true)} />
          <Text style={[styles.volume, { color: colors.fg, fontFamily: colors.digits }]}>{Math.round(volume * 100)}</Text>
          <RoundButton icon="volume-minus" label="Abbassa volume" size={64} color={colors.fg} background={colors.raised} onPress={() => changeVolume(false)} />
        </View>
      </View>

      <View>
        <Text numberOfLines={1} style={[styles.song, { color: colors.fg, fontFamily: colors.title }]}>{media?.title || 'Nessun brano'}</Text>
        <Text numberOfLines={1} style={[styles.artist, { color: colors.dim }]}>{media ? media.artist : 'Avvia la musica da un’app'}</Text>
      </View>

      <View>
        <View style={styles.progress}>
          <View style={[styles.bar, { backgroundColor: colors.raised }]}>
            <View style={[styles.fill, { backgroundColor: colors.accent, width: `${progress * 100}%` }]} />
          </View>
          <View style={[styles.thumb, { left: `${progress * 100}%` }]}>
            <Svg width={40} height={36} viewBox="0 0 40 36">
              <Path d="M5 18 L6 1 L18 9 Z M35 18 L34 1 L22 9 Z" fill="#fff4f8" />
              <Circle cx="20" cy="21" r="15" fill="#fff4f8" />
              <Circle cx="14" cy="19" r="2.4" fill="#3a1730" /><Circle cx="26" cy="19" r="2.4" fill="#3a1730" />
              <Path d="M17 25 H23 L20 28 Z" fill="#ff6f9f" />
            </Svg>
          </View>
        </View>
        <View style={styles.between}>
          <Text style={[styles.time, { color: colors.dim }]}>{clockTime(media?.position ?? 0)}</Text>
          <Text style={[styles.time, { color: colors.dim }]}>{clockTime(media?.duration ?? 0)}</Text>
        </View>
      </View>

      <View style={styles.group}>
        <RoundButton icon="skip-previous" label="Brano precedente" color={colors.fg} background={colors.raised} onPress={() => command('previous')} />
        <RoundButton icon={media?.playing ? 'pause' : 'play'} label={media?.playing ? 'Pausa' : 'Riproduci'} size={88}
          color={colors.onAccent} background={colors.accent} onPress={() => command(media?.playing ? 'pause' : 'play')} />
        <RoundButton icon="skip-next" label="Brano successivo" color={colors.fg} background={colors.raised} onPress={() => command('next')} />
      </View>
    </View>
  );
}

/** Gattino che dorme con una nota, quando non c'è la copertina. */
function Cat() {
  return (
    <View style={styles.cat}>
      <Svg width={170} height={150} viewBox="-70 -136 150 140">
        <Kitten x={0} y={0} size={1} fur="#f4a259" belly="#fff1dc" asleep />
      </Svg>
      <View style={styles.note}><Icon name="music" size={34} color="#fff4f8" /></View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: { width: 394, padding: 20, justifyContent: 'space-between' },
  empty: { alignItems: 'center', justifyContent: 'center', gap: 20 },
  hint: { fontFamily: font.body, fontSize: 21, lineHeight: 28, textAlign: 'center', maxWidth: 420 },
  action: { height: 72, paddingHorizontal: 32, borderRadius: 36, justifyContent: 'center' },
  actionText: { fontSize: 22 },
  top: { flexDirection: 'row', gap: 20 },
  frame: { width: ART, paddingTop: 30 },
  ears: { position: 'absolute', top: 0, left: 0 },
  art: { width: ART, height: ART, borderRadius: 60, borderWidth: 5, overflow: 'hidden', alignItems: 'center', justifyContent: 'center' },
  side: { width: 64, paddingTop: 30, alignItems: 'center', justifyContent: 'center', gap: 16 },
  song: { fontSize: 30, lineHeight: 36, textAlign: 'center' },
  artist: { fontFamily: font.body, fontSize: 20, textAlign: 'center' },
  progress: { height: 36, justifyContent: 'center', marginHorizontal: 20 },
  bar: { height: 12, borderRadius: 6, overflow: 'hidden' },
  fill: { height: 12 },
  thumb: { position: 'absolute', marginLeft: -20 },
  between: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  time: { fontFamily: font.body, fontSize: 18 },
  group: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 28 },
  volume: { fontSize: 32, textAlign: 'center' },
  cat: { alignItems: 'center', justifyContent: 'center' },
  note: { position: 'absolute', top: 0, right: -14 },
});
