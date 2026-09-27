---
name: Prime Router
description: Gestão de frota, rotas e estafetas com identidade CTT — sóbria, operacional, vermelho como ação.
colors:
  primary: "oklch(0.575 0.232 28.5)"
  primary-foreground: "oklch(0.99 0 0)"
  secondary: "oklch(0.32 0.088 253)"
  secondary-foreground: "oklch(0.985 0.003 250)"
  background: "oklch(0.985 0.002 250)"
  foreground: "oklch(0.22 0.02 255)"
  card: "oklch(1 0 0)"
  muted: "oklch(0.955 0.005 255)"
  muted-foreground: "oklch(0.5 0.02 255)"
  accent: "oklch(0.945 0.012 253)"
  border: "oklch(0.905 0.008 255)"
  destructive: "oklch(0.56 0.225 27)"
  success: "oklch(0.47 0.125 152)"
  warning: "oklch(0.73 0.165 65)"
  info: "oklch(0.52 0.12 253)"
  sidebar: "oklch(0.28 0.075 253)"
  dark-background: "oklch(0.175 0.012 255)"
  dark-card: "oklch(0.225 0.015 255)"
typography:
  body:
    fontFamily: "Inter, ui-sans-serif, system-ui, sans-serif"
    fontSize: "0.875rem"
    fontWeight: 400
    lineHeight: 1.5
  title:
    fontFamily: "Inter, ui-sans-serif, system-ui, sans-serif"
    fontSize: "1.5rem"
    fontWeight: 700
    lineHeight: 1.2
  label:
    fontFamily: "Inter, ui-sans-serif, system-ui, sans-serif"
    fontSize: "0.6875rem"
    fontWeight: 600
    letterSpacing: "0.05em"
  caption:
    fontFamily: "Inter, ui-sans-serif, system-ui, sans-serif"
    fontSize: "0.625rem"
    fontWeight: 500
    lineHeight: 1.4
  compact:
    fontFamily: "Inter, ui-sans-serif, system-ui, sans-serif"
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
    backgroundColor: "{colors.secondary}"
    textColor: "{colors.secondary-foreground}"
---

## Overview

Ferramenta de operação, não de marketing: o gestor lê estados de relance e o estafeta toca botões grandes na rua. Identidade CTT — vermelho reservado para ação e marca, azul escuro para estrutura (barra lateral, cabeçalho mobile). Modo claro e escuro obrigatórios, ambos por tokens semânticos em `src/styles.css`.

## Colors

- **Vermelho (primary)**: botões principais, item ativo do menu, anel de foco, marca. Nunca como fundo de áreas grandes.
- **Azul escuro (secondary/sidebar)**: navegação e cabeçalhos.
- **Estados**: success = entregue, info = em curso, warning = alerta de SLA, destructive = insucesso, muted = pendente. Os mesmos papéis no mapa (marcadores) e nos distintivos.
- Nunca usar cores fixas em componentes; só tokens.

## Typography

Inter em toda a aplicação. Títulos de página 20–24px negrito; corpo 14px; etiquetas pequenas em maiúsculas com espaçamento aberto (nome de utilizador no cabeçalho, marca).

## Layout

Painel: barra lateral fixa de 248px + cabeçalho com título, descrição e ações; conteúdo com 32px de margem lateral no desktop, 16px no telemóvel. App do estafeta: coluna única até 672px, cabeçalho fixo azul, separadores inferiores, alvos de toque ≥ 44px (`touch-target`).

## Elevation & Depth

Plano. Cartões com borda fina e sombra mínima (`elev-1`); `elev-2` só para camadas flutuantes.

## Shapes

Raio base 8px; botões e itens de menu 6px; distintivos em pílula.

## Components

Cartões shadcn para agrupar; `StatusBadge` com fundo translúcido do tom do estado; mapas Leaflet com borda e raio do cartão; assinatura em tela com borda do campo de entrada.

## Do's and Don'ts

- Faça: um único vermelho por ecrã como ação principal; estados sempre com texto, não só cor.
- Não faça: gradientes, fundos decorativos, cores fixas nos componentes, textos em português do Brasil.
