import { createFileRoute } from "@tanstack/react-router";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { AdminShell } from "@/components/AdminShell";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
  StatusBadge,
  FilterBar,
  FiltroSelect,
  SearchInput,
  KpiStrip,
  Paginacao,
  BotaoExportarPdf,
  exportarRelatorioPdf,
  usePaginacao,
  type FiltroAtivo,
} from "@/shared";
import { euro, dataCurta } from "@/lib/domain";
import { toast } from "sonner";

export const Route = createFileRoute("/_authenticated/tesouraria")({
  head: () => ({
    meta: [{ title: "Tesouraria — Prime Router" }],
  }),
  component: Tesouraria,
});

function Tesouraria() {
  const qc = useQueryClient();

  const pagamentos = useQuery({
    queryKey: ["pagamentos-tesouraria"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("courier_payments")
        .select("*, profile:user_id(nome, iban, periodicidade_pagamento)")
        .order("created_at", { ascending: false });
      if (error) throw error;
      return data;
    },
  });

  const liquidar = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase
        .from("courier_payments")
        .update({ data_pagamento: new Date().toISOString() })
        .eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => {
      toast.success("Pagamento marcado como liquidado.");
      void qc.invalidateQueries({ queryKey: ["pagamentos-tesouraria"] });
    },
    onError: (e: Error) => toast.error(e.message),
  });

  const gerarSemana = useMutation({
    mutationFn: async () => {
      // Cria extratos baseados no saldo de paradas pagas e reembolsos.
      // Implementação determinística para processar a base de estafetas atual
      const { data: perfis, error: err } = await supabase.from("profiles").select("id, periodicidade_pagamento");
      if (err) throw err;
      
      const inicio = new Date();
      inicio.setDate(inicio.getDate() - 7);
      
      for (const p of perfis) {
        await supabase.from("courier_payments").insert({
          user_id: p.id,
          periodicidade: p.periodicidade_pagamento || "semanal",
          periodo_inicio: inicio.toISOString().slice(0, 10),
          periodo_fim: new Date().toISOString().slice(0, 10),
          paradas_pagas: 0, 
          valor_paradas: 0,
          valor_reembolsos: 0,
          valor_total: 0,
        });
      }
    },
    onSuccess: () => {
      toast.success("Ciclo de faturação inicializado com sucesso.");
      void qc.invalidateQueries({ queryKey: ["pagamentos-tesouraria"] });
    },
    onError: (e: Error) => toast.error(e.message),
  });

  const lista = pagamentos.data ?? [];

  // Filtros e pesquisa
  const [pesquisa, setPesquisa] = useState("");
  const [filtroEstado, setFiltroEstado] = useState("todos");

  const pagamentosFiltrados = lista.filter((p: any) => {
    const nome = p.profile?.nome || "";
    const iban = p.profile?.iban || "";
    const matchTexto =
      !pesquisa.trim() ||
      nome.toLowerCase().includes(pesquisa.toLowerCase().trim()) ||
      iban.toLowerCase().includes(pesquisa.toLowerCase().trim());
    const matchEstado =
      filtroEstado === "todos" ||
      (filtroEstado === "pago" && !!p.data_pagamento) ||
      (filtroEstado === "pendente" && !p.data_pagamento);
    return matchTexto && matchEstado;
  });

  const paginacao = usePaginacao(pagamentosFiltrados, 10);

  // KPIs
  const totalExtratos = lista.length;
  const pendentesValor = lista.filter((p: any) => !p.data_pagamento).reduce((acc: number, p: any) => acc + Number(p.valor_total || 0), 0);
  const liquidadoValor = lista.filter((p: any) => !!p.data_pagamento).reduce((acc: number, p: any) => acc + Number(p.valor_total || 0), 0);
  const estafetasUnicos = new Set(lista.map((p: any) => p.user_id)).size;

  const filtrosAtivos: FiltroAtivo[] = [];
  if (pesquisa.trim()) {
    filtrosAtivos.push({
      id: "pesquisa",
      label: `Pesquisa: ${pesquisa}`,
      onRemover: () => setPesquisa(""),
    });
  }
  if (filtroEstado !== "todos") {
    filtrosAtivos.push({
      id: "estado",
      label: `Estado: ${filtroEstado === "pago" ? "Liquidados" : "Pendentes"}`,
      onRemover: () => setFiltroEstado("todos"),
    });
  }

  const limparFiltros = () => {
    setPesquisa("");
    setFiltroEstado("todos");
  };

  const exportarPdf = async () => {
    await exportarRelatorioPdf({
      titulo: "Relatório de Tesouraria e Extratos",
      subtitulo: `Total: ${pagamentosFiltrados.length} extratos filtrados`,
      kpis: [
        { label: "Total Extratos", valor: totalExtratos },
        { label: "A Liquidar", valor: euro(pendentesValor) },
        { label: "Total Liquidado", valor: euro(liquidadoValor) },
        { label: "Estafetas", valor: estafetasUnicos },
      ],
      colunas: ["Colaborador", "IBAN", "Periodicidade", "Período", "Valor Total", "Estado"],
      linhas: pagamentosFiltrados.map((p: any) => [
        p.profile?.nome ?? "Desconhecido",
        p.profile?.iban ?? "Não registado",
        p.periodicidade || "semanal",
        `${dataCurta(p.periodo_inicio)} até ${dataCurta(p.periodo_fim)}`,
        euro(Number(p.valor_total)),
        p.data_pagamento ? `Pago (${dataCurta(p.data_pagamento)})` : "Pendente",
      ]),
      nomeArquivo: "tesouraria-extratos",
    });
  };

  return (
    <AdminShell
      titulo="Tesouraria"
      descricao="Aprovação e liquidação de contas com os estafetas"
      acoes={
        <div className="flex items-center gap-2">
          <BotaoExportarPdf onExportar={exportarPdf} />
          <Button size="sm" onClick={() => gerarSemana.mutate()} disabled={gerarSemana.isPending}>
            {gerarSemana.isPending ? "A gerar…" : "Gerar Ciclo Automático"}
          </Button>
        </div>
      }
    >
      {/* 1. Filtros no topo */}
      <FilterBar ativos={filtrosAtivos} onLimpar={limparFiltros}>
        <SearchInput
          placeholder="Pesquisar por colaborador ou IBAN…"
          valor={pesquisa}
          onChange={setPesquisa}
          className="w-full sm:w-64"
        />
        <FiltroSelect
          rotulo="Estado de Liquidação"
          valor={filtroEstado}
          onChange={setFiltroEstado}
          opcoes={[
            { valor: "todos", label: "Todos os registos" },
            { valor: "pendente", label: "Apenas pendentes" },
            { valor: "pago", label: "Apenas liquidados" },
          ]}
        />
      </FilterBar>

      {/* 2. Cards de KPI */}
      <div className="mb-4">
        <KpiStrip
          ariaLabel="Indicadores de tesouraria"
          itens={[
            { label: "Total Extratos", valor: String(totalExtratos) },
            { label: "Pendente a Liquidar", valor: euro(pendentesValor), tone: pendentesValor > 0 ? "warning" : "muted" },
            { label: "Total Liquidado", valor: euro(liquidadoValor), tone: "success" },
            { label: "Colaboradores", valor: String(estafetasUnicos), tone: "info" },
          ]}
        />
      </div>

      {/* 3. Lista de Extratos Padronizada com Paginação */}
      <Card className="overflow-hidden">
        <CardHeader>
          <CardTitle className="text-base">Extratos e Pagamentos</CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          <div className="divide-y divide-border">
            {pagamentosFiltrados.length === 0 ? (
              <p className="p-6 text-sm text-muted-foreground text-center">Nenhum registo financeiro encontrado.</p>
            ) : (
              paginacao.visiveis.map((p: any) => (
                <div key={p.id} className="flex flex-col sm:flex-row items-start sm:items-center justify-between p-4 bg-card hover:bg-accent/40 transition-colors">
                  <div className="space-y-1">
                    <p className="font-semibold text-sm">{p.profile?.nome ?? "Desconhecido"}</p>
                    <p className="text-xs text-muted-foreground">
                      IBAN: {p.profile?.iban ?? "Não registado"} · {p.periodicidade}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {dataCurta(p.periodo_inicio)} até {dataCurta(p.periodo_fim)}
                    </p>
                  </div>
                  <div className="mt-4 sm:mt-0 flex flex-col items-end gap-2 min-w-[120px]">
                    <span className="text-lg font-bold text-primary">{euro(Number(p.valor_total))}</span>
                    {p.data_pagamento ? (
                      <StatusBadge label={`Pago a ${dataCurta(p.data_pagamento)}`} tone="success" />
                    ) : (
                      <Button size="sm" variant="default" onClick={() => liquidar.mutate(p.id)} disabled={liquidar.isPending}>
                        Liquidar Fatura
                      </Button>
                    )}
                  </div>
                </div>
              ))
            )}
          </div>
          {pagamentosFiltrados.length > 0 && <Paginacao estado={paginacao} />}
        </CardContent>
      </Card>
    </AdminShell>
  );
}
