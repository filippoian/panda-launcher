import { Image, StyleSheet, Text, View } from 'react-native';
import Launcher from '../../modules/launcher-apps/src/AppLauncherModule';
import type { InstalledApp } from '../../modules/launcher-apps/src/types';
import { KittenRow } from '../Backdrop';
import { findCarPlay, type Profile } from '../profiles';
import { font, type Colors } from '../theme';
import { AppTile, Icon, TILE_WIDTH, RoundButton, Touch, type IconName } from '../ui';
import { clockTime, useMedia } from '../useMedia';
import { RacingHome } from './RacingHome';

const days = ['Domenica', 'Lunedì', 'Martedì', 'Mercoledì', 'Giovedì', 'Venerdì', 'Sabato'];
const months = ['gennaio', 'febbraio', 'marzo', 'aprile', 'maggio', 'giugno', 'luglio', 'agosto', 'settembre', 'ottobre', 'novembre', 'dicembre'];

export function Home({ profile, colors, apps, now, startedAt, onOpenApps, onEditProfile }: {
  profile: Profile; colors: Colors; apps: InstalledApp[]; now: Date; startedAt: number; onOpenApps: () => void; onEditProfile: () => void;
}) {
  const favorites = profile.favorites.flatMap((f) => apps.filter((a) => a.packageName === f));
  const go = (address: string) => (address.trim() ? Launcher.navigateTo(address.trim()) : onEditProfile());

  const carplay = findCarPlay(profile, apps);
  const openCarPlay = () => (carplay ? Launcher.openApp(carplay.packageName) : onEditProfile());

  // Nei temi con sfondo l'orologio sta direttamente sul disegno, negli altri in un riquadro colorato.
  const ink = colors.scenic ? colors.fg : colors.onAccent;

  return (
    <View style={styles.root}>
      {colors.id === 'racing' ? (
        <RacingHome colors={colors} now={now} startedAt={startedAt} home={profile.home} work={profile.work} go={go} openCarPlay={openCarPlay} />
      ) : (
      <View style={styles.top}>
        <View style={[styles.clockCard, { borderRadius: colors.radius }, colors.scenic ? styles.clockScenic : { backgroundColor: colors.accent }]}>
          <View>
            <Text numberOfLines={1} style={[styles.clock, { color: ink, fontFamily: colors.digits, fontSize: colors.digitSize }, colors.scenic && styles.shadow]}>
              {now.getHours()}:{String(now.getMinutes()).padStart(2, '0')}
            </Text>
            <Text style={[styles.date, { color: ink, fontFamily: colors.title }, colors.scenic && styles.shadow]}>
              {days[now.getDay()]} {now.getDate()} {months[now.getMonth()]}
            </Text>
          </View>
          <View style={styles.shortcuts}>
          {colors.id === 'gattini' && <KittenRow accent={colors.accent} />}
          <Destination icon="car-connected" label="CarPlay" name="Apri CarPlay" colors={colors} onPress={openCarPlay} />
          <View style={styles.destinations}>
            <Destination icon="home" label="Casa" empty={!profile.home.trim()} colors={colors} onPress={() => go(profile.home)} />
            <Destination icon="briefcase" label="Lavoro" empty={!profile.work.trim()} colors={colors} onPress={() => go(profile.work)} />
          </View>
          </View>
        </View>
        <NowPlaying colors={colors} />
      </View>
      )}

      {favorites.length ? (
        <View style={[styles.favorites, colors.id === 'racing' && { backgroundColor: colors.bg }]}>
          {favorites.map((a) => (
            <AppTile key={a.packageName} app={a} colors={colors} width={TILE_WIDTH} onPress={() => Launcher.openApp(a.packageName)} />
          ))}
        </View>
      ) : (
        <Touch onPress={onOpenApps} style={[styles.empty, { backgroundColor: colors.card, borderRadius: Math.min(colors.radius, 20) }]}>
          <Icon name="star-plus-outline" size={36} color={colors.fg} />
          <Text style={[styles.emptyText, { color: colors.fg }]}>Scegli le tue app preferite</Text>
        </Touch>
      )}
    </View>
  );
}

function Destination({ icon, label, name, empty = false, colors, onPress }: {
  icon: IconName; label: string; name?: string; empty?: boolean; colors: Colors; onPress: () => void;
}) {
  return (
    <Touch accessibilityLabel={name ? name : empty ? `Imposta ${label}` : `Naviga verso ${label}`} onPress={onPress}
      style={[styles.destination, { borderRadius: Math.min(colors.radius, 20), backgroundColor: colors.scenic ? colors.accent : colors.onAccent }]}>
      <Icon name={empty ? 'plus' : icon} size={28} color={colors.scenic ? colors.onAccent : colors.accent} />
      <Text style={[styles.destinationText, { color: colors.scenic ? colors.onAccent : colors.accent, fontFamily: colors.title }]}>{label}</Text>
    </Touch>
  );
}

