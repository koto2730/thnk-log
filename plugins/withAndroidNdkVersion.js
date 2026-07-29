const { withProjectBuildGradle } = require('@expo/config-plugins');

// expo-modules-autolinking's ExpoRootProjectPlugin only fills in `rootProject.ext.ndkVersion`
// when it isn't already set (`extra.setIfNotExist`), so pre-setting it here in
// android/build.gradle before `apply plugin: "expo-root-project"` runs is the supported
// way to override it — there is no app.json/expo-build-properties field for ndkVersion.
// The default bundled with this Expo SDK (27.1.12297006) is not enough for Google Play's
// 16KB page size requirement without extra linker flags; this pins the same NDK version
// that fixed the crash in the old ThinkingMemo app (commit 57e6fc7).
function withAndroidNdkVersion(config, ndkVersion) {
  return withProjectBuildGradle(config, (config) => {
    if (config.modResults.language !== 'groovy') {
      throw new Error('withAndroidNdkVersion only supports Groovy android/build.gradle');
    }
    const marker = `ext {\n    ndkVersion = "${ndkVersion}"\n}\n\n`;
    if (!config.modResults.contents.includes(marker)) {
      config.modResults.contents = config.modResults.contents.replace(
        'apply plugin: "expo-root-project"',
        `${marker}apply plugin: "expo-root-project"`
      );
    }
    return config;
  });
}

module.exports = withAndroidNdkVersion;
