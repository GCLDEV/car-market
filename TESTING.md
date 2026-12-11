# Testes — car-market

Estratégia de testes do app React Native/Expo seguindo o Feature-Sliced Design do projeto.
Testes unitários e de componente ficam **colocados ao lado do código**; testes de rota ficam em
`src/__tests__/routes/` (fora de `src/app/`, para o Expo Router não tratá-los como rotas).

## Comandos

```bash
pnpm install

pnpm test            # execução única (CI), sem watch
pnpm test:watch      # desenvolvimento
pnpm test:coverage   # cobertura + thresholds
pnpm test:gate       # testes unitários do próprio gate
pnpm typecheck       # tsc --noEmit
pnpm lint            # ESLint (inclui regras de fronteira FSD)
pnpm test:e2e        # Maestro (requer emulador/simulador + API)

pnpm check:all       # gate: testes dos arquivos alterados + cobertura
pnpm check:tests     # só Verificação 1
pnpm check:coverage-changed # só Verificação 2
```

## Estrutura

```
src/
  features/<feature>/
    components/*.test.tsx        # componente isolado
    hooks/*.test.tsx             # hooks (renderHook)
    services/*.test.ts           # API com MSW
    schemas/*.test.ts            # zod
    stores/*.test.ts             # zustand + persistência
    __tests__/handlers.ts        # handlers MSW da feature
    __tests__/*.test.tsx         # integração de fluxo da feature
  __tests__/routes/              # renderRouter (Expo Router)
  containers/*.test.tsx          # providers
  shared/**/*.test.*             # base compartilhada
test-utils/
  setup.ts                       # mocks globais + ciclo de vida do MSW
  render.tsx                     # renderWithProviders (QueryClient + gluestack)
  factories.ts                   # builders de dados realistas
  resetStores.ts                 # reset de todas as stores + storage
  server.ts                      # MSW agregando handlers por feature
  routerMock.ts                  # router/navigation controláveis
  socketMock.ts                  # socket.io-client controlável
```

## Infraestrutura

- **Preset**: `jest-expo` com `react-native-reanimated/jest/resolver.js`.
- **Aliases**: `@/*` → `src/*`, `@test-utils/*` → `test-utils/*`, espelhando `tsconfig.json`.
- **Babel**: em `NODE_ENV=test`, o plugin do NativeWind e o worklets são removidos, e
  `dynamic-import-node` transforma os `import()` usados pelo interceptor 401.
- **Axios**: nos testes o módulo é mapeado para o build Node (`dist/node/axios.cjs`) para que o
  adapter HTTP seja interceptado pelo MSW. Em produção continua usando o build React Native.
- **MSW**: usamos `msw/node` no Jest. O MSW 3 removeu `msw/native`; `msw/node` é o ambiente
  correto para o processo Node do Jest. Os handlers ficam por feature e são agregados em
  `test-utils/server.ts`; testes sobrescrevem com `server.use(...)`.
- **Mocks globais**: Expo SecureStore/Notifications/Device/Constants/ImagePicker/FileSystem/
  Linking/WebBrowser, AsyncStorage (mock oficial), Reanimated, keyboard-controller, safe-area,
  react-native-svg, socket.io-client.
- **Determinismo**: sem rede real, `retry: false` no QueryClient de teste, stores e storage
  resetados entre testes, router e socket mockados e limpos no `afterEach`.
- **RNTL 14**: `render`, `renderHook` e `fireEvent` são assíncronos — sempre use `await`.

## Como escrever um teste

```tsx
import { fireEvent, screen } from '@testing-library/react-native';
import { renderWithProviders } from '@test-utils/render';
import { resetAllStores } from '@test-utils/resetStores';
import { buildCar } from '@test-utils/factories';

describe('MeuComponente', () => {
  beforeEach(async () => {
    await resetAllStores();
  });

  it('faz algo visível ao usuário', async () => {
    await renderWithProviders(<MeuComponente car={buildCar()} />);

    await fireEvent.press(screen.getByLabelText('Ação'));

    expect(screen.getByText('Resultado')).toBeOnTheScreen();
  });
});
```

Regras:

