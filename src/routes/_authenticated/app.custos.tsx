import { createFileRoute, Link } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import {
  Car,
  CircleParking,
  Fuel,
  Loader2,
  Plus,
  Receipt,
  Trash2,
  TicketCheck,
} from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { MobileShell } from "@/components/MobileShell";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  CampoData,
  ConfirmDialog,
  DataRow,
  EmptyState,
  FilterBar,
  FormField,
  FotoInput,
  KpiStrip,
  Modal,
  PagedList,
  PeriodoFiltro,
  SegmentedTabs,
  StatusBadge,
  periodoRapido,
  type Periodo,
} from "@/shared";
import { EXPENSE_ESTADOS, EXPENSE_TIPOS, dataCurta, euro } from "@/lib/domain";
import {
  FILTROS_CUSTO_ESTAFETA,
  contarCustosPorFiltro,
  filtrarCustosPorEstado,
} from "@/lib/financeiro/filtroCustosEstafeta";
import { useAuth } from "@/lib/auth";
import { useMeuPerfil } from "@/lib/useMeuPerfil";
import { guardarCusto } from "@/lib/offline";
import { processarComprovativoOcr } from "@/lib/ocr/combustivelParser";
import { validarDataCusto } from "@/lib/resumo/resumoEstafeta";

export const Route = createFileRoute("/_authenticated/app/custos")({
  head: () => ({
    meta: [
      { title: "Custos em rota — Prime Router" },
      {
        name: "description",
        content:
          "Registe combustível, portagens e estacionamento com comprovativo e acompanhe o reembolso.",
      },
      { property: "og:title", content: "Custos em rota — Prime Router" },
      {
        property: "og:description",
        content: "Custos em rota com comprovativo e estado do reembolso.",
      },
    ],
  }),
  component: CustosEstafeta,
});

type Tipo = keyof typeof EXPENSE_TIPOS;
const ICONES: Record<Tipo, typeof Fuel> = {
  combustivel: Fuel,
  portagem: TicketCheck,
  estacionamento: CircleParking,
  outro: Receipt,
};

type Custo = {
  id: string;
  tipo: string;
  valor: number;
  descricao: string | null;
  data: string;
  estado: string;
  reembolsavel: boolean;
  comprovativo_img: string | null;
  km: number | null;
  route_id: string | null;
};

