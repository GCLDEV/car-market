# Car Market — Mobile

Marketplace de carros — app mobile cross-platform (Expo + React Native).

![Car Market — Interface do app](cover.png)

## Stack

| Camada | Tecnologia |
|--------|------------|
| Framework | Expo SDK 54 + Expo Router 6 |
| UI | React Native + NativeWind (Tailwind) + Gluestack UI |
| Navegação | Expo Router (file-based) + Drawer + Tabs |
| Estado servidor | TanStack Query |
| Estado cliente | Zustand |
| HTTP | Axios |
| WebSocket | Socket.io (chat em tempo real) |
| Formulários | React Hook Form + Zod |
| Animações | React Native Reanimated + LegendApp Motion |
| Teclado | react-native-keyboard-controller |
| Push notifications | expo-notifications (Expo Push) |
| Upload de imagens | Cloudinary (upload direto) |
| Linguagem | TypeScript (strict) |

---

## Funcionalidades

- **Auth** — Login, registro (3 steps), onboarding
- **Home** — Busca rápida, chips, links
- **Busca** — Filtros (marca, ano, preço, etc.), listagem de carros
- **Detalhes do carro** — Galeria, vídeo, info, chat
- **Criar/Editar anúncio** — Formulário com upload de imagens (Cloudinary)
- **Favoritos** — Lista de carros favoritados
- **Mensagens** — Lista de conversas + chat em tempo real
- **Chat** — Mensagens via WebSocket, indicador de digitação
- **Notificações in-app** — Centro de notificações
- **Push notifications** — Notificações remotas (Expo Push / FCM)
- **Perfil** — Editar dados, foto, telefone
- **Drawer** — Menu lateral com navegação

---

## Pré-requisitos

- Node.js >= 18
- pnpm
- [car-market-api](../car-market-api) rodando
- Para push: [Firebase configurado](PUSH_SETUP.md)

---

## Instalação

```bash
cd car-market
pnpm install
```

### Variáveis de ambiente

Crie `.env` na raiz do app:

```env
# API (use ngrok ou IP da máquina para dispositivo físico)
EXPO_PUBLIC_API_URL=https://SEU_IP_OU_NGROK/api
EXPO_PUBLIC_UPLOADS_BASE_URL=https://SEU_IP_OU_NGROK/api
EXPO_PUBLIC_WS_URL=https://SEU_IP_OU_NGROK

# Cloudinary (upload direto do app)
# Preset unsigned em: console.cloudinary.com → Settings → Upload
EXPO_PUBLIC_CLOUDINARY_CLOUD_NAME=seu_cloud_name
EXPO_PUBLIC_CLOUDINARY_UPLOAD_PRESET=seu_preset
```

---

## Executando

```bash
# Modo local (mesma rede Wi-Fi)
pnpm start

# Development build (push, features nativas)
npx expo start --dev-client --tunnel

# Limpar cache
npx expo start --clear
```

### Dispositivo físico

Use **ngrok** ou **túnel** do Expo para que o celular acesse a API na sua máquina:

```bash
# Exemplo com ngrok
ngrok http 3000
# Atualize EXPO_PUBLIC_* no .env com a URL do ngrok
```

---

## Telas / Rotas

| Rota | Descrição |
|------|-----------|
| `/` | Home (busca, chips) |
| `/onboarding` | 3 slides iniciais |
| `/(auth)/login` | Login |
| `/(auth)/register` | Registro (3 steps) |
| `/(drawer)/(tabs)/` | Tabs: Home, Busca, Favoritos, Mensagens, Perfil |
| `/(drawer)/(tabs)/search` | Busca com filtros |
| `/(drawer)/(tabs)/favorites` | Favoritos |
| `/(drawer)/(tabs)/conversations` | Lista de conversas |
| `/(drawer)/(tabs)/profile` | Perfil |
| `/(drawer)/notifications` | Centro de notificações |
| `/car/new` | Criar anúncio |
| `/car/[id]` | Detalhes do carro |
| `/car/[id]/edit` | Editar anúncio |
| `/car/[id]/buy` | Tela de compra (inicia chat) |
| `/car/[id]/chat` | Chat com vendedor |
| `/car/[id]/video` | Vídeo do carro |
| `/profile/edit` | Editar perfil |

---

## Estrutura (Feature-Sliced Design)

```
src/
├── app/                    # Rotas (Expo Router)
│   ├── (auth)/            # Login, Register
│   ├── (drawer)/          # Drawer + tabs
│   └── car/               # Detalhes, chat, edit, buy
├── features/
│   ├── auth/
│   ├── cars/
│   ├── favorites/
│   ├── home/
│   ├── messages/
│   ├── notifications/
│   ├── profile/
│   └── seller/
├── shared/                # UI, hooks, services, utils
└── containers/            # Providers (Push, Auth)
```

---

## Build (EAS)

### Development build (push, dev client)

```bash
npx eas build --profile development --platform android
```

### CI/CD (GitHub Actions)

- Push em `main` ou `develop` → build automático
- Manual: **Actions** → **EAS Build** → **Run workflow**
- Secret `EXPO_TOKEN` em: [expo.dev/settings/access-tokens](https://expo.dev/settings/access-tokens)

---

## Push Notifications

Requer [configuração do Firebase](PUSH_SETUP.md):

1. `google-services.json` na raiz
2. Chave FCM V1 no EAS (`eas credentials`)
3. Rebuild do app

---

## Scripts

| Comando | Descrição |
|---------|-----------|
| `pnpm start` | Inicia Expo |
| `pnpm android` | Abre no Android |
| `pnpm ios` | Abre no iOS |
| `pnpm web` | Abre no navegador |
| `pnpm test` | Testes |

---

## API consumida

O app usa a **car-market-api** (NestJS). Endpoints principais:

| Área | Endpoints |
|------|-----------|
| Auth | `/api/auth/login`, `/api/auth/register`, `/api/auth/me` |
| Cars | `/api/cars` (CRUD, listagem, filtros) |
| Favorites | `/api/favorites` |
| Messages | `/api/messages` + WebSocket |
| Notifications | `/api/notifications` |
| Push | `/api/push/register` |
| Upload | `/api/upload/image` |

Swagger: `http://localhost:3000/docs`
