# CI/CD - car-market

## Secrets obrigatórios

| Secret       | Descrição |
| ------------| --------- |
| `EXPO_TOKEN`| Token de acesso do Expo (Account settings → Access tokens) |

### Como criar o `EXPO_TOKEN`

1. Acesse [expo.dev/settings/access-tokens](https://expo.dev/settings/access-tokens)
2. **Create token**
3. Nome: `github-actions` (ou similar)
4. Permissões: **Read and write**
5. Copie o token e adicione em GitHub: **Settings** → **Secrets and variables** → **Actions** → **New repository secret** → `EXPO_TOKEN`

## Workflows

### `eas-build.yml`

- **Triggers:** Push em `main`/`develop` (apenas quando `car-market/**` muda) ou execução manual
- **Push:** Build Android com profile `development`
- **Manual:** Escolha plataforma (android/ios/all) e profile (development/preview/production)

### Executar manualmente

1. **Actions** → **EAS Build** → **Run workflow**
2. Selecione branch, platform e profile
3. **Run workflow**
