# Configuração de Push Notifications (Firebase / FCM)

O `app.json` já está configurado com `googleServicesFile: "./google-services.json"`. Siga os passos abaixo.

---

## 1. Firebase Console – Projeto e app Android

1. Acesse [Firebase Console](https://console.firebase.google.com/)
2. **Criar projeto** (ou usar um existente)
3. No projeto: **Add app** → ícone **Android**
4. Preencha:
   - **Android package name:** `com.gcldev99.carmarket`
   - App nickname: opcional (ex: `Car Market`)
5. Clique em **Register app**
6. Baixe o `google-services.json` e coloque em:
   ```
   car-market/google-services.json
   ```
   (na mesma pasta do `app.json`)

---

## 2. Chave FCM V1 (para o servidor enviar push via Expo)

1. No Firebase: ícone **engrenagem** → **Project settings**
2. Aba **Service accounts**
3. **Generate new private key** → Confirme
4. Salve o JSON em local seguro (ex: `firebase-service-account.json`)

5. No terminal:
   ```bash
   eas credentials
   ```
6. Fluxo:
   - **Platform:** Android
   - **Profile:** development (ou production)
   - **Manage your Google Service Account Key for Push Notifications (FCM V1)**
   - **Upload** → selecione o JSON baixado

> ⚠️ Não commite o JSON da service account. O `.gitignore` já ignora `*-service-account*.json`.

---

## 3. Rebuild do app

Depois de colocar o `google-services.json`:

```bash
cd car-market
npx eas build --profile development --platform android
```

Ou build local:

```bash
npx expo prebuild --clean
npx expo run:android
```

---

## Referências

- [Expo – FCM Credentials](https://docs.expo.dev/push-notifications/fcm-credentials/)
- [Expo – Push Notifications Setup](https://docs.expo.dev/push-notifications/push-notifications-setup/)
