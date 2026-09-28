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
};

export type GrupoNavegacao = {
  id: string;
  titulo: string;
  itens: ItemNavegacao[];
};

/**
 * Estrutura do menu lateral da empresa, ordenada pelo fluxo do dia:
 * acompanhar a operação → gerir a equipa e a frota → fechar contas → sistema.
 */
export const GRUPOS_NAVEGACAO: GrupoNavegacao[] = [
  {
    id: "operacao",
    titulo: "Operação",
    itens: [
      {
        to: "/dashboard",
        label: "Painel",
        descricao: "Indicadores do dia e relatórios",
        icon: LayoutDashboard,
        tecla: "p",
      },
      {
        to: "/mapa",
        label: "Mapa ao vivo",
        descricao: "Estafetas em tempo real e alertas",
        icon: Radar,
        contador: "alertas",
        tecla: "m",
      },
      {
        to: "/rotas",
        label: "Rotas",
        descricao: "Rotas do dia, paradas e otimização",
        icon: RouteIcon,
        tecla: "r",
      },
      {
        to: "/zonas",
        label: "Zonas",
        descricao: "Áreas de atuação, códigos postais e atribuições",
        icon: MapPinned,
        tecla: "z",
      },
      {
        to: "/ocorrencias",
        label: "Ocorrências",
        descricao: "Registo e classificação de incidentes",
        icon: AlertTriangle,
        contador: "ocorrenciasAbertas",
        tecla: "o",
      },
    ],
  },
  {
    id: "equipa",
    titulo: "Equipa e frota",
    itens: [
      {
        to: "/estafetas",
        label: "Estafetas",
        descricao: "Fichas, ponto e permissões",
        icon: Users,
        tecla: "e",
      },
      {
        to: "/folha-ponto",
        label: "Folha de Ponto ACT",
        descricao: "Mapa de tempos de trabalho e geofencing legal",
        icon: Clock,
        tecla: "h",
      },
      {
        to: "/veiculos",
        label: "Carrinhas",
        descricao: "Frota, atribuições e manutenção",
        icon: Truck,
        tecla: "c",
      },
    ],
  },
  {
    id: "financeiro",
    titulo: "Financeiro",
    itens: [
      {
        to: "/custos",
        label: "Custos",
        descricao: "Despesas em rota e reembolsos",
        icon: Euro,
        contador: "custosPendentes",
        tecla: "d",
      },
      {
        to: "/conciliacao",
        label: "Conciliação",
        descricao: "Auditoria reversa de faturas CTT/DPD/Paack e disputas",
        icon: FileCheck2,
        tecla: "f",
      },
      {
        to: "/tesouraria",
        label: "Tesouraria",
        descricao: "Aprovação de fechos e processamento de pagamentos",
        icon: Wallet,
        tecla: "t",
      },
      {
        to: "/saft",
        label: "SAF-T (PT)",
        descricao: "Ficheiro fiscal AT e autofaturação de estafetas",
        icon: Receipt,
        tecla: "s",
      },
      {
        to: "/relatorios",
        label: "Relatórios e SLA",
        descricao: "Produtividade, SLA e proventos",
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
        to: "/god",
        label: "God Environment",
        descricao: "Manutenção, Mocks e Permissões Globais",
        icon: ShieldAlert,
        papeis: ["god"],
      },
      {
        to: "/definicoes",
        label: "Definições",
        descricao: "Valores, política de custos e pagamentos",
        icon: Settings,
        papeis: ["god", "super_admin", "admin"],
        tecla: "x",
      },
      {
        to: "/studio/api",
        label: "Studio",
        descricao: "API, eventos, MCP e documentação",
        icon: Code2,
        papeis: ["god", "super_admin", "admin"],
        tecla: "s",
      },
      {
        to: "/app",
        label: "Ambiente do estafeta",
        descricao: "Abrir a app como estafeta",
        icon: Smartphone,
        tecla: "a",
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
