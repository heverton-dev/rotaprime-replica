import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { registrarAuditoria } from "@/lib/audit";
import { AdminShell } from "@/components/AdminShell";
import { Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { EXPENSE_TIPOS, dataCurta, euro } from "@/lib/domain";
import { useAuth } from "@/lib/auth";
import {
  CampoData,
  KpiStrip,
  FilterBar,
  FiltroSelect,
  SearchInput,
  Paginacao,
  BotaoExportarPdf,
  exportarRelatorioPdf,
  usePaginacao,
  type FiltroAtivo,
} from "@/shared";

export const Route = createFileRoute("/_authenticated/custos")({
  head: () => ({
    meta: [
      { title: "Custos operacionais — Prime Router" },
      {
        name: "description",
        content: "Registo e consolidação de combustível, portagens e estacionamento em euros.",
      },
      { property: "og:title", content: "Custos operacionais — Prime Router" },
      {
        property: "og:description",
        content: "Combustível, portagens e estacionamento consolidados em euros.",
      },
    ],
  }),
  component: Custos,
});

function Custos() {
  const qc = useQueryClient();
  const { user } = useAuth();
  const [tipo, setTipo] = useState<keyof typeof EXPENSE_TIPOS>("combustivel");
  const [valor, setValor] = useState("");
  const [descricao, setDescricao] = useState("");
  const [data, setData] = useState(new Date().toISOString().slice(0, 10));

  const custos = useQuery({
    queryKey: ["custos"],
    queryFn: async () => {
      const { data: d, error } = await supabase
        .from("expenses")
        .select("id, tipo, valor, descricao, data, user_id")
        .order("data", { ascending: false });
      if (error) throw error;
      return d;
    },
  });

  const perfis = useQuery({
    queryKey: ["perfis"],
    queryFn: async () => {
      const { data: d, error } = await supabase.from("profiles").select("id, nome");
      if (error) throw error;
      return d;
    },
  });

  const criar = useMutation({
    mutationFn: async () => {
      const payloadCusto = {
        user_id: user!.id,
        tipo,
        valor: Number(valor.replace(",", ".")) || 0,
        descricao: descricao || null,
        data,
      };
      const { data: res, error } = await supabase.from("expenses").insert(payloadCusto).select("id").single();
      if (error) throw error;

      if (res?.id) {
        void registrarAuditoria({
          tabela: "expenses",
          registro_id: res.id,
          acao: "INSERT",
          dados_novos: payloadCusto,
        });
      }
    },
    onSuccess: () => {
      toast.success("Custo registado.");
      setValor("");
      setDescricao("");
      void qc.invalidateQueries({ queryKey: ["custos"] });
    },
    onError: (e: Error) => toast.error(e.message),
  });

  const remover = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from("expenses").delete().eq("id", id);
      if (error) throw error;

      void registrarAuditoria({
        tabela: "expenses",
        registro_id: id,
        acao: "DELETE",
      });
    },
    onSuccess: () => void qc.invalidateQueries({ queryKey: ["custos"] }),
    onError: (e: Error) => toast.error(e.message),
  });

  const lista = custos.data ?? [];

  // Filtros e pesquisa
  const [pesquisa, setPesquisa] = useState("");
  const [filtroTipo, setFiltroTipo] = useState("todos");

  const custosFiltrados = lista.filter((c) => {
    const matchTexto =
      !pesquisa.trim() ||
      (c.descricao && c.descricao.toLowerCase().includes(pesquisa.toLowerCase().trim()));
    const matchTipo = filtroTipo === "todos" || c.tipo === filtroTipo;
    return matchTexto && matchTipo;
  });

  const paginacao = usePaginacao(custosFiltrados, 10);

  const total = custosFiltrados.reduce((t, c) => t + Number(c.valor), 0);
  const totalGeral = lista.reduce((t, c) => t + Number(c.valor), 0);
  const totalCombustivel = lista.filter((c) => c.tipo === "combustivel").reduce((t, c) => t + Number(c.valor), 0);
  const totalPortagem = lista.filter((c) => c.tipo === "portagem").reduce((t, c) => t + Number(c.valor), 0);
  const outrosCustos = totalGeral - totalCombustivel - totalPortagem;

  const filtrosAtivos: FiltroAtivo[] = [];
  if (pesquisa.trim()) {
    filtrosAtivos.push({
      id: "pesquisa",
      label: `Pesquisa: ${pesquisa}`,
      onRemover: () => setPesquisa(""),
    });
  }
  if (filtroTipo !== "todos") {
    filtrosAtivos.push({
      id: "tipo",
      label: `Tipo: ${EXPENSE_TIPOS[filtroTipo as keyof typeof EXPENSE_TIPOS] ?? filtroTipo}`,
      onRemover: () => setFiltroTipo("todos"),
    });
  }

  const limparFiltros = () => {
    setPesquisa("");
    setFiltroTipo("todos");
  };

  const exportarPdf = async () => {
    await exportarRelatorioPdf({
      titulo: "Relatório de Custos Operacionais",
      subtitulo: `Total: ${custosFiltrados.length} lançamentos filtrados (${euro(total)})`,
      kpis: [
        { label: "Total Geral", valor: euro(totalGeral) },
        { label: "Combustível", valor: euro(totalCombustivel) },
        { label: "Portagens", valor: euro(totalPortagem) },
        { label: "Outros / Oficina", valor: euro(outrosCustos) },
      ],
      colunas: ["Data", "Tipo", "Responsável", "Descrição", "Valor (€)"],
      linhas: custosFiltrados.map((c) => {
        const perf = (perfis.data ?? []).find((p) => p.id === c.user_id);
        return [
          dataCurta(c.data),
          EXPENSE_TIPOS[c.tipo as keyof typeof EXPENSE_TIPOS] ?? c.tipo,
          perf?.nome || "—",
          c.descricao || "Sem descrição",
          euro(Number(c.valor)),
        ];
      }),
      nomeArquivo: "custos-operacionais",
    });
  };

  return (
    <AdminShell
      titulo="Custos operacionais"
      descricao="Combustível, portagens e estacionamento registados em euros."
      acoes={
        <div className="flex items-center gap-2">
          <BotaoExportarPdf onExportar={exportarPdf} />
          <Button size="sm" disabled={!valor || criar.isPending} onClick={() => criar.mutate()}>
            <Plus className="mr-1.5 size-4" /> Registar custo
          </Button>
        </div>
      }
    >
      {/* 1. Filtros no topo */}
      <FilterBar ativos={filtrosAtivos} onLimpar={limparFiltros}>
        <SearchInput
          placeholder="Pesquisar descrição do custo…"
          valor={pesquisa}
          onChange={setPesquisa}
          className="w-full sm:w-64"
        />
        <FiltroSelect
          rotulo="Tipo de Custo"
          valor={filtroTipo}
          onChange={setFiltroTipo}
          opcoes={[
            { valor: "todos", label: "Todos os tipos" },
            ...Object.entries(EXPENSE_TIPOS).map(([val, label]) => ({ valor: val, label })),
          ]}
        />
      </FilterBar>

      {/* 2. Cards de KPI */}
      <div className="mb-4">
        <KpiStrip
          ariaLabel="Totais de custos operacionais"
          itens={[
            { label: "Total Registado", valor: euro(totalGeral) },
            { label: "Combustível", valor: euro(totalCombustivel), tone: "warning" },
            { label: "Portagens", valor: euro(totalPortagem), tone: "info" },
            { label: "Outros / Oficina", valor: euro(outrosCustos), tone: "muted" },
          ]}
        />
      </div>

      {/* 3. Formulário e Lista de Lançamentos Padronizada com Paginação */}
      <div className="grid gap-4 lg:grid-cols-[360px_1fr]">
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Registar custo</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="space-y-1.5">
              <Label>Tipo</Label>
              <Select value={tipo} onValueChange={(v) => setTipo(v as typeof tipo)}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {Object.entries(EXPENSE_TIPOS).map(([k, label]) => (
                    <SelectItem key={k} value={k}>
                      {label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="valor">Valor (€)</Label>
              <Input
                id="valor"
                inputMode="decimal"
                value={valor}
                onChange={(e) => setValor(e.target.value)}
                placeholder="24,50"
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="data">Data</Label>
              <CampoData id="data" valor={data} onChange={setData} />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="desc">Descrição</Label>
              <Input id="desc" value={descricao} onChange={(e) => setDescricao(e.target.value)} />
            </div>
            <Button
              className="w-full"
              disabled={!valor || criar.isPending}
              onClick={() => criar.mutate()}
            >
              Registar
            </Button>
          </CardContent>
        </Card>

        <Card className="overflow-hidden">
          <CardHeader className="flex-row items-center justify-between">
            <CardTitle className="text-base">Lançamentos</CardTitle>
            <span className="text-sm numeric-data font-semibold">{euro(total)}</span>
          </CardHeader>
          <CardContent className="divide-y divide-border p-0">
            {custosFiltrados.length === 0 ? (
              <p className="p-6 text-sm text-muted-foreground">Sem custos encontrados para o filtro.</p>
            ) : (
              paginacao.visiveis.map((c) => (
                <div key={c.id} className="flex items-center justify-between gap-3 px-4 py-3">
                  <div className="min-w-0">
                    <p className="text-sm font-semibold">
                      {EXPENSE_TIPOS[c.tipo as keyof typeof EXPENSE_TIPOS] ?? c.tipo}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {dataCurta(c.data)} ·{" "}
                      {(perfis.data ?? []).find((p) => p.id === c.user_id)?.nome ?? "—"}
                      {c.descricao ? ` · ${c.descricao}` : ""}
                    </p>
                  </div>
                  <div className="flex shrink-0 items-center gap-3">
                    <span className="text-sm numeric-data font-semibold">{euro(Number(c.valor))}</span>
                    <Button variant="ghost" size="sm" onClick={() => remover.mutate(c.id)}>
                      Remover
                    </Button>
                  </div>
                </div>
              ))
            )}
          </CardContent>
          {custosFiltrados.length > 0 && <Paginacao estado={paginacao} />}
        </Card>
      </div>
    </AdminShell>
  );
}
