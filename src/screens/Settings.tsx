import { useEffect, useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import Launcher from '../../modules/launcher-apps/src/AppLauncherModule';
import type { Device, InstalledApp } from '../../modules/launcher-apps/src/types';
import { askBluetooth } from '../permissions';
import { accents, avatars, findCarPlay, type Profile } from '../profiles';
import { font, type Colors } from '../theme';
import { Icon, Section, Touch, type IconName, Text, TextInput } from '../ui';

export function Settings({ profile, apps, colors, update, remove }: {
  profile: Profile; apps: InstalledApp[]; colors: Colors; update: (patch: Partial<Profile>) => void; remove?: () => void;
}) {
  const [info] = useState(() => Launcher.deviceInfo());
  const [confirming, setConfirming] = useState(false);
  const [phones, setPhones] = useState<Device[]>([]);
  useEffect(() => {
    const load = () => Launcher.getDevices().then((d) => setPhones(d.filter((x) => x.type === 'bluetooth'))).catch(console.warn);
    askBluetooth().then(load, load);
    const subscription = Launcher.addListener('onDevices', load);
    return () => subscription.remove();
  }, []);
  const automatic = findCarPlay({ ...profile, carplay: null }, apps);
  const favorites = apps.filter((a) => profile.favorites.includes(a.packageName));

  const input = (value: string, placeholder: string, onChangeText: (v: string) => void, maxLength = 120) => (
    <TextInput value={value} placeholder={placeholder} accessibilityLabel={placeholder} placeholderTextColor={colors.dim}
      onChangeText={onChangeText} maxLength={maxLength} style={[styles.input, { backgroundColor: colors.card, color: colors.fg }]} />
  );
  const chip = (key: string, label: string, selected: boolean, onPress: () => void) => (
    <Touch key={key} accessibilityState={{ selected }} onPress={onPress}
      style={[styles.chip, { backgroundColor: selected ? colors.accent : colors.card }]}>
      <Text numberOfLines={1} style={[styles.chipText, { color: selected ? colors.onAccent : colors.fg }]}>{label}</Text>
    </Touch>
  );
  const system = (icon: IconName, label: string, page: 'home' | 'media' | 'all') => (
    <Touch onPress={() => Launcher.openSettings(page)} style={[styles.system, { backgroundColor: colors.card }]}>
      <Icon name={icon} size={26} color={colors.fg} />
      <Text style={[styles.chipText, { color: colors.fg }]}>{label}</Text>
    </Touch>
  );

  return (
    <ScrollView keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false} contentContainerStyle={styles.columns}>
      <View style={styles.column}>
        <Section title="Nome" colors={colors}>{input(profile.name, 'Nome', (name) => update({ name }), 16)}</Section>
        <Section title="Avatar" colors={colors}>
          <View style={styles.wrap}>
            {avatars.map((a) => (
              <Touch key={a} accessibilityLabel={`Avatar ${a}`} onPress={() => update({ avatar: a })}
                style={[styles.avatar, { backgroundColor: a === profile.avatar ? colors.accent : colors.card }]}>
                <Text style={styles.avatarText}>{a}</Text>
              </Touch>
            ))}
          </View>
        </Section>
        <Section title="Colore" colors={colors}>
          <View style={styles.wrap}>
            {accents.map((a, i) => (
              <Touch key={a} accessibilityLabel={`Colore ${i + 1}`} onPress={() => update({ accent: a })}
                style={[styles.avatar, { backgroundColor: a, borderWidth: 4, borderColor: a === profile.accent ? colors.fg : a }]} />
            ))}
          </View>
        </Section>
        {remove && (
          <Touch onPress={() => (confirming ? remove() : setConfirming(true))} style={[styles.system, { backgroundColor: confirming ? '#b3261e' : colors.card }]}>
            <Icon name="delete-outline" size={26} color={confirming ? '#ffffff' : colors.fg} />
            <Text style={[styles.chipText, { color: confirming ? '#ffffff' : colors.fg }]}>{confirming ? 'Tocca ancora per eliminare' : 'Elimina guidatore'}</Text>
          </Touch>
        )}
      </View>

      <View style={styles.column}>
        <Section title="Destinazioni rapide" colors={colors}>
          {input(profile.home, 'Indirizzo di casa', (home) => update({ home }))}
          {input(profile.work, 'Indirizzo di lavoro', (work) => update({ work }))}
        </Section>
        <Section title="Riconoscimi dal telefono" colors={colors}>
          <View style={styles.wrap}>
            {chip('nobody', 'No', !profile.phone, () => update({ phone: null }))}
            {profile.phone && !phones.some((d) => d.id === profile.phone?.id) && chip('saved', profile.phone.name, true, () => {})}
            {phones.map((d) => chip(d.id, d.name, profile.phone?.id === d.id, () => update({ phone: { id: d.id, name: d.name } })))}
          </View>
          <Text style={[styles.info, { color: colors.dim }]}>
            {phones.length ? 'Quando questo telefono si connette, il launcher sceglie te.' : 'Prima associa il telefono dal Bluetooth della radio.'}
          </Text>
        </Section>
        <Section title="App di CarPlay" colors={colors}>
          <View style={styles.wrap}>
            {chip('auto', automatic ? `Automatica: ${automatic.label}` : 'Non trovata', !apps.some((a) => a.packageName === profile.carplay), () => update({ carplay: null }))}
            {favorites.filter((a) => a !== automatic).map((a) => chip(a.packageName, a.label, profile.carplay === a.packageName, () => update({ carplay: a.packageName })))}
          </View>
          {!automatic && <Text style={[styles.info, { color: colors.dim }]}>Aggiungi l’app CarPlay della radio alle preferite, poi sceglila qui.</Text>}
        </Section>
        <Section title="App da aprire quando guidi tu" colors={colors}>
          <View style={styles.wrap}>
            {chip('none', 'Nessuna', !profile.autoOpen, () => update({ autoOpen: null }))}
            {favorites.map((a) => chip(a.packageName, a.label, profile.autoOpen === a.packageName, () => update({ autoOpen: a.packageName })))}
          </View>
        </Section>
        <Section title="Autoradio" colors={colors}>
          {system('home-switch-outline', 'Scegli il launcher predefinito', 'home')}
          {system('music-note', 'Permesso musica e notifiche', 'media')}
          {system('cog-outline', 'Impostazioni Android', 'all')}
          <Text style={[styles.info, { color: colors.dim }]}>Android SDK {info.sdk} · {info.abis}</Text>
        </Section>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  columns: { flexDirection: 'row', gap: 32, paddingBottom: 24 },
  column: { flex: 1, gap: 22 },
  wrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  input: { fontFamily: font.body, fontSize: 21, height: 64, borderRadius: 18, paddingHorizontal: 20 },
  chip: { height: 60, paddingHorizontal: 20, borderRadius: 18, justifyContent: 'center' },
  chipText: { fontFamily: font.title, fontSize: 19 },
  avatar: { width: 60, height: 60, borderRadius: 18, alignItems: 'center', justifyContent: 'center' },
  avatarText: { fontSize: 32 },
  system: { height: 64, borderRadius: 18, paddingHorizontal: 20, flexDirection: 'row', alignItems: 'center', gap: 14 },
  info: { fontFamily: font.body, fontSize: 16 },
});
