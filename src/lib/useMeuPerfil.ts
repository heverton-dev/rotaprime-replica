import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/lib/auth";

export type PoliticaCustos = Record<string, boolean>;

/** Perfil do utilizador autenticado com permissões e política de custos efetiva. */
export function useMeuPerfil() {
  const { user } = useAuth();
  return useQuery({
    queryKey: ["meu-perfil", user?.id],
    enabled: !!user,
    staleTime: 60_000,
    queryFn: async () => {
      const [{ data: p, error }, { data: s }] = await Promise.all([
        supabase
          .from("profiles")
          .select(
            "id, nome, telefone, base, avatar_url, valor_entrega, valor_recolha, pode_otimizar, pode_criar_carga, pode_inserir_em_rota_iniciada, custos_reembolsaveis, periodicidade_pagamento, iban, nif",
          )
          .eq("id", user!.id)
          .maybeSingle(),
        supabase
          .from("company_settings")
          .select(
            "nome_empresa, telefone, email, valor_entrega, valor_recolha, custos_reembolsaveis, periodicidade_pagamento",
          )
          .eq("id", 1)
          .maybeSingle(),
      ]);
      if (error) throw error;
      const politica: PoliticaCustos = {
        ...((s?.custos_reembolsaveis as PoliticaCustos | null) ?? {}),
        ...((p?.custos_reembolsaveis as PoliticaCustos | null) ?? {}),
      };
      return {
        perfil: p,
        empresa: s,
        politica,
        valorEntrega: Number(p?.valor_entrega ?? s?.valor_entrega ?? 0),
        valorRecolha: Number(p?.valor_recolha ?? s?.valor_recolha ?? 0),
        periodicidade: p?.periodicidade_pagamento ?? s?.periodicidade_pagamento ?? "mensal",
      };
    },
  });
}
