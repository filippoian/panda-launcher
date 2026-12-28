# Panda Launcher

Schermata iniziale per l'autoradio Android della Panda, con un profilo per ciascun guidatore (fino a quattro): musica, velocità GPS, app preferite e temi.

| Racing | Gattini |
|---|---|
| ![Tema Racing](docs/racing.png) | ![Tema Gattini](docs/gattini.png) |

Immagini dall'emulatore. Radio di destinazione: `auto_rk_t10`, schermo 1024x600.

## Requisiti
Node.js 22. Per creare l'APK sul computer servono anche Android Studio e Java 17.

## Provare l'interfaccia nel browser (dati finti)
    npm install
    npx expo start --web

## Creare l'APK
- **GitHub Actions**: a ogni push su `main` crea l'APK e lo prova su un emulatore Android 11 a 1024x600.
- **In locale**: serve Android Studio, poi `npx expo run:android --variant release`. Su Mac `avvia.command` compila e avvia la versione di sviluppo con un doppio clic.

## Installare sulla radio
    adb connect IP:5555
    adb install -r app-release.apk
Poi: Profilo > Scegli il launcher predefinito. Quello di fabbrica resta disponibile.

## Temi
Racing, Neon, Abisso, Aurora, Ossidiana, Gattini, Scuro, Chiaro, Giorno e notte. Colori e caratteri in `src/theme.ts`, sfondi in `src/Backdrop.tsx`.
Il Racing mostra la velocità GPS: chiede il permesso di posizione e serve l'antenna GPS collegata.

## Audio, notifiche e dispositivi
- L'equalizzatore usa l'uscita generale di Android e si salva per guidatore. Radio FM, Bluetooth e CarPlay spesso passano dal DSP della radio e potrebbero non risentirne.
- Le notifiche sono quelle delle app installate sulla radio, non quelle del telefono.

## Riconoscimento del guidatore
In Profilo si abbina il telefono di ciascuno. Se è connesso un solo telefono abbinato, il profilo parte da solo; con più di uno viene chiesto chi guida. La scelta dall'avatar vale fino al viaggio successivo.
Funziona solo se la radio usa il Bluetooth di Android: alcune ne hanno uno separato che le app non vedono.

## Misurare la fluidità
Con la radio collegata: `scripts/misura.sh 20 IP:5555`. Tempi, memoria e traccia finiscono in `misure/`.

## Da verificare in auto
- I telefoni associati compaiono in Connessioni
- L'equalizzatore cambia davvero il suono, provandolo con un'app musicale della radio
- Velocità GPS e fluidità degli sfondi sul processore della radio
- Versione reale: `adb shell getprop ro.build.version.sdk`
- Riaccendendo il quadro compare "Chi guida?"
- Volume: su alcune radio lo gestisce la MCU e i pulsanti dell'app potrebbero non agire
- Permesso controlli musica: alcune radio nascondono la schermata. In quel caso:
  `adb shell cmd notification allow_listener com.filippo.pandalauncher/com.filippo.applauncher.MediaAccessService`

## Licenza
Copyright (c) 2026 Filippo Poian. Tutti i diritti riservati: il codice si può leggere, ma per usarlo, modificarlo o
distribuirlo serve il mio permesso.

Fanno eccezione le parti che vengono dal modello iniziale di Expo, con licenza MIT: [third-party/expo.txt](third-party/expo.txt).
