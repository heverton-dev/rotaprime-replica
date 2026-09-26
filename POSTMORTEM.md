# POSTMORTEM — blindagem AIDD (26/09/2026)

Cada prevenção verificável tem teste em `tests/gate-seguranca.test.ts` e roda no hook e no CI.

## 1. `.env` com segredos versionado
- **Causa:** o export do Lovable não ignorava `.env`; chaves Supabase e senhas de 7 contas foram para o GitHub.
- **Fix:** `.env` fora do índice e no `.gitignore`; `.env.example` com placeholders.
- **Prevenção:** gate R1/R2 (teste "R1: reprova .env versionado").
- **Pendente (manual):** as senhas continuam no histórico — trocar todas. Histórico não é reescrito (quebraria o Lovable).
- **Arquivos:** `.gitignore`, `.env.example`.

## 2. Contas criadas por migration com senha em texto
- **Causa:** migrations de seed (`supabase/…174826`, `drizzle/0002`, `drizzle/0005`) gravam e-mail e senha em claro.
- **Fix:** as 3 ficam numa lista de legado (já aplicadas); qualquer migration nova com `crypt(`/`encrypted_password` reprova.
- **Prevenção:** gate R4 (teste "R4: reprova migration nova criando conta com senha").
- **Arquivos:** `scripts/validar-seguranca.mjs`.

## 3. Nada impedia commit quebrado
- **Causa:** sem testes, sem typecheck no `package.json`, sem hook, sem CI.
- **Fix:** Vitest, `npm run verificar`, `.githooks/pre-commit`, `.github/workflows/ci.yml`.
- **Prevenção:** hook testado — commit com teste vermelho foi bloqueado.
- **Arquivos:** `package.json`, `vitest.config.ts`, `.githooks/pre-commit`, `.github/workflows/ci.yml`.

## 4. Instalação quebra fora do Lovable
- **Causa:** `bun.lock` resolve 103 pacotes num registry privado do Lovable (HTTP 403 fora dele).
- **Fix:** `package-lock.json` versionado; CI e setup local usam `npm ci`.
- **Prevenção:** o CI roda `npm ci` a cada push.
- **Arquivos:** `package-lock.json`, `README.md`.

## 5. Teste do gate sujava o repo real quando rodava no pre-commit
- **Causa:** o git exporta `GIT_DIR`/`GIT_INDEX_FILE` para o hook; o `git init/add` do repo temporário do teste herdou e escreveu no índice da worktree e gravou `core.bare=true` no `.git/config`.
- **Fix:** o teste remove toda variável `GIT_*` antes de chamar o git.
- **Prevenção:** após cada commit, `git config core.bare` = `false` e `git status` limpo (verificado na própria blindagem).
- **Arquivos:** `tests/gate-seguranca.test.ts`.

## Regras que o gate também protege (já estavam certas)
- R3 service role só em `*.server.ts`; R5 RLS em toda tabela; R6 endpoint público sem acesso ao banco.
