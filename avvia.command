#!/bin/bash
# Compila Panda Launcher e lo avvia su un emulatore (o sulla radio collegata con adb).
cd "$(dirname "$0")" || exit 1
export ANDROID_HOME="${ANDROID_HOME:-$HOME/Library/Android/sdk}"
export PATH="$ANDROID_HOME/platform-tools:$ANDROID_HOME/emulator:$PATH"
[ -d "$ANDROID_HOME" ] || { echo "SDK Android non trovato in $ANDROID_HOME: apri Android Studio e completa la configurazione."; exit 1; }
if [ -z "$JAVA_HOME" ] && [ -d "/Applications/Android Studio.app/Contents/jbr/Contents/Home" ]; then
  export JAVA_HOME="/Applications/Android Studio.app/Contents/jbr/Contents/Home"
fi
npm install && npx expo run:android 2>&1 | tee build.log
