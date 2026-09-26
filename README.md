# Rotaprime Replica

PRECISO QUE CLONE O PROJETO COMO ESTÁ
https://github.com/heverton-dev/rotaprime

This project was built with [Lovable](https://lovable.dev).

## Build with Lovable

Continue developing this project in the [Lovable editor](https://lovable.dev/projects/562319a8-7c7d-4e81-96d0-21f5633c077f).

- **Ship faster**: describe what you want to build and Lovable handles the code.
- **Stay in sync**: every change made in Lovable is committed straight to this repository.
- **Full ownership**: this code is yours. Push to `main` on GitHub and your changes sync back into Lovable, ready for your next prompt.

## Development

Prefer working locally? You need Node.js and npm — [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating).

```sh
git clone <this-repository-url>
cd <repository-name>
npm i
npm run dev
```

## Engenharia (blindagem AIDD)

Setup local:

```sh
cp .env.example .env      # preencha com os valores do Lovable Cloud
npm ci                    # use npm: o bun.lock aponta para o registry privado do Lovable
npm run hooks:instalar    # uma vez: ativa o pre-commit que bloqueia commit vermelho
```

| Comando | O que faz |
| --- | --- |
| `npm run verificar` | gate de segurança + typecheck + lint + testes + build (o mesmo do hook e do CI) |
| `npm run gate:seguranca` | regras R1–R6: `.env` fora do git, service role só no servidor, migration sem senha, RLS em toda tabela, endpoint público sem banco |
| `npm test` | Vitest (`tests/`) |

- Contas de acesso se criam pela administração da app, nunca em migration.
- Problemas já corrigidos e o teste que impede a volta de cada um: `POSTMORTEM.md`.