function CustosEstafeta() {
  const { user } = useAuth();
  const qc = useQueryClient();
  const perfil = useMeuPerfil();
  const [periodo, setPeriodo] = useState<Periodo>(() => periodoRapido("mes"));
  const [filtroEstado, setFiltroEstado] = useState("todos");
  const [novoAberto, setNovoAberto] = useState(false);
  const [detalhe, setDetalhe] = useState<Custo | null>(null);
  const [apagar, setApagar] = useState<Custo | null>(null);
  const [aApagar, setAApagar] = useState(false);

  const hojeStr = new Date().toISOString().slice(0, 10);
  const custos = useQuery({
    queryKey: ["meus-custos-hoje", user?.id, hojeStr],
    enabled: !!user,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("expenses")
        .select(
          "id, tipo, valor, descricao, data, estado, reembolsavel, comprovativo_img, km, route_id",
        )
        .eq("user_id", user!.id)
        .eq("data", hojeStr)
        .order("created_at", { ascending: false });
      if (error) throw error;
      return (data ?? []).map((c) => ({ ...c, valor: Number(c.valor) })) as Custo[];
    },
  });

  const rotaHoje = useQuery({
    queryKey: ["minha-rota-id", user?.id],
    enabled: !!user,
    queryFn: async () => {
      const hoje = new Date().toISOString().slice(0, 10);
      const { data } = await supabase
        .from("delivery_routes")
        .select("id")
        .eq("estafeta_id", user!.id)
        .eq("data", hoje)
        .maybeSingle();
      return data?.id ?? null;
    },
  });

  const lista = custos.data ?? [];
  const filtrados = useMemo(() => filtrarCustosPorEstado(lista, filtroEstado), [lista, filtroEstado]);
  const contagemPorFiltro = useMemo(() => contarCustosPorFiltro(lista), [lista]);
  const total = lista.reduce((t, c) => t + c.valor, 0);
  const listaPorReembolsar = lista.filter(
    (c) => c.reembolsavel && (c.estado === "pendente" || c.estado === "aprovado"),
  );
  const listaReembolsado = lista.filter((c) => c.reembolsavel && c.estado === "pago");
  const listaPorConta = lista.filter((c) => !c.reembolsavel);
  const porReembolsar = listaPorReembolsar.reduce((t, c) => t + c.valor, 0);
  const reembolsado = listaReembolsado.reduce((t, c) => t + c.valor, 0);
  const porConta = listaPorConta.reduce((t, c) => t + c.valor, 0);
  const nPorReembolsar = listaPorReembolsar.length;
  const nReembolsado = listaReembolsado.length;
  const nPorConta = listaPorConta.length;

  const politica = perfil.data?.politica ?? {};
  const reembolsaveis = (Object.keys(EXPENSE_TIPOS) as Tipo[]).filter((t) => politica[t] !== false);
  const naoReembolsaveis = (Object.keys(EXPENSE_TIPOS) as Tipo[]).filter(
    (t) => politica[t] === false,
  );

  async function eliminar() {
    if (!apagar) return;
    setAApagar(true);
    const { error } = await supabase.from("expenses").delete().eq("id", apagar.id);
    setAApagar(false);
    if (error) {
      toast.error("Não foi possível eliminar o custo.");
      return;
    }
    toast.success("Custo eliminado.");
    setApagar(null);
    setDetalhe(null);
    void qc.invalidateQueries({ queryKey: ["meus-custos"] });
  }

  return (
    <MobileShell
      titulo="Custos em rota"
      acoes={
        <Button
          size="sm"
          className="touch-target h-9 gap-1.5 px-3 text-xs font-semibold shrink-0"
          onClick={() => setNovoAberto(true)}
        >
          <Plus className="size-4" /> Registar
        </Button>
      }
    >
      <KpiStrip
        ariaLabel="Resumo dos custos"
        itens={[
          { label: "Total do período", valor: euro(total), contexto: contagem(lista.length) },
          {
            label: "Por reembolsar",
            valor: euro(porReembolsar),
            contexto: contagem(nPorReembolsar),
            tone: nPorReembolsar ? "warning" : "muted",
          },
          {
            label: "Reembolsado",
            valor: euro(reembolsado),
            contexto: contagem(nReembolsado),
            tone: nReembolsado ? "success" : "muted",
          },
          { label: "Por sua conta", valor: euro(porConta), contexto: contagem(nPorConta) },
        ]}
      />

      <div className="mt-4 flex items-center justify-between px-1">
        <div>
          <h2 className="text-sm font-semibold tracking-tight text-foreground">Custos do Dia de Hoje</h2>
          <p className="text-xs text-muted-foreground">Despesas lançadas no turno de hoje</p>
        </div>
        <Button variant="ghost" size="sm" asChild className="text-xs text-primary hover:text-primary/90 h-8">
          <Link to="/app/resumo" search={{ aba: "custos" } as never}>
            Histórico no Resumo →
          </Link>
        </Button>
      </div>

      <FilterBar className="mt-2 mb-0">
        <SegmentedTabs
          ariaLabel="Estado"
          valor={filtroEstado}
          onChange={setFiltroEstado}
          opcoes={FILTROS_CUSTO_ESTAFETA.map((f) => ({
            valor: f.valor,
            label: f.label,
            contagem: contagemPorFiltro[f.valor],
          }))}
        />
      </FilterBar>

      <div className="mt-3 text-xs text-muted-foreground">
        <p>
          <span className="font-semibold text-foreground">Reembolsados:</span>{" "}
          {reembolsaveis.length
            ? reembolsaveis.map((t) => EXPENSE_TIPOS[t]).join(", ")
            : "nenhum"}
        </p>
        {naoReembolsaveis.length ? (
          <p className="mt-0.5">
            <span className="font-semibold text-foreground">Por sua conta:</span>{" "}
            {naoReembolsaveis.map((t) => EXPENSE_TIPOS[t]).join(", ")}
          </p>
        ) : null}
      </div>

      <div className="mt-3 overflow-hidden rounded-lg border border-border bg-card">
        <PagedList
          itens={filtrados}
          chave={(c) => c.id}
          aCarregar={custos.isLoading}
          vazio={{
            titulo: "Sem custos neste período",
            descricao:
              "Registe combustível, portagens ou estacionamento com o comprovativo fotografado.",
            acao: (
              <Button variant="outline" onClick={() => setNovoAberto(true)}>
                <Plus /> Registar custo
              </Button>
            ),
          }}
          render={(c) => {
            const Icone = ICONES[c.tipo as Tipo] ?? Receipt;
            const e = EXPENSE_ESTADOS[c.estado as keyof typeof EXPENSE_ESTADOS];
            return (
              <button
                type="button"
                onClick={() => setDetalhe(c)}
                className="flex w-full items-center gap-3 px-4 py-3 text-left transition-colors hover:bg-accent/60 focus-visible:bg-accent/60 focus-visible:outline-none"
              >
                <span className="flex size-10 shrink-0 items-center justify-center rounded-md bg-muted text-foreground">
                  <Icone className="size-5" />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="flex items-center gap-2">
                    <span className="truncate text-sm font-semibold">
                      {EXPENSE_TIPOS[c.tipo as Tipo] ?? c.tipo}
                    </span>
                    {!c.reembolsavel ? (
                      <span className="eyebrow text-muted-foreground">por sua conta</span>
                    ) : null}
                  </span>
                  <span className="block truncate text-xs text-muted-foreground">
                    {dataCurta(c.data)}
                    {c.descricao ? ` · ${c.descricao}` : ""}
                    {c.km ? ` · ${c.km} km` : ""}
                  </span>
                </span>
                <span className="flex shrink-0 flex-col items-end gap-1">
                  <span className="numeric-data text-sm">{euro(c.valor)}</span>
                  {c.reembolsavel ? (
                    <StatusBadge label={e?.label ?? c.estado} tone={e?.tone ?? "muted"} />
                  ) : null}
                </span>
              </button>
            );
          }}
        />
      </div>

      {user ? (
        <NovoCustoModal
          aberto={novoAberto}
          onAbertoChange={setNovoAberto}
          userId={user.id}
          routeId={rotaHoje.data ?? null}
          politica={politica}
          onGuardado={() => void qc.invalidateQueries({ queryKey: ["meus-custos"] })}
        />
      ) : null}

      <Modal
        aberto={!!detalhe}
        onAbertoChange={(v) => !v && setDetalhe(null)}
        titulo={detalhe ? (EXPENSE_TIPOS[detalhe.tipo as Tipo] ?? detalhe.tipo) : ""}
        descricao={detalhe ? dataCurta(detalhe.data) : undefined}
        largura="sm"
        variante="painel"
        rodape={
          detalhe?.estado === "pendente" ? (
            <Button
              variant="outline"
              className="text-destructive"
              onClick={() => setApagar(detalhe)}
            >
              <Trash2 /> Eliminar
            </Button>
          ) : (
            <Button variant="outline" onClick={() => setDetalhe(null)}>
              Fechar
            </Button>
          )
        }
      >
        {detalhe ? (
          <div className="space-y-3 text-sm">
            <DataRow label="Valor" valor={euro(detalhe.valor)} />
            <DataRow
              label="Reembolso"
              valor={
                detalhe.reembolsavel
                  ? (EXPENSE_ESTADOS[detalhe.estado as keyof typeof EXPENSE_ESTADOS]?.label ??
                    detalhe.estado)
                  : "Por sua conta"
              }
              tone={
                detalhe.reembolsavel
                  ? EXPENSE_ESTADOS[detalhe.estado as keyof typeof EXPENSE_ESTADOS]?.tone
                  : "muted"
              }
            />
            {detalhe.km ? <DataRow label="Quilómetros" valor={`${detalhe.km} km`} /> : null}
            {detalhe.descricao ? (
              <p className="text-muted-foreground">{detalhe.descricao}</p>
            ) : null}
            {detalhe.comprovativo_img ? (
              <img
                src={detalhe.comprovativo_img}
                alt="Comprovativo"
                className="w-full rounded-md border border-border"
              />
            ) : (
              <EmptyState
                titulo="Sem comprovativo"
                descricao="Este custo foi registado sem fotografia do recibo."
              />
            )}
          </div>
        ) : null}
      </Modal>

      <ConfirmDialog
        aberto={!!apagar}
        onAbertoChange={(v) => !v && setApagar(null)}
        titulo="Eliminar este custo?"
        descricao="O registo e o comprovativo são removidos. Esta ação não pode ser anulada."
        textoConfirmar="Eliminar"
        destrutivo
        aProcessar={aApagar}
        onConfirmar={eliminar}
      />
    </MobileShell>
  );
}

