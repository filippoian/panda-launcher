import { useEffect, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

/** Semaforo di partenza del tema Racing: cinque rossi, poi si spegne. Un tocco lo salta. */
export function StartLights({ onDone }: { onDone: () => void }) {
  const [lit, setLit] = useState(0);
  useEffect(() => {
    const timer = setTimeout(lit < 5 ? () => setLit(lit + 1) : onDone, lit < 5 ? 260 : 550);
    return () => clearTimeout(timer);
  }, [lit]);
  return (
    <Pressable accessibilityLabel="Salta semaforo" onPress={onDone} style={styles.root}>
      <View style={styles.gantry}>
        {[1, 2, 3, 4, 5].map((n) => (
          <View key={n} style={styles.column}>
            {[0, 1].map((r) => <View key={r} style={[styles.lamp, lit >= n && styles.on]} />)}
          </View>
        ))}
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  root: { ...StyleSheet.absoluteFill, backgroundColor: 'rgba(0,0,0,0.88)', alignItems: 'center', justifyContent: 'center' },
  gantry: { flexDirection: 'row', gap: 18 },
  column: { backgroundColor: '#17171a', borderRadius: 14, padding: 16, gap: 16 },
  lamp: { width: 108, height: 108, borderRadius: 54, backgroundColor: '#2c0c0c', borderWidth: 5, borderColor: '#000000' },
  on: { backgroundColor: '#ff1414', borderColor: '#ff7a6b' },
});
