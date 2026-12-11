#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const rootDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

const DEBUG_SIGNING_BLOCK = `    signingConfigs {
        debug {
            storeFile file('debug.keystore')
            storePassword 'android'
            keyAlias 'androiddebugkey'
            keyPassword 'android'
        }
    }`;

const RELEASE_SIGNING_BLOCK = `    signingConfigs {
        debug {
            storeFile file('debug.keystore')
            storePassword 'android'
            keyAlias 'androiddebugkey'
            keyPassword 'android'
        }
        release {
            storeFile file(keystoreProperties['storeFile'])
            storePassword keystoreProperties['storePassword']
            keyAlias keystoreProperties['keyAlias']
            keyPassword keystoreProperties['keyPassword']
        }
    }`;

const KEYSTORE_PROPERTIES = `
def keystorePropertiesFile = rootProject.file("keystore.properties")
def keystoreProperties = new java.util.Properties()
if (keystorePropertiesFile.exists()) {
    keystoreProperties.load(new java.io.FileInputStream(keystorePropertiesFile))
}
`;

export function patchGradle(content) {
  if (content.includes('signingConfigs.release')) return content;

  if (!content.includes(DEBUG_SIGNING_BLOCK)) {
    throw new Error(
      'android/app/build.gradle: bloco signingConfigs.debug não encontrado. O template do Expo mudou; revise scripts/configure-android-release.mjs.',
    );
  }
  if (!content.includes('\nandroid {')) {
    throw new Error('android/app/build.gradle: bloco android { não encontrado.');
  }

  let patched = content.replace('\nandroid {', `${KEYSTORE_PROPERTIES}\nandroid {`);
  patched = patched.replace(DEBUG_SIGNING_BLOCK, RELEASE_SIGNING_BLOCK);

  const buildTypesIndex = patched.indexOf('    buildTypes {');
  if (buildTypesIndex === -1) {
    throw new Error('android/app/build.gradle: bloco buildTypes não encontrado.');
  }
  const beforeBuildTypes = patched.slice(0, buildTypesIndex);
  const afterBuildTypes = patched
    .slice(buildTypesIndex)
    .replace(
      /(release \{[\s\S]*?)signingConfig signingConfigs\.debug/,
      '$1signingConfig signingConfigs.release',
    );
  patched = `${beforeBuildTypes}${afterBuildTypes}`;

  if (!patched.includes('signingConfig signingConfigs.release')) {
    throw new Error(
      'android/app/build.gradle: não foi possível configurar o signingConfig de release.',
    );
  }

  return patched;
}

function required(name, value) {
  if (!value) {
    throw new Error(`Variável de ambiente obrigatória não definida: ${name}`);
  }
  return value;
}

function escapeProperty(value) {
  return value.replace(/\\/g, '\\\\').replace(/\n/g, '\\n');
}

function main() {
  const keystorePath = required('KEYSTORE_PATH', process.env.KEYSTORE_PATH);
  const storePassword = required('KEYSTORE_PASSWORD', process.env.KEYSTORE_PASSWORD);
  const keyAlias = required('KEY_ALIAS', process.env.KEY_ALIAS);
  const keyPassword = required('KEY_PASSWORD', process.env.KEY_PASSWORD);

  const gradlePath = path.join(rootDir, 'android', 'app', 'build.gradle');
  if (!fs.existsSync(gradlePath)) {
    throw new Error(
      'android/app/build.gradle não existe. Rode "npx expo prebuild --platform android --no-install" antes.',
    );
  }

  const content = fs.readFileSync(gradlePath, 'utf8');
  fs.writeFileSync(gradlePath, patchGradle(content));

  const propertiesPath = path.join(rootDir, 'android', 'keystore.properties');
  fs.writeFileSync(
    propertiesPath,
    [
      `storeFile=${escapeProperty(path.resolve(keystorePath))}`,
      `storePassword=${escapeProperty(storePassword)}`,
      `keyAlias=${escapeProperty(keyAlias)}`,
      `keyPassword=${escapeProperty(keyPassword)}`,
      '',
    ].join('\n'),
    { mode: 0o600 },
  );

  console.log('✅ Assinatura de release configurada no android/app/build.gradle.');
}

if (process.argv[1] && process.argv[1] === fileURLToPath(import.meta.url)) {
  try {
    main();
  } catch (error) {
    console.error(`❌ ${error.message}`);
    process.exit(1);
  }
}
