import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { toast } from "sonner";
import { Sparkles, FileDown } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { AdminShell } from "@/components/AdminShell";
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
  AcoesCabecalho,
  type FiltroAtivo,
} from "@/shared";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { registarOcorrencia } from "@/lib/ocorrencias.functions";

export const Route = createFileRoute("/_authenticated/ocorrencias")({
  head: () => ({
    meta: [
      { title: "Ocorrências" },
      {
        name: "description",
        content: "Registo de ocorrências de entrega com classificação e próximos passos por IA.",
      },
      { property: "og:title", content: "Ocorrências" },
      {
        property: "og:description",
        content: "Descreva a ocorrência e receba classificação e próximos passos.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Ocorrencias,
});

const CATEGORIAS: Record<string, string> = {
  destinatario_ausente: "Destinatário ausente",
  morada_incorreta: "Morada incorreta",
  encomenda_danificada: "Encomenda danificada",
  recusa: "Recusa",
  atraso: "Atraso",
  acidente_veiculo: "Acidente / veículo",
  seguranca: "Segurança",
  outro: "Outro",
};
const GRAVIDADE: Record<
  string,
  { label: string; tone: "muted" | "info" | "warning" | "destructive" }
> = {
  baixa: { label: "Baixa", tone: "muted" },
  media: { label: "Média", tone: "info" },
  alta: { label: "Alta", tone: "warning" },
  critica: { label: "Crítica", tone: "destructive" },
};

function Ocorrencias() {
  const qc = useQueryClient();
  const registar = useServerFn(registarOcorrencia);
  const [texto, setTexto] = useState("");
  const [aEnviar, setAEnviar] = useState(false);

  const lista = useQuery({
    queryKey: ["ocorrencias"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("incidents")
        .select("*")
        .order("created_at", { ascending: false })
        .limit(50);
      if (error) throw error;
      return data;
    },
  });

  // Filtros e pesquisa
  const [pesquisa, setPesquisa] = useState("");
  const [filtroCategoria, setFiltroCategoria] = useState("todos");
  const [filtroGravidade, setFiltroGravidade] = useState("todos");

  const dadosLista = lista.data ?? [];

  const ocorrenciasFiltradas = dadosLista.filter((o) => {
    const matchTexto =
      !pesquisa.trim() ||
      (o.descricao && o.descricao.toLowerCase().includes(pesquisa.toLowerCase().trim())) ||
      (o.resumo && o.resumo.toLowerCase().includes(pesquisa.toLowerCase().trim()));
    const matchCategoria = filtroCategoria === "todos" || o.categoria === filtroCategoria;
    const matchGravidade = filtroGravidade === "todos" || o.gravidade === filtroGravidade;
    return matchTexto && matchCategoria && matchGravidade;
  });

  const paginacao = usePaginacao(ocorrenciasFiltradas, 10);

  // KPIs
  const totalOcorrencias = dadosLista.length;
  const criticasAltas = dadosLista.filter((o) => o.gravidade === "critica" || o.gravidade === "alta").length;
  const mediasBaixas = dadosLista.filter((o) => o.gravidade === "media" || o.gravidade === "baixa").length;
  const hoje = new Date().toISOString().slice(0, 10);
  const registadasHoje = dadosLista.filter((o) => o.created_at && o.created_at.startsWith(hoje)).length;

  const filtrosAtivos: FiltroAtivo[] = [];
  if (pesquisa.trim()) {
    filtrosAtivos.push({
      id: "pesquisa",
      label: `Pesquisa: ${pesquisa}`,
      onRemover: () => setPesquisa(""),
    });
  }
  if (filtroCategoria !== "todos") {
    filtrosAtivos.push({
      id: "categoria",
      label: `Categoria: ${CATEGORIAS[filtroCategoria] ?? filtroCategoria}`,
      onRemover: () => setFiltroCategoria("todos"),
    });
  }
  if (filtroGravidade !== "todos") {
    filtrosAtivos.push({
      id: "gravidade",
      label: `Gravidade: ${GRAVIDADE[filtroGravidade]?.label ?? filtroGravidade}`,
      onRemover: () => setFiltroGravidade("todos"),
    });
  }

  const limparFiltros = () => {
    setPesquisa("");
    setFiltroCategoria("todos");
    setFiltroGravidade("todos");
  };

  const exportarPdf = async () => {
    await exportarRelatorioPdf({
      titulo: "Relatório de Ocorrências e Incidentes",
      subtitulo: `Total: ${ocorrenciasFiltradas.length} ocorrências filtradas`,
      kpis: [
        { label: "Total Registadas", valor: totalOcorrencias },
        { label: "Críticas / Altas", valor: criticasAltas },
        { label: "Médias / Baixas", valor: mediasBaixas },
        { label: "Hoje", valor: registadasHoje },
      ],
      colunas: ["Data / Hora", "Categoria", "Gravidade", "Resumo", "Descrição"],
      linhas: ocorrenciasFiltradas.map((o) => [
        new Date(o.created_at).toLocaleString("pt-PT"),
        CATEGORIAS[o.categoria ?? ""] ?? "Outro",
        GRAVIDADE[o.gravidade ?? ""]?.label ?? "—",
        o.resumo || "Sem resumo",
        o.descricao || "",
      ]),
      nomeArquivo: "ocorrencias-incidentes",
    });
  };

  async function enviar() {
    if (texto.trim().length < 10) {
      toast.error("Descreva a ocorrência com pelo menos 10 caracteres.");
      return;
    }
    setAEnviar(true);
    try {
      await registar({ data: { descricao: texto.trim(), stop_id: null } });
      setTexto("");
      toast.success("Ocorrência classificada.");
      void qc.invalidateQueries({ queryKey: ["ocorrencias"] });
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Falha ao registar.");
    } finally {
      setAEnviar(false);
    }
  }

  return (
    <AdminShell
      titulo="Ocorrências"
      descricao="Descreva o que aconteceu. A IA classifica e sugere os próximos passos."
      acoes={
        <AcoesCabecalho
          principal={{
            label: aEnviar ? "A classificar…" : "Classificar ocorrência",
            icone: <Sparkles className="size-4" />,
            onClick: () => void enviar(),
            disabled: aEnviar || texto.trim().length < 10,
          }}
          secundarias={[
            {
              label: "Exportar PDF",
              icone: <FileDown className="size-4 text-primary" />,
              onClick: () => void exportarPdf(),
            },
          ]}
        />
      }
    >
      {/* 1. Filtros no topo */}
      <FilterBar ativos={filtrosAtivos} onLimpar={limparFiltros}>
        <SearchInput
          placeholder="Pesquisar resumo ou descrição…"
          valor={pesquisa}
          onChange={setPesquisa}
        />
        <FiltroSelect
          rotulo="Categoria"
          valor={filtroCategoria}
          onChange={setFiltroCategoria}
          opcoes={[
            { valor: "todos", label: "Todas as categorias" },
            ...Object.entries(CATEGORIAS).map(([val, label]) => ({ valor: val, label })),
          ]}
        />
        <FiltroSelect
          rotulo="Gravidade"
          valor={filtroGravidade}
          onChange={setFiltroGravidade}
          opcoes={[
            { valor: "todos", label: "Todas as gravidades" },
            ...Object.entries(GRAVIDADE).map(([val, obj]) => ({ valor: val, label: obj.label })),
          ]}
        />
      </FilterBar>

      {/* 2. Cards de KPI */}
      <div className="mb-4">
        <KpiStrip
          ariaLabel="Indicadores de ocorrências"
          itens={[
            { label: "Total Registadas", valor: String(totalOcorrencias) },
            { label: "Críticas / Altas", valor: String(criticasAltas), tone: criticasAltas > 0 ? "destructive" : "muted" },
            { label: "Médias / Baixas", valor: String(mediasBaixas), tone: "warning" },
            { label: "Hoje", valor: String(registadasHoje), tone: "info" },
          ]}
        />
      </div>

      <Card className="mb-6">
        <CardHeader>
          <CardTitle className="text-base">Nova ocorrência</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <Textarea
            rows={4}
            value={texto}
            onChange={(e) => setTexto(e.target.value)}
            placeholder="Ex.: O estafeta da rota Lisboa Centro chegou à Rua Augusta 120 e a caixa estava amolgada; o cliente recusou receber."
          />
          <Button onClick={() => void enviar()} disabled={aEnviar}>
            <Sparkles className="size-4 mr-1.5" />
            {aEnviar ? "A classificar…" : "Classificar ocorrência"}
          </Button>
        </CardContent>
      </Card>

      {/* 3. Lista Padronizada de Ocorrências com Paginação */}
      <div className="space-y-3">
        {ocorrenciasFiltradas.length === 0 ? (
          <p className="text-sm text-muted-foreground p-4 text-center">Nenhuma ocorrência encontrada.</p>
        ) : null}
        {paginacao.visiveis.map((o) => {
          const g = GRAVIDADE[o.gravidade ?? ""];
          const passos = Array.isArray(o.proximos_passos) ? (o.proximos_passos as string[]) : [];
          return (
            <Card key={o.id}>
              <CardContent className="space-y-2 pt-5">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-sm font-semibold">
                    {CATEGORIAS[o.categoria ?? ""] ?? "Sem categoria"}
                  </span>
                  {g ? (
                    <StatusBadge label={`Gravidade ${g.label.toLowerCase()}`} tone={g.tone} />
                  ) : null}
                  <span className="ml-auto text-xs text-muted-foreground">
                    {new Date(o.created_at).toLocaleString("pt-PT")}
                  </span>
                </div>
                {o.resumo ? <p className="text-sm font-medium">{o.resumo}</p> : null}
                <p className="text-xs text-muted-foreground">{o.descricao}</p>
                {passos.length ? (
                  <ol className="list-decimal space-y-1 pl-5 text-sm">
                    {passos.map((p, i) => (
                      <li key={i}>{p}</li>
                    ))}
                  </ol>
                ) : null}
              </CardContent>
            </Card>
          );
        })}
        {ocorrenciasFiltradas.length > 0 && (
          <div className="rounded-md border bg-card overflow-hidden">
            <Paginacao estado={paginacao} />
          </div>
        )}
      </div>
    </AdminShell>
  );
}
