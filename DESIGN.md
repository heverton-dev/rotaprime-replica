---
name: Prime Router
description: Gestão de frota, rotas e estafetas com identidade CTT — grafite corporativo, vermelho como ação.
colors:
  primary: "oklch(0.555 0.215 27.5)"
  primary-foreground: "oklch(0.99 0 0)"
  primary-text: "oklch(0.52 0.2 27.5)"
  secondary: "oklch(0.26 0.004 285)"
  secondary-foreground: "oklch(0.97 0.002 285)"
  background: "oklch(0.975 0.002 285)"
  foreground: "oklch(0.19 0.003 285)"
  card: "oklch(1 0 0)"
  muted: "oklch(0.955 0.002 285)"
  muted-foreground: "oklch(0.46 0.006 285)"
  accent: "oklch(0.94 0.003 285)"
  border: "oklch(0.905 0.003 285)"
  input: "oklch(0.64 0.005 285)"
  destructive: "oklch(0.52 0.19 20)"
  success: "oklch(0.47 0.12 150)"
  warning: "oklch(0.76 0.15 75)"
  info: "oklch(0.5 0.12 250)"
  sidebar: "oklch(0.23 0.004 285)"
  dark-background: "oklch(0.15 0.003 285)"
  dark-card: "oklch(0.19 0.004 285)"
  dark-primary: "oklch(0.575 0.2 27.5)"
  dark-primary-text: "oklch(0.72 0.15 27.5)"
  dark-sidebar: "oklch(0.12 0.003 285)"
typography:
  body:
    fontFamily: "Public Sans, ui-sans-serif, system-ui, sans-serif"
    fontSize: "0.875rem"
    fontWeight: 400
    lineHeight: 1.5
  title:
    fontFamily: "Public Sans, ui-sans-serif, system-ui, sans-serif"
    fontSize: "1.5rem"
    fontWeight: 700
    lineHeight: 1.2
  label:
    fontFamily: "Public Sans, ui-sans-serif, system-ui, sans-serif"
    fontSize: "0.6875rem"
    fontWeight: 600
    letterSpacing: "0.06em"
  caption:
    fontFamily: "Public Sans, ui-sans-serif, system-ui, sans-serif"
    fontSize: "0.625rem"
    fontWeight: 500
    lineHeight: 1.4
  compact:
    fontFamily: "Public Sans, ui-sans-serif, system-ui, sans-serif"
    fontSize: "0.8125rem"
    fontWeight: 400
    lineHeight: 1.4
rounded:
  sm: "4px"
  md: "6px"
  lg: "8px"
  xl: "12px"
  full: "999px"
spacing:
  sm: "8px"
  md: "16px"
  lg: "24px"
  xl: "32px"
components:
  button-primary:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.primary-foreground}"
    rounded: "{rounded.md}"
    height: "40px"
  sidebar-item-active:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.primary-foreground}"
    rounded: "{rounded.md}"
  card:
    backgroundColor: "{colors.card}"
    rounded: "{rounded.lg}"
    padding: "24px"
  mobile-header:
    backgroundColor: "{colors.sidebar}"
    textColor: "{colors.secondary-foreground}"
---

## Overview

Ferramenta de operação corporativa, não de marketing: o gestor lê estados de relance e o estafeta toca botões grandes na rua. Direção "Grafite com elementos Sede": grafite neutro (sem azul) para a estrutura, superfícies brancas com elevação suave, e o vermelho CTT reservado para ação e marca. Modo claro e escuro obrigatórios, ambos por tokens semânticos em `src/styles.css`.

## Colors

- **Vermelho (primary)**: botões principais, item ativo do menu, anel de foco, marca. Nunca como fundo de áreas grandes. Para texto vermelho use `text-primary-text` (no escuro fica mais claro para passar 4,5:1).
- **Grafite (secondary/sidebar)**: navegação, cabeçalho mobile, estruturas. Neutro com leve tom frio (matiz 285), nunca azul-marinho.
- **Estados**: success = entregue, info = em curso, warning = alerta de SLA, destructive = insucesso, muted = pendente. Os mesmos papéis no mapa (`corDoEstado` em `src/shared/tones.ts`, resolvidos em tempo real pelo tema) e nos distintivos.
- **Campos**: `--input` a ≥3:1 contra o fundo (WCAG 1.4.11); `--border` só para divisórias.
- Nunca usar cores fixas em componentes; só tokens. Exceção: o símbolo do logótipo (vermelho CTT e grafite sólidos).

## Typography

Public Sans em toda a aplicação (neutra, institucional, algarismos claros em tabelas). Títulos de página 20–24px negrito; corpo 14px; etiquetas pequenas em maiúsculas com espaçamento aberto (nome de utilizador no cabeçalho, marca).

## Layout

Painel: barra lateral fixa de 248px + cabeçalho com título, descrição e ações; conteúdo com 32px de margem lateral no desktop, 16px no telemóvel. App do estafeta: coluna única até 672px, cabeçalho fixo em grafite, separadores inferiores, alvos de toque ≥ 44px (`touch-target`).

## Elevation & Depth

Elementos Sede: cartões com borda fina e sombra curta de duas camadas (`elev-1`); `elev-2` só para camadas flutuantes (menus, gavetas, diálogos). Nada de sombras largas sob bordas.

## Shapes

Raio base 8px; botões e itens de menu 6px; distintivos em pílula.

## Components

Tudo o que se repete vive em `src/shared` e importa-se de `@/shared` (padrão "Faixa executiva"):

- **KpiStrip**: indicadores numa faixa única dividida por linhas finas; rótulo, valor em algarismos tabulares e linha de contexto real opcional (ex.: "59% das paradas"). `compacto` para a app do estafeta. Substitui cartões de KPI soltos.
- **Modal**: `variante="centro"` para confirmações e avisos; `variante="painel"` para criar, editar e ver detalhe (painel lateral direito no computador, gaveta inferior com pega no telemóvel). Rodapé fixo com as ações. `ConfirmDialog` substitui `window.confirm`.
- **CampoData**: calendário próprio (igual em todos os navegadores), valor aaaa-mm-dd, mínimo/máximo, atalhos Hoje/Ontem. Nunca `<input type="date">`.
- **PeriodoFiltro**: botão de período ("21 – 27 set 2026") com calendário de intervalo e atalhos (Hoje, 7 dias, 30 dias, Este mês, Mês anterior).
- **FilterBar** + **FiltroSelect**: filtros em barra sem cartão, cada seleção mostra "Rótulo: valor"; filtros ativos como chips removíveis e "Limpar filtros".
- **Section**, **DataTable**, **StatusBadge** (fundo translúcido do tom do estado), **EmptyState**, **FormField**.
- Mapas Leaflet com borda e raio do cartão; assinatura em tela com a borda do campo de entrada.

## Do's and Don'ts

- Faça: um único vermelho por ecrã como ação principal; estados sempre com texto, não só cor.
- Não faça: gradientes, fundos decorativos, cores fixas nos componentes, azul-marinho estrutural, easing com ressalto, textos em português do Brasil.

## Theme

`src/lib/tema.ts` resolve sempre a classe `dark` ou `light` na raiz (incluindo a preferência do SO em "sistema"), e o `__root` injeta `SCRIPT_TEMA` antes da primeira pintura. Há uma única definição de modo escuro (`.dark`). Mapas: mosaicos OSM escurecidos por filtro CSS no modo escuro.
