#!/bin/bash
# Prova l'APK su un emulatore a 1024x600: avvio, schermate, uso come Home e partenza dopo un riavvio.
set -eu
APK=$1
PKG=com.filippo.pandalauncher
mkdir -p prova

testi() { # testi ed etichette visibili sullo schermo
  for _ in 1 2 3 4 5; do
    if adb shell uiautomator dump /sdcard/ui.xml >/dev/null 2>&1; then
      adb shell cat /sdcard/ui.xml | grep -oE '(text|content-desc)="[^"]+"' | cut -d'"' -f2 | sort -u
      return
    fi
    sleep 2
  done
  echo "(schermata non leggibile)"
}
foto() { adb exec-out screencap -p > "prova/$1.png"; }
errori() {
  adb logcat -d > "prova/$1.txt"
  if grep -E "FATAL EXCEPTION|ReactNativeJS.*(Error|Exception)|Process $PKG .* has died" -A 15 "prova/$1.txt"; then
    echo "ERRORE: crash durante: $1"; exit 1
  fi
}
tocca() { # tocca l'elemento con questa etichetta
  adb shell uiautomator dump /sdcard/ui.xml >/dev/null 2>&1 || true
  XY=$(adb shell cat /sdcard/ui.xml | python3 -c '
import re, sys
for n in re.findall(r"<node[^>]*>", sys.stdin.read()):
    if re.search(r"content-desc=\"" + re.escape(sys.argv[1]), n):
        a, b, c, d = map(int, re.search(r"bounds=\"\[(\d+),(\d+)\]\[(\d+),(\d+)\]", n).groups())
        print((a + c) // 2, (b + d) // 2); break
' "$1")
  [ -n "$XY" ] || { echo "ERRORE: non trovo il pulsante '$1'"; exit 1; }
  adb shell input tap $XY
  echo "tocco '$1' in $XY"
}
controlla() { # controlla "testo atteso" "nome prova"
  T=$(testi); echo "--- $2"; echo "$T" | paste -sd'|' -
  foto "$2"
  echo "$T" | grep -qF "$1" || { echo "ERRORE: manca '$1' in $2"; adb logcat -d -t 200; exit 1; }
}

adb shell wm size 1024x600
adb shell wm density 160
adb install -r "$APK"
adb shell pm grant $PKG android.permission.ACCESS_FINE_LOCATION
adb shell pm grant $PKG android.permission.ACCESS_COARSE_LOCATION
adb shell cmd notification allow_listener $PKG/com.filippo.applauncher.MediaAccessService
adb shell cmd package set-home-activity $PKG/.MainActivity
adb logcat -c

adb shell input keyevent KEYCODE_HOME
sleep 15
controlla "Chi guida?" 1-tasto-home

tocca "Guidatore 1" # Racing
sleep 6
controlla "Alla guida da" 2-racing
while IFS='|' read -r voce atteso nome <&3; do
  tocca "$voce"
  sleep 2
  controlla "$atteso" "$nome"
done 3<<'VOCI'
Tutte le app|Preferite: 0 di 6|3-app
Audio|Bassi forti|4-audio
Connessioni|Dispositivi|5-connessioni
Temi|Tema Gattini|6-temi
Tema Gattini|Tema Gattini|7-gattini
Home|Apri CarPlay|8-home-gattini
Profilo|Riconoscimi dal telefono|9-profilo
VOCI
echo "=== Fluidità"; adb shell dumpsys gfxinfo $PKG | grep -E "Total frames|Janky frames:|50th|90th" || true
errori uso

echo "=== Riavvio di Android"
adb reboot
sleep 10
adb wait-for-device
for _ in $(seq 90); do
  [ "$(adb shell getprop sys.boot_completed 2>/dev/null | tr -d '\r')" = 1 ] && break
  sleep 2
done
sleep 25
adb shell wm dismiss-keyguard || true
sleep 3
controlla "Chi guida?" 10-dopo-riavvio
errori riavvio
echo "TUTTO OK"