1. Arrange–Act–Assert, um comportamento por teste, nome descritivo em português.
2. Prefira `getByRole`, `getByLabelText` e `getByText`; `testID` só quando necessário.
3. Não teste implementação interna; teste o que o usuário vê/faz.
4. Para fluxo completo: MSW + `renderWithProviders` + asserts na UI.
5. Para feature isolada, mocke apenas `shared`/rede — não importe outra feature.

## Fronteiras FSD

O ESLint (`eslint.config.js`) emite **warnings** (não erros) para violações já existentes:

- `shared` não deve importar de `features`/`containers`/`app`.
- Uma feature não deve importar de outra feature.

Violações atuais conhecidas estão listadas abaixo (débito arquitetural, não corrigido nesta
entrega para não alterar runtime em massa).

## Rotas

`src/__tests__/routes/navigation.test.tsx` usa `renderRouter` do
`expo-router/testing-library` com um `Wrapper` de `QueryClientProvider` + gluestack.
Cobre onboarding, login obrigatório, tabs autenticadas, perfil, notificações e redirect da
aba de busca. `jest.unmock('expo-router')` é usado nesse arquivo para restaurar o router real.

## E2E (Maestro CLI)

Maestro CLI é open source e gratuito (sem Maestro Cloud).

Pré-requisitos:

```bash
# 1. API mock/staging no ar (variáveis do .env apontando para ela)
pnpm expo start            # Metro

# 2. Emulador Android ou simulador iOS aberto com o app instalado
#    (Expo Go ou dev client)

# 3. Maestro instalado
curl -Ls "https://get.maestro.mobile.dev" | bash
```

Rodar:

```bash
# Android
maestro test .maestro --env EMAIL=... --env PASSWORD=...

# iOS (appId igual no app.json)
maestro test .maestro --env EMAIL=... --env PASSWORD=...

# Um fluxo específico
maestro test .maestro/auth-login.yaml --env EMAIL=... --env PASSWORD=...
```

Fluxos em `.maestro/`: onboarding, login, cadastro, busca/filtros, detalhe do carro,
favoritar, criar anúncio (vendedor), mensagens, notificações, perfil/tema e logout.
`subflows/login.yaml` é reutilizado. As credenciais vêm de `EMAIL`, `PASSWORD`,
`SELLER_EMAIL` e `SELLER_PASSWORD`.

Para apontar para API mock/staging, defina `EXPO_PUBLIC_API_URL` (e `EXPO_PUBLIC_WS_URL`) antes
de iniciar o Metro. O app lê as variáveis em tempo de bundle.

### testIDs/labels adicionados para E2E

- `login-email`, `login-password`, `login-submit`, `login-go-register`
- `register-name`, `register-email`, `register-password`, `register-confirm-password`,
  `register-phone`, `register-continue`, `register-submit`, `register-go-login`, `register-back`
- `onboarding-skip`, `onboarding-next`
- `home-search`, `home-filter`, `search-query`, `search-filter`, `close-filters`
- `new-car-fab`, `logout-button`
- Accessible labels: `Abrir anúncio …`, `Adicionar/Remover dos favoritos`,
  `Abrir filtros`, `Enviar mensagem`, `Abrir menu`, `Voltar`, `Abrir notificação …`,
  `Ativar tema claro/escuro`.

## Gate de testes (código novo/alterado)

Implementado por:

- `scripts/check-tests.mjs` — Verificação 1 (existência de teste).
- `scripts/check-coverage-changed.mjs` — Verificação 2 (cobertura das linhas alteradas).
- `scripts/lib/test-policy.mjs` — funções puras compartilhadas (globs, diff, lcov).
- `test-policy.json` — include/exclude e thresholds versionados.
- `.husky/pre-push` — `pnpm typecheck && pnpm check:all`.

### Base de comparação

| Contexto                 | Base                                                                     |
| ------------------------ | ------------------------------------------------------------------------ |
| PR no CI                 | `origin/$GITHUB_BASE_REF`, via `merge-base`                              |
| Push na `main`           | SHA `before` do evento do GitHub; fallback `HEAD^`                       |
| `pre-push` / local       | `@{upstream}`; fallback `origin/main`, `origin/master`, `main`, `master` |
| Branch nova sem upstream | `origin/main` (ou fallback acima)                                        |
| Primeiro commit          | empty tree do Git (tudo vira arquivo novo)                               |

