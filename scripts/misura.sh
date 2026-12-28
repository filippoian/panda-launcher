#!/bin/bash
# Misura Panda Launcher sulla radio collegata con adb.
# Uso: scripts/misura.sh [secondi] [ip:porta]   — usa la radio mentre misura.
set -e
SECONDI=${1:-20}
[ -n "$2" ] && export ANDROID_SERIAL=$2
PKG=com.filippo.pandalauncher
OUT="misure/$(date +%Y%m%d-%H%M%S)"
mkdir -p "$OUT"

PID=$(adb shell pidof $PKG | tr -d '\r')
[ -n "$PID" ] || { echo "Il launcher non è in esecuzione"; exit 1; }

adb shell 'wm size; wm density; settings get system font_scale; dumpsys display | grep -m1 DisplayDeviceInfo' > "$OUT/schermo.txt"
adb shell dumpsys gfxinfo $PKG reset > /dev/null
echo "Misuro per $SECONDI secondi: tocca e scorri il launcher..."
adb shell "perfetto -o /data/misc/perfetto-traces/panda.pftrace -t ${SECONDI}s sched freq gfx view -a $PKG" > /dev/null
adb pull /data/misc/perfetto-traces/panda.pftrace "$OUT/traccia.pftrace" > /dev/null
adb shell dumpsys gfxinfo $PKG > "$OUT/fluidita.txt"
adb shell top -H -b -n 1 -p $PID > "$OUT/thread.txt"
adb shell dumpsys meminfo $PKG > "$OUT/memoria.txt"
adb exec-out screencap -p > "$OUT/schermata.png"

grep -E "Total frames|Janky frames|percentile|Slow" "$OUT/fluidita.txt" | head -12
grep -E "TOTAL PSS|TOTAL:" "$OUT/memoria.txt" | head -1
echo "Tutto in $OUT (la traccia si apre su https://ui.perfetto.dev)"
