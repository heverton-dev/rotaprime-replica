import { useMemo, useCallback } from "react";
import { type FiltroAtivo, type Periodo } from "@/shared";
import { ROUTE_ESTADOS } from "@/lib/domain";
import type { RotaPainel, VeiculoPainel } from "@/lib/painel";

interface ParametrosFiltros {
  estado: string;
  rotaId: string;
  estafetaId: string;
  veiculoId: string;
  busca: string;
  rotas: RotaPainel[];
  perfis: Array<{ id: string; nome: string | null }>;
  veiculos: VeiculoPainel[];
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  navigate: (opts: any) => Promise<void> | void;
}

export function usePainelFiltros({
  estado,
  rotaId,
  estafetaId,
  veiculoId,
  busca,
  rotas,
  perfis,
  veiculos,
  navigate,
}: ParametrosFiltros) {
  const setPeriodo = useCallback(
    (p: Periodo) => {
      void navigate({
        search: (ant: Record<string, string | undefined>) => ({
          ...ant,
          inicio: p.inicio,
          fim: p.fim,
        }),
        replace: true,
      });
    },
    [navigate],
  );

  const setEstado = useCallback(
    (novoEstado: string) => {
      void navigate({
        search: (ant: Record<string, string | undefined>) => ({
          ...ant,
          estado: novoEstado === "todos" ? undefined : novoEstado,
        }),
        replace: true,
      });
    },
    [navigate],
  );

  const setRotaId = useCallback(
    (novaRota: string) => {
      void navigate({
        search: (ant: Record<string, string | undefined>) => ({
          ...ant,
          rotaId: novaRota === "todas" ? undefined : novaRota,
        }),
        replace: true,
      });
    },
    [navigate],
  );

  const setEstafetaId = useCallback(
    (novoEstafeta: string) => {
      void navigate({
        search: (ant: Record<string, string | undefined>) => ({
          ...ant,
          estafetaId: novoEstafeta === "todos" ? undefined : novoEstafeta,
        }),
        replace: true,
      });
    },
    [navigate],
  );

  const setVeiculoId = useCallback(
    (novoVeiculo: string) => {
      void navigate({
        search: (ant: Record<string, string | undefined>) => ({
          ...ant,
          veiculoId: novoVeiculo === "todos" ? undefined : novoVeiculo,
        }),
        replace: true,
      });
    },
    [navigate],
  );

  const setBusca = useCallback(
    (novaBusca: string) => {
      void navigate({
        search: (ant: Record<string, string | undefined>) => ({
          ...ant,
          busca: novaBusca.trim() ? novaBusca : undefined,
        }),
        replace: true,
      });
    },
    [navigate],
  );

  const limparFiltros = useCallback(() => {
    void navigate({
      search: {},
      replace: true,
    });
  }, [navigate]);

  const opcoesEstado = useMemo(
    () => [
      { valor: "todos", label: "Todos os estados" },
      ...Object.entries(ROUTE_ESTADOS).map(([valor, item]) => ({ valor, label: item.label })),
    ],
    [],
  );

  const opcoesRota = useMemo(
    () => [
      { valor: "todas", label: "Todas as rotas" },
      ...rotas.map((r) => ({ valor: r.id, label: r.nome })),
    ],
    [rotas],
  );

  const opcoesEstafeta = useMemo(
    () => [
      { valor: "todos", label: "Todos os estafetas" },
      ...perfis.map((p) => ({ valor: p.id, label: p.nome || "Sem nome" })),
    ],
    [perfis],
  );

  const opcoesVeiculo = useMemo(
    () => [
      { valor: "todos", label: "Todas as viaturas" },
      ...veiculos.map((v) => ({ valor: v.id, label: v.matricula })),
    ],
    [veiculos],
  );

  const filtrosAtivos = useMemo(() => {
    const ativos: FiltroAtivo[] = [];
    if (estado !== "todos") {
      ativos.push({
        id: "estado",
        label: `Estado: ${ROUTE_ESTADOS[estado as keyof typeof ROUTE_ESTADOS]?.label ?? estado}`,
        onRemover: () => setEstado("todos"),
      });
    }
    if (rotaId !== "todas") {
      ativos.push({
        id: "rota",
        label: `Rota: ${rotas.find((r) => r.id === rotaId)?.nome ?? "selecionada"}`,
        onRemover: () => setRotaId("todas"),
      });
    }
    if (estafetaId !== "todos") {
      ativos.push({
        id: "estafeta",
        label: `Estafeta: ${perfis.find((p) => p.id === estafetaId)?.nome ?? "selecionado"}`,
        onRemover: () => setEstafetaId("todos"),
      });
    }
    if (veiculoId !== "todos") {
      ativos.push({
        id: "veiculo",
        label: `Viatura: ${veiculos.find((v) => v.id === veiculoId)?.matricula ?? "selecionada"}`,
        onRemover: () => setVeiculoId("todos"),
      });
    }
    if (busca) {
      ativos.push({
        id: "busca",
        label: `Pesquisa: "${busca}"`,
        onRemover: () => setBusca(""),
      });
    }
    return ativos;
  }, [
    estado,
    rotaId,
    estafetaId,
    veiculoId,
    busca,
    rotas,
    perfis,
    veiculos,
    setEstado,
    setRotaId,
    setEstafetaId,
    setVeiculoId,
    setBusca,
  ]);

  return {
    setPeriodo,
    setEstado,
    setRotaId,
    setEstafetaId,
    setVeiculoId,
    setBusca,
    limparFiltros,
    opcoesEstado,
    opcoesRota,
    opcoesEstafeta,
    opcoesVeiculo,
    filtrosAtivos,
  };
}