O hook usa os commits já criados. Para checar alterações ainda não commitadas:

```bash
pnpm check:tests -- --worktree
pnpm check:coverage-changed -- --worktree
# ou os dois:
pnpm check:all:worktree
# contra uma base específica:
pnpm check:tests -- --base=origin/develop --worktree
pnpm check:coverage-changed -- --base=origin/develop --worktree
```

### Verificação 1 — existência de teste

Alvos: `src/**/*.{ts,tsx}` com status **A** ou **M** que casem com `include` e não casem com `exclude`.

- **Novo (A)**: o teste esperado (`Foo.test.tsx` vizinho ou em `__tests__/`) precisa ter sido adicionado/alterado no mesmo diff.
- **Modificado (M)**: basta existir teste esperado ou um teste que importe o arquivo (`jest --listTests --findRelatedTests`).
- Deletados, renomes e mudanças apenas de whitespace são ignorados.
- Sem teste → exit 1 com o caminho exato a criar.

### Verificação 2 — cobertura por linha alterada

Roda apenas os testes relacionados (`jest --findRelatedTests`), com `--coverage` e `--collectCoverageFrom` restrito aos arquivos alterados. O relatório `lcov` é cruzado com os hunks `git diff -U0`, então **só contam as linhas realmente alteradas**.

Por que não cobertura por arquivo: um arquivo legado com 40% de cobertura seria bloqueado mesmo quando a mudança adiciona 3 linhas 100% testadas. Cobertura por linha alterada mede a mudança, não a dívida antiga. Métricas: `lines`, `statements` (proxy), `branches` e `functions` definidas na linha alterada; métrica sem linhas alteradas conta como 100%.

Thresholds em `test-policy.json` (80% lines/functions/statements, 70% branches). Relatório: `coverage/changed-coverage-summary.md`, publicado como artifact e no `GITHUB_STEP_SUMMARY`.

### Política (`test-policy.json`)

```json
{
  "include": [
    "src/features/**/*.{ts,tsx}",
    "src/shared/**/*.{ts,tsx}",
    "src/containers/**/*.{ts,tsx}"
  ],
  "exclude": [
    { "glob": "src/**/types/**", "reason": "tipos sem runtime" },
    { "glob": "src/app/**", "reason": "rotas finas" }
  ],
  "thresholds": { "lines": 80, "functions": 80, "statements": 80, "branches": 70 },
  "testSuffixes": [".test.ts", ".test.tsx", ".spec.ts", ".spec.tsx"]
}
```

Cada exclusão tem `reason`. Não existe bypass por mensagem de commit, label ou variável de ambiente. Para isentar algo, altere `exclude` com justificativa e o PR fica revisável. `src/shared/components/ui/**` é excluído por ser código gerado do gluestack-ui.

Política para mudanças sem lógica: whitespace-only é ignorado (`git diff -w`); mudanças apenas de import/formatação que não sejam whitespace continuam sujeitas ao gate — não há como provar ausência de mudança semântica de forma barata.

### Casos de borda

- Branch nova sem upstream → fallback `origin/main` e depois refs locais.
- Primeiro commit sem `HEAD^` → empty tree.
- Merge commits → comparação via merge-base (PR) ou SHA do evento (push).
- Só deleções/renomes → passa sem ruído.
- Caminhos com espaço/acentos → `git diff -z` e `spawnSync` com array de argumentos, sem shell.
- Windows/Linux → Node nativo, `path.relative`, sem comandos shell no gate.
- Só testes/docs/configs → zero alvos e exit 0.

### Exemplos reais de saída

(a) arquivo novo sem teste:

```text
❌ Gate de testes falhou:

- src/features/cars/lib/gateDemo.ts
  Arquivo novo sem teste no mesmo diff.
  Crie src/features/cars/lib/gateDemo.test.ts (ou um teste que importe este arquivo).
```

(b) teste importa o arquivo mas não executa a linha alterada:

```text
- src/features/cars/lib/gateDemo.ts [lines] 0% (0/1); mínimo 80%
- src/features/cars/lib/gateDemo.ts [functions] 0% (0/1); mínimo 80%
```

