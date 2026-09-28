import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Loader2, MapPinned, Pencil, Plus, Trash2, Undo2 } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { AdminShell } from "@/components/AdminShell";
import { ZonaMapa, type Vertice } from "@/components/ZonaMapa";
import {
  ConfirmDialog,
  EmptyState,
  FormField,
  Modal,
  StatusBadge,
  FilterBar,
  SearchInput,
  FiltroSelect,
  KpiStrip,
  Paginacao,
  BotaoExportarPdf,
  exportarRelatorioPdf,
  usePaginacao,
  type FiltroAtivo,
} from "@/shared";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent } from "@/components/ui/card";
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
      { title: "Zonas — Prime Router" },
      {
        name: "description",
        content: "Zonas geográficas de atuação, códigos postais, carrinhas e estafetas atribuídos.",
      },
      { property: "og:title", content: "Zonas — Prime Router" },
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
type Rascunho = Omit<Zona, "id" | "poligono"> & { id?: string; poligono: Vertice[]; cps: string };

const vazio = (): Rascunho => ({
  nome: "",
  descricao: "",
  cor: CORES[0]!,
  codigos_postais: [],
  cps: "",
  poligono: [],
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
      const pts = r.poligono;
      const centro = pts.length
        ? {
            centro_lat: pts.reduce((s, p) => s + p[0], 0) / pts.length,
            centro_lng: pts.reduce((s, p) => s + p[1], 0) / pts.length,
          }
        : { centro_lat: null, centro_lng: null };
      const linha = {
        nome: r.nome.trim(),
        descricao: r.descricao?.trim() || null,
        cor: r.cor,
        codigos_postais: r.cps
          .split(/[\s,;]+/)
          .map((c) => c.trim())
          .filter(Boolean),
        poligono: pts,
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
  const nomeEstafeta = (id: string | null) => estafetas.data?.find((e) => e.id === id)?.nome;
  const matricula = (id: string | null) => carrinhas.data?.find((c) => c.id === id)?.matricula;
  const editar = (z: Zona) =>
    setRascunho({
      ...z,
      poligono: (Array.isArray(z.poligono) ? z.poligono : []) as Vertice[],
      cps: z.codigos_postais.join(", "),
    });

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

  const paginacao = usePaginacao(zonasFiltradas, 10);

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
        <div className="flex items-center gap-2">
          <BotaoExportarPdf onExportar={exportarPdf} />
          <Button size="sm" onClick={() => setRascunho(vazio())}>
            <Plus className="mr-1.5 size-4" /> Nova zona
          </Button>
        </div>
      }
    >
      {/* 1. Filtros no topo */}
      <FilterBar ativos={filtrosAtivos} onLimpar={limparFiltros}>
        <SearchInput
          placeholder="Pesquisar por nome de zona ou código postal…"
          valor={pesquisa}
          onChange={setPesquisa}
          className="w-full sm:w-64"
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
            poligono: (Array.isArray(z.poligono) ? z.poligono : []) as Vertice[],
          }))}
        />
        <div className="space-y-3">
          {zonas.isLoading ? (
            <Loader2 className="mx-auto animate-spin text-muted-foreground" />
          ) : null}
          {!zonas.isLoading && !zonasFiltradas.length ? (
            <EmptyState titulo="Sem zonas" descricao="Nenhuma zona encontrada para os filtros." />
          ) : null}
          {paginacao.visiveis.map((z) => (
            <Card
              key={z.id}
              onMouseEnter={() => setDestaque(z.id)}
              onMouseLeave={() => setDestaque(null)}
            >
              <CardContent className="space-y-2 p-4">
                <div className="flex items-start justify-between gap-2">
                  <div className="flex min-w-0 items-center gap-2">
                    <span className="size-3 shrink-0 rounded-full" style={{ background: z.cor }} />
                    <p className="truncate font-medium text-sm">{z.nome}</p>
                  </div>
                  <div className="flex gap-1">
                    <Button
                      size="icon"
                      variant="ghost"
                      aria-label={`Editar ${z.nome}`}
                      onClick={() => editar(z)}
                    >
                      <Pencil className="size-3.5" />
                    </Button>
                    <Button
                      size="icon"
                      variant="ghost"
                      aria-label={`Eliminar ${z.nome}`}
                      onClick={() => setApagar(z)}
                    >
                      <Trash2 className="size-3.5" />
                    </Button>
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
              </CardContent>
            </Card>
          ))}
          {zonasFiltradas.length > 0 && (
            <div className="rounded-md border bg-card overflow-hidden">
              <Paginacao estado={paginacao} />
            </div>
          )}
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
          descricao="Clique no mapa para desenhar o limite; clique num vértice para o remover."
          rodape={
            <>
              <Button variant="outline" onClick={() => setRascunho(null)}>
                Cancelar
              </Button>
              <Button
                disabled={!rascunho.nome.trim() || guardar.isPending}
                onClick={() => guardar.mutate(rascunho)}
              >
                {guardar.isPending ? <Loader2 className="animate-spin" /> : null} Guardar zona
              </Button>
            </>
          }
        >
          <div className="grid gap-4 md:grid-cols-2">
            <div className="space-y-3">
              <ZonaMapa
                altura={340}
                zonas={lista
                  .filter((z) => z.id !== rascunho.id)
                  .map((z) => ({
                    id: z.id,
                    nome: z.nome,
                    cor: z.cor,
                    poligono: (Array.isArray(z.poligono) ? z.poligono : []) as Vertice[],
                  }))}
                edicao={{
                  cor: rascunho.cor,
                  vertices: rascunho.poligono,
                  onChange: (v) => setRascunho({ ...rascunho, poligono: v }),
                }}
              />
              <div className="flex items-center justify-between text-xs text-muted-foreground">
                <span>{rascunho.poligono.length} vértices</span>
                <div className="flex gap-1">
                  <Button
                    size="sm"
                    variant="ghost"
                    disabled={!rascunho.poligono.length}
                    onClick={() =>
                      setRascunho({ ...rascunho, poligono: rascunho.poligono.slice(0, -1) })
                    }
                  >
                    <Undo2 /> Desfazer
                  </Button>
                  <Button
                    size="sm"
                    variant="ghost"
                    disabled={!rascunho.poligono.length}
                    onClick={() => setRascunho({ ...rascunho, poligono: [] })}
                  >
                    Limpar
                  </Button>
                </div>
              </div>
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
