# Release do APK

O app é distribuído como **APK assinado** via GitHub Releases. Não há conta Google Play.
Build feito com **Gradle no GitHub Actions** (sem EAS).

## 1. Pré-requisitos no GitHub

### Secrets (Settings → Secrets and variables → Actions → Secrets)

| Secret              | Conteúdo                             |
| ------------------- | ------------------------------------ |
| `KEYSTORE_BASE64`   | keystore `.jks` convertido em base64 |
| `KEYSTORE_PASSWORD` | senha do keystore                    |
| `KEY_ALIAS`         | alias da chave                       |
| `KEY_PASSWORD`      | senha da chave                       |

### Variables (Settings → Secrets and variables → Actions → Variables)

| Variable                               | Obrigatória | Exemplo                          |
| -------------------------------------- | ----------- | -------------------------------- |
| `EXPO_PUBLIC_API_URL`                  | sim         | `https://api.seudominio.com/api` |
| `EXPO_PUBLIC_WS_URL`                   | sim         | `https://api.seudominio.com`     |
| `EXPO_PUBLIC_UPLOADS_BASE_URL`         | não         | `https://api.seudominio.com`     |
| `EXPO_PUBLIC_CLOUDINARY_CLOUD_NAME`    | não         | `meu-cloud`                      |
| `EXPO_PUBLIC_CLOUDINARY_UPLOAD_PRESET` | não         | `car-hub-unsigned`               |
| `EXPO_PUBLIC_EAS_PROJECT_ID`           | não         | projectId para push Expo         |

Sem `EXPO_PUBLIC_API_URL`/`EXPO_PUBLIC_WS_URL` o workflow falha antes do build.

## 2. Criar o keystore (uma única vez)

```bash
keytool -genkeypair -v \
  -storetype PKCS12 \
  -keystore car-market-release.keystore \
  -alias carmarket \
  -keyalg RSA \
  -keysize 2048 \
  -validity 10000
```

Converta para base64:

```bash
# Linux
base64 -w0 car-market-release.keystore > keystore.b64

# macOS
base64 -i car-market-release.keystore | tr -d '\n' > keystore.b64
```

Cadastre os secrets:

```bash
gh secret set KEYSTORE_BASE64 < keystore.b64
gh secret set KEYSTORE_PASSWORD
gh secret set KEY_ALIAS
gh secret set KEY_PASSWORD
```

Depois apague os arquivos locais (`keystore.b64`, e guarde o `.keystore` fora do repo).

> **Backup obrigatório**: guarde o keystore e as senhas em um gerenciador de senhas
> (1Password/Bitwarden) e em um backup criptografado. O Android só instala uma atualização
> sobre o app existente se a assinatura for a mesma. **Se perder o keystore, não será possível
> atualizar o app já instalado** — só publicar um app novo com outro package/assinatura.

O keystore **nunca** é commitado. `*.keystore`, `*.jks`, `*.apk` e `*.aab` estão no `.gitignore`.

## 3. Versionar

Edite `app.json`:

```json
{
  "expo": {
    "version": "1.0.1",
    "android": {
      "versionCode": 2
    }
  }
}
```

Regras:

- `version`: versão exibida (SemVer).
- `android.versionCode`: inteiro **sempre crescente**; o Android usa para atualizar.
- A tag precisa ser exatamente `v` + `version` (`v1.0.1`). O workflow falha se não bater.
- Opcional: mantenha `package.json.version` igual para consistência.

## 4. Publicar

```bash
git add app.json
git commit -m "chore(release): v1.0.1"
git tag v1.0.1
git push origin main --tags
```

O workflow **Release APK**:

1. valida versão/tag e variáveis públicas;
2. roda lint, typecheck e testes (falhou? não publica);
3. roda `expo prebuild` (o `android/` não é versionado);
4. decodifica o keystore e configura o signing no Gradle;
5. executa `./gradlew assembleRelease`;
6. verifica a assinatura com `apksigner`;
7. renomeia para `car-market-v1.0.1.apk`;
8. cria a GitHub Release com o APK e notas geradas automaticamente.

Também é possível disparar manualmente em **Actions → Release APK → Run workflow**,
informando uma tag existente.

### Tamanho/tipo do APK

- Build atual: **APK universal** (todas as ABIs), ~100–110 MB.
- Para reduzir para ~35–45 MB, use apenas `arm64-v8a` em `android/gradle.properties`
  (`reactNativeArchitectures=arm64-v8a`) após o prebuild. Isso exclui emuladores x86 e
  aparelhos antigos 32-bit.

## 5. Validar a primeira execução

Build local de referência (mesma configuração): Gradle 9.4.1, Java 17, APK universal
**102 MB**, assinatura **V2** validada com `apksigner`. O primeiro run do workflow continua
sendo a validação final de cache/runner. Checklist:

1. Os quatro secrets e as duas variables obrigatórias estão configurados.
2. O job `Validate release version` passou (tag = `v` + `app.json version`).
3. `Decode release keystore` e `Configure release signing` passaram.
4. `Build release APK` gerou `android/app/build/outputs/apk/release/*.apk`.
5. `Verify APK signature` imprimiu o certificado.
6. A release tem o APK anexado e o link `/releases/latest` baixa o arquivo.

Se o template do Expo mudar, `scripts/configure-android-release.mjs` falha com mensagem
explícita em vez de gerar APK sem assinatura. O script é testado por `pnpm test:gate`.

## 6. Branch protection

GitHub → Settings → Branches → Add branch protection rule → `main`:

1. Marque **Require a pull request before merging**.
2. Marque **Require status checks to pass before merging**.
3. Selecione os jobs do workflow `CI`:
   - `Lint & format`
   - `Typecheck`
   - `Tests & coverage`
   - `Test policy (changed files)`
4. (Opcional) **Require branches to be up to date before merging**.
5. Salve.

Com isso, `--no-verify` local não contorna o CI: o merge fica bloqueado se lint, tipos, testes ou o
gate falharem.

## 7. EAS Build (alternativa)

Vantagens: build gerenciado, cache pronto, perfis `preview`/`production`, menor manutenção de
Gradle/Java/SDK. Desvantagens: exige conta Expo, consome créditos do plano gratuito e adiciona
dependência externa. Para um portfólio sem conta Google, o Gradle no GitHub Actions é suficiente
e não exige cadastro extra. O workflow EAS antigo foi removido para não falhar sem `EXPO_TOKEN`.
