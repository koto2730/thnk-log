const { withAppBuildGradle } = require('@expo/config-plugins');

// There is no expo-build-properties field (or any app.json field) for a custom release
// signingConfig, so it has to be injected into android/app/build.gradle directly via a
// config plugin (same reason plugins/withAndroidNdkVersion.js exists for ndkVersion) —
// otherwise this would be wiped out on every `expo prebuild`.
//
// The release signingConfig is only populated when the MYAPP_RELEASE_STORE_FILE gradle
// property is set (passed via `-P` flags in CI, see .github/workflows/android.yml), and
// falls back to the debug keystore for local `gradlew assembleRelease` runs so nothing
// breaks for developers who haven't set up a release keystore locally.
function withAndroidReleaseSigning(config) {
  return withAppBuildGradle(config, (config) => {
    if (config.modResults.language !== 'groovy') {
      throw new Error('withAndroidReleaseSigning only supports Groovy android/app/build.gradle');
    }

    const debugSigningConfig = `        debug {
            storeFile file('debug.keystore')
            storePassword 'android'
            keyAlias 'androiddebugkey'
            keyPassword 'android'
        }
    }`;

    const releaseSigningConfig = `        debug {
            storeFile file('debug.keystore')
            storePassword 'android'
            keyAlias 'androiddebugkey'
            keyPassword 'android'
        }
        release {
            if (project.hasProperty('MYAPP_RELEASE_STORE_FILE')) {
                storeFile file(MYAPP_RELEASE_STORE_FILE)
                storePassword MYAPP_RELEASE_STORE_PASSWORD
                keyAlias MYAPP_RELEASE_KEY_ALIAS
                keyPassword MYAPP_RELEASE_KEY_PASSWORD
            }
        }
    }`;

    const oldReleaseBuildType = `        release {
            // Caution! In production, you need to generate your own keystore file.
            // see https://reactnative.dev/docs/signed-apk-android.
            signingConfig signingConfigs.debug`;

    const newReleaseBuildType = `        release {
            // Caution! In production, you need to generate your own keystore file.
            // see https://reactnative.dev/docs/signed-apk-android.
            signingConfig project.hasProperty('MYAPP_RELEASE_STORE_FILE') ? signingConfigs.release : signingConfigs.debug`;

    let { contents } = config.modResults;
    if (contents.includes(debugSigningConfig)) {
      contents = contents.replace(debugSigningConfig, releaseSigningConfig);
    }
    if (contents.includes(oldReleaseBuildType)) {
      contents = contents.replace(oldReleaseBuildType, newReleaseBuildType);
    }
    config.modResults.contents = contents;
    return config;
  });
}

module.exports = withAndroidReleaseSigning;
