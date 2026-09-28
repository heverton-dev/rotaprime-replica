import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Loader2, MapPinned, Pencil, Plus, Trash2, TriangleAlert, FileDown } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { AdminShell } from "@/components/AdminShell";
import { ZonaMapa } from "@/components/ZonaMapa";
import {
  centroGeometria,
  comporFreguesias,
  conflitosZona,
  freguesiasOcupadas,
  lerGeometria,
  sincronizarCodigosPostais,
  type Freguesia,
} from "@/lib/geo/zonaGeo";
import freguesiasLisboa from "@/lib/geo/freguesias-lisboa.json";
import {
  ConfirmDialog,
  FormField,
  Modal,
  StatusBadge,
  FilterBar,
  SearchInput,
  FiltroSelect,
  KpiStrip,
  PagedList,
  IconButton,
  BotaoExportarPdf,
  exportarRelatorioPdf,
  AcoesCabecalho,
  type FiltroAtivo,
} from "@/shared";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

export const Route = createFileRoute("/_authenticated/zonas")({
  head: () => ({
    meta: [
      { title: "Zonas" },
      {
        name: "description",
        content: "Zonas geográficas de atuação, códigos postais, carrinhas e estafetas atribuídos.",
      },
      { property: "og:title", content: "Zonas" },
      {
        property: "og:description",
        content: "Zonas de atuação com carrinha e estafeta fixos ou dinâmicos.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Zonas,
});

const CORES = ["#c8102e", "#1f3f66", "#2f7d4f", "#b8860b", "#6b4c9a", "#0f7c8c"];
const NENHUM = "__nenhum";

type Zona = {
  id: string;
  nome: string;
  descricao: string | null;
  cor: string;
  codigos_postais: string[];
  poligono: unknown;
  vehicle_id: string | null;
  estafeta_id: string | null;
  atribuicao: string;
  ativa: boolean;
};
type Rascunho = Omit<Zona, "id" | "poligono"> & {
  id?: string;
  /** Freguesias (código DICOFRE) que compõem a zona. */
  freguesias: string[];
  /** Zona antiga desenhada à mão, ainda por converter para freguesias. */
  legado: boolean;
  cps: string;
};

const CATALOGO_FREGUESIAS = freguesiasLisboa.freguesias as Freguesia[];

const lerCps = (texto: string) =>
  texto
    .split(/[\s,;]+/)
    .map((c) => c.trim())
    .filter(Boolean);

/** Conflitos com a regra de exclusividade (freguesias, códigos postais e área). */
const conflitosRascunho = (r: Rascunho, zonas: readonly Zona[]) =>
  conflitosZona(
    {
      id: r.id,
      freguesias: r.freguesias,
      poligonos: comporFreguesias(r.freguesias, CATALOGO_FREGUESIAS),
      codigos_postais: lerCps(r.cps),
    },
    zonas,
    CATALOGO_FREGUESIAS,
  );

const vazio = (): Rascunho => ({
  nome: "",
  descricao: "",
  cor: CORES[0]!,
  codigos_postais: [],
  cps: "",
  freguesias: [],
  legado: false,
  vehicle_id: null,
  estafeta_id: null,
  atribuicao: "fixa",
  ativa: true,
});

function Zonas() {
  const qc = useQueryClient();
  const [rascunho, setRascunho] = useState<Rascunho | null>(null);
  const [apagar, setApagar] = useState<Zona | null>(null);
  const [destaque, setDestaque] = useState<string | null>(null);

  const zonas = useQuery({
    queryKey: ["zonas"],
    queryFn: async () => {
      const { data, error } = await supabase.from("zones").select("*").order("nome");
      if (error) throw error;
      return data as Zona[];
    },
  });
  const estafetas = useQuery({
    queryKey: ["perfis"],
    queryFn: async () => {
      const { data, error } = await supabase.from("profiles").select("id, nome").order("nome");
      if (error) throw error;
      return data;
    },
  });
  const carrinhas = useQuery({
    queryKey: ["veiculos-opcoes"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("vehicles")
        .select("id, matricula, modelo")
        .order("matricula");
      if (error) throw error;
      return data;
    },
  });

  const guardar = useMutation({
    mutationFn: async (r: Rascunho) => {
      const conflitos = conflitosRascunho(r, zonas.data ?? []);
      if (conflitos.length) throw new Error(conflitos.join(" "));
      const poligonos = comporFreguesias(r.freguesias, CATALOGO_FREGUESIAS);
      const c = centroGeometria(poligonos);
      const centro = c
        ? { centro_lat: c[0], centro_lng: c[1] }
        : { centro_lat: null, centro_lng: null };
      const linha = {
        nome: r.nome.trim(),
        descricao: r.descricao?.trim() || null,
        cor: r.cor,
        codigos_postais: lerCps(r.cps),
        poligono: { freguesias: r.freguesias, poligonos },
        vehicle_id: r.vehicle_id,
        estafeta_id: r.estafeta_id,
        atribuicao: r.atribuicao,
        ativa: r.ativa,
        ...centro,
      };
      const { error } = r.id
        ? await supabase
            .from("zones")
            .update(linha as never)
            .eq("id", r.id)
        : await supabase.from("zones").insert(linha as never);
      if (error) throw error;
    },
    onSuccess: () => {
      toast.success("Zona guardada.");
      setRascunho(null);
      void qc.invalidateQueries({ queryKey: ["zonas"] });
    },
    onError: (e: Error) => toast.error(e.message),
  });

  const remover = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from("zones").delete().eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => {
      toast.success("Zona eliminada.");
      setApagar(null);
      void qc.invalidateQueries({ queryKey: ["zonas"] });
    },
    onError: (e: Error) => toast.error(e.message),
  });

  const lista = zonas.data ?? [];
  const conflitos = rascunho ? conflitosRascunho(rascunho, lista) : [];
  const nomeEstafeta = (id: string | null) => estafetas.data?.find((e) => e.id === id)?.nome;
  const matricula = (id: string | null) => carrinhas.data?.find((c) => c.id === id)?.matricula;
  const editar = (z: Zona) => {
    const g = lerGeometria(z.poligono);
    setRascunho({
      ...z,
      freguesias: g.freguesias,
      legado: !g.freguesias.length && g.poligonos.length > 0,
      cps: z.codigos_postais.join(", "),
    });
  };

  // Filtros e pesquisa
  const [pesquisa, setPesquisa] = useState("");
  const [filtroAtiva, setFiltroAtiva] = useState("todos");

  const zonasFiltradas = lista.filter((z) => {
    const matchTexto =
      !pesquisa.trim() ||
      z.nome.toLowerCase().includes(pesquisa.toLowerCase().trim()) ||
      z.codigos_postais.some((cp) => cp.includes(pesquisa.trim()));
    const matchAtiva =
      filtroAtiva === "todos" ||
      (filtroAtiva === "ativa" && z.ativa) ||
      (filtroAtiva === "inativa" && !z.ativa);
    return matchTexto && matchAtiva;
  });

  // KPIs
  const totalZonas = lista.length;
  const zonasAtivas = lista.filter((z) => z.ativa).length;
  const comEstafeta = lista.filter((z) => !!z.estafeta_id).length;
  const totalCps = new Set(lista.flatMap((z) => z.codigos_postais)).size;

  const filtrosAtivos: FiltroAtivo[] = [];
  if (pesquisa.trim()) {
    filtrosAtivos.push({
      id: "pesquisa",
      label: `Pesquisa: ${pesquisa}`,
      onRemover: () => setPesquisa(""),
    });
  }
  if (filtroAtiva !== "todos") {
    filtrosAtivos.push({
      id: "ativa",
      label: `Estado: ${filtroAtiva === "ativa" ? "Ativas" : "Inativas"}`,
      onRemover: () => setFiltroAtiva("todos"),
    });
  }

  const limparFiltros = () => {
    setPesquisa("");
    setFiltroAtiva("todos");
  };

  const exportarPdf = async () => {
    await exportarRelatorioPdf({
      titulo: "Relatório de Zonas Operacionais",
      subtitulo: `Total: ${zonasFiltradas.length} zonas filtradas`,
      kpis: [
        { label: "Total Zonas", valor: totalZonas },
        { label: "Ativas", valor: zonasAtivas },
        { label: "Com Estafeta", valor: comEstafeta },
        { label: "Códigos Postais", valor: totalCps },
      ],
      colunas: ["Zona", "Estado", "Atribuição", "Estafeta", "Carrinha", "Códigos Postais"],
      linhas: zonasFiltradas.map((z) => [
        z.nome,
        z.ativa ? "Ativa" : "Inativa",
        z.atribuicao === "fixa" ? "Fixa" : "Dinâmica",
        nomeEstafeta(z.estafeta_id) || "Por atribuir",
        matricula(z.vehicle_id) || "Por atribuir",
        z.codigos_postais.join(", ") || "Nenhum",
      ]),
      nomeArquivo: "zonas-operacionais",
    });
  };

  return (
    <AdminShell
      titulo="Zonas"
      descricao="Porções geográficas de atuação, cada uma com carrinha e estafeta fixos ou dinâmicos."
      acoes={
        <AcoesCabecalho
          principal={{
            label: "Nova zona",
            icone: <Plus className="size-4" />,
            onClick: () => setRascunho(vazio()),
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
          placeholder="Pesquisar por nome de zona ou código postal…"
          valor={pesquisa}
          onChange={setPesquisa}
        />
        <FiltroSelect
          rotulo="Estado da Zona"
          valor={filtroAtiva}
          onChange={setFiltroAtiva}
          opcoes={[
            { valor: "todos", label: "Todas as zonas" },
            { valor: "ativa", label: "Apenas ativas" },
            { valor: "inativa", label: "Apenas inativas" },
          ]}
        />
      </FilterBar>

      {/* 2. Cards de KPI */}
      <div className="mb-4">
        <KpiStrip
          ariaLabel="Indicadores de zonas"
          itens={[
            { label: "Total Zonas", valor: String(totalZonas) },
            { label: "Zonas Ativas", valor: String(zonasAtivas), tone: "success" },
            { label: "Com Estafeta", valor: String(comEstafeta), tone: "info" },
            { label: "Códigos Postais", valor: String(totalCps) },
          ]}
        />
      </div>

      {/* 3. Mapa e Lista de Zonas Padronizada com Paginação */}
      <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_380px]">
        <ZonaMapa
          altura={560}
          zonas={zonasFiltradas.map((z) => ({
            id: z.id,
            nome: z.nome,
            cor: z.cor,
            destacada: z.id === destaque,
            poligonos: lerGeometria(z.poligono).poligonos,
          }))}
        />
        <div className="flex flex-col overflow-hidden rounded-lg border border-border bg-card shadow-elev-1 lg:h-[560px]">
          <PagedList
            className="min-h-0 flex-1"
            classeLista="min-h-0 flex-1 overflow-y-auto"
            itens={zonasFiltradas}
            chave={(z) => z.id}
            aCarregar={zonas.isLoading}
            vazio={{ titulo: "Sem zonas", descricao: "Nenhuma zona encontrada para os filtros." }}
            render={(z) => (
              <div
                className="space-y-2 p-4 transition-colors hover:bg-accent/40"
                onMouseEnter={() => setDestaque(z.id)}
                onMouseLeave={() => setDestaque(null)}
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="flex min-w-0 items-center gap-2">
                    <span className="size-3 shrink-0 rounded-full" style={{ background: z.cor }} />
                    <p className="truncate font-medium text-sm">{z.nome}</p>
                  </div>
                  <div className="flex gap-1">
                    <IconButton tamanho="sm" label={`Editar ${z.nome}`} onClick={() => editar(z)}>
                      <Pencil className="size-3.5" />
                    </IconButton>
                    <IconButton
                      tamanho="sm"
                      label={`Eliminar ${z.nome}`}
                      onClick={() => setApagar(z)}
                    >
                      <Trash2 className="size-3.5" />
                    </IconButton>
                  </div>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  <StatusBadge
                    label={z.ativa ? "Ativa" : "Inativa"}
                    tone={z.ativa ? "success" : "muted"}
                  />
                  <StatusBadge
                    label={z.atribuicao === "fixa" ? "Atribuição fixa" : "Atribuição dinâmica"}
                    tone="info"
                  />
                </div>
                <p className="text-xs text-muted-foreground">
                  Estafeta: {nomeEstafeta(z.estafeta_id) ?? "por atribuir"} · Carrinha:{" "}
                  {matricula(z.vehicle_id) ?? "por atribuir"}
                </p>
                {z.codigos_postais.length ? (
                  <p className="text-xs text-muted-foreground">
                    Códigos postais: {z.codigos_postais.join(", ")}
                  </p>
                ) : null}
              </div>
            )}
          />
        </div>
      </div>

      {rascunho ? (
        <Modal
          aberto
          onAbertoChange={(a) => !a && setRascunho(null)}
          variante="painel"
          largura="xl"
          icone={<MapPinned className="size-5 text-primary" />}
          titulo={rascunho.id ? "Editar zona" : "Nova zona"}
          descricao="Selecione as áreas no mapa para definir a zona; os códigos postais são inseridos automaticamente."
          rodape={
            <>
              <Button variant="outline" onClick={() => setRascunho(null)}>
                Cancelar
              </Button>
              <Button
                disabled={
                  !rascunho.nome.trim() ||
                  !rascunho.freguesias.length ||
                  conflitos.length > 0 ||
                  guardar.isPending
                }
                onClick={() => guardar.mutate(rascunho)}
              >
                {guardar.isPending ? <Loader2 className="animate-spin" /> : null} Guardar zona
              </Button>
            </>
          }
        >
          <div className="grid gap-4 md:grid-cols-2">
            <div className="space-y-3">
              {rascunho.legado ? (
                <p className="rounded-md bg-warning/12 px-3 py-2 text-xs text-warning">
                  Zona desenhada à mão (formato antigo). Escolha as freguesias para a converter.
                </p>
              ) : null}
              <ZonaMapa
                altura={340}
                zonas={lista
                  .filter((z) => !lerGeometria(z.poligono).freguesias.length)
                  .map((z) => ({
                    id: z.id,
                    nome: z.nome,
                    cor: z.cor,
                    poligonos: lerGeometria(z.poligono).poligonos,
                  }))}
                freguesias={{
                  cor: rascunho.cor,
                  catalogo: CATALOGO_FREGUESIAS,
                  selecionadas: rascunho.freguesias,
                  ocupadas: freguesiasOcupadas(lista, rascunho.id),
                  onAlternar: (id) => {
                    const selecionada = rascunho.freguesias.includes(id);
                    const novasFreguesias = selecionada
                      ? rascunho.freguesias.filter((f) => f !== id)
                      : [...rascunho.freguesias, id];
                    const novosCps = sincronizarCodigosPostais(
                      rascunho.cps,
                      rascunho.freguesias,
                      novasFreguesias,
                      CATALOGO_FREGUESIAS,
                    );
                    setRascunho({
                      ...rascunho,
                      freguesias: novasFreguesias,
                      cps: novosCps,
                    });
                  },
                }}
              />
              <div className="flex items-center justify-between gap-2 text-xs text-muted-foreground">
                <span className="min-w-0 truncate">
                  {rascunho.freguesias.length
                    ? CATALOGO_FREGUESIAS.filter((f) => rascunho.freguesias.includes(f.id))
                        .map((f) => f.nome)
                        .join(", ")
                    : "Clique nas freguesias para as juntar à zona."}
                </span>
                <Button
                  size="sm"
                  variant="ghost"
                  disabled={!rascunho.freguesias.length}
                  onClick={() => {
                    const novosCps = sincronizarCodigosPostais(
                      rascunho.cps,
                      rascunho.freguesias,
                      [],
                      CATALOGO_FREGUESIAS,
                    );
                    setRascunho({ ...rascunho, freguesias: [], cps: novosCps });
                  }}
                >
                  Limpar
                </Button>
              </div>
              {conflitos.length ? (
                <ul className="space-y-1 rounded-md bg-destructive/10 px-3 py-2 text-xs text-destructive">
                  {conflitos.map((c) => (
                    <li key={c} className="flex gap-1.5">
                      <TriangleAlert className="mt-px size-3.5 shrink-0" /> {c}
                    </li>
                  ))}
                </ul>
              ) : null}
            </div>
            <div className="space-y-3">
              <FormField id="z-nome" label="Nome">
                <Input
                  id="z-nome"
                  value={rascunho.nome}
                  onChange={(e) => setRascunho({ ...rascunho, nome: e.target.value })}
                  placeholder="Ex.: Lisboa Oriente"
                />
              </FormField>
              <FormField label="Cor">
                <div className="flex gap-2">
                  {CORES.map((c) => (
                    <button
                      key={c}
                      type="button"
                      aria-label={`Cor ${c}`}
                      onClick={() => setRascunho({ ...rascunho, cor: c })}
                      className={`size-7 rounded-full border-2 ${rascunho.cor === c ? "border-foreground" : "border-transparent"}`}
                      style={{ background: c }}
                    />
                  ))}
                </div>
              </FormField>
              <FormField
                id="z-cps"
                label="Códigos postais"
                ajuda="Separados por vírgula; aceita prefixos (ex.: 1990, 1800-)."
              >
                <Textarea
                  id="z-cps"
                  rows={2}
                  value={rascunho.cps}
                  onChange={(e) => setRascunho({ ...rascunho, cps: e.target.value })}
                />
              </FormField>
              <FormField label="Atribuição">
                <Select
                  value={rascunho.atribuicao}
                  onValueChange={(v) => setRascunho({ ...rascunho, atribuicao: v })}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="fixa">Fixa — sempre o mesmo estafeta e carrinha</SelectItem>
                    <SelectItem value="dinamica">
                      Dinâmica — definida em cada rota do dia
                    </SelectItem>
                  </SelectContent>
                </Select>
              </FormField>
              <div className="grid gap-3 sm:grid-cols-2">
                <FormField
                  label={rascunho.atribuicao === "fixa" ? "Estafeta" : "Estafeta preferencial"}
                >
                  <Select
                    value={rascunho.estafeta_id ?? NENHUM}
                    onValueChange={(v) =>
                      setRascunho({ ...rascunho, estafeta_id: v === NENHUM ? null : v })
                    }
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value={NENHUM}>Por atribuir</SelectItem>
                      {(estafetas.data ?? []).map((e) => (
                        <SelectItem key={e.id} value={e.id}>
                          {e.nome}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </FormField>
                <FormField
                  label={rascunho.atribuicao === "fixa" ? "Carrinha" : "Carrinha preferencial"}
                >
                  <Select
                    value={rascunho.vehicle_id ?? NENHUM}
                    onValueChange={(v) =>
                      setRascunho({ ...rascunho, vehicle_id: v === NENHUM ? null : v })
                    }
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value={NENHUM}>Por atribuir</SelectItem>
                      {(carrinhas.data ?? []).map((c) => (
                        <SelectItem key={c.id} value={c.id}>
                          {c.matricula} · {c.modelo}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </FormField>
              </div>
              <FormField id="z-desc" label="Notas">
                <Textarea
                  id="z-desc"
                  rows={2}
                  value={rascunho.descricao ?? ""}
                  onChange={(e) => setRascunho({ ...rascunho, descricao: e.target.value })}
                />
              </FormField>
              <label className="flex items-center justify-between gap-3 text-sm">
                Zona ativa
                <Switch
                  checked={rascunho.ativa}
                  onCheckedChange={(v) => setRascunho({ ...rascunho, ativa: v })}
                />
              </label>
            </div>
          </div>
        </Modal>
      ) : null}

      <ConfirmDialog
        aberto={!!apagar}
        onAbertoChange={(a) => !a && setApagar(null)}
        destrutivo
        titulo={`Eliminar ${apagar?.nome ?? "zona"}?`}
        descricao="As rotas desta zona ficam sem zona associada."
        textoConfirmar="Eliminar"
        aProcessar={remover.isPending}
        onConfirmar={() => {
          if (apagar) remover.mutate(apagar.id);
        }}
      />
    </AdminShell>
  );
}
