# Relatório {{NN}} — Achados (erros, bugs, falhas, gaps) · `{{ROTA}}`

> Rota: `{{ROTA}}` · Slug: `{{SLUG}}` · Ciclo: {{NN}} · Commit: `{{COMMIT}}` · Data: {{DATA}}
> Guarda: `python gates/G_MELHORIA_ROTA.py --rota {{SLUG}}` (exit 0 = aprovado)

## Escopo auditado

{{ARQUIVOS}}

Contexto determinístico completo: [CONTEXTO.md](../CONTEXTO.md){{ANTERIOR}}

## Resumo

<!-- Bloco gerado. Não editar à mão: python scripts/melhoria/app_melhoria.py resumo {{SLUG}} -->
<!-- RESUMO:INICIO -->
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

### A-001 · <preencher>
- **Tipo:** <preencher>
- **Severidade:** <preencher>
- **Onde:** <preencher>
- **Evidência:** <preencher>
- **O que é:** <preencher>
- **Plano de ação:**
  1. <preencher>
  2. Verificar: <preencher>
