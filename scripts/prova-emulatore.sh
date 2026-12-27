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

adb shell input tap 260 280 # Guidatore 1: Racing
sleep 8
controlla "CarPlay" 2-racing
i=3
for voce in "159:home" "237:app" "315:audio" "393:connessioni" "471:temi" "549:profilo"; do
  adb shell input tap 58 "${voce%%:*}"
  sleep 3
  echo "--- $i-${voce#*:}"; testi | paste -sd'|' -
  foto "$i-${voce#*:}"
  i=$((i + 1))
done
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
controlla "Chi guida?" 9-dopo-riavvio
errori riavvio
echo "TUTTO OK"
