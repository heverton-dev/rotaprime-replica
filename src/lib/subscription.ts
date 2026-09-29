import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

export type TipoPlano = "starter" | "pro" | "enterprise";

export interface RegrasPlano {
  nome: string;
  descricao: string;
  valorBase: number;
  valorPorEstafeta: number;
  maxEstafetasPadrao: number;
  podeLiveDispatch: boolean;
  podeFechoFinanceiro: boolean;
  podeExportarPdf: boolean;
}

export const PLANOS_CONFIG: Record<TipoPlano, RegrasPlano> = {
  starter: {
    nome: "Starter",
    descricao: "Ideal para pequenas frotas locais e operações de entrada.",
    valorBase: 49.0,
    valorPorEstafeta: 15.0,
    maxEstafetasPadrao: 5,
    podeLiveDispatch: false,
    podeFechoFinanceiro: false,
    podeExportarPdf: false,
  },
  pro: {
    nome: "Pro (Recomendado)",
    descricao: "Para operadores consolidados com necessidade de alta eficiência e conciliação.",
    valorBase: 99.0,
    valorPorEstafeta: 12.0,
    maxEstafetasPadrao: 25,
    podeLiveDispatch: true,
    podeFechoFinanceiro: true,
    podeExportarPdf: true,
  },
  enterprise: {
    nome: "Enterprise",
    descricao: "Operações corporativas com volume irrestrito e customizações.",
    valorBase: 249.0,
    valorPorEstafeta: 9.0,
    maxEstafetasPadrao: 999,
    podeLiveDispatch: true,
    podeFechoFinanceiro: true,
    podeExportarPdf: true,
  },
};

export interface SubscriptionStatus {
  id?: string;
  plano: TipoPlano;
  status: "ativo" | "cancelado" | "pendente" | "suspenso";
  maxEstafetas: number;
  totalEstafetas: number;
  estafetasRestantes: number;
  isLimitReached: boolean;
  podeLiveDispatch: boolean;
  podeFechoFinanceiro: boolean;
  podeExportarPdf: boolean;
  valorBase: number;
  valorPorEstafeta: number;
  faturaMensalEstimada: number;
  isLoading: boolean;
}

export function useSubscription() {
  const qc = useQueryClient();

  const { data: subData, isLoading: loadingSub } = useQuery({
    queryKey: ["empresa-subscription"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("empresa_subscriptions" as any)
        .select("*")
        .eq("status", "ativo")
        .order("created_at", { ascending: false })
        .limit(1)
        .maybeSingle();

      if (error && error.code !== "PGRST116") {
        console.warn("Aviso ao carregar assinatura:", error.message);
      }
      return data as {
        id?: string;
        plano?: TipoPlano;
        status?: string;
        max_estafetas?: number;
        pode_live_dispatch?: boolean;
        pode_fecho_financeiro?: boolean;
        pode_exportar_pdf?: boolean;
        valor_base?: number;
        valor_por_estafeta?: number;
      } | null;
    },
  });

  const { data: countData, isLoading: loadingCount } = useQuery({
    queryKey: ["total-estafetas-count"],
    queryFn: async () => {
      const { count, error } = await supabase
        .from("user_roles")
        .select("id", { count: "exact", head: true })
        .eq("role", "estafeta");

      if (error) return 0;
      return count ?? 0;
    },
  });

  const planoAtivo: TipoPlano = (subData?.plano as TipoPlano) ?? "starter";
  const config = PLANOS_CONFIG[planoAtivo] ?? PLANOS_CONFIG.starter;

  const maxEstafetas = subData?.max_estafetas ?? config.maxEstafetasPadrao;
  const totalEstafetas = countData ?? 0;
  const estafetasRestantes = Math.max(0, maxEstafetas - totalEstafetas);
  const isLimitReached = totalEstafetas >= maxEstafetas;

  const valorBase = Number(subData?.valor_base ?? config.valorBase);
  const valorPorEstafeta = Number(subData?.valor_por_estafeta ?? config.valorPorEstafeta);
  const faturaMensalEstimada = valorBase + totalEstafetas * valorPorEstafeta;

  const alterarPlano = useMutation({
    mutationFn: async (params: {
      plano: TipoPlano;
      maxEstafetas?: number;
      podeLiveDispatch?: boolean;
      podeFechoFinanceiro?: boolean;
      podeExportarPdf?: boolean;
    }) => {
      const targetConfig = PLANOS_CONFIG[params.plano];
      const payload = {
        plano: params.plano,
        max_estafetas: params.maxEstafetas ?? targetConfig.maxEstafetasPadrao,
        pode_live_dispatch: params.podeLiveDispatch ?? targetConfig.podeLiveDispatch,
        pode_fecho_financeiro: params.podeFechoFinanceiro ?? targetConfig.podeFechoFinanceiro,
        pode_exportar_pdf: params.podeExportarPdf ?? targetConfig.podeExportarPdf,
        valor_base: targetConfig.valorBase,
        valor_por_estafeta: targetConfig.valorPorEstafeta,
        status: "ativo",
        updated_at: new Date().toISOString(),
      };

      if (subData?.id) {
        const { error } = await supabase
          .from("empresa_subscriptions" as any)
          .update(payload as any)
          .eq("id", subData.id);
        if (error) throw error;
      } else {
        const { error } = await supabase
          .from("empresa_subscriptions" as any)
          .insert([payload as any]);
        if (error) throw error;
      }
    },
    onSuccess: () => {
      toast.success("Plano e limites da empresa atualizados com sucesso!");
      void qc.invalidateQueries({ queryKey: ["empresa-subscription"] });
      void qc.invalidateQueries({ queryKey: ["total-estafetas-count"] });
    },
    onError: (err: Error) => {
      toast.error(`Falha ao alterar plano: ${err.message}`);
    },
  });

  return {
    id: subData?.id,
    plano: planoAtivo,
    status: (subData?.status as SubscriptionStatus["status"]) ?? "ativo",
    maxEstafetas,
    totalEstafetas,
    estafetasRestantes,
    isLimitReached,
    podeLiveDispatch: subData?.pode_live_dispatch ?? config.podeLiveDispatch,
    podeFechoFinanceiro: subData?.pode_fecho_financeiro ?? config.podeFechoFinanceiro,
    podeExportarPdf: subData?.pode_exportar_pdf ?? config.podeExportarPdf,
    valorBase,
    valorPorEstafeta,
    faturaMensalEstimada,
    isLoading: loadingSub || loadingCount,
    alterarPlano,
  };
}
