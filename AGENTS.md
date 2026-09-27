<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.
<!-- LOVABLE:END -->

# AGENTS.md — Prime Router

Leia `SPEC.md` primeiro (fonte funcional). UI e textos em português de Portugal.

## Regras técnicas
- Stack TanStack Start + Lovable Cloud; lógica interna via `createServerFn`, endpoints externos só em `src/routes/api/public/*` — padrão do template.
- `src/lib/studio.ts` é a fonte única de rotas, tabelas, eventos e tokens do Studio — evita divergência entre OpenAPI, MCP e docs; atualize-o ao mudar páginas, tabelas ou eventos.
- Papéis só em `user_roles` com `has_role`/`is_gestor` — evita escalada de privilégios.
- Sem registo público nem login social; acessos criados pela administração — requisito do cliente.
- Mapas Leaflet/OSM carregados só no cliente — Leaflet quebra no SSR.
- Escritas do estafeta passam por `src/lib/offline.ts` — garante offline-first.
- Endpoint MCP é só leitura e sem dados pessoais — é público.
- Elementos visuais comuns (KPIs, estados, campos, secções, formatadores pt-PT) vivem em `src/shared` e importam-se de `@/shared` — evita retrabalho e mantém consistência.
- Cores só por tokens semânticos em `src/styles.css` — mantém tema e modo escuro.
- Classificação de ocorrências por IA só no servidor (`src/lib/ocorrencias.functions.ts`, `/v1/responses`, streaming) — a chave nunca vai ao cliente.
- Posição dos estafetas em `courier_locations` (uma linha por estafeta, realtime) — o mapa ao vivo lê só a última posição.
- Fotografias de perfil são JPEGs quadrados otimizados e guardados em `profiles.avatar_url` sob RLS — mantém os marcadores privados e evita dependências de URLs temporários.
- Relatórios PDF são gerados no navegador com jsPDF a partir dos filtros ativos e abertos sempre com `abrirPdf` (`@/shared`), que mostra a janela de impressão do sistema (pré-visualizar, imprimir ou guardar em PDF); não há botões "Imprimir" separados nem `window.print()` — evita expor dados num serviço externo e mantém um único comportamento de exportação.
- Menu lateral da empresa definido em `src/lib/navegacao.ts` (grupos Operação → Equipa e frota → Financeiro → Sistema, contadores, atalhos) — uma única fonte alimenta a barra lateral, a gaveta móvel e a pesquisa rápida Ctrl+K; ao criar uma página de gestão, acrescente-a aí.
- Tema claro/escuro por `src/lib/tema.ts` (classe `dark`/`light` na raiz + script inline no `__root`) — evita piscar e respeita a preferência do SO por omissão.
