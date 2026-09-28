import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { AdminShell } from "@/components/AdminShell";
import {
  Modal,
  StatusBadge,
  InlineEditField,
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
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetDescription } from "@/components/ui/sheet";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { VEHICLE_ESTADOS } from "@/lib/domain";
import { useAuth } from "@/lib/auth";
import { Eye, Plus, Wrench, ReceiptEuro, FileText, Calendar, Fuel, AlertTriangle, FileDown } from "lucide-react";
import { calcularStatusManutencaoVeiculo } from "@/lib/frota/manutencaoPreventiva";

export const Route = createFileRoute("/_authenticated/veiculos")({
  head: () => ({
    meta: [
      { title: "Carrinhas e Frota" },
      { name: "description", content: "Frota completa, despesas operacionais e agendamentos de manutenção." },
    ],
  }),
  component: Veiculos,
});

const TIPOS_GASTO: Record<string, string> = {
  combustivel: "Combustível",
  portagem: "Portagem / Via Verde",
  manutencao: "Manutenção / Peças",
  limpeza: "Lavagem / Limpeza",
  seguro: "Seguro",
  imposto: "IUC / Impostos",
  outro: "Outro Gasto",
};

function Veiculos() {
  const qc = useQueryClient();
  const { user } = useAuth();

  // Estados do formulário de criação completa de carrinha
  const [aberto, setAberto] = useState(false);
  const [matricula, setMatricula] = useState("");
  const [marca, setMarca] = useState("");
  const [modelo, setModelo] = useState("");
  const [ano, setAno] = useState("");
  const [chassi, setChassi] = useState("");
  const [km, setKm] = useState("0");
  const [combustivel, setCombustivel] = useState("diesel");
  const [lotacaoKg, setLotacaoKg] = useState("1000");
  const [lotacaoM3, setLotacaoM3] = useState("6");
  const [seguroApolice, setSeguroApolice] = useState("");
  const [seguroVencimento, setSeguroVencimento] = useState("");
  const [inspecaoVencimento, setInspecaoVencimento] = useState("");
  const [estafetaInicial, setEstafetaInicial] = useState<string>("nenhum");
  const [notas, setNotas] = useState("");

  const [selecionadoId, setSelecionadoId] = useState<string | null>(null);

  // Queries
  const veiculos = useQuery({
    queryKey: ["veiculos-lista"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("vehicles")
        .select("*")
        .order("matricula");
      if (error) throw error;
      return data ?? [];
    },
  });

  const estafetas = useQuery({
    queryKey: ["estafetas-frota"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("profiles")
        .select("id, nome")
        .eq("ativo", true)
        .order("nome");
      if (error) throw error;
      return data ?? [];
    },
  });

  const gastos = useQuery({
    queryKey: ["vehicle-expenses", selecionadoId],
    enabled: !!selecionadoId,
    queryFn: async () => {
      if (!selecionadoId) return [];
      const { data, error } = await supabase
        .from("vehicle_expenses")
        .select("*")
        .eq("vehicle_id", selecionadoId)
        .order("data", { ascending: false });
      if (error) throw error;
      return data ?? [];
    },
  });

  const manutencoes = useQuery({
    queryKey: ["vehicle-maintenance", selecionadoId],
    enabled: !!selecionadoId,
    queryFn: async () => {
      if (!selecionadoId) return [];
      const { data, error } = await supabase
        .from("vehicle_maintenance")
        .select("*")
        .eq("vehicle_id", selecionadoId)
        .order("data_agendada", { ascending: false });
      if (error) throw error;
      return data ?? [];
    },
  });

  // Mutations
  const criar = useMutation({
    mutationFn: async () => {
      const { error } = await supabase.from("vehicles").insert({
        matricula: matricula.toUpperCase().trim(),
        marca: marca.trim() || null,
        modelo: modelo.trim() || null,
        ano: ano ? Number(ano) : null,
        chassi: chassi.trim() || null,
        km: Number(km) || 0,
        combustivel,
        lotacao_kg: Number(lotacaoKg) || null,
        lotacao_m3: Number(lotacaoM3) || null,
        seguro_apolice: seguroApolice.trim() || null,
        seguro_vencimento: seguroVencimento || null,
        inspecao_vencimento: inspecaoVencimento || null,
        estafeta_id: estafetaInicial === "nenhum" ? null : estafetaInicial,
        notas: notas.trim() || null,
        estado: "ativo",
      });
      if (error) throw error;
    },
    onSuccess: () => {
      toast.success("Carrinha registada com sucesso!");
      setAberto(false);
      // Reset
      setMatricula("");
      setMarca("");
      setModelo("");
      setAno("");
      setChassi("");
      setKm("0");
      setCombustivel("diesel");
      setLotacaoKg("1000");
      setLotacaoM3("6");
      setSeguroApolice("");
      setSeguroVencimento("");
      setInspecaoVencimento("");
      setEstafetaInicial("nenhum");
      setNotas("");
      void qc.invalidateQueries({ queryKey: ["veiculos-lista"] });
    },
    onError: (e: Error) => toast.error(e.message),
  });

  const atualizar = useMutation({
    mutationFn: async (v: { id: string; campos: Record<string, unknown> }) => {
      const { error } = await supabase
        .from("vehicles")
        .update(v.campos as never)
        .eq("id", v.id);
      if (error) throw error;
    },
    onSuccess: () => {
      toast.success("Dados da viatura atualizados.");
      void qc.invalidateQueries({ queryKey: ["veiculos-lista"] });
    },
    onError: (e: Error) => toast.error(e.message),
  });

  // Registar despesa
  const adicionarGasto = useMutation({
    mutationFn: async (novo: {
      vehicle_id: string;
      tipo: string;
      valor: number;
      data: string;
      km_momento?: number;
      descricao?: string;
    }) => {
      const { error } = await supabase.from("vehicle_expenses").insert({
        ...novo,
        estafeta_id: selecionado?.estafeta_id ?? null,
      });
      if (error) throw error;
      if (novo.km_momento && novo.km_momento > (selecionado?.km ?? 0)) {
        await supabase.from("vehicles").update({ km: novo.km_momento }).eq("id", novo.vehicle_id);
      }
    },
    onSuccess: () => {
      toast.success("Despesa registada.");
      void qc.invalidateQueries({ queryKey: ["vehicle-expenses", selecionadoId] });
      void qc.invalidateQueries({ queryKey: ["veiculos-lista"] });
    },
    onError: (e: Error) => toast.error(e.message),
  });

  // Agendar manutenção
  const agendarManutencao = useMutation({
    mutationFn: async (novo: {
      vehicle_id: string;
      data_agendada: string;
      descricao: string;
      oficina?: string;
      km_esperada?: number;
      custo_estimado?: number;
    }) => {
      const { error } = await supabase.from("vehicle_maintenance").insert(novo);
      if (error) throw error;
    },
    onSuccess: () => {
      toast.success("Manutenção agendada com sucesso!");
      void qc.invalidateQueries({ queryKey: ["vehicle-maintenance", selecionadoId] });
    },
    onError: (e: Error) => toast.error(e.message),
  });

  const atualizarStatusManutencao = useMutation({
    mutationFn: async (v: { id: string; status: string; custo_real?: number }) => {
      const { error } = await supabase
        .from("vehicle_maintenance")
        .update({ status: v.status, ...(v.custo_real ? { custo_real: v.custo_real } : {}) })
        .eq("id", v.id);
      if (error) throw error;
    },
    onSuccess: () => {
      toast.success("Estado da manutenção atualizado.");
      void qc.invalidateQueries({ queryKey: ["vehicle-maintenance", selecionadoId] });
    },
    onError: (e: Error) => toast.error(e.message),
  });

  const selecionado = veiculos.data?.find((v) => v.id === selecionadoId);
  const totalGastos = (gastos.data ?? []).reduce((acc, g) => acc + Number(g.valor || 0), 0);

  // Filtros e pesquisa
  const [pesquisa, setPesquisa] = useState("");
  const [filtroEstado, setFiltroEstado] = useState("todos");
  const [filtroCombustivel, setFiltroCombustivel] = useState("todos");

  const veiculosFiltrados = (veiculos.data ?? []).filter((v) => {
    const matchTexto =
      !pesquisa.trim() ||
      v.matricula.toLowerCase().includes(pesquisa.toLowerCase().trim()) ||
      (v.marca && v.marca.toLowerCase().includes(pesquisa.toLowerCase().trim())) ||
      (v.modelo && v.modelo.toLowerCase().includes(pesquisa.toLowerCase().trim()));
    const matchEstado = filtroEstado === "todos" || v.estado === filtroEstado;
    const matchCombustivel = filtroCombustivel === "todos" || v.combustivel === filtroCombustivel;
    return matchTexto && matchEstado && matchCombustivel;
  });

  const paginacao = usePaginacao(veiculosFiltrados, 10);

  // KPIs
  const totalVeiculos = veiculos.data?.length ?? 0;
  const ativas = (veiculos.data ?? []).filter((v) => v.estado === "ativa").length;
  const emOficina = (veiculos.data ?? []).filter((v) => v.estado === "oficina" || v.estado === "inativa").length;
  const comCondutor = (veiculos.data ?? []).filter((v) => !!v.estafeta_id).length;
  const comAlertaManutencao = (veiculos.data ?? []).filter(
    (v) => calcularStatusManutencaoVeiculo(v).nivelAlerta !== "normal",
  ).length;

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
      label: `Estado: ${VEHICLE_ESTADOS[filtroEstado as keyof typeof VEHICLE_ESTADOS]?.label ?? filtroEstado}`,
      onRemover: () => setFiltroEstado("todos"),
    });
  }
  if (filtroCombustivel !== "todos") {
    filtrosAtivos.push({
      id: "combustivel",
      label: `Combustível: ${filtroCombustivel}`,
      onRemover: () => setFiltroCombustivel("todos"),
    });
  }

  const limparFiltros = () => {
    setPesquisa("");
    setFiltroEstado("todos");
    setFiltroCombustivel("todos");
  };

  const exportarPdf = async () => {
    await exportarRelatorioPdf({
      titulo: "Relatório da Frota de Carrinhas",
      subtitulo: `Total: ${veiculosFiltrados.length} carrinhas filtradas`,
      kpis: [
        { label: "Total Carrinhas", valor: totalVeiculos },
        { label: "Operacionais", valor: ativas },
        { label: "Em Oficina / Inativas", valor: emOficina },
        { label: "Com Condutor", valor: comCondutor },
      ],
      colunas: ["Matrícula", "Marca / Modelo", "Combustível", "Estado", "Condutor", "Km"],
      linhas: veiculosFiltrados.map((v) => {
        const est = (estafetas.data ?? []).find((p) => p.id === v.estafeta_id);
        const e = VEHICLE_ESTADOS[v.estado as keyof typeof VEHICLE_ESTADOS];
        return [
          v.matricula,
          `${v.marca || ""} ${v.modelo || ""}`.trim() || "—",
          v.combustivel || "diesel",
          e?.label ?? v.estado,
          est?.nome || "Livre",
          `${v.km?.toLocaleString("pt-PT") ?? 0} km`,
        ];
      }),
      nomeArquivo: "frota-carrinhas",
    });
  };

  return (
    <AdminShell
      titulo="Carrinhas e Frota"
      descricao="Cadastro completo, fichas técnicas, controle de despesas e agendamentos de oficina."
      acoes={
        <AcoesCabecalho
          principal={{
            label: "Nova Carrinha",
            icone: <Plus className="size-4" />,
            onClick: () => setAberto(true),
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

          {/* Modal de Cadastro Completo de Carrinha */}
          <Modal
            aberto={aberto}
            onAbertoChange={setAberto}
            variante="painel"
            titulo="Registo Completo de Carrinha"
            largura="md"
            rodape={
              <>
                <Button variant="outline" onClick={() => setAberto(false)} disabled={criar.isPending}>
                  Cancelar
                </Button>
                <Button onClick={() => criar.mutate()} disabled={!matricula || criar.isPending}>
                  {criar.isPending ? "A guardar…" : "Registar Carrinha"}
                </Button>
              </>
            }
          >
            <div className="space-y-4 max-h-[70vh] overflow-y-auto pr-1">
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <Label htmlFor="c-mat">Matrícula *</Label>
                  <Input id="c-mat" placeholder="ex: AA-00-AA" value={matricula} onChange={(e) => setMatricula(e.target.value.toUpperCase())} />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="c-km">Quilometragem Inicial</Label>
                  <Input id="c-km" type="number" min="0" value={km} onChange={(e) => setKm(e.target.value)} />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div className="space-y-1.5">
                  <Label htmlFor="c-marca">Marca</Label>
                  <Input id="c-marca" placeholder="Renault, Peugeot…" value={marca} onChange={(e) => setMarca(e.target.value)} />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="c-modelo">Modelo</Label>
                  <Input id="c-modelo" placeholder="Kangoo, Partner…" value={modelo} onChange={(e) => setModelo(e.target.value)} />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="c-ano">Ano</Label>
                  <Input id="c-ano" type="number" placeholder="2022" value={ano} onChange={(e) => setAno(e.target.value)} />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <Label htmlFor="c-chassi">Nº Chassi (VIN)</Label>
                  <Input id="c-chassi" placeholder="17 caracteres" value={chassi} onChange={(e) => setChassi(e.target.value)} />
                </div>
                <div className="space-y-1.5">
                  <Label>Combustível</Label>
                  <Select value={combustivel} onValueChange={setCombustivel}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="diesel">Diesel</SelectItem>
                      <SelectItem value="gasolina">Gasolina</SelectItem>
                      <SelectItem value="eletrico">Elétrico</SelectItem>
                      <SelectItem value="hibrido">Híbrido</SelectItem>
                      <SelectItem value="gpl">GPL</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <Label htmlFor="c-kg">Carga Máxima (kg)</Label>
                  <Input id="c-kg" type="number" value={lotacaoKg} onChange={(e) => setLotacaoKg(e.target.value)} />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="c-m3">Volume de Carga (m³)</Label>
                  <Input id="c-m3" type="number" step="0.1" value={lotacaoM3} onChange={(e) => setLotacaoM3(e.target.value)} />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3 border-t pt-3">
                <div className="space-y-1.5">
                  <Label htmlFor="c-seg-ap">Apólice de Seguro</Label>
                  <Input id="c-seg-ap" placeholder="Nº Apólice / Companhia" value={seguroApolice} onChange={(e) => setSeguroApolice(e.target.value)} />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="c-seg-dt">Vencimento do Seguro</Label>
                  <Input id="c-seg-dt" type="date" value={seguroVencimento} onChange={(e) => setSeguroVencimento(e.target.value)} />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <Label htmlFor="c-ipo">Próxima Inspeção (IPO)</Label>
                  <Input id="c-ipo" type="date" value={inspecaoVencimento} onChange={(e) => setInspecaoVencimento(e.target.value)} />
                </div>
                <div className="space-y-1.5">
                  <Label>Estafeta Atribuído</Label>
                  <Select value={estafetaInicial} onValueChange={setEstafetaInicial}>
                    <SelectTrigger><SelectValue placeholder="Selecione condutor..." /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="nenhum">Sem atribuição imediata</SelectItem>
                      {(estafetas.data ?? []).map((est) => (
                        <SelectItem key={est.id} value={est.id}>{est.nome}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="c-notas">Notas / Observações</Label>
                <Textarea id="c-notas" rows={2} placeholder="Histórico prévio, amolgadelas, pneus, etc." value={notas} onChange={(e) => setNotas(e.target.value)} />
              </div>
            </div>
          </Modal>

      {/* 1. Filtros no topo */}
      <FilterBar ativos={filtrosAtivos} onLimpar={limparFiltros}>
        <SearchInput
          placeholder="Pesquisar matrícula, marca, modelo…"
          valor={pesquisa}
          onChange={setPesquisa}
        />
        <FiltroSelect
          rotulo="Estado"
          valor={filtroEstado}
          onChange={setFiltroEstado}
          opcoes={[
            { valor: "todos", label: "Todos os estados" },
            ...Object.entries(VEHICLE_ESTADOS).map(([val, obj]) => ({ valor: val, label: obj.label })),
          ]}
        />
        <FiltroSelect
          rotulo="Combustível"
          valor={filtroCombustivel}
          onChange={setFiltroCombustivel}
          opcoes={[
            { valor: "todos", label: "Todos os combustíveis" },
            { valor: "diesel", label: "Diesel" },
            { valor: "gasolina", label: "Gasolina" },
            { valor: "eletrico", label: "Elétrico" },
            { valor: "hibrido", label: "Híbrido" },
            { valor: "gpl", label: "GPL" },
          ]}
        />
      </FilterBar>

      {/* 2. Cards de KPI */}
      <div className="mb-4">
        <KpiStrip
          ariaLabel="Indicadores da frota"
          itens={[
            { label: "Total Carrinhas", valor: String(totalVeiculos) },
            { label: "Operacionais", valor: String(ativas), tone: "success" },
            { label: "Oficina / Inativas", valor: String(emOficina), tone: emOficina > 0 ? "warning" : "muted" },
            {
              label: "Alertas Manutenção",
              valor: String(comAlertaManutencao),
              tone: comAlertaManutencao > 0 ? "warning" : "success",
            },
            { label: "Com Condutor", valor: String(comCondutor), tone: "info" },
          ]}
        />
      </div>

      {/* 3. Tabela de Carrinhas Padronizada com Paginação */}
      <div className="rounded-md border bg-card overflow-hidden">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Matrícula / Viatura</TableHead>
              <TableHead>Combustível / Capacidade</TableHead>
              <TableHead>Estado Operacional</TableHead>
              <TableHead>Condutor Atribuído</TableHead>
              <TableHead>Quilometragem</TableHead>
              <TableHead className="text-right">Ficha & Ações</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {paginacao.visiveis.map((v) => {
              const e = VEHICLE_ESTADOS[v.estado as keyof typeof VEHICLE_ESTADOS];
              const est = (estafetas.data ?? []).find((p) => p.id === v.estafeta_id);
              const manStatus = calcularStatusManutencaoVeiculo(v);
              return (
                <TableRow key={v.id} className="cursor-pointer hover:bg-accent/50" onClick={() => setSelecionadoId(v.id)}>
                  <TableCell>
                    <div className="flex items-center gap-2">
                      <p className="font-semibold text-base">{v.matricula}</p>
                      {manStatus.nivelAlerta !== "normal" ? (
                        <span
                          className={`inline-flex items-center gap-1 rounded px-1.5 py-0.5 text-[10px] font-medium ${
                            manStatus.nivelAlerta === "critico"
                              ? "bg-destructive/10 text-destructive"
                              : "bg-amber-500/10 text-amber-700 dark:text-amber-400"
                          }`}
                          title={manStatus.motivosAlerta.join(" · ")}
                        >
                          <AlertTriangle className="size-3" />
                          {manStatus.motivosAlerta[0]}
                        </span>
                      ) : null}
                    </div>
                    <p className="text-xs text-muted-foreground">{v.marca ? `${v.marca} ` : ""}{v.modelo || "Sem modelo"}</p>
                  </TableCell>
                  <TableCell>
                    <span className="text-sm capitalize flex items-center gap-1">
                      <Fuel className="size-3 text-muted-foreground" /> {v.combustivel || "Diesel"}
                    </span>
                    <p className="text-xs text-muted-foreground">{v.lotacao_kg ? `${v.lotacao_kg} kg` : ""} {v.lotacao_m3 ? `• ${v.lotacao_m3} m³` : ""}</p>
                  </TableCell>
                  <TableCell>
                    <StatusBadge label={e?.label ?? v.estado} tone={e?.tone ?? "muted"} />
                  </TableCell>
                  <TableCell>
                    <p className="text-sm font-medium">{est?.nome ?? <span className="text-muted-foreground">Livre / Desatribuída</span>}</p>
                  </TableCell>
                  <TableCell>
                    <p className="text-sm numeric-data font-semibold">{v.km?.toLocaleString("pt-PT") ?? 0} km</p>
                  </TableCell>
                  <TableCell className="text-right">
                    <Button variant="ghost" size="icon" onClick={(ev) => { ev.stopPropagation(); setSelecionadoId(v.id); }}>
                      <Eye className="size-4 text-muted-foreground" />
                    </Button>
                  </TableCell>
                </TableRow>
              );
            })}
            {veiculosFiltrados.length === 0 && (
              <TableRow>
                <TableCell colSpan={6} className="text-center h-24 text-muted-foreground">
                  Nenhuma carrinha encontrada para os filtros selecionados.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
        {veiculosFiltrados.length > 0 && <Paginacao estado={paginacao} />}
      </div>

      {/* Sheet Completo da Carrinha com Abas (Ficha, Gastos e Manutenções) */}
      <Sheet open={!!selecionadoId} onOpenChange={(v) => !v && setSelecionadoId(null)}>
        <SheetContent className="w-full sm:max-w-2xl overflow-y-auto">
          <SheetHeader className="mb-4">
            <SheetTitle className="text-xl flex items-center gap-2">
              <span className="bg-primary/10 text-primary px-2.5 py-0.5 rounded font-mono font-bold text-lg">
                {selecionado?.matricula}
              </span>
              <span>{selecionado?.marca} {selecionado?.modelo}</span>
            </SheetTitle>
            <SheetDescription>Ficha completa, registo de despesas e plano de oficina.</SheetDescription>
          </SheetHeader>

          {selecionado && (
            <Tabs defaultValue="ficha" className="w-full">
              <TabsList className="grid grid-cols-3 w-full mb-4">
                <TabsTrigger value="ficha" className="flex items-center gap-1.5 text-xs">
                  <FileText className="size-3.5" /> Ficha Técnica
                </TabsTrigger>
                <TabsTrigger value="gastos" className="flex items-center gap-1.5 text-xs">
                  <ReceiptEuro className="size-3.5" /> Gastos ({gastos.data?.length ?? 0})
                </TabsTrigger>
                <TabsTrigger value="manutencao" className="flex items-center gap-1.5 text-xs">
                  <Wrench className="size-3.5" /> Manutenção ({manutencoes.data?.length ?? 0})
                </TabsTrigger>
              </TabsList>

              {/* ABA 1: FICHA TÉCNICA E OPERACIONAL */}
              <TabsContent value="ficha" className="space-y-4 pb-8">
                <div className="grid grid-cols-2 gap-3 bg-muted/40 p-3 rounded-lg border">
                  <div className="space-y-1">
                    <Label className="text-xs">Estado Operacional</Label>
                    <Select
                      value={selecionado.estado}
                      onValueChange={(val) => atualizar.mutate({ id: selecionado.id, campos: { estado: val } })}
                    >
                      <SelectTrigger className="h-8 text-xs"><SelectValue /></SelectTrigger>
                      <SelectContent>
                        {Object.entries(VEHICLE_ESTADOS).map(([k, val]) => (
                          <SelectItem key={k} value={k}>{val.label}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-1">
                    <Label className="text-xs">Condutor Atribuído</Label>
                    <Select
                      value={selecionado.estafeta_id ?? "nenhum"}
                      onValueChange={(val) =>
                        atualizar.mutate({
                          id: selecionado.id,
                          campos: { estafeta_id: val === "nenhum" ? null : val },
                        })
                      }
                    >
                      <SelectTrigger className="h-8 text-xs"><SelectValue /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="nenhum">Sem condutor</SelectItem>
                        {(estafetas.data ?? []).map((p) => (
                          <SelectItem key={p.id} value={p.id}>{p.nome}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <div className="space-y-2">
                  <InlineEditField label="Quilometragem (km)" valor={selecionado.km?.toString() ?? "0"} onGuardar={(v) => atualizar.mutate({ id: selecionado.id, campos: { km: Number(v) || 0 } })} />
                  <InlineEditField label="Marca" valor={selecionado.marca ?? ""} onGuardar={(v) => atualizar.mutate({ id: selecionado.id, campos: { marca: v } })} />
                  <InlineEditField label="Modelo" valor={selecionado.modelo ?? ""} onGuardar={(v) => atualizar.mutate({ id: selecionado.id, campos: { modelo: v } })} />
                  <InlineEditField label="Ano de Fabrico" valor={selecionado.ano?.toString() ?? ""} onGuardar={(v) => atualizar.mutate({ id: selecionado.id, campos: { ano: v ? parseInt(v, 10) : null } })} />
                  <InlineEditField label="Número de Chassi (VIN)" valor={selecionado.chassi ?? ""} onGuardar={(v) => atualizar.mutate({ id: selecionado.id, campos: { chassi: v } })} />
                  <InlineEditField label="Tipo de Combustível" valor={selecionado.combustivel ?? "diesel"} onGuardar={(v) => atualizar.mutate({ id: selecionado.id, campos: { combustivel: v } })} />
                  <div className="grid grid-cols-2 gap-2">
                    <InlineEditField label="Lotação Carga (kg)" valor={selecionado.lotacao_kg?.toString() ?? ""} onGuardar={(v) => atualizar.mutate({ id: selecionado.id, campos: { lotacao_kg: Number(v) || null } })} />
                    <InlineEditField label="Volume Carga (m³)" valor={selecionado.lotacao_m3?.toString() ?? ""} onGuardar={(v) => atualizar.mutate({ id: selecionado.id, campos: { lotacao_m3: Number(v) || null } })} />
                  </div>
                  <InlineEditField label="Apólice de Seguro" valor={selecionado.seguro_apolice ?? ""} onGuardar={(v) => atualizar.mutate({ id: selecionado.id, campos: { seguro_apolice: v } })} />
                  <InlineEditField label="Vencimento Seguro (YYYY-MM-DD)" valor={selecionado.seguro_vencimento ?? ""} onGuardar={(v) => atualizar.mutate({ id: selecionado.id, campos: { seguro_vencimento: v || null } })} />
                  <InlineEditField label="Vencimento Inspeção IPO (YYYY-MM-DD)" valor={selecionado.inspecao_vencimento ?? ""} onGuardar={(v) => atualizar.mutate({ id: selecionado.id, campos: { inspecao_vencimento: v || null } })} />
                  <InlineEditField label="Notas e Histórico" valor={selecionado.notas ?? ""} onGuardar={(v) => atualizar.mutate({ id: selecionado.id, campos: { notas: v } })} />
                </div>
              </TabsContent>

              {/* ABA 2: LOGS DE GASTOS */}
              <TabsContent value="gastos" className="space-y-4 pb-8">
                <div className="flex items-center justify-between bg-primary/5 p-3 rounded-lg border border-primary/20">
                  <div>
                    <p className="text-xs text-muted-foreground uppercase font-semibold">Total de Gastos Registados</p>
                    <p className="text-2xl font-bold text-primary">€ {totalGastos.toFixed(2)}</p>
                  </div>
                  <NovoGastoModal
                    vehicleId={selecionado.id}
                    kmAtual={selecionado.km ?? 0}
                    onSubmeter={(novo) => adicionarGasto.mutate(novo)}
                  />
                </div>

                <div className="space-y-2">
                  {(gastos.data ?? []).map((g) => (
                    <div key={g.id} className="p-3 bg-muted/30 border rounded-lg flex items-center justify-between text-sm">
                      <div className="space-y-0.5">
                        <div className="flex items-center gap-2">
                          <span className="font-semibold">{TIPOS_GASTO[g.tipo] ?? g.tipo}</span>
                          <span className="text-xs text-muted-foreground font-mono">{g.data}</span>
                        </div>
                        {g.descricao ? <p className="text-xs text-muted-foreground">{g.descricao}</p> : null}
                        {g.km_momento ? <p className="text-xs text-muted-foreground">Ao km {g.km_momento.toLocaleString("pt-PT")}</p> : null}
                      </div>
                      <span className="font-bold text-base text-foreground">€ {Number(g.valor).toFixed(2)}</span>
                    </div>
                  ))}
                  {(gastos.data ?? []).length === 0 && (
                    <p className="text-center text-sm text-muted-foreground py-8">Nenhum gasto registado nesta viatura.</p>
                  )}
                </div>
              </TabsContent>

              {/* ABA 3: AGENDAMENTOS DE MANUTENÇÃO */}
              <TabsContent value="manutencao" className="space-y-4 pb-8">
                <div className="flex items-center justify-between">
                  <p className="text-sm font-semibold">Histórico de Oficina e Revisões</p>
                  <NovoAgendamentoModal
                    vehicleId={selecionado.id}
                    kmAtual={selecionado.km ?? 0}
                    onSubmeter={(novo) => agendarManutencao.mutate(novo)}
                  />
                </div>

                <div className="space-y-2">
                  {(manutencoes.data ?? []).map((m) => (
                    <div key={m.id} className="p-3 bg-muted/40 border rounded-lg space-y-2 text-sm">
                      <div className="flex items-start justify-between">
                        <div>
                          <p className="font-semibold">{m.descricao}</p>
                          <p className="text-xs text-muted-foreground flex items-center gap-1.5 mt-0.5">
                            <Calendar className="size-3" /> Data: {m.data_agendada}
                            {m.oficina ? ` • Oficina: ${m.oficina}` : ""}
                            {m.km_esperada ? ` • Prevista aos ${m.km_esperada} km` : ""}
                          </p>
                        </div>
                        <Select
                          value={m.status}
                          onValueChange={(val) => atualizarStatusManutencao.mutate({ id: m.id, status: val })}
                        >
                          <SelectTrigger className="h-7 text-xs w-32"><SelectValue /></SelectTrigger>
                          <SelectContent>
                            <SelectItem value="pendente">Pendente</SelectItem>
                            <SelectItem value="em_curso">Em curso</SelectItem>
                            <SelectItem value="concluida">Concluída</SelectItem>
                            <SelectItem value="cancelada">Cancelada</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>

                      <div className="flex justify-between items-center text-xs text-muted-foreground border-t pt-2">
                        <span>Custo Estimado: € {m.custo_estimado ? Number(m.custo_estimado).toFixed(2) : "0.00"}</span>
                        <span>Custo Real: € {m.custo_real ? Number(m.custo_real).toFixed(2) : "—"}</span>
                      </div>
                    </div>
                  ))}
                  {(manutencoes.data ?? []).length === 0 && (
                    <p className="text-center text-sm text-muted-foreground py-8">Nenhum agendamento de manutenção registado.</p>
                  )}
                </div>
              </TabsContent>
            </Tabs>
          )}
        </SheetContent>
      </Sheet>
    </AdminShell>
  );
}

function NovoGastoModal({
  vehicleId,
  kmAtual,
  onSubmeter,
}: {
  vehicleId: string;
  kmAtual: number;
  onSubmeter: (gasto: { vehicle_id: string; tipo: string; valor: number; data: string; km_momento?: number; descricao?: string }) => void;
}) {
  const [aberto, setAberto] = useState(false);
  const [tipo, setTipo] = useState("combustivel");
  const [valor, setValor] = useState("");
  const [data, setData] = useState(new Date().toISOString().split("T")[0]);
  const [kmMomento, setKmMomento] = useState(kmAtual.toString());
  const [descricao, setDescricao] = useState("");

  const submeter = () => {
    const v = Number(valor.replace(",", "."));
    if (!v || v <= 0) {
      toast.error("Indique um valor válido.");
      return;
    }
    onSubmeter({
      vehicle_id: vehicleId,
      tipo,
      valor: v,
      data,
      km_momento: Number(kmMomento) || undefined,
      descricao: descricao.trim() || undefined,
    });
    setAberto(false);
    setValor("");
    setDescricao("");
  };

  return (
    <>
      <Button size="sm" onClick={() => setAberto(true)}>
        <Plus className="mr-1 size-3.5" /> Registar Gasto
      </Button>
      <Modal
        aberto={aberto}
        onAbertoChange={setAberto}
        titulo="Registar Despesa do Veículo"
        descricao="Abastecimentos, portagens, reparações ou taxas."
        rodape={
          <>
            <Button variant="outline" onClick={() => setAberto(false)}>Cancelar</Button>
            <Button onClick={submeter}>Salvar Despesa</Button>
          </>
        }
      >
        <div className="space-y-3">
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1">
              <Label>Tipo de Gasto</Label>
              <Select value={tipo} onValueChange={setTipo}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  {Object.entries(TIPOS_GASTO).map(([k, label]) => (
                    <SelectItem key={k} value={k}>{label}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1">
              <Label>Valor (€) *</Label>
              <Input type="number" step="0.01" placeholder="0.00" value={valor} onChange={(e) => setValor(e.target.value)} />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1">
              <Label>Data</Label>
              <Input type="date" value={data} onChange={(e) => setData(e.target.value)} />
            </div>
            <div className="space-y-1">
              <Label>Quilometragem</Label>
              <Input type="number" value={kmMomento} onChange={(e) => setKmMomento(e.target.value)} />
            </div>
          </div>

          <div className="space-y-1">
            <Label>Descrição / Posto / Detalhes</Label>
            <Input placeholder="ex: Galp A1, 45 litros gasóleo" value={descricao} onChange={(e) => setDescricao(e.target.value)} />
          </div>
        </div>
      </Modal>
    </>
  );
}

function NovoAgendamentoModal({
  vehicleId,
  kmAtual,
  onSubmeter,
}: {
  vehicleId: string;
  kmAtual: number;
  onSubmeter: (agenda: { vehicle_id: string; data_agendada: string; descricao: string; oficina?: string; km_esperada?: number; custo_estimado?: number }) => void;
}) {
  const [aberto, setAberto] = useState(false);
  const [dataAgendada, setDataAgendada] = useState("");
  const [descricao, setDescricao] = useState("");
  const [oficina, setOficina] = useState("");
  const [kmEsperada, setKmEsperada] = useState((kmAtual + 10000).toString());
  const [custoEstimado, setCustoEstimado] = useState("");

  const submeter = () => {
    if (!descricao.trim()) {
      toast.error("Indique a descrição da manutenção.");
      return;
    }
    if (!dataAgendada) {
      toast.error("Selecione a data agendada.");
      return;
    }
    onSubmeter({
      vehicle_id: vehicleId,
      data_agendada: dataAgendada,
      descricao: descricao.trim(),
      oficina: oficina.trim() || undefined,
      km_esperada: Number(kmEsperada) || undefined,
      custo_estimado: Number(custoEstimado.replace(",", ".")) || undefined,
    });
    setAberto(false);
    setDescricao("");
    setOficina("");
    setCustoEstimado("");
  };

  return (
    <>
      <Button size="sm" variant="outline" onClick={() => setAberto(true)}>
        <Plus className="mr-1 size-3.5" /> Agendar Manutenção
      </Button>
      <Modal
        aberto={aberto}
        onAbertoChange={setAberto}
        titulo="Agendar Manutenção / Oficina"
        descricao="Revisões periódicas, troca de óleo, pneus ou inspeção."
        rodape={
          <>
            <Button variant="outline" onClick={() => setAberto(false)}>Cancelar</Button>
            <Button onClick={submeter}>Agendar</Button>
          </>
        }
      >
        <div className="space-y-3">
          <div className="space-y-1">
            <Label>Descrição da Intervenção *</Label>
            <Input placeholder="ex: Mudança de óleo + filtro aos 120.000 km" value={descricao} onChange={(e) => setDescricao(e.target.value)} />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1">
              <Label>Data Agendada *</Label>
              <Input type="date" value={dataAgendada} onChange={(e) => setDataAgendada(e.target.value)} />
            </div>
            <div className="space-y-1">
              <Label>Oficina / Concessionário</Label>
              <Input placeholder="ex: Midas Lisboa / Norauto" value={oficina} onChange={(e) => setOficina(e.target.value)} />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1">
              <Label>Quilometragem Prevista</Label>
              <Input type="number" value={kmEsperada} onChange={(e) => setKmEsperada(e.target.value)} />
            </div>
            <div className="space-y-1">
              <Label>Custo Estimado (€)</Label>
              <Input type="number" step="0.01" placeholder="ex: 150.00" value={custoEstimado} onChange={(e) => setCustoEstimado(e.target.value)} />
            </div>
          </div>
        </div>
      </Modal>
    </>
  );
}
