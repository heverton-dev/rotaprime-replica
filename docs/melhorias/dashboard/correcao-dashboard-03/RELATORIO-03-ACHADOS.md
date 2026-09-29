# Relatório 03 — Achados (erros, bugs, falhas, gaps) · `dashboard`

> Rota: `dashboard` · Slug: `dashboard` · Ciclo: 03 · Commit: `e84259d` · Data: 2026-09-29
> Guarda: `python gates/G_MELHORIA_ROTA.py --rota dashboard` (exit 0 = aprovado)

## Escopo auditado

- `src/routes/_authenticated/dashboard.tsx`
- `src/routes/_authenticated/route.tsx`

Contexto determinístico completo: [CONTEXTO.md](../CONTEXTO.md) · Ciclo anterior: [RELATORIO-02-CORRECOES.md](../correcao-dashboard-02/RELATORIO-02-CORRECOES.md)

## Resumo

<!-- Bloco gerado. Não editar à mão: python scripts/melhoria/app_melhoria.py resumo dashboard -->
<!-- RESUMO:INICIO -->

**Total:** 1

| Tipo | Erro | Bug | Falha | Gap |
|---|---|---|---|---|
| Qtd | 0 | 0 | 0 | 1 |

| Severidade | Crítica | Alta | Média | Baixa |
|---|---|---|---|---|
| Qtd | 0 | 0 | 0 | 1 |

| ID | Título | Tipo | Severidade |
|---|---|---|---|
| A-001 | Lista de rotas sem indicação de atalho de teclado para navegação rápida | Gap | Baixa |

<!-- RESUMO:FIM -->

## Achados

<!--
CONTRATO (validado pelo guarda — comentários HTML são ignorados):
  - Cabeçalho: "### A-NNN · Título curto"  (sequência A-001, A-002, ... sem buracos)
  - Tipo:        Erro | Bug | Falha | Gap
  - Severidade:  Crítica | Alta | Média | Baixa
  - Onde:        uma ou mais refs entre crases: `caminho`, `caminho:L` ou `caminho:L1-L2`
                 (caminho relativo à raiz do repo; arquivo/diretório precisa existir; linha dentro do arquivo)
  - Evidência:   OBRIGATÓRIA para Erro/Bug/Falha. Trecho literal entre crases que existe a ±3 linhas
                 de algum `arquivo:linha` do campo Onde. Opcional para Gap (se presente, também é verificada).
  - O que é:     descrição objetiva do defeito e do impacto (≥ 30 caracteres).
  - Plano de ação: passos numerados; um deles começa com "Verificar:" (como provar que foi corrigido).
  - Regressão:   (opcional, ciclos 02+) `NN/A-NNN` do ciclo anterior que voltou a falhar. Dispara novo ciclo.
  - Ciclos 02+ só geram correção se houver Crítica/Alta ou Regressão; senão o loop encerra.

EXEMPLO:

### A-001 · Mutação de custo sem tratamento de erro
- **Tipo:** Bug
- **Severidade:** Alta
- **Onde:** `src/routes/_authenticated/custos.tsx:120`
- **Evidência:** `await supabase.from("expenses").update(patch)`
- **O que é:** O retorno `error` do Supabase é ignorado; falhas de RLS aparecem ao usuário como sucesso e a lista fica inconsistente.
- **Plano de ação:**
  1. Desestruturar `{ error }` e lançar quando presente para acionar `onError` da mutation.
  2. Exibir `toast.error` com a mensagem mapeada.
  3. Verificar: teste em `tests/` simulando erro de RLS e asserindo que o toast de erro é disparado.
-->

### A-001 · Lista de rotas sem indicação de atalho de teclado para navegação rápida
- **Tipo:** Gap
- **Severidade:** Baixa
- **Onde:** `src/components/dashboard/PainelListaRotas.tsx:29`
- **Evidência:** `<h3 className="text-base font-semibold text-foreground">{rotuloRotas}</h3>`
- **O que é:** A listagem de rotas não possui indicação visual de atalho de teclado (hotkey) para alternar rapidamente entre as páginas de paginação no desktop.
- **Plano de ação:**
  1. Documentar ou adicionar suporte a navegação rápida via setas ou atalho de teclado caso o operador utilize desktop exclusivamente com teclado.
  2. Verificar: inspecionar o componente e validar acessibilidade WCAG 2.1 AA sem erros impeditivos.
