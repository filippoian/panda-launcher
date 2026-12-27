#!/bin/bash
# Installa l'APK sull'emulatore, lo apre a 1024x600 e controlla che non vada in crash.
set -e
PKG=com.filippo.pandalauncher
mkdir -p prova
adb shell wm size 1024x600
adb shell wm density 160
adb install -r android/app/build/outputs/apk/release/app-release.apk
adb logcat -c
adb shell am start -W -n $PKG/.MainActivity
sleep 15
adb exec-out screencap -p > prova/1-chi-guida.png
adb shell input tap 260 280
sleep 5
adb exec-out screencap -p > prova/2-home.png
adb logcat -d > prova/logcat.txt
adb shell pidof $PKG
! grep -E "FATAL EXCEPTION|ReactNativeJS.*(Error|Exception)" prova/logcat.txt
