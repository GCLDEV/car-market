# Car Market

Marketplace de carros — app mobile cross-platform feito com Expo e React Native.

## Stack

| Camada | Tecnologia |
|--------|-----------|
| Framework | Expo SDK 54 + Expo Router 6 |
| UI | React Native + NativeWind (Tailwind) + Gluestack UI |
| Navegação | Expo Router (file-based routing) |
| Estado servidor | TanStack Query |
| Estado cliente | Zustand |
| HTTP | Axios |
| Formulários | React Hook Form + Zod |
| Animações | React Native Reanimated |
| Ícones | Lucide React Native |
| Linguagem | TypeScript (strict) |

## Arquitetura — Feature-Sliced Design (FSD)

```
src/
├── app/                    # Expo Router — rotas/telas (orquestração)
│   ├── _layout.tsx
│   ├── index.tsx
│   ├── onboarding.tsx
│   └── (auth)/
│       ├── login.tsx
│       └── register.tsx
│
├── features/               # Domínios de negócio
│   ├── auth/
│   │   ├── components/     # LoginScreen, RegisterScreen
│   │   ├── hooks/          # useLogin, useRegister
│   │   ├── schemas/        # Zod (loginSchema, registerSchema)
│   │   ├── services/       # authService (API calls)
│   │   ├── stores/         # authStore (Zustand)
│   │   └── types/
│   ├── cars/
│   ├── favorites/
│   └── profile/
│
├── shared/                 # Reutilizável entre features
│   ├── components/ui/      # Gluestack UI components
│   ├── hooks/              # useMaskedInput
│   ├── services/           # api.ts (Axios instance)
│   ├── types/              # ApiResponse, ApiError
│   └── utils/              # masks (phone, money, CPF, CNPJ, CEP)
│
└── containers/             # Wrappers (Providers, AuthGuard)
```

**Regra de import:**
```
app/ → features/, shared/
features/ → shared/ (nunca outra feature)
shared/ → não importa de cima
```

## Pré-requisitos

- Node.js >= 18
- Expo CLI (`npx expo`)
- Expo Go no celular (Android/iOS) ou emulador
- [car-market-api](../car-market-api) rodando na porta 3000

## Instalação

```bash
# Clonar e instalar dependências
cd car-market
yarn install

# Configurar variáveis de ambiente (opcional)
# Por padrão, a API aponta para http://localhost:3000/api
export EXPO_PUBLIC_API_URL=http://SEU_IP:3000/api
```

## Executando

```bash
# Modo local (mesma rede Wi-Fi)
npx expo start

# Modo tunnel (redes diferentes)
export NGROK_AUTHTOKEN=seu_token_aqui
npx expo start --tunnel

# Limpar cache se necessário
npx expo start --clear
```

## Telas implementadas

| Tela | Rota | Descrição |
|------|------|-----------|
| Onboarding | `/onboarding` | 3 slides com animações (swipe) |
| Login | `/(auth)/login` | Email + senha, validação Zod |
| Registro | `/(auth)/register` | 3 steps com progress bar |
| Home | `/` | Tela principal (placeholder) |

## Fluxo de navegação

```
index.tsx
  ├── sem onboarding? → /onboarding
  ├── sem auth?       → /(auth)/login ↔ /(auth)/register
  └── autenticado     → Home
```

## Utilitários de máscara

Máscaras em JavaScript puro, sem dependências:

```typescript
import { maskPhone, maskMoney, maskCPF, maskCNPJ, maskCEP, unmask } from '@/shared/utils/masks';

maskPhone('11999999999')   // (11) 99999-9999
maskMoney('123456')        // R$ 1.234,56
maskCPF('12345678900')     // 123.456.789-00
maskCNPJ('12345678000190') // 12.345.678/0001-90
maskCEP('01310100')        // 01310-100
unmask('(11) 99999-9999')  // 1199999999
```

## Scripts

| Comando | Descrição |
|---------|-----------|
| `yarn start` | Inicia o Expo dev server |
| `yarn android` | Abre no emulador Android |
| `yarn ios` | Abre no simulador iOS |
| `yarn web` | Abre no navegador |
| `yarn test` | Roda os testes |

## API

O app consome a **car-market-api** (NestJS):

| Método | Endpoint | Auth | Descrição |
|--------|----------|------|-----------|
| POST | `/api/auth/login` | Público | Login |
| POST | `/api/auth/register` | Público | Registro |
| GET | `/api/auth/me` | Bearer | Perfil |

Swagger disponível em `http://localhost:3000/docs`.
