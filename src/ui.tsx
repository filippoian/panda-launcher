import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import type { ComponentProps, ReactNode } from 'react';
import { Image, Pressable, StyleSheet, Text as NativeText, TextInput as NativeTextInput, View, type PressableProps, type StyleProp, type TextInputProps, type TextProps, type ViewStyle } from 'react-native';
import { useSafeAreaFrame, useSafeAreaInsets } from 'react-native-safe-area-context';
import type { InstalledApp } from '../modules/launcher-apps/src/types';
import { font, type Colors } from './theme';

export type IconName = ComponentProps<typeof MaterialCommunityIcons>['name'];
export const Icon = MaterialCommunityIcons;

/** Lo schermo è disegnato a misure fisse: l'ingrandimento del testo di sistema taglierebbe orari ed etichette. */
export function Text(props: TextProps) {
  return <NativeText {...props} allowFontScaling={false} />;
}
export function TextInput(props: TextInputProps) {
  return <NativeTextInput {...props} allowFontScaling={false} />;
}

/** Sei riquadri per riga, con 12 di spazio, nella larghezza utile (quella disegnata meno margini e barra laterale). */
export function useTileWidth() {
  const frame = useSafeAreaFrame();
  const insets = useSafeAreaInsets();
  const width = frame.width - insets.left - insets.right;
  const scale = Math.min(width / 1024, (frame.height - insets.top - insets.bottom) / 600);
  return Math.floor((width / scale - 132 - 12 * 5) / 6);
}

/** Pressable con riscontro visivo immediato, senza ombre o sfocature (GPU debole). */
export function Touch({ style, ...props }: Omit<PressableProps, 'style'> & { style?: StyleProp<ViewStyle> }) {
  return <Pressable accessibilityRole="button" {...props} style={({ pressed }) => [style, pressed && styles.pressed]} />;
}

export function RoundButton({ icon, label, size = 72, color, background, onPress }: {
  icon: IconName; label: string; size?: number; color: string; background: string; onPress: () => void;
}) {
  return (
    <Touch accessibilityLabel={label} onPress={onPress}
      style={[styles.center, { width: size, height: size, borderRadius: size / 2, backgroundColor: background }]}>
      <Icon name={icon} size={size * 0.5} color={color} />
    </Touch>
  );
}

export function AppTile({ app, colors, starred, onPress, onLongPress, width }: {
  app: InstalledApp; colors: Colors; starred?: boolean; onPress: () => void; onLongPress?: () => void; width: number;
}) {
  return (
    <Touch accessibilityLabel={app.label} onPress={onPress} onLongPress={onLongPress}
      style={[styles.tile, { width, backgroundColor: colors.card, borderRadius: Math.min(colors.radius, 20) }]}>
      <Image source={{ uri: app.icon }} style={styles.tileIcon} />
      <Text numberOfLines={1} style={[styles.tileLabel, { color: colors.fg }]}>{app.label}</Text>
      {starred !== undefined && (
        <View style={styles.star}>
          <Icon name={starred ? 'star' : 'star-outline'} size={26} color={starred ? colors.accent : colors.dim} />
        </View>
      )}
    </Touch>
  );
}

export function Section({ title, colors, children }: { title: string; colors: Colors; children: ReactNode }) {
  return (
    <View style={styles.section}>
      <Text style={[styles.sectionTitle, { color: colors.dim }]}>{title}</Text>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  pressed: { opacity: 0.65 },
  center: { alignItems: 'center', justifyContent: 'center' },
  tile: { height: 128, borderRadius: 20, alignItems: 'center', justifyContent: 'center', gap: 8, paddingHorizontal: 8 },
  tileIcon: { width: 64, height: 64 },
  tileLabel: { fontFamily: font.body, fontSize: 17 },
  star: { position: 'absolute', top: 6, right: 6 },
  section: { gap: 8 },
  sectionTitle: { fontFamily: font.title, fontSize: 17 },
});
