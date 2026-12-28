import { useState } from 'react';
import { FlatList, StyleSheet, View } from 'react-native';
import Launcher from '../../modules/launcher-apps/src/AppLauncherModule';
import type { InstalledApp } from '../../modules/launcher-apps/src/types';
import { MAX_FAVORITES, type Profile } from '../profiles';
import { font, type Colors } from '../theme';
import { AppTile, useTileWidth, Touch, Text } from '../ui';

export function Apps({ apps, profile, colors, update }: {
  apps: InstalledApp[]; profile: Profile; colors: Colors; update: (patch: Partial<Profile>) => void;
}) {
  const [editing, setEditing] = useState(profile.favorites.length === 0);
  // Le app disinstallate non devono occupare un posto.
  const tileWidth = useTileWidth();
  const favorites = profile.favorites.filter((f) => apps.some((a) => a.packageName === f));
  const full = favorites.length >= MAX_FAVORITES;

  const toggle = (pkg: string) => {
    if (favorites.includes(pkg)) update({ favorites: favorites.filter((f) => f !== pkg) });
    else if (!full) update({ favorites: [...favorites, pkg] });
  };

  return (
    <View style={styles.root}>
      <View style={styles.header}>
        <Text style={[styles.title, { color: colors.fg, fontFamily: colors.title }]}>
          {editing ? `Preferite: ${favorites.length} di ${MAX_FAVORITES}` : 'Tutte le app'}
        </Text>
        {editing && full && <Text style={[styles.note, { color: colors.dim }]}>Togline una per aggiungerne altre</Text>}
        <Touch onPress={() => setEditing(!editing)} style={[styles.button, { borderRadius: Math.min(colors.radius, 20), backgroundColor: editing ? colors.accent : colors.card }]}>
          <Text style={[styles.buttonText, { color: editing ? colors.onAccent : colors.fg }]}>
            {editing ? 'Fatto' : 'Scegli preferite'}
          </Text>
        </Touch>
      </View>
      <FlatList
        // Le preferite stanno in cima, nell'ordine in cui sono state scelte.
        data={editing ? apps : [...favorites.flatMap((f) => apps.filter((a) => a.packageName === f)), ...apps.filter((a) => !favorites.includes(a.packageName))]}
        numColumns={6}
        keyExtractor={(a) => a.packageName}
        columnWrapperStyle={styles.row}
        contentContainerStyle={styles.list}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={<Text style={[styles.note, { color: colors.dim }]}>Carico le app…</Text>}
        extraData={[editing, favorites, colors]}
        renderItem={({ item }) => (
          <AppTile app={item} colors={colors} width={tileWidth}
            starred={editing ? favorites.includes(item.packageName) : undefined}
            onPress={() => (editing ? toggle(item.packageName) : Launcher.openApp(item.packageName))}
            onLongPress={() => setEditing(true)} />
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, gap: 14 },
  header: { flexDirection: 'row', alignItems: 'center', gap: 16 },
  title: { flex: 1, fontFamily: font.title, fontSize: 30 },
  note: { fontFamily: font.body, fontSize: 18 },
  button: { height: 64, paddingHorizontal: 28, borderRadius: 20, justifyContent: 'center' },
  buttonText: { fontFamily: font.title, fontSize: 20 },
  row: { gap: 12 },
  list: { gap: 12, paddingBottom: 12 },
});
