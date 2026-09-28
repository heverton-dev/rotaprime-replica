import {
  AlertTriangle,
  BarChart3,
  Code2,
  Euro,
  LayoutDashboard,
  MapPinned,
  Radar,
  Settings,
  Route as RouteIcon,
  Smartphone,
  ShieldAlert,
  Truck,
  Users,
  Wallet,
  FileCheck2,
  Clock,
  Receipt,
  type LucideIcon,
} from "lucide-react";
import type { AppRole } from "@/lib/auth";

export type ItemNavegacao = {
  to: string;
  label: string;
  /** Frase curta para a pesquisa rápida e para a dica em modo recolhido. */
  descricao: string;
  icon: LucideIcon;
  /** Chave do contador ao vivo apresentado junto ao item. */
  contador?: "alertas" | "custosPendentes" | "ocorrenciasAbertas" | undefined;
  /** Papéis que veem o item; sem valor = todos os gestores. */
  papeis?: AppRole[] | undefined;
  /** Tecla rápida (após "g"). */
  tecla?: string | undefined;
  /** Destaque visual especial (ex.: botão de modo motorista). */
  destaque?: boolean;
};

export type GrupoNavegacao = {
  id: string;
  titulo: string;
  itens: ItemNavegacao[];
};

/**
 * Estrutura do menu lateral da empresa, estritamente orientada ao fluxo do dia a dia DSP:
 * 1. Operação ativa (despacho, mapa, rotas, incidentes e zonas)
 * 2. Recursos humanos e viaturas (estafetas, assiduidade/ponto ACT, frota)
 * 3. Ciclo financeiro e conciliação (custos, fechamento/tesouraria, operadoras, fiscal e SLA)
 * 4. Administração técnica e configurações globais
 */
export const GRUPOS_NAVEGACAO: GrupoNavegacao[] = [
  {
    id: "operacao",
    titulo: "Operação",
    itens: [
      {
        to: "/dashboard",
        label: "Painel",
        descricao: "Indicadores operacionais em tempo real e visão do dia",
        icon: LayoutDashboard,
        tecla: "p",
      },
      {
        to: "/mapa",
        label: "Mapa ao vivo",
        descricao: "Estafetas em tempo real, telemetria e alertas críticos",
        icon: Radar,
        contador: "alertas",
        tecla: "m",
      },
      {
        to: "/rotas",
        label: "Rotas",
        descricao: "Planeamento diário, sequenciamento e otimização de paradas",
        icon: RouteIcon,
        tecla: "r",
      },
      {
        to: "/ocorrencias",
        label: "Ocorrências",
        descricao: "Gestão e resolução de incidentes e insucessos em rota",
        icon: AlertTriangle,
        contador: "ocorrenciasAbertas",
        tecla: "o",
      },
      {
        to: "/zonas",
        label: "Zonas",
        descricao: "Áreas de atuação, limites geográficos e códigos postais",
        icon: MapPinned,
        tecla: "z",
      },
    ],
  },
  {
    id: "equipa",
    titulo: "Equipa e Frota",
    itens: [
      {
        to: "/estafetas",
        label: "Estafetas",
        descricao: "Fichas cadastrais, documentação e contratos",
        icon: Users,
        tecla: "e",
      },
      {
        to: "/folha-ponto",
        label: "Folha de Ponto",
        descricao: "Registo de tempos de trabalho, geofencing e conformidade ACT",
        icon: Clock,
        tecla: "h",
      },
      {
        to: "/veiculos",
        label: "Frota & Viaturas",
        descricao: "Carrinhas, inspeções, manutenção preventiva e atribuições",
        icon: Truck,
        tecla: "c",
      },
      {
        to: "/auditoria",
        label: "Auditoria Forense",
        descricao: "Linha do tempo forense, detecção de fake GPS e anomalias de turno",
        icon: ShieldAlert,
        papeis: ["god", "super_admin", "admin"],
        tecla: "y",
      },
    ],
  },
  {
    id: "financeiro",
    titulo: "Financeiro & Faturação",
    itens: [
      {
        to: "/custos",
        label: "Custos & Reembolsos",
        descricao: "Despesas de rota, combustíveis e aprovação de reembolsos",
        icon: Euro,
        contador: "custosPendentes",
        tecla: "d",
      },
      {
        to: "/tesouraria",
        label: "Tesouraria",
        descricao: "Geração de ciclos, extratos de estafetas e liquidações",
        icon: Wallet,
        tecla: "t",
      },
      {
        to: "/conciliacao",
        label: "Conciliação",
        descricao: "Auditoria reversa de faturas de operadoras (CTT, DPD, Paack)",
        icon: FileCheck2,
        tecla: "f",
      },
      {
        to: "/saft",
        label: "SAF-T (PT)",
        descricao: "Exportação fiscal AT e autofaturação de prestadores",
        icon: Receipt,
        tecla: "s",
      },
      {
        to: "/relatorios",
        label: "Relatórios & SLA",
        descricao: "Produtividade de entregas, cumprimento de SLA e margem líquida",
        icon: BarChart3,
        tecla: "l",
      },
    ],
  },
  {
    id: "sistema",
    titulo: "Sistema",
    itens: [
      {
        to: "/app",
        label: "Modo Estafeta",
        descricao: "Alternar para a visualização mobile do motorista",
        icon: Smartphone,
        tecla: "a",
        destaque: true,
      },
      {
        to: "/definicoes",
        label: "Definições",
        descricao: "Configurações da empresa, tarifas e regras de faturação",
        icon: Settings,
        papeis: ["god", "super_admin", "admin"],
        tecla: "x",
      },
      {
        to: "/studio/api",
        label: "Studio & API",
        descricao: "Documentação OpenAPI, Webhooks e MCP Server",
        icon: Code2,
        papeis: ["god", "super_admin", "admin"],
        tecla: "u",
      },
      {
        to: "/god",
        label: "God Environment",
        descricao: "Painel de superadministrador e manutenção global",
        icon: ShieldAlert,
        papeis: ["god"],
        tecla: "g",
      },
    ],
  },
];

/** Prefixo usado para marcar o item ativo (o Studio tem várias sub-páginas). */
export function baseDoItem(to: string) {
  return to.startsWith("/studio") ? "/studio" : to;
}

export function itemAtivo(to: string, pathname: string) {
  const base = baseDoItem(to);
  if (base === "/app") return pathname === "/app" || pathname.startsWith("/app/");
  return pathname === base || pathname.startsWith(base + "/");
}
