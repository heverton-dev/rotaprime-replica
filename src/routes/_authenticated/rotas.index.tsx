import { createFileRoute, Link } from "@tanstack/react-router";
import { useState, useMemo } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { AdminShell } from "@/components/AdminShell";
import {
  CampoData,
  Modal,
  StatusBadge,
  SegmentedTabs,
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
import { Plus, ScanBarcode, Sparkles, AlertTriangle, FileDown } from "lucide-react";
import { LeitorCodigo } from "@/components/estafeta/LeitorCodigo";
import { RotaManifestoScanModal, type ItemParadaScan } from "@/components/RotaManifestoScanModal";
import { detectarConflitosRotas } from "@/lib/geo/conflitoRotas";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent } from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { ROUTE_ESTADOS, dataCurta, euro } from "@/lib/domain";
import { geocodificar } from "@/lib/geocode";

export const Route = createFileRoute("/_authenticated/rotas/")({
  head: () => ({
    meta: [
      { title: "Rotas" },
      {
        name: "description",
        content: "Criação, otimização e acompanhamento das rotas diárias de entrega e recolha.",
      },
      { property: "og:title", content: "Rotas" },
      { property: "og:description", content: "Criação e acompanhamento das rotas diárias." },
    ],
  }),
  component: Rotas,
});

