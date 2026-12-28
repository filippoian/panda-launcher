const fs = require('fs');
const path = require('path');
const { withAndroidStyles, withDangerousMod } = require('expo/config-plugins');

const DRAWABLE = '@drawable/avvio';
const xml = `<?xml version="1.0" encoding="utf-8"?>
<layer-list xmlns:android="http://schemas.android.com/apk/res/android">
  <item><color android:color="#101214" /></item>
  <item android:width="340dp" android:height="340dp" android:gravity="center" android:drawable="@drawable/avvio_panda" />
</layer-list>
`;

// Schermata di avvio: è lo sfondo della finestra, visibile finché l'interfaccia non è pronta.
module.exports = (config) => {
  config = withDangerousMod(config, ['android', (cfg) => {
    const res = path.join(cfg.modRequest.platformProjectRoot, 'app/src/main/res');
    fs.mkdirSync(path.join(res, 'drawable-nodpi'), { recursive: true });
    fs.copyFileSync(path.join(cfg.modRequest.projectRoot, 'assets/splash-panda-512.png'), path.join(res, 'drawable-nodpi/avvio_panda.png'));
    fs.writeFileSync(path.join(res, 'drawable/avvio.xml'), xml);
    return cfg;
  }]);
  return withAndroidStyles(config, (cfg) => {
    for (const style of cfg.modResults.resources.style ?? []) {
      if (!['AppTheme', 'Theme.App.SplashScreen'].includes(style.$.name)) continue;
      style.item = (style.item ?? []).filter((i) => i.$.name !== 'android:windowBackground');
      style.item.push({ $: { name: 'android:windowBackground' }, _: DRAWABLE });
    }
    return cfg;
  });
};
