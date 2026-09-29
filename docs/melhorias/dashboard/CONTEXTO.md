# Contexto determinístico — `dashboard`

> Gerado por `scripts/melhoria/app_melhoria.py` · Commit `e84259d` · Slug `dashboard`
> Sinais são **pistas**, não achados. Todo achado precisa ser confirmado lendo o código.

## Arquivos

| Arquivo | Papel | Nível | LOC | Varrido |
|---|---|---|---|---|
| `src/components/AdminShell.tsx` | dependencia | 1 | 719 ⚠ | sim |
| `src/components/dashboard/DashboardEstados.tsx` | dependencia | 1 | 52 | sim |
| `src/components/dashboard/IncidentesTicker.tsx` | dependencia | 1 | 88 | sim |
| `src/components/dashboard/PainelAlertaErro.tsx` | dependencia | 1 | 40 | sim |
| `src/components/dashboard/PainelBarraFiltros.tsx` | dependencia | 1 | 108 | sim |
| `src/components/dashboard/PainelFinanceiro.tsx` | dependencia | 1 | 51 | sim |
| `src/components/dashboard/PainelKpisProducao.tsx` | dependencia | 1 | 40 | sim |
| `src/components/dashboard/PainelListaRotas.tsx` | dependencia | 1 | 87 | sim |
| `src/components/dashboard/PainelSla.tsx` | dependencia | 1 | 81 | sim |
| `src/components/dashboard/usePainelFiltros.ts` | dependencia | 1 | 216 | sim |
| `src/components/ui/button.tsx` | dependencia | 2 | 49 | não |
| `src/components/ui/card.tsx` | dependencia | 2 | 55 | não |
| `src/components/ui/command.tsx` | dependencia | 2 | 143 | não |
| `src/components/ui/dialog.tsx` | dependencia | 2 | 104 | não |
| `src/components/ui/tooltip.tsx` | dependencia | 2 | 32 | não |
| `src/integrations/supabase/client.ts` | dependencia | 1 | 82 | sim |
| `src/integrations/supabase/previewAuthStorage.ts` | dependencia | 2 | 93 | sim |
| `src/integrations/supabase/types.ts` | dependencia | 2 | 944 | não |
| `src/lib/auth.tsx` | dependencia | 1 | 106 | sim |
| `src/lib/domain.ts` | dependencia | 1 | 115 | sim |
| `src/lib/navegacao.ts` | dependencia | 2 | 222 | sim |
| `src/lib/painel.ts` | dependencia | 1 | 448 ⚠ | sim |
| `src/lib/pwa.ts` | dependencia | 2 | 80 | sim |
| `src/lib/tema.ts` | dependencia | 2 | 69 | sim |
| `src/lib/utils.ts` | dependencia | 2 | 6 | sim |
| `src/routes/_authenticated/dashboard.tsx` | primario | 0 | 388 | sim |
| `src/routes/_authenticated/route.tsx` | layout | 0 | 27 | sim |
| `src/shared/format.ts` | dependencia | 2 | 25 | sim |
| `src/shared/hooks/usePaginacao.ts` | dependencia | 2 | 44 | sim |
| `src/shared/hooks/useVersaoTema.ts` | dependencia | 2 | 25 | sim |
| `src/shared/imagem.ts` | dependencia | 2 | 69 | sim |
| `src/shared/index.ts` | dependencia | 1 | 45 | sim |
| `src/shared/pdf.ts` | dependencia | 2 | 527 ⚠ | sim |
| `src/shared/tones.ts` | dependencia | 2 | 54 | sim |
| `src/shared/ui/AcoesCabecalho.tsx` | dependencia | 2 | 167 | sim |
| `src/shared/ui/AnimatedNumber.tsx` | dependencia | 2 | 35 | sim |
| `src/shared/ui/BotaoExportarPdf.tsx` | dependencia | 2 | 61 | sim |
| `src/shared/ui/CampoData.tsx` | dependencia | 2 | 136 | sim |
| `src/shared/ui/DataField.tsx` | dependencia | 2 | 31 | sim |
| `src/shared/ui/DataTable.tsx` | dependencia | 2 | 137 | sim |
| `src/shared/ui/FilterBar.tsx` | dependencia | 2 | 322 | sim |
| `src/shared/ui/FormField.tsx` | dependencia | 2 | 52 | sim |
| `src/shared/ui/FotoInput.tsx` | dependencia | 2 | 113 | sim |
| `src/shared/ui/IconButton.tsx` | dependencia | 2 | 67 | sim |
| `src/shared/ui/KpiStrip.tsx` | dependencia | 2 | 89 | sim |
| `src/shared/ui/Logo.tsx` | dependencia | 2 | 105 | sim |
| `src/shared/ui/MobileFilterPills.tsx` | dependencia | 2 | 75 | sim |
| `src/shared/ui/MobilePagedCardList.tsx` | dependencia | 2 | 108 | sim |
| `src/shared/ui/Modal.tsx` | dependencia | 2 | 199 | sim |
| `src/shared/ui/PageHeader.tsx` | dependencia | 2 | 42 | sim |
| `src/shared/ui/PagedList.tsx` | dependencia | 2 | 58 | sim |
| `src/shared/ui/Paginacao.tsx` | dependencia | 2 | 89 | sim |
| `src/shared/ui/SearchInput.tsx` | dependencia | 2 | 48 | sim |
| `src/shared/ui/Section.tsx` | dependencia | 2 | 47 | sim |
| `src/shared/ui/SegmentedTabs.tsx` | dependencia | 2 | 127 | sim |
| `src/shared/ui/Skeletons.tsx` | dependencia | 2 | 47 | sim |
| `src/shared/ui/StatusBadge.tsx` | dependencia | 2 | 25 | sim |
| `src/shared/ui/SuccessCheck.tsx` | dependencia | 2 | 33 | sim |
| `src/shared/ui/contextoMovel.ts` | dependencia | 2 | 11 | sim |

