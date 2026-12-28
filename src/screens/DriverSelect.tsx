import { StyleSheet, View } from 'react-native';
import { Backdrop } from '../Backdrop';
import { displayName, MAX_DRIVERS, type Profile } from '../profiles';
import { font, getColors } from '../theme';
import { Icon, Touch, Text } from '../ui';

export function DriverSelect({ profiles, now, onSelect, onEdit, onAdd }: {
  profiles: Profile[]; now: Date; onSelect: (p: Profile) => void; onEdit: (p: Profile) => void; onAdd: () => void;
}) {
  return (
    <View style={styles.root}>
      <Text style={styles.title}>Chi guida?</Text>
      <View style={styles.row}>
        {profiles.map((p) => {
          const c = getColors(p.theme, p.accent, now);
          return (
            <View key={p.id} style={[styles.panel, { backgroundColor: c.scenic ? c.bg : c.accent }]}>
              <Backdrop id={p.theme} accent={p.accent} />
              <Touch accessibilityLabel={displayName(p)} style={styles.select} onPress={() => onSelect(p)}>
                <Text style={styles.avatar}>{p.avatar}</Text>
              </Touch>
              <Touch accessibilityElementsHidden importantForAccessibility="no-hide-descendants" style={[styles.plate, { backgroundColor: c.accent }]} onPress={() => onSelect(p)}>
                <Text numberOfLines={1} adjustsFontSizeToFit style={[styles.name, { color: c.onAccent, fontFamily: c.title }]}>{displayName(p)}</Text>
              </Touch>
              <Touch accessibilityLabel={`Modifica ${displayName(p)}`} style={[styles.edit, { backgroundColor: c.scenic ? c.card : 'transparent' }]} onPress={() => onEdit(p)}>
                <Text style={[styles.editText, { color: c.scenic ? c.fg : c.onAccent }]}>Modifica</Text>
              </Touch>
            </View>
          );
        })}
        {profiles.length < MAX_DRIVERS && (
          <Touch accessibilityLabel="Aggiungi guidatore" style={styles.add} onPress={onAdd}>
            <Icon name="account-plus" size={44} color="#f4f2ee" />
          </Touch>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#101214', padding: 20, gap: 14 },
  title: { fontFamily: font.title, fontSize: 34, color: '#f4f2ee', textAlign: 'center' },
  row: { flex: 1, flexDirection: 'row', gap: 16 },
  panel: { flex: 1, borderRadius: 32, overflow: 'hidden' },
  add: { width: 96, borderRadius: 32, backgroundColor: '#1d2125', alignItems: 'center', justifyContent: 'center' },
  select: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  avatar: { fontSize: 150, lineHeight: 190 },
  plate: { height: 92, alignItems: 'center', justifyContent: 'center' },
  name: { fontSize: 50, paddingHorizontal: 20 },
  edit: { alignItems: 'center', justifyContent: 'center', height: 64 },
  editText: { fontFamily: font.title, fontSize: 20 },
});
