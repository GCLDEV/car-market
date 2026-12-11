# Car Market — Mobile

Marketplace de carros — app mobile cross-platform feito com **Expo + React Native**.
Projeto de portfólio: catálogo, filtros, detalhes, favoritos, chat em tempo real, notificações,
perfil e criação/edição de anúncios.

[![CI](https://github.com/GCLDEV/car-market/actions/workflows/ci.yml/badge.svg)](https://github.com/GCLDEV/car-market/actions/workflows/ci.yml)
[![Release APK](https://github.com/GCLDEV/car-market/actions/workflows/release.yml/badge.svg)](https://github.com/GCLDEV/car-market/actions/workflows/release.yml)

[![Baixar APK](https://img.shields.io/badge/APK-Baixar%20a%20última%20release-0DA6F2?style=for-the-badge&logo=android&logoColor=white)](https://github.com/GCLDEV/car-market/releases/latest)

> O link `/releases/latest` passa a funcionar depois da primeira release `v*`.

![Car Market — Interface do app](cover.png)

## Baixar e instalar o APK

1. Abra **[github.com/GCLDEV/car-market/releases/latest](https://github.com/GCLDEV/car-market/releases/latest)** no celular Android.
2. Baixe `car-market-vX.Y.Z.apk`.
3. Ao abrir, permita **“Instalar apps desconhecidos”** para o navegador/gerenciador de arquivos.
4. Se o **Play Protect** avisar que o app é desconhecido, toque em **“Instalar mesmo assim”**.
   O APK é assinado com uma chave própria de release; não vem da Play Store.
5. O app é universal (arm64-v8a + outras ABIs). Tamanho esperado: **~100–110 MB**.
   Uma build só `arm64-v8a` ficaria em ~35–45 MB, mas não roda em emuladores x86.

> Requer Android 7+ (API 24+). O app usa uma API pública de demonstração configurada no build.

### Conta de demonstração

O seed da API cria usuários com a senha padrão `Senha@123`:

| Papel     | E-mail             | Senha       |
| --------- | ------------------ | ----------- |
| Comprador | `joao@email.com`   | `Senha@123` |
| Vendedor  | `carlos@email.com` | `Senha@123` |

Dados fictícios, sem informações reais. Se o backend público for resetado, rode o seed da API.

## Stack

| Camada          | Tecnologia                                               |
| --------------- | -------------------------------------------------------- |
| Framework       | Expo SDK 58 + React 19 + Expo Router 58                  |
| UI              | React Native 0.88 + NativeWind (Tailwind) + Gluestack UI |
| Navegação       | Expo Router (file-based) + Drawer + Tabs                 |
| Estado servidor | TanStack Query                                           |
| Estado cliente  | Zustand                                                  |
| HTTP            | Axios                                                    |
| WebSocket       | Socket.io (chat em tempo real)                           |
| Formulários     | React Hook Form + Zod                                    |
| Animações       | React Native Reanimated + LegendApp Motion               |
| Teclado         | react-native-keyboard-controller                         |
| Push            | expo-notifications (Expo Push/FCM)                       |
| Upload          | Cloudinary (upload direto)                               |
| Testes          | Jest 30 + jest-expo + RNTL + MSW + Maestro               |
| Linguagem       | TypeScript (strict)                                      |

## Funcionalidades

- Auth com login, cadastro em 3 steps e onboarding
- Home com busca rápida, chips e recomendações
- Busca com filtros (marca, modelo, ano, preço, status)
- Detalhes com galeria, vídeo, favoritar, chat e compra
- Criar/editar anúncio com upload de imagens
- Favoritos persistidos
- Conversas e chat em tempo real (Socket.io)
- Notificações in-app e push
- Perfil, troca de tema e logout
- Drawer + tabs flutuantes

## Arquitetura (Feature-Sliced Design)

```
src/
├── app/            # Rotas finas do Expo Router (composição)
├── containers/     # Providers (Query, Socket, Push, hidratação)
├── features/       # auth, cars, home, favorites, messages,
│                   # notifications, onboarding, profile, seller, theme
└── shared/         # components, hooks, services, storage, theme, types, utils
```

Dependências fluem `app → containers → features → shared`. Regras de fronteira são verificadas
pelo ESLint; testes ficam colocados por slice (`X.test.tsx`) e em `__tests__/`.
Detalhes de testes e gate: [TESTING.md](TESTING.md).

## Rodar localmente

Pré-requisitos: **Node 22** (`.nvmrc`), **pnpm 10**, API do car-market rodando.

```bash
nvm use
pnpm install
cp .env.example .env   # ajuste as URLs da API
pnpm start
```

Para device físico, use ngrok/túnel e atualize `EXPO_PUBLIC_API_URL`/`EXPO_PUBLIC_WS_URL`.

### Variáveis de ambiente

| Variável                               | Obrigatória | Uso                             |
| -------------------------------------- | ----------- | ------------------------------- |
| `EXPO_PUBLIC_API_URL`                  | sim         | Base da API (`https://.../api`) |
| `EXPO_PUBLIC_WS_URL`                   | sim         | WebSocket sem `/api`            |
| `EXPO_PUBLIC_UPLOADS_BASE_URL`         | não         | Reescreve imagens locais/ngrok  |
| `EXPO_PUBLIC_CLOUDINARY_CLOUD_NAME`    | não         | Upload direto Cloudinary        |
| `EXPO_PUBLIC_CLOUDINARY_UPLOAD_PRESET` | não         | Preset unsigned                 |
| `EXPO_PUBLIC_EAS_PROJECT_ID`           | não         | Push via Expo                   |

## Testes e qualidade

```bash
pnpm lint
pnpm typecheck
pnpm test              # execução única (CI)
pnpm test:coverage
pnpm test:gate         # testes do gate de cobertura
pnpm check:all         # gate para arquivos alterados
pnpm test:e2e          # Maestro CLI (emulador/simulador)
```

No CI: lint, format, typecheck, testes com cobertura e gate de testes por arquivo alterado.
Hooks locais: `pre-commit` (ESLint + Prettier nos arquivos staged) e `pre-push`
(typecheck + gate + suíte completa).

## Build e release do APK

O APK é gerado no GitHub Actions com Gradle, sem conta Google/Play Store:

1. Bump em `app.json` (`expo.version` e `expo.android.versionCode`).
2. Commit e tag: `git tag v1.0.1 && git push origin v1.0.1`.
3. O workflow **Release APK** valida, builda, assina e publica a release com o APK anexado.

Configuração de keystore, secrets e versionamento: **[RELEASING.md](RELEASING.md)**.

## Estrutura de rotas

| Rota                             | Descrição                            |
| -------------------------------- | ------------------------------------ |
| `/`                              | Redireciona conforme onboarding/auth |
| `/onboarding`                    | Slides iniciais                      |
| `/(auth)/login`                  | Login                                |
| `/(auth)/register`               | Cadastro em 3 steps                  |
| `/(drawer)/(tabs)`               | Home                                 |
| `/(drawer)/(tabs)/favorites`     | Favoritos                            |
| `/(drawer)/(tabs)/conversations` | Conversas                            |
| `/(drawer)/(tabs)/profile`       | Perfil                               |
| `/(drawer)/notifications`        | Notificações                         |
| `/car/new`                       | Criar anúncio                        |
| `/car/[id]`                      | Detalhes                             |
| `/car/[id]/edit`                 | Editar anúncio                       |
| `/car/[id]/buy`                  | Finalizar compra                     |
| `/car/[id]/chat`                 | Chat                                 |
| `/car/[id]/video`                | Vídeo                                |

## Licença

Uso educacional/portfólio. Dados e imagens de demonstração são fictícios.
