import { useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import type { Periodo } from "@/shared";
import {
  buscarTodasPaginas,
  buscarParadasPorRotas,
  filtrarPerfisEstafeta,
  calcularEstaCarregandoPainel,
  type RotaPainel,
  type CustoPainel,
  type VeiculoPainel,
} from "@/lib/painel";

export function usePainelDados(periodo: Periodo) {
  const { inicio, fim } = periodo;

  // 1. Consulta de Rotas do período (com polling de 30s)
  const rotas = useQuery({
    queryKey: ["rotas-painel", inicio, fim],
    refetchInterval: 30_000,
    queryFn: async () => {
      return await buscarTodasPaginas<RotaPainel>((de, limite) =>
        supabase
          .from("delivery_routes")
          .select("id, nome, data, estado, valor_por_parada, estafeta_id, vehicle_id")
          .gte("data", inicio)
          .lte("data", fim)
          .order("nome")
          .range(de, de + limite - 1),
      );
    },
  });

  const rotaIds = useMemo(() => (rotas.data ?? []).map((r) => r.id), [rotas.data]);
  const rotaIdsKey = rotaIds.join(",");

  // 2. Consulta de Paradas em lote
  const paradas = useQuery({
    queryKey: ["paradas-painel", rotaIdsKey],
    enabled: !!rotas.data,
    refetchInterval: 30_000,
    queryFn: async () => {
      if (rotaIds.length === 0) return [];
      return await buscarParadasPorRotas(supabase, rotaIds);
    },
  });

  // 3. Consulta de Veículos
  const veiculos = useQuery({
    queryKey: ["veiculos-painel"],
    refetchInterval: 60_000,
    queryFn: async () => {
      const { data, error } = await supabase.from("vehicles").select("id, matricula, estado");
      if (error) throw error;
      return (data ?? []) as VeiculoPainel[];
    },
  });

  // 4. Consulta de Estafetas / Perfis
  const perfis = useQuery({
    queryKey: ["perfis-painel"],
    refetchInterval: 60_000,
    queryFn: async () => {
      const [papeis, perfisBrutos] = await Promise.all([
        supabase.from("user_roles").select("user_id, role"),
        supabase.from("profiles").select("id, nome").order("nome"),
      ]);
      if (papeis.error) throw papeis.error;
      if (perfisBrutos.error) throw perfisBrutos.error;
      return filtrarPerfisEstafeta(perfisBrutos.data ?? [], papeis.data ?? []);
    },
  });

  // 5. Consulta de Custos
  const custos = useQuery({
    queryKey: ["custos-painel", inicio, fim],
    refetchInterval: 60_000,
    queryFn: async () => {
      return await buscarTodasPaginas<CustoPainel>((de, limite) =>
        supabase
          .from("expenses")
          .select("id, valor, estado, route_id, data")
          .neq("estado", "rejeitado")
          .gte("data", inicio)
          .lte("data", fim)
          .range(de, de + limite - 1),
      );
    },
  });

  const recarregarTodos = () => {
    void rotas.refetch();
    void paradas.refetch();
    void veiculos.refetch();
    void perfis.refetch();
    void custos.refetch();
  };

  const estaCarregando = calcularEstaCarregandoPainel({
    rotas,
    paradas,
    veiculos,
    perfis,
    custos,
  });

  const temErro =
    rotas.isError || paradas.isError || veiculos.isError || perfis.isError || custos.isError;
  const erroMsg =
    rotas.error?.message ||
    paradas.error?.message ||
    veiculos.error?.message ||
    perfis.error?.message ||
    custos.error?.message;

  return {
    rotas,
    paradas,
    veiculos,
    perfis,
    custos,
    recarregarTodos,
    estaCarregando,
    temErro,
    erroMsg,
  };
}
