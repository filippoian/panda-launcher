const { withAndroidManifest, AndroidConfig } = require('expo/config-plugins');

// Registra l'app come possibile schermata Home. Il launcher di fabbrica resta selezionabile.
module.exports = (config) =>
  withAndroidManifest(config, (cfg) => {
    const activity = AndroidConfig.Manifest.getMainActivityOrThrow(cfg.modResults);
    const filters = (activity['intent-filter'] ??= []);
    const isHome = filters.some((f) =>
      f.category?.some((c) => c.$['android:name'] === 'android.intent.category.HOME')
    );
    if (!isHome) {
      filters.push({
        action: [{ $: { 'android:name': 'android.intent.action.MAIN' } }],
        category: [
          { $: { 'android:name': 'android.intent.category.HOME' } },
          { $: { 'android:name': 'android.intent.category.DEFAULT' } },
        ],
      });
    }
    return cfg;
  });