function NovoCustoModal({
  aberto,
  onAbertoChange,
  userId,
  routeId,
  politica,
  onGuardado,
}: {
  aberto: boolean;
  onAbertoChange: (v: boolean) => void;
  userId: string;
  routeId: string | null;
  politica: Record<string, boolean>;
  onGuardado: () => void;
}) {
  const [tipo, setTipo] = useState<Tipo>("combustivel");
  const [valor, setValor] = useState("");
  const [data, setData] = useState(() => new Date().toISOString().slice(0, 10));
  const [km, setKm] = useState("");
  const [descricao, setDescricao] = useState("");
  const [foto, setFoto] = useState<string | null>(null);
  const [erro, setErro] = useState<string | null>(null);
  const [aGuardar, setAGuardar] = useState(false);

  const lidarComFoto = async (novaFoto: string | null) => {
    setFoto(novaFoto);
    if (novaFoto && tipo === "combustivel") {
      try {
        const dados = await processarComprovativoOcr(novaFoto);
        if (dados.valorTotal && !valor) {
          setValor(dados.valorTotal.toFixed(2));
        }
        if (dados.dataIso) {
          setData(dados.dataIso);
        }
        if (dados.marcaPosto && !descricao) {
          setDescricao(`Abastecimento ${dados.marcaPosto}${dados.litros ? ` (${dados.litros}L)` : ""}`);
        }
        if (dados.confianca > 0.3) {
          toast.success(`Talão reconhecido: ${dados.marcaPosto ?? "Combustível"}`);
        }
      } catch {
        // Fallback silencioso
      }
    }
  };

  function limpar() {
    setTipo("combustivel");
    setValor("");
    setData(new Date().toISOString().slice(0, 10));
    setKm("");
    setDescricao("");
    setFoto(null);
    setErro(null);
  }

  async function guardar() {
    const v = Number(valor.replace(",", "."));
    if (!Number.isFinite(v) || v <= 0 || v > 10000) {
      setErro("Indique um valor válido em euros.");
      return;
    }
    const hoje = new Date().toISOString().slice(0, 10);
    const podeRetroativo = Boolean(politica?.pode_custo_retroativo);
    const erroData = validarDataCusto(data, hoje, podeRetroativo);
    if (erroData) {
      setErro(erroData);
      return;
    }
    if (tipo === "outro" && descricao.trim().length < 3) {
      setErro("Descreva o custo.");
      return;
    }
    setErro(null);
    setAGuardar(true);
    const r = await guardarCusto({
      user_id: userId,
      route_id: routeId,
      tipo,
      valor: Math.round(v * 100) / 100,
      data,
      km: tipo === "combustivel" && km ? Number(km) : null,
      descricao: descricao.trim() || null,
      comprovativo_img: foto,
    });
    setAGuardar(false);
    toast[r.sincronizado ? "success" : "info"](
      r.sincronizado
        ? "Custo registado."
        : "Custo guardado no telemóvel; será enviado quando houver rede.",
    );
    onGuardado();
    limpar();
    onAbertoChange(false);
  }

  const reembolsavel = politica[tipo] !== false;

  return (
    <Modal
      aberto={aberto}
      onAbertoChange={(v) => {
        if (!v) limpar();
        onAbertoChange(v);
      }}
      titulo="Registar custo"
      descricao={
        routeId ? "Fica associado à rota de hoje." : "Sem rota hoje: fica associado apenas a si."
      }
      largura="sm"
      variante="painel"
      rodape={
        <>
          <Button variant="ghost" onClick={() => onAbertoChange(false)} disabled={aGuardar}>
            Cancelar
          </Button>
          <Button onClick={() => void guardar()} disabled={aGuardar}>
            {aGuardar ? <Loader2 className="animate-spin" /> : <Plus />}
            Guardar
          </Button>
        </>
      }
    >
      <div className="space-y-4">
        <div>
          <p className="mb-2 text-sm font-medium">Tipo</p>
          <div className="grid grid-cols-2 gap-2" role="radiogroup" aria-label="Tipo de custo">
            {(Object.keys(EXPENSE_TIPOS) as Tipo[]).map((t) => {
              const Icone = ICONES[t];
              const ativo = tipo === t;
              return (
                <button
                  key={t}
                  type="button"
                  role="radio"
                  aria-checked={ativo}
                  onClick={() => setTipo(t)}
                  className={
                    "touch-target flex items-center gap-2 rounded-md border px-3 py-2 text-left text-sm font-medium transition-colors focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none " +
                    (ativo
                      ? "border-primary bg-primary/8 text-foreground"
                      : "border-border bg-card hover:bg-accent/50")
                  }
                >
                  <Icone className="size-4 shrink-0" />
                  <span className="flex-1">{EXPENSE_TIPOS[t]}</span>
                  {t === "combustivel" ? (
                    <Car className="size-3.5 text-muted-foreground" aria-hidden="true" />
                  ) : null}
                </button>
              );
            })}
          </div>
          <p className="mt-2 text-xs text-muted-foreground">
            {reembolsavel
              ? "Este tipo é reembolsado pela empresa após aprovação."
              : "Este tipo é por sua conta segundo a política da empresa."}
          </p>
        </div>
        <div className="grid grid-cols-2 gap-3">
          <FormField id="custo-valor" label="Valor (€)">
            <Input
              id="custo-valor"
              type="number"
              inputMode="decimal"
              step="0.01"
              min="0"
              value={valor}
              onChange={(e) => setValor(e.target.value)}
              placeholder="0,00"
            />
          </FormField>
          <FormField id="custo-data" label="Data">
            <CampoData
              id="custo-data"
              valor={data}
              max={new Date().toISOString().slice(0, 10)}
              onChange={setData}
            />
          </FormField>
        </div>
        {tipo === "combustivel" ? (
          <FormField
            id="custo-km"
            label="Quilómetros da carrinha"
            ajuda="Opcional — ajuda a acompanhar consumos."
          >
            <Input
              id="custo-km"
              type="number"
              inputMode="numeric"
              min="0"
              value={km}
              onChange={(e) => setKm(e.target.value)}
              placeholder="ex.: 128450"
            />
          </FormField>
        ) : null}
        <FormField id="custo-descricao" label={tipo === "outro" ? "Descrição" : "Nota (opcional)"}>
          <Textarea
            id="custo-descricao"
            rows={2}
            value={descricao}
            onChange={(e) => setDescricao(e.target.value.slice(0, 300))}
            placeholder={
              tipo === "portagem" ? "ex.: A1 Lisboa–Porto" : "Detalhes úteis para a aprovação"
            }
          />
        </FormField>
        <FotoInput
          valor={foto}
          onChange={lidarComFoto}
          label="Comprovativo (recibo ou talão com leitura automática)"
          compacto
        />
        {erro ? <p className="text-sm text-destructive">{erro}</p> : null}
      </div>
    </Modal>
  );
}

function contagem(n: number) {
  return n === 1 ? "1 custo" : `${n} custos`;
}