function Rotas() {
  const qc = useQueryClient();
  const [aberto, setAberto] = useState(false);
  const [nome, setNome] = useState("");
  const [data, setData] = useState(new Date().toISOString().slice(0, 10));
  const [valor, setValor] = useState("0.85");
  const [zonaId, setZonaId] = useState("nenhum");
  const [estafeta, setEstafeta] = useState("nenhum");
  const [veiculo, setVeiculo] = useState("nenhum");
  const [moradas, setMoradas] = useState("");
  const [modoInput, setModoInput] = useState("texto");
  const [leitorAberto, setLeitorAberto] = useState(false);
  const [scanModalAberto, setScanModalAberto] = useState(false);

  function onScanItensImportados(itens: ItemParadaScan[]) {
    const novasLinhas = itens.map(
      (it) => `${it.cliente} | ${it.morada} | ${it.codigo_postal || ""}`
    );
    setMoradas((m) => (m ? m + "\n" + novasLinhas.join("\n") : novasLinhas.join("\n")));
    setModoInput("texto");
    toast.success(`${itens.length} paradas importadas do Scan / OCR.`);
  }

  const rotas = useQuery({
    queryKey: ["rotas-todas"],
    queryFn: async () => {
      const { data: d, error } = await supabase
        .from("delivery_routes")
        .select("id, nome, data, estado, valor_por_parada, estafeta_id, vehicle_id")
        .order("data", { ascending: false });
      if (error) throw error;
      return d;
    },
  });

  const contagens = useQuery({
    queryKey: ["contagem-paradas"],
    queryFn: async () => {
      const { data: d, error } = await supabase
        .from("stops")
        .select("id, route_id, estado, lat, lng");
      if (error) throw error;
      return d;
    },
  });

  const conflitosPorRota = useMemo(() => {
    return detectarConflitosRotas(rotas.data ?? [], contagens.data ?? []);
  }, [rotas.data, contagens.data]);

  const perfis = useQuery({
    queryKey: ["perfis"],
    queryFn: async () => {
      const { data: d, error } = await supabase
        .from("profiles")
        .select("id, nome, valor_entrega")
        .order("nome");
      if (error) throw error;
      return d;
    },
  });

  const veiculos = useQuery({
    queryKey: ["veiculos"],
    queryFn: async () => {
      const { data: d, error } = await supabase.from("vehicles").select("id, matricula, estado");
      if (error) throw error;
      return d;
    },
  });

  const zonas = useQuery({
    queryKey: ["zonas-todas"],
    queryFn: async () => {
      const { data, error } = await supabase.from("zones").select("id, nome, estafeta_id, vehicle_id").order("nome");
      if (error) throw error;
      return data;
    },
  });

  const criar = useMutation({
    mutationFn: async () => {
      let finalValor = Number(valor) || 0;
      if (estafeta !== "nenhum") {
        const p = perfis.data?.find((x) => x.id === estafeta);
        if (p && p.valor_entrega != null) {
          finalValor = Number(p.valor_entrega);
        }
      }

      const { data: rota, error } = await supabase
        .from("delivery_routes")
        .insert({
          nome,
          data,
          valor_por_parada: finalValor,
          estafeta_id: estafeta === "nenhum" ? null : estafeta,
          vehicle_id: veiculo === "nenhum" ? null : veiculo,
        })
        .select("id")
        .single();
      if (error) throw error;

      const linhas = moradas
        .split("\n")
        .map((l) => l.trim())
        .filter(Boolean);

      let ordem = 1;
      for (const linha of linhas) {
        const [cliente = "", morada = "", codigo_postal = ""] = linha
          .split("|")
          .map((p) => p.trim());
        const coords = morada ? await geocodificar(`${morada} ${codigo_postal} Portugal`) : null;
        const { error: err2 } = await supabase.from("stops").insert({
          route_id: rota.id,
          ordem: ordem++,
          cliente: cliente || "Destinatário",
          morada: morada || cliente,
          codigo_postal: codigo_postal || null,
          lat: coords?.lat ?? null,
          lng: coords?.lng ?? null,
        });
        if (err2) throw err2;
      }
      return rota.id;
    },
    onSuccess: () => {
      toast.success("Rota criada.");
      setAberto(false);
      setNome("");
      setMoradas("");
      void qc.invalidateQueries({ queryKey: ["rotas-todas"] });
      void qc.invalidateQueries({ queryKey: ["contagem-paradas"] });
    },
    onError: (e: Error) => toast.error(e.message),
  });

  // Filtros e pesquisa
  const [pesquisa, setPesquisa] = useState("");
  const [filtroEstado, setFiltroEstado] = useState("todos");
  const [filtroEstafeta, setFiltroEstafeta] = useState("todos");

  const rotasFiltradas = (rotas.data ?? []).filter((r) => {
    const matchTexto =
      !pesquisa.trim() || r.nome.toLowerCase().includes(pesquisa.toLowerCase().trim());
    const matchEstado = filtroEstado === "todos" || r.estado === filtroEstado;
    const matchEstafeta = filtroEstafeta === "todos" || r.estafeta_id === filtroEstafeta;
    return matchTexto && matchEstado && matchEstafeta;
  });

  const paginacao = usePaginacao(rotasFiltradas, 10);

  // KPIs
  const totalRotas = rotas.data?.length ?? 0;
  const rotasEmCurso = (rotas.data ?? []).filter((r) => r.estado === "em_curso").length;
  const rotasConcluidas = (rotas.data ?? []).filter((r) => r.estado === "concluida").length;
  const totalParadasGeral = contagens.data?.length ?? 0;
  const totalParadasFeitas = (contagens.data ?? []).filter((s) => s.estado === "concluida").length;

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
      label: `Estado: ${ROUTE_ESTADOS[filtroEstado as keyof typeof ROUTE_ESTADOS]?.label ?? filtroEstado}`,
      onRemover: () => setFiltroEstado("todos"),
    });
  }
  if (filtroEstafeta !== "todos") {
    const est = (perfis.data ?? []).find((p) => p.id === filtroEstafeta);
    filtrosAtivos.push({
      id: "estafeta",
      label: `Estafeta: ${est?.nome ?? "Atribuído"}`,
      onRemover: () => setFiltroEstafeta("todos"),
    });
  }

  const limparFiltros = () => {
    setPesquisa("");
    setFiltroEstado("todos");
    setFiltroEstafeta("todos");
  };

  const exportarPdf = async () => {
    await exportarRelatorioPdf({
      titulo: "Relatório de Rotas e Distribuição",
      subtitulo: `Total: ${rotasFiltradas.length} rotas filtradas`,
      kpis: [
        { label: "Total Rotas", valor: totalRotas },
        { label: "Em Curso", valor: rotasEmCurso },
        { label: "Concluídas", valor: rotasConcluidas },
        { label: "Paradas Feitas", valor: `${totalParadasFeitas} / ${totalParadasGeral}` },
      ],
      colunas: ["Rota", "Data", "Estafeta Atribuído", "Carrinha", "Paradas Feitas", "Estado"],
      linhas: rotasFiltradas.map((r) => {
        const paradas = (contagens.data ?? []).filter((s) => s.route_id === r.id);
        const feitas = paradas.filter((s) => s.estado === "concluida").length;
        const est = (perfis.data ?? []).find((p) => p.id === r.estafeta_id);
        const v = (veiculos.data ?? []).find((x) => x.id === r.vehicle_id);
        const e = ROUTE_ESTADOS[r.estado as keyof typeof ROUTE_ESTADOS];
        return [
          r.nome,
          dataCurta(r.data),
          est?.nome || "Sem atribuição",
          v?.matricula || "—",
          `${feitas} / ${paradas.length}`,
          e?.label ?? r.estado,
        ];
      }),
      nomeArquivo: "rotas-distribuicao",
    });
  };

  return (
    <AdminShell
      titulo="Rotas"
      descricao="Criação da rota do dia, atribuição de estafeta e carrinha, e acompanhamento."
      acoes={
        <AcoesCabecalho
          principal={{
            label: "Nova rota",
            icone: <Plus className="size-4" />,
            onClick: () => setAberto(true),
          }}
          secundarias={[
            {
              label: "Scan / OCR",
              icone: <Sparkles className="size-4 text-primary" />,
              onClick: () => setScanModalAberto(true),
            },
            {
              label: "Exportar PDF",
              icone: <FileDown className="size-4 text-primary" />,
              onClick: () => void exportarPdf(),
            },
          ]}
        />
      }
    >
          <Modal
            aberto={aberto}
            onAbertoChange={setAberto}
            variante="painel"
            largura="lg"
            titulo="Criar rota"
            descricao="As moradas são localizadas automaticamente no mapa a partir do código postal."
            rodape={
              <>
                <Button
                  variant="outline"
                  onClick={() => setAberto(false)}
                  disabled={criar.isPending}
                >
                  Cancelar
                </Button>
                <Button disabled={!nome || criar.isPending} onClick={() => criar.mutate()}>
                  {criar.isPending ? "A criar e localizar moradas…" : "Criar rota"}
                </Button>
              </>
            }
          >
            <div className="space-y-3">
              <div className="grid gap-3 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <Label htmlFor="nome">Nome da rota</Label>
                  <Input
                    id="nome"
                    value={nome}
                    onChange={(e) => setNome(e.target.value)}
                    placeholder="Lisboa Centro - Manhã"
                  />
                </div>
                <div className="space-y-1.5">
                  <Label>Zona Geográfica</Label>
                  <Select 
                    value={zonaId} 
                    onValueChange={(z) => {
                       setZonaId(z);
                       if (z !== "nenhum") {
                          const zona = zonas.data?.find((x: any) => x.id === z);
                          if (zona) {
                            if (zona.estafeta_id) setEstafeta(zona.estafeta_id);
                            if (zona.vehicle_id) setVeiculo(zona.vehicle_id);
                          }
                       }
                    }}
                  >
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="nenhum">Nenhuma (Manual)</SelectItem>
                      {(zonas.data ?? []).map((z: any) => <SelectItem key={z.id} value={z.id}>{z.nome}</SelectItem>)}
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <div className="grid gap-3 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <Label htmlFor="data">Data</Label>
                  <CampoData id="data" valor={data} onChange={setData} />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="valor">Valor por parada (€)</Label>
                  <Input
                    id="valor"
                    type="number"
                    step="0.05"
                    value={valor}
                    onChange={(e) => setValor(e.target.value)}
                  />
                </div>
              </div>
              <div className="grid gap-3 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <Label>Estafeta</Label>
                  <Select value={estafeta} onValueChange={setEstafeta}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="nenhum">Sem atribuição</SelectItem>
                      {(perfis.data ?? []).map((p) => (
                        <SelectItem key={p.id} value={p.id}>
                          {p.nome || "Sem nome"}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-1.5">
                  <Label>Carrinha</Label>
                  <Select value={veiculo} onValueChange={setVeiculo}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="nenhum">Sem atribuição</SelectItem>
                      {(veiculos.data ?? []).map((v) => (
                        <SelectItem key={v.id} value={v.id}>
                          {v.matricula}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <div className="space-y-4 pt-2">
                <SegmentedTabs 
                  valor={modoInput} 
                  onChange={setModoInput} 
                  opcoes={[
                    { valor: "texto", label: "Texto / Lote" },
                    { valor: "csv", label: "Importar CSV" },
                    { valor: "form", label: "Scan Etiqueta" },
                  ]} 
                />

                {modoInput === "texto" && (
                  <div className="space-y-1.5 animate-in fade-in zoom-in-95 duration-200">
                    <Label htmlFor="moradas">Paradas (uma por linha)</Label>
                    <Textarea
                      id="moradas"
                      rows={6}
                      value={moradas}
                      onChange={(e) => setMoradas(e.target.value)}
                      placeholder={"Ana Marques | Rua Augusta 24, Lisboa | 1100-048"}
                    />
                    <p className="text-xs text-muted-foreground">
                      Formato: nome do cliente | morada | código postal
                    </p>
                  </div>
                )}

                {modoInput === "csv" && (
                  <div className="space-y-1.5 animate-in fade-in zoom-in-95 duration-200">
                    <Label htmlFor="arquivoCsv">Ficheiro CSV</Label>
                    <Input
                      id="arquivoCsv"
                      type="file"
                      accept=".csv"
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (file) {
                          const reader = new FileReader();
                          reader.onload = (ev) => {
                            const text = ev.target?.result as string;
                            if (text) {
                              const linhas = text.split('\n').slice(1).map(l => {
                                const parts = l.split(',');
                                if(parts.length >= 3) return `${parts[0]} | ${parts[1]} | ${parts[2]}`;
                                return "";
                              }).filter(Boolean);
                              setMoradas(m => m ? m + '\n' + linhas.join('\n') : linhas.join('\n'));
                              setModoInput("texto");
                              toast.success(`${linhas.length} registos extraídos do CSV.`);
                            }
                          };
                          reader.readAsText(file);
                        }
                      }}
                    />
                  </div>
                )}

                {modoInput === "form" && (
                  <div className="space-y-3 rounded-lg border border-border p-4 bg-muted/30 animate-in fade-in zoom-in-95 duration-200">
                    <p className="text-sm font-medium">Bipagem & OCR Inteligente (Scan Contínuo)</p>
                    <p className="text-xs text-muted-foreground">
                      Use a câmara do telemóvel ou leitor para escanear etiquetas por código de barras ou capturar fotos com reconhecimento automático de moradas.
                    </p>
                    <Button variant="default" className="w-full" onClick={() => setScanModalAberto(true)}>
                      <Sparkles className="mr-2 size-4" /> Abrir Estúdio Scan & OCR
                    </Button>
                  </div>
                )}
              </div>
            </div>
          </Modal>
          
          <RotaManifestoScanModal
            aberto={scanModalAberto}
            onAbertoChange={setScanModalAberto}
            onConcluido={onScanItensImportados}
          />
          
          <LeitorCodigo 
            aberto={leitorAberto} 
            onAbertoChange={setLeitorAberto} 
            onLido={(c) => {
              setMoradas(m => m ? m + `\nDestinatário Desconhecido | Etiqueta CTT: ${c} | Sem CEP` : `Destinatário Desconhecido | Etiqueta CTT: ${c} | Sem CEP`);
              setLeitorAberto(false);
              toast.success("Etiqueta lida e inserida.");
            }} 
          />

      {/* 1. Filtros no topo */}
      <FilterBar ativos={filtrosAtivos} onLimpar={limparFiltros}>
        <SearchInput
          placeholder="Pesquisar rota por nome…"
          valor={pesquisa}
          onChange={setPesquisa}
        />
        <FiltroSelect
          rotulo="Estado"
          valor={filtroEstado}
          onChange={setFiltroEstado}
          opcoes={[
            { valor: "todos", label: "Todos os estados" },
            ...Object.entries(ROUTE_ESTADOS).map(([val, obj]) => ({ valor: val, label: obj.label })),
          ]}
        />
        <FiltroSelect
          rotulo="Estafeta"
          valor={filtroEstafeta}
          onChange={setFiltroEstafeta}
          opcoes={[
            { valor: "todos", label: "Todos os estafetas" },
            ...(perfis.data ?? []).map((p) => ({ valor: p.id, label: p.nome || "Sem nome" })),
          ]}
        />
      </FilterBar>

      {/* 2. Cards de KPI */}
      <div className="mb-4">
        <KpiStrip
          ariaLabel="Indicadores de rotas"
          itens={[
            { label: "Total Rotas", valor: String(totalRotas) },
            { label: "Em Curso", valor: String(rotasEmCurso), tone: rotasEmCurso > 0 ? "info" : "muted" },
            { label: "Concluídas", valor: String(rotasConcluidas), tone: "success" },
            { label: "Paradas Entregues", valor: `${totalParadasFeitas}/${totalParadasGeral}` },
          ]}
        />
      </div>

      {/* 3. Lista de Rotas Padronizada com Paginação */}
      <Card className="overflow-hidden">
        <CardContent className="divide-y divide-border p-0">
          {rotasFiltradas.length === 0 ? (
            <p className="p-6 text-sm text-muted-foreground">
              Nenhuma rota encontrada para os filtros selecionados.
            </p>
          ) : (
            paginacao.visiveis.map((r) => {
              const paradas = (contagens.data ?? []).filter((s) => s.route_id === r.id);
              const feitas = paradas.filter((s) => s.estado === "concluida").length;
              const e = ROUTE_ESTADOS[r.estado as keyof typeof ROUTE_ESTADOS];
              const conflitos = conflitosPorRota.get(r.id);
              return (
                <Link
                  key={r.id}
                  to="/rotas/$id"
                  params={{ id: r.id }}
                  className="flex flex-wrap items-center justify-between gap-3 px-4 py-4 transition-colors hover:bg-accent"
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <p className="truncate text-sm font-semibold">{r.nome}</p>
                      {conflitos?.length ? (
                        <span className="inline-flex items-center gap-1 rounded bg-amber-500/10 px-1.5 py-0.5 text-[11px] font-medium text-amber-700 dark:text-amber-400">
                          <AlertTriangle className="size-3 shrink-0" /> Conflito Detectado
                        </span>
                      ) : null}
                    </div>
                    <p className="text-xs text-muted-foreground mt-0.5">
                      {dataCurta(r.data)} · {euro(Number(r.valor_por_parada))} por parada
                    </p>
                    {conflitos?.length ? (
                      <p className="text-[11px] text-amber-600 dark:text-amber-400 mt-0.5">
                        {conflitos[0]?.mensagem}
                      </p>
                    ) : null}
                  </div>
                  <div className="flex items-center gap-3 text-sm">
                    <span className="numeric-data">
                      {feitas}/{paradas.length}
                    </span>
                    <StatusBadge label={e?.label ?? r.estado} tone={e?.tone ?? "muted"} />
                  </div>
                </Link>
              );
            })
          )}
        </CardContent>
        {rotasFiltradas.length > 0 && <Paginacao estado={paginacao} />}
      </Card>
    </AdminShell>
  );
}