## Opções da rota (arquivos primários)

- `src/routes/_authenticated/dashboard.tsx` → rota `/_authenticated/dashboard` · presentes: beforeLoad, validateSearch, errorComponent, pendingComponent, head · ausentes: loader, notFoundComponent

## Testes relacionados

- `tests/auth-roles.test.ts`
- `tests/conciliacao-ui.test.ts`
- `tests/dashboard-contagem-despesas.test.ts`
- `tests/dashboard-exportacao-toasts.test.ts`
- `tests/dashboard-filtro-estafeta-perfis.test.ts`
- `tests/dashboard-guarda-e-paradas.test.ts`
- `tests/dashboard-paginacao-servidor.test.ts`
- `tests/dashboard-paginacao.test.ts`
- `tests/dashboard-periodo-url.test.ts`
- `tests/dashboard-skeleton-erro.test.ts`
- `tests/dashboard-tamanho-modularizacao.test.ts`
- `tests/dashboard-ticker.test.ts`
- `tests/painel.test.ts`
- `tests/seguranca-auditoria.test.ts`
- `tests/shared-triade.test.ts`

## Sinais estáticos (arquivo:linhas)

### `src/components/AdminShell.tsx`

- **web_storage** (2): 164, 169
- **acesso_dados** (1): 240
- **use_effect** (5): 86, 163, 184, 189, 227

### `src/components/dashboard/usePainelFiltros.ts`

- **tipo_any** (1): 16
- **supressao_lint_ts** (1): 15

### `src/integrations/supabase/client.ts`

- **console** (1): 57

### `src/integrations/supabase/previewAuthStorage.ts`

- **web_storage** (9): 4, 18, 74, 77, 80, 82, 83, 84, 89

### `src/lib/auth.tsx`

- **console** (2): 71, 77
- **acesso_dados** (4): 44, 47, 66, 67
- **use_effect** (2): 43, 56

### `src/lib/pwa.ts`

- **console** (3): 16, 19, 74
- **use_effect** (1): 43

### `src/lib/tema.ts`

- **web_storage** (4): 9, 30, 31, 69
- **catch_vazio** (1): 69
- **use_effect** (2): 38, 45

### `src/routes/_authenticated/dashboard.tsx`

- **console** (1): 75
- **acesso_dados** (4): 66, 132, 143, 144
- **use_effect** (1): 240

### `src/routes/_authenticated/route.tsx`

- **acesso_dados** (1): 7

### `src/shared/hooks/usePaginacao.ts`

- **use_effect** (1): 17

### `src/shared/hooks/useVersaoTema.ts`

- **use_effect** (1): 10

### `src/shared/pdf.ts`

- **console** (2): 95, 115
- **supressao_lint_ts** (1): 391
- **cor_hardcoded** (3): 110, 111, 227

### `src/shared/ui/AcoesCabecalho.tsx`

- **key_indice** (1): 141

### `src/shared/ui/AnimatedNumber.tsx`

- **use_effect** (1): 12

### `src/shared/ui/BotaoExportarPdf.tsx`

- **console** (1): 36

### `src/shared/ui/FotoInput.tsx`

- **img_sem_alt** (1): 60

### `src/shared/ui/Logo.tsx`

- **cor_hardcoded** (7): 44, 58, 65, 66, 67, 72, 74

### `src/shared/ui/Skeletons.tsx`

- **key_indice** (2): 12, 40