function NowPlaying({ colors }: { colors: Colors }) {
  const { access, media, volume, progress, command, changeVolume } = useMedia();

  if (!access) {
    return (
      <View style={[styles.media, styles.mediaEmpty, { backgroundColor: colors.card, borderRadius: colors.radius }]}>
        <Icon name="music-note" size={56} color={colors.dim} />
        <Text style={[styles.mediaHint, { color: colors.fg }]}>
          Per vedere e comandare la musica da qui, attiva Panda Launcher nella schermata che si apre.
        </Text>
        <Touch onPress={() => Launcher.openSettings('media')} style={[styles.action, { backgroundColor: colors.accent }]}>
          <Text style={[styles.actionText, { color: colors.onAccent }]}>Attiva controlli musica</Text>
        </Touch>
      </View>
    );
  }

  return (
    <View style={[styles.media, { backgroundColor: colors.card, borderRadius: colors.radius }]}>
      <Touch accessibilityLabel="Apri il player" disabled={!media} style={styles.track}
        onPress={() => media && Launcher.openApp(media.packageName)}>
        {media?.art ? (
          <Image source={{ uri: media.art }} style={styles.art} />
        ) : (
          <View style={[styles.art, styles.artEmpty, { backgroundColor: colors.raised }]}>
            <Icon name="music" size={56} color={colors.dim} />
          </View>
        )}
        <View style={styles.trackText}>
          <Text numberOfLines={2} style={[styles.song, { color: colors.fg, fontFamily: colors.title }]}>{media?.title || 'Nessun brano'}</Text>
          <Text numberOfLines={1} style={[styles.artist, { color: colors.dim }]}>
            {media ? media.artist : 'Avvia la musica da una delle tue app'}
          </Text>
        </View>
      </Touch>

      <View style={styles.progressRow}>
        <Text style={[styles.time, { color: colors.dim }]}>{clockTime(media?.position ?? 0)}</Text>
        <View style={[styles.bar, { backgroundColor: colors.raised }]}>
          <View style={[styles.barFill, { backgroundColor: colors.accent, width: `${progress * 100}%` }]} />
        </View>
        <Text style={[styles.time, styles.timeEnd, { color: colors.dim }]}>{clockTime(media?.duration ?? 0)}</Text>
      </View>

      <View style={styles.controls}>
        <View style={styles.group}>
          <RoundButton icon="skip-previous" label="Brano precedente" color={colors.fg} background={colors.raised} onPress={() => command('previous')} />
          <RoundButton icon={media?.playing ? 'pause' : 'play'} label={media?.playing ? 'Pausa' : 'Riproduci'} size={88}
            color={colors.onAccent} background={colors.accent} onPress={() => command(media?.playing ? 'pause' : 'play')} />
          <RoundButton icon="skip-next" label="Brano successivo" color={colors.fg} background={colors.raised} onPress={() => command('next')} />
        </View>
        <View style={styles.group}>
          <RoundButton icon="volume-minus" label="Abbassa volume" size={64} color={colors.fg} background={colors.raised} onPress={() => changeVolume(false)} />
          <Text style={[styles.volume, { color: colors.fg, fontFamily: colors.digits }]}>{Math.round(volume * 100)}</Text>
          <RoundButton icon="volume-plus" label="Alza volume" size={64} color={colors.fg} background={colors.raised} onPress={() => changeVolume(true)} />
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, gap: 16 },
  top: { flex: 1, flexDirection: 'row', gap: 16 },
  clockCard: { width: 340, borderRadius: 28, padding: 24, justifyContent: 'space-between' },
  clockScenic: { paddingHorizontal: 8, paddingBottom: 0 },
  shadow: { textShadowColor: 'rgba(0,0,0,0.75)', textShadowOffset: { width: 0, height: 2 }, textShadowRadius: 14 },
  clock: { lineHeight: 146, fontVariant: ['tabular-nums'] },
  date: { fontFamily: font.title, fontSize: 24 },
  shortcuts: { gap: 12 },
  destinations: { flexDirection: 'row', gap: 12 },
  destination: { flexGrow: 1, height: 72, borderRadius: 20, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8 },
  destinationText: { fontFamily: font.title, fontSize: 21 },
  media: { flex: 1, borderRadius: 28, padding: 24, justifyContent: 'space-between' },
  mediaEmpty: { alignItems: 'center', justifyContent: 'center', gap: 20 },
  mediaHint: { fontFamily: font.body, fontSize: 21, lineHeight: 28, textAlign: 'center', maxWidth: 420 },
  action: { height: 72, paddingHorizontal: 32, borderRadius: 20, justifyContent: 'center' },
  actionText: { fontFamily: font.title, fontSize: 21 },
  track: { flexDirection: 'row', alignItems: 'center', gap: 20 },
  art: { width: 140, height: 140, borderRadius: 18 },
  artEmpty: { alignItems: 'center', justifyContent: 'center' },
  trackText: { flex: 1, gap: 4 },
  song: { fontFamily: font.title, fontSize: 32, lineHeight: 38 },
  artist: { fontFamily: font.body, fontSize: 21 },
  progressRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  time: { fontFamily: font.body, fontSize: 17, width: 44, fontVariant: ['tabular-nums'] },
  timeEnd: { textAlign: 'right' },
  bar: { flex: 1, height: 8, borderRadius: 4, overflow: 'hidden' },
  barFill: { height: 8, borderRadius: 4 },
  controls: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  group: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  volume: { fontSize: 32, width: 46, textAlign: 'center' },
  favorites: { flexDirection: 'row', gap: 12 },
  empty: { height: 128, borderRadius: 20, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 14 },
  emptyText: { fontFamily: font.title, fontSize: 22 },
});
