import { StyleSheet, Text, View } from 'react-native';
import { Backdrop } from '../Backdrop';
import type { Profile } from '../profiles';
import { getColors, themes, type Colors } from '../theme';
import { Icon, Touch } from '../ui';

export function Themes({ profile, colors, now, update }: {
  profile: Profile; colors: Colors; now: Date; update: (patch: Partial<Profile>) => void;
}) {
  return (
    <View style={styles.grid}>
      {themes.map((t) => {
        const selected = t.id === profile.theme;
        const c = getColors(t.id, selected ? profile.accent : t.accent, now);
        return (
          <Touch key={t.id} accessibilityLabel={`Tema ${t.label}`} accessibilityState={{ selected }}
            onPress={() => !selected && update({ theme: t.id, accent: t.accent })}
            style={[styles.tile, { backgroundColor: c.bg, borderRadius: Math.max(14, colors.radius), borderColor: selected ? colors.fg : 'transparent' }]}>
            <Backdrop id={t.id} accent={c.accent} />
            <Text numberOfLines={1} style={[styles.time, { color: c.scenic ? c.fg : c.accent, fontFamily: c.digits }]}>
              {now.getHours()}:{String(now.getMinutes()).padStart(2, '0')}
            </Text>
            <View style={[styles.caption, { backgroundColor: c.accent }]}>
              <Text numberOfLines={1} style={[styles.name, { color: c.onAccent, fontFamily: c.title }]}>{t.label}</Text>
              {selected && <Icon name="check-bold" size={24} color={c.onAccent} />}
            </View>
          </Touch>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  grid: { flex: 1, flexDirection: 'row', flexWrap: 'wrap', gap: 12 },
  tile: { width: 168, height: 278, overflow: 'hidden', borderWidth: 5, justifyContent: 'space-between' },
  time: { fontSize: 54, lineHeight: 76, textAlign: 'center', paddingTop: 14, height: 96 },
  caption: { height: 56, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 12 },
  name: { fontSize: 20, flexShrink: 1 },
});
