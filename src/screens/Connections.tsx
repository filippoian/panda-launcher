import { useEffect, useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import Launcher from '../../modules/launcher-apps/src/AppLauncherModule';
import type { Device, InstalledApp, Notice } from '../../modules/launcher-apps/src/types';
import { askBluetooth } from '../permissions';
import { font, type Colors } from '../theme';
import { Icon, RoundButton, Touch, type IconName, Text } from '../ui';

const icons: Record<Device['type'], IconName> = { bluetooth: 'bluetooth', wifi: 'wifi', usb: 'usb' };
const pages = { bluetooth: 'bluetooth', wifi: 'wifi', usb: 'all' } as const;

const ago = (time: number, now: Date) => {
  const m = Math.max(0, Math.floor((now.getTime() - time) / 60000));
  return m < 1 ? 'adesso' : m < 60 ? `${m} min fa` : m < 1440 ? `${Math.floor(m / 60)} h fa` : `${Math.floor(m / 1440)} g fa`;
};

export function Connections({ notices, apps, colors, now, reload }: {
  notices: Notice[]; apps: InstalledApp[]; colors: Colors; now: Date; reload: () => void;
}) {
  const [devices, setDevices] = useState<Device[] | null>(null);
  const access = Launcher.hasMediaAccess();
  const radius = Math.min(colors.radius, 20);

  useEffect(() => {
    const load = () => Launcher.getDevices().then(setDevices).catch(console.warn);
    askBluetooth().then(load, load);
    const timer = setInterval(load, 5000);
    const subscription = Launcher.addListener('onDevices', load);
    return () => {
      clearInterval(timer);
      subscription.remove();
    };
  }, []);

  const dismiss = (key: string | null) => {
    Launcher.dismissNotice(key);
    reload();
  };
  const heading = (text: string) => <Text style={[styles.title, { color: colors.fg, fontFamily: colors.title }]}>{text}</Text>;
  const button = (label: string, onPress: () => void) => (
    <Touch onPress={onPress} style={[styles.button, { backgroundColor: colors.accent, borderRadius: radius }]}>
      <Text style={[styles.buttonText, { color: colors.onAccent }]}>{label}</Text>
    </Touch>
  );
  const empty = (text: string) => <Text style={[styles.empty, { color: colors.dim }]}>{text}</Text>;

  return (
    <View style={styles.root}>
      <View style={styles.notices}>
        <View style={styles.header}>
          {heading('Notifiche')}
          {notices.length > 0 && button('Cancella tutte', () => dismiss(null))}
        </View>
        {!access ? (
          <View style={styles.permission}>
            {empty('Attiva Panda Launcher nella schermata che si apre per vedere qui le notifiche della radio.')}
            {button('Attiva notifiche', () => Launcher.openSettings('media'))}
          </View>
        ) : (
          <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.list}>
            {notices.length === 0 && empty('Nessuna notifica')}
            {notices.map((n) => (
              <View key={n.key} style={[styles.card, { backgroundColor: colors.card, borderRadius: radius }]}>
                <Touch accessibilityLabel={`Apri ${n.title}`} style={styles.cardText} onPress={() => { Launcher.openNotice(n.key); reload(); }}>
                  <Text numberOfLines={1} style={[styles.small, { color: colors.dim }]}>
                    {apps.find((a) => a.packageName.split('/')[0] === n.packageName)?.label ?? 'Sistema'} · {ago(n.time, now)}
                  </Text>
                  <Text numberOfLines={1} style={[styles.name, { color: colors.fg }]}>{n.title}</Text>
                  {!!n.text && <Text numberOfLines={2} style={[styles.text, { color: colors.fg }]}>{n.text}</Text>}
                </Touch>
                <RoundButton icon="close" label={`Cancella ${n.title}`} size={60} color={colors.fg} background={colors.raised} onPress={() => dismiss(n.key)} />
              </View>
            ))}
          </ScrollView>
        )}
      </View>

      <View style={styles.devices}>
        <View style={styles.header}>{heading('Dispositivi')}</View>
        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.list}>
          {devices === null && empty('Cerco i dispositivi…')}
          {devices?.length === 0 && empty('Nessun dispositivo')}
          {devices?.map((d) => (
            <Touch key={d.type + d.id} accessibilityLabel={`${d.name}, ${d.connected ? 'connesso' : 'non connesso'}`}
              onPress={() => Launcher.openSettings(pages[d.type])} style={[styles.card, { backgroundColor: colors.card, borderRadius: radius }]}>
              <Icon name={icons[d.type]} size={34} color={d.connected ? colors.accent : colors.dim} />
              <View style={styles.cardText}>
                <Text numberOfLines={1} style={[styles.name, { color: colors.fg }]}>{d.name}</Text>
                <Text style={[styles.small, { color: d.connected ? colors.accent : colors.dim }]}>{d.connected ? 'Connesso' : 'Non connesso'}</Text>
              </View>
            </Touch>
          ))}
        </ScrollView>
        {button('Aggiungi Bluetooth', () => Launcher.openSettings('bluetooth'))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, flexDirection: 'row', gap: 20 },
  notices: { flex: 1, gap: 12 },
  devices: { width: 340, gap: 12 },
  header: { height: 64, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  title: { fontSize: 30 },
  list: { gap: 10, paddingBottom: 10 },
  card: { flexDirection: 'row', alignItems: 'center', gap: 16, padding: 16, minHeight: 88 },
  cardText: { flex: 1, gap: 2 },
  small: { fontFamily: font.body, fontSize: 17 },
  name: { fontFamily: font.title, fontSize: 22 },
  text: { fontFamily: font.body, fontSize: 19, lineHeight: 24 },
  permission: { gap: 16, alignItems: 'flex-start' },
  empty: { fontFamily: font.body, fontSize: 20, lineHeight: 27 },
  button: { height: 64, paddingHorizontal: 24, alignItems: 'center', justifyContent: 'center' },
  buttonText: { fontFamily: font.title, fontSize: 20 },
});
