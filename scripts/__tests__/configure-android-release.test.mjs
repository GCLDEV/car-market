import test from 'node:test';
import assert from 'node:assert/strict';
import { patchGradle } from '../configure-android-release.mjs';

const GRADLE = `apply plugin: "com.android.application"

android {
    namespace 'com.example'
    signingConfigs {
        debug {
            storeFile file('debug.keystore')
            storePassword 'android'
            keyAlias 'androiddebugkey'
            keyPassword 'android'
        }
    }
    buildTypes {
        debug {
            signingConfig signingConfigs.debug
        }
        release {
            signingConfig signingConfigs.debug
        }
    }
}
`;

test('patchGradle adiciona keystore.properties e signingConfig de release', () => {
  const patched = patchGradle(GRADLE);

  assert.match(patched, /keystorePropertiesFile/);
  assert.match(patched, /signingConfigs\.release/);
  assert.match(patched, /signingConfig signingConfigs\.release/);
  assert.match(patched, /storeFile file\(keystoreProperties\['storeFile'\]\)/);
  assert.match(
    patched,
    /debug \{\s*signingConfig signingConfigs\.debug/,
    'buildType debug deve continuar usando a chave de debug',
  );
  assert.match(
    patched,
    /release \{[\s\S]*?signingConfig signingConfigs\.release/,
    'buildType release deve usar a chave de release',
  );
});

test('patchGradle é idempotente', () => {
  const once = patchGradle(GRADLE);
  const twice = patchGradle(once);

  assert.equal(twice, once);
});

test('patchGradle falha com template inesperado', () => {
  assert.throws(() => patchGradle('android { }'), /signingConfigs\.debug não encontrado/);
});