(c) teste executando a linha alterada:

```text
✅ Cobertura das linhas alteradas dentro dos limites (1 arquivo(s)).
| `src/features/cars/lib/gateDemo.ts` | 4 | 100% | 100% | 100% | 100% |
```

Testes do gate: `pnpm test:gate` (16 casos com `node:test`, sem dependências).

### Marcar como required check

1. Suba um PR que dispare `Quality / Test policy (changed files)`.
2. GitHub → Settings → Branches → Branch protection rules → `main`.
3. Em “Require status checks to pass before merging”, selecione `Test policy (changed files)` (e os demais jobs de qualidade).
4. Salve. O merge fica bloqueado se o job não passar; `--no-verify` local não afeta o CI.

## CI

`.github/workflows/ci.yml` roda em PR/push na `main`: jobs paralelos de lint/format,
typecheck, testes com cobertura (artifact `coverage`) e `Test policy (changed files)`, com
`fetch-depth: 0`, `pnpm check:all`, artifact `changed-coverage` e resumo no
`GITHUB_STEP_SUMMARY`. O release de APK fica em `.github/workflows/release.yml`.
E2E é local com a CLI gratuita do Maestro (`pnpm test:e2e`); nenhum serviço pago é usado no CI.

## Bugs e violações encontrados

### Bugs reais (testes `it.failing` documentam)

1. `BuyScreen` e `CarDetailScreen` checam `isLoading || !car` **antes** de `isError`; com erro
   de rede o usuário vê o spinner para sempre, nunca o estado de erro.
2. `api.ts` faz logout em 401, mas o `router.replace` é chamado via `import('expo-router')`
   dentro do interceptor; em testes o router imperativo não está montado. O logout funciona,
   a navegação é engolida pelo `catch`. Em runtime pode falhar se o 401 ocorrer antes do
   primeiro render.

### Violações de arquitetura (lint `no-restricted-imports`)

- `shared/services/api.ts` e `shared/services/uploadService.ts` importam `features/auth`.
- `shared/components/ThemeToggleButton.tsx` importa `features/theme`.
- `shared/components/AppSidebar.tsx` importa `features/auth`.
- `features/cars/CarCard` importa `features/favorites`.
- `features/favorites/*` importam `features/cars`.
- `features/home`, `features/seller` importam `features/cars`, `messages` e `auth`.
- `features/messages/ChatScreen` importa `features/auth` e `cars`.
- `features/profile/*` importam `auth`.

Sugestão de correção futura: mover sessão (`useSession`) e tipos de domínio (`Car`, `User`)
para `shared`; features compostas (`home`, `seller`) viram `containers` ou recebem
componentes por composição.

## Mudanças em código de produção

- `testID`/`accessibilityLabel` adicionados (listados acima).
- `RefreshControl.onRefresh` passou a envolver `refetch()` em callback `void` (correção de tipo
  do React Native 0.88, sem mudança de comportamento).
- `onPress={handleSubmit(onSubmit)}` → `onPress={() => handleSubmit(onSubmit)()}` (correção de
  tipo, comportamento equivalente).
- `ViewToken` → `ListViewToken` e `size="2xs"` → `"xs"` (tipos válidos no RN 0.88).
- `ChatScreen` usa `ScrollViewInstance` no ref.
- `@ts-nocheck` em 4 arquivos gerados do gluestack-ui (`table`, `bottomsheet`, `avatar`,
  `image`) por incompatibilidade de tipos com RN 0.88; runtime inalterado.
- `babel.config.js` remove plugins NativeWind/worklets apenas em `NODE_ENV=test`.

## Cobertura atual

```
Statements 78.16% | Branches 67.83% | Functions 67.74% | Lines 80.08%
```

Thresholds globais: 65/55/60/65. `shared/utils` e schemas exigem 85–90%; stores 80%.
O que ficou fora: telas puramente visuais (`BuyScreen` além do fluxo, `CarVideoScreen`,
`EditProfileHeader`), componentes gerados do gluestack-ui e fluxos que dependem de
`Select`/portal nativo (criação de anúncio é coberta por `CreateCarForm` + service; o
preenchimento do Select fica no E2E).
