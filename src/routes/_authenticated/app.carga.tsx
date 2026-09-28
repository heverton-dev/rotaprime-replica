import { createFileRoute, Link } from "@tanstack/react-router";
import { useCallback, useEffect, useMemo, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import {
  Camera,
  Check,
  ChevronRight,
  FileSignature,
  Loader2,
  Package,
  PackageCheck,
  PackageOpen,
  Play,
  Plus,
  ScanBarcode,
} from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { buscarRotaDoDiaComFallback } from "@/lib/estafetaRota";
import { MobileShell } from "@/components/MobileShell";
import { LeitorCodigo, suportaLeitor } from "@/components/estafeta/LeitorCodigo";
import { LeitorOCR } from "@/components/estafeta/LeitorOCR";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  ConfirmDialog,
  EmptyState,
  FormField,
  KpiStrip,
  Modal,
  PagedList,
  SegmentedTabs,
  StatusBadge,
  SuccessCheck,
} from "@/shared";
import { ROUTE_ESTADOS, STOP_ESTADOS } from "@/lib/domain";
import { useAuth } from "@/lib/auth";
import { useMeuPerfil } from "@/lib/useMeuPerfil";
import { geocodificar } from "@/lib/geocode";
import { guardarRota, inserirParada } from "@/lib/offline";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/_authenticated/app/carga")({
  head: () => ({
    meta: [
      { title: "Carga do dia — Prime Router" },
      {
        name: "description",
        content:
          "Confira os objetos a carregar na carrinha, leia etiquetas e acrescente paradas autorizadas.",
      },
      { property: "og:title", content: "Carga do dia — Prime Router" },
      {
        property: "og:description",
        content: "Conferência da carga, leitura de etiquetas e paradas autorizadas.",
      },
    ],
  }),
  component: CargaDoDia,
});

type Parada = {
  id: string;
  ordem: number;
  tipo: string;
  cliente: string;
  morada: string;
  codigo_postal: string | null;
  objetos: number;
  estado: string;
  codigo_barras: string | null;
};

function chaveConferidos(routeId: string) {
  return `pr.carga.${routeId}`;
}

function CargaDoDia() {
  const { user } = useAuth();
  const qc = useQueryClient();
  const perfil = useMeuPerfil();
  const [filtro, setFiltro] = useState("todas");
  const [conferidos, setConferidos] = useState<Record<string, boolean>>({});
  const [novoAberto, setNovoAberto] = useState(false);
  const [menuCriarAberto, setMenuCriarAberto] = useState(false);
  const [ocrAberto, setOcrAberto] = useState(false);
  const [leitorExclusivoAberto, setLeitorExclusivoAberto] = useState(false);
  const [iniciarAberto, setIniciarAberto] = useState(false);
  const [aIniciar, setAIniciar] = useState(false);
  const [aCriar, setACriar] = useState(false);
  const hoje = new Date().toISOString().slice(0, 10);

  const rota = useQuery({
    queryKey: ["minha-rota", user?.id],
    enabled: !!user,
    queryFn: async () => {
      return await buscarRotaDoDiaComFallback(supabase, user?.id);
    },
  });

  const paradas = useQuery({
    queryKey: ["minhas-paradas", rota.data?.id],
    enabled: !!rota.data?.id,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("stops")
        .select("id, ordem, tipo, cliente, morada, codigo_postal, objetos, estado, codigo_barras")
        .eq("route_id", rota.data!.id)
        .order("ordem");
      if (error) throw error;
      return data as Parada[];
    },
  });

  const routeId = rota.data?.id;
  useEffect(() => {
    if (!routeId) return;
    try {
      setConferidos(JSON.parse(window.localStorage.getItem(chaveConferidos(routeId)) ?? "{}"));
    } catch {
      setConferidos({});
    }
  }, [routeId]);

  const alternarConferido = useCallback(
    (id: string) => {
      if (!routeId) return;
      setConferidos((c) => {
        const n = { ...c, [id]: !c[id] };
        window.localStorage.setItem(chaveConferidos(routeId), JSON.stringify(n));
        return n;
      });
    },
    [routeId],
  );

  const lista = paradas.data ?? [];
  const totalObjetos = lista.reduce((t, s) => t + (s.objetos || 0), 0);
  const entregas = lista.filter((s) => s.tipo !== "recolha");
  const recolhas = lista.filter((s) => s.tipo === "recolha");
  const conferidas = lista.filter((s) => conferidos[s.id]).length;
  const filtradas = useMemo(() => {
    if (filtro === "entregas") return entregas;
    if (filtro === "recolhas") return recolhas;
    if (filtro === "por_conferir") return lista.filter((s) => !conferidos[s.id]);
    return lista;
  }, [filtro, lista, entregas, recolhas, conferidos]);

  const p = perfil.data?.perfil;
  const estadoRota = rota.data?.estado;
  const podeAcrescentar =
    !!rota.data &&
    ((estadoRota === "planeada" && !!p?.pode_criar_carga) ||
      (estadoRota === "em_curso" && !!p?.pode_inserir_em_rota_iniciada));
  const podeCriarRota = !rota.data && !!p?.pode_criar_carga;

  async function criarRota() {
    if (!user) return;
    setACriar(true);
    const { error } = await supabase.from("delivery_routes").insert({
      nome: `Carga ${p?.nome ?? "estafeta"} · ${new Date().toLocaleDateString("pt-PT")}`,
      data: hoje,
      estafeta_id: user.id,
      estado: "planeada",
      origem: "estafeta",
      criada_por: user.id,
      valor_por_parada: 0,
    });
    setACriar(false);
    if (error) {
      toast.error("Não foi possível criar a carga de hoje. Verifique a rede e a autorização.");
      return;
    }
    toast.success("Carga de hoje criada. Acrescente as paradas.");
    void qc.invalidateQueries({ queryKey: ["minha-rota"] });
  }

  async function iniciarRota() {
    if (!rota.data) return;
    setAIniciar(true);
    const r = await guardarRota(rota.data.id, {
      estado: "em_curso",
      iniciada_em: new Date().toISOString(),
    });
    setAIniciar(false);
    setIniciarAberto(false);
    toast[r.sincronizado ? "success" : "info"](
      r.sincronizado
        ? "Rota iniciada. Boa viagem!"
        : "Início guardado no telemóvel; será enviado com rede.",
    );
    void qc.invalidateQueries({ queryKey: ["minha-rota"] });
  }

  const estadoBadge = estadoRota
    ? ROUTE_ESTADOS[estadoRota as keyof typeof ROUTE_ESTADOS]
    : undefined;

  return (
    <MobileShell
      titulo="Carga do dia"
      acoes={
        <div className="flex items-center gap-1.5">
          <Button
            variant="outline"
            size="icon"
            className="size-9 touch-target"
            onClick={() => setLeitorExclusivoAberto(true)}
            title="Ler código de barras / QR"
            aria-label="Ler código de barras / QR"
          >
            <ScanBarcode className="size-4" />
          </Button>
          {podeAcrescentar ? (
            <Button
              size="sm"
              className="touch-target h-9 gap-1.5 px-3 text-xs font-semibold"
              onClick={() => setMenuCriarAberto(true)}
            >
              <Plus className="size-4" /> Criar
            </Button>
          ) : null}
        </div>
      }
    >
      {rota.isLoading ? null : !rota.data ? (
        <EmptyState
          titulo="Sem rota para hoje"
          descricao={
            podeCriarRota
              ? "Está autorizado a criar a sua própria carga do dia: crie a rota e acrescente as paradas lidas das etiquetas."
              : "Assim que a coordenação atribuir a rota, a carga aparece aqui para conferência."
          }
          acao={
            podeCriarRota ? (
              <Button onClick={() => void criarRota()} disabled={aCriar} className="touch-target">
                {aCriar ? <Loader2 className="animate-spin" /> : <Plus />} Criar carga de hoje
              </Button>
            ) : undefined
          }
        />
      ) : (
        <>
          <div className="mb-3 flex items-center justify-between gap-3">
            <div className="min-w-0">
              <p className="truncate text-sm font-semibold">{rota.data.nome}</p>
              <p className="text-xs text-muted-foreground">
                {conferidas}/{lista.length} paradas conferidas
              </p>
            </div>
            {estadoBadge ? <StatusBadge label={estadoBadge.label} tone={estadoBadge.tone} /> : null}
          </div>

          <KpiStrip
            compacto
            ariaLabel="Resumo da carga"
            itens={[
              { label: "Objetos", valor: totalObjetos },
              { label: "Entregas", valor: entregas.length },
              { label: "Recolhas", valor: recolhas.length },
            ]}
          />

          {lista.length > 0 ? (
            <div className="mt-3">
              <div
                className="h-2 overflow-hidden rounded-full bg-muted"
                role="progressbar"
                aria-valuemin={0}
                aria-valuemax={lista.length}
                aria-valuenow={conferidas}
                aria-label="Conferência da carga"
              >
                <div
                  className="h-full rounded-full bg-success transition-[width] duration-300"
                  style={{ width: `${lista.length ? (conferidas / lista.length) * 100 : 0}%` }}
                />
              </div>
            </div>
          ) : null}

          <div className="mt-4 flex flex-wrap items-center gap-2">
            <SegmentedTabs
              ariaLabel="Filtrar paradas"
              valor={filtro}
              onChange={setFiltro}
              className="flex-1"
              opcoes={[
                { valor: "todas", label: "Todas", contagem: lista.length },
                { valor: "por_conferir", label: "Por conferir", contagem: lista.length - conferidas },
                { valor: "entregas", label: "Entregas", contagem: entregas.length },
                { valor: "recolhas", label: "Recolhas", contagem: recolhas.length },
              ]}
            />
          </div>

          <div className="mt-3 flex gap-2">
            {podeAcrescentar ? (
              <Button
                variant="outline"
                className="touch-target flex-1"
                onClick={() => setMenuCriarAberto(true)}
              >
                <Plus /> Acrescentar parada
              </Button>
            ) : null}
            {estadoRota === "planeada" ? (
              <Button
                className="touch-target flex-1"
                onClick={() => setIniciarAberto(true)}
                disabled={lista.length === 0}
              >
                <Play /> Iniciar rota
              </Button>
            ) : estadoRota === "em_curso" ? (
              <Button asChild className="touch-target flex-1">
                <Link to="/app">
                  Ir para a rota <ChevronRight />
                </Link>
              </Button>
            ) : null}
          </div>

          <div className="mt-3 overflow-hidden rounded-lg border border-border bg-card">
            <PagedList
              itens={filtradas}
              chave={(s) => s.id}
              aCarregar={paradas.isLoading}
              tamanhoInicial={25}
              vazio={{
                titulo:
                  filtro === "por_conferir" && lista.length
                    ? "Tudo conferido"
                    : "Sem paradas nesta rota",
                descricao:
                  filtro === "por_conferir" && lista.length
                    ? "A carga está completa. Pode iniciar a rota."
                    : podeAcrescentar
                      ? "Acrescente paradas lendo a etiqueta CTT ou escrevendo a morada."
                      : "A coordenação ainda não carregou paradas.",
              }}
              render={(s) => {
                const ok = !!conferidos[s.id];
                const e = STOP_ESTADOS[s.estado as keyof typeof STOP_ESTADOS];
                return (
                  <div className="flex items-center gap-3 px-3 py-2.5">
                    <button
                      type="button"
                      onClick={() => alternarConferido(s.id)}
                      aria-pressed={ok}
                      aria-label={ok ? `Desmarcar parada ${s.ordem}` : `Conferir parada ${s.ordem}`}
                      className={cn(
                        "touch-target flex size-11 shrink-0 items-center justify-center rounded-md border transition-colors focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none",
                        ok
                          ? "border-success bg-success text-success-foreground"
                          : "border-input bg-background hover:border-success",
                      )}
                    >
                      {ok ? (
                        <Check className="size-5" strokeWidth={3} />
                      ) : (
                        <span className="numeric-data text-sm">{s.ordem}</span>
                      )}
                    </button>
                    <Link to="/app/parada/$id" params={{ id: s.id }} className="min-w-0 flex-1">
                      <span className="flex items-center gap-2">
                        <span
                          className={cn(
                            "truncate text-sm font-semibold",
                            ok && "text-muted-foreground line-through decoration-success/60",
                          )}
                        >
                          {s.cliente}
                        </span>
                        <span className="eyebrow shrink-0 text-muted-foreground">
                          {s.tipo === "recolha" ? "Recolha" : "Entrega"}
                        </span>
                      </span>
                      <span className="block truncate text-xs text-muted-foreground">
                        {s.morada}
                        {s.codigo_postal ? ` · ${s.codigo_postal}` : ""}
                      </span>
                      {s.codigo_barras ? (
                        <span className="block truncate font-mono text-[11px] text-muted-foreground">
                          {s.codigo_barras}
                        </span>
                      ) : null}
                    </Link>
                    <span className="flex shrink-0 flex-col items-end gap-1">
                      <span className="inline-flex items-center gap-1 text-xs numeric-data">
                        <Package className="size-3.5 text-muted-foreground" /> {s.objetos}
                      </span>
                      {s.estado !== "pendente" ? (
                        <StatusBadge label={e?.label ?? s.estado} tone={e?.tone ?? "muted"} />
                      ) : null}
                    </span>
                  </div>
                );
              }}
            />
          </div>
        </>
      )}

      {rota.data && user ? (
        <NovaParadaModal
          aberto={novoAberto}
          onAbertoChange={setNovoAberto}
          routeId={rota.data.id}
          proximaOrdem={(lista.reduce((m, s) => Math.max(m, s.ordem), 0) || 0) + 1}
          userId={user.id}
          onGuardado={() => void qc.invalidateQueries({ queryKey: ["minhas-paradas"] })}
          menuCriarAberto={menuCriarAberto}
          setMenuCriarAberto={setMenuCriarAberto}
          ocrAberto={ocrAberto}
          setOcrAberto={setOcrAberto}
          leitorExclusivoAberto={leitorExclusivoAberto}
          setLeitorExclusivoAberto={setLeitorExclusivoAberto}
        />
      ) : null}

      <ConfirmDialog
        aberto={iniciarAberto}
        onAbertoChange={setIniciarAberto}
        titulo="Iniciar a rota de hoje?"
        descricao={
          conferidas < lista.length
            ? `Ainda tem ${lista.length - conferidas} parada(s) por conferir. Pode iniciar na mesma e a rota passa a "Em curso".`
            : 'Carga conferida. A rota passa a "Em curso" e a coordenação acompanha a sua posição.'
        }
        textoConfirmar="Iniciar rota"
        aProcessar={aIniciar}
        onConfirmar={iniciarRota}
      />
    </MobileShell>
  );
}

function NovaParadaModal({
  aberto,
  onAbertoChange,
  routeId,
  proximaOrdem,
  userId,
  onGuardado,
  menuCriarAberto,
  setMenuCriarAberto,
  ocrAberto,
  setOcrAberto,
  leitorExclusivoAberto,
  setLeitorExclusivoAberto
}: {
  aberto: boolean;
  onAbertoChange: (v: boolean) => void;
  routeId: string;
  proximaOrdem: number;
  userId: string;
  onGuardado: () => void;
  menuCriarAberto: boolean;
  setMenuCriarAberto: (v: boolean) => void;
  ocrAberto: boolean;
  setOcrAberto: (v: boolean) => void;
  leitorExclusivoAberto: boolean;
  setLeitorExclusivoAberto: (v: boolean) => void;
}) {
  const [tipo, setTipo] = useState("entrega");
  const [cliente, setCliente] = useState("");
  const [telefone, setTelefone] = useState("");
  const [morada, setMorada] = useState("");
  const [cp, setCp] = useState("");
  const [objetos, setObjetos] = useState("1");
  const [codigo, setCodigo] = useState("");
  const [notas, setNotas] = useState("");
  const [erro, setErro] = useState<string | null>(null);
  const [aGuardar, setAGuardar] = useState(false);
  const [leitorAberto, setLeitorAberto] = useState(false);
  const [guardada, setGuardada] = useState(false);
  const [leitor, setLeitor] = useState(false);
  useEffect(() => {
    setLeitor(suportaLeitor());
  }, []);

  function limpar() {
    setTipo("entrega");
    setCliente("");
    setTelefone("");
    setMorada("");
    setCp("");
    setObjetos("1");
    setCodigo("");
    setNotas("");
    setErro(null);
    setGuardada(false);
  }

  const aoLer = useCallback((c: string) => setCodigo(c), []);

  async function guardar(maisUma: boolean) {
    if (cliente.trim().length < 2) return setErro("Indique o nome do cliente.");
    if (morada.trim().length < 5) return setErro("Indique a morada completa.");
    if (cp && !/^\d{4}-\d{3}$/.test(cp.trim()))
      return setErro("Código postal no formato 0000-000.");
    const n = Number(objetos);
    if (!Number.isInteger(n) || n < 1 || n > 999) return setErro("Número de objetos inválido.");
    setErro(null);
    setAGuardar(true);
    const coords = navigator.onLine
      ? await geocodificar(`${morada.trim()} ${cp.trim()}`.trim())
      : null;
    const r = await inserirParada({
      route_id: routeId,
      ordem: proximaOrdem,
      tipo,
      cliente: cliente.trim(),
      telefone: telefone.trim() || null,
      morada: morada.trim(),
      codigo_postal: cp.trim() || null,
      objetos: n,
      lat: coords?.lat ?? null,
      lng: coords?.lng ?? null,
      codigo_barras: codigo.trim() || null,
      notas: notas.trim() || null,
      origem: "estafeta",
      criada_por: userId,
    });
    setAGuardar(false);
    toast[r.sincronizado ? "success" : "info"](
      r.sincronizado
        ? coords
          ? "Parada acrescentada e localizada no mapa."
          : "Parada acrescentada (morada sem localização automática)."
        : "Parada guardada no telemóvel; será enviada com rede.",
    );
    onGuardado();
    if (maisUma) {
      setGuardada(true);
      window.setTimeout(() => setGuardada(false), 900);
      setCliente("");
      setTelefone("");
      setMorada("");
      setCp("");
      setObjetos("1");
      setCodigo("");
      setNotas("");
    } else {
      limpar();
      onAbertoChange(false);
    }
  }

  return (
    <>
      <Modal
        aberto={aberto}
        onAbertoChange={(v) => {
          if (!v) limpar();
          onAbertoChange(v);
        }}
        titulo="Acrescentar parada"
        descricao={`Entra como parada #${proximaOrdem} da rota de hoje.`}
        largura="md"
        variante="painel"
        rodape={
          <>
            <Button variant="ghost" onClick={() => onAbertoChange(false)} disabled={aGuardar}>
              Cancelar
            </Button>
            <Button variant="outline" onClick={() => void guardar(true)} disabled={aGuardar}>
              Guardar e nova
            </Button>
            <Button onClick={() => void guardar(false)} disabled={aGuardar}>
              {aGuardar ? <Loader2 className="animate-spin" /> : <PackageCheck />}
              Guardar
            </Button>
          </>
        }
      >
        <div className="space-y-4">
          {guardada ? (
            <div className="flex items-center gap-3 rounded-md bg-success/10 px-3 py-2 text-sm text-success">
              <SuccessCheck tamanho={28} /> Parada guardada. Pode ler a etiqueta seguinte.
            </div>
          ) : null}
          <SegmentedTabs
            ariaLabel="Tipo de parada"
            valor={tipo}
            onChange={setTipo}
            opcoes={[
              { valor: "entrega", label: "Entrega", icone: <PackageOpen className="size-4" /> },
              { valor: "recolha", label: "Recolha", icone: <Package className="size-4" /> },
            ]}
          />
          <FormField
            id="np-codigo"
            label="Código da etiqueta"
            ajuda={
              leitor ? "Leia com a câmara ou escreva." : "Escreva o código impresso na etiqueta."
            }
          >
            <div className="flex gap-2">
              <Input
                id="np-codigo"
                value={codigo}
                onChange={(e) => setCodigo(e.target.value)}
                placeholder="ex.: RR123456789PT"
                className="font-mono"
              />
              {leitor ? (
                <Button
                  type="button"
                  variant="outline"
                  className="shrink-0"
                  onClick={() => setLeitorAberto(true)}
                  aria-label="Ler código com a câmara"
                >
                  <ScanBarcode />
                </Button>
              ) : null}
            </div>
          </FormField>
          <div className="grid grid-cols-2 gap-3">
            <FormField id="np-cliente" label="Cliente">
              <Input
                id="np-cliente"
                value={cliente}
                onChange={(e) => setCliente(e.target.value)}
                autoComplete="off"
              />
            </FormField>
            <FormField id="np-telefone" label="Telefone (opcional)">
              <Input
                id="np-telefone"
                type="tel"
                inputMode="tel"
                value={telefone}
                onChange={(e) => setTelefone(e.target.value)}
              />
            </FormField>
          </div>
          <FormField id="np-morada" label="Morada">
            <Input
              id="np-morada"
              value={morada}
              onChange={(e) => setMorada(e.target.value)}
              placeholder="Rua, número, andar, localidade"
            />
          </FormField>
          <div className="grid grid-cols-2 gap-3">
            <FormField id="np-cp" label="Código postal">
              <Input
                id="np-cp"
                inputMode="numeric"
                value={cp}
                onChange={(e) => setCp(e.target.value)}
                placeholder="0000-000"
              />
            </FormField>
            <FormField id="np-objetos" label="Objetos">
              <Input
                id="np-objetos"
                type="number"
                inputMode="numeric"
                min={1}
                value={objetos}
                onChange={(e) => setObjetos(e.target.value)}
              />
            </FormField>
          </div>
          <FormField id="np-notas" label="Notas (opcional)">
            <Textarea
              id="np-notas"
              rows={2}
              value={notas}
              onChange={(e) => setNotas(e.target.value.slice(0, 300))}
              placeholder="Frágil, horário preferido, instruções de acesso…"
            />
          </FormField>
          {erro ? <p className="text-sm text-destructive">{erro}</p> : null}
        </div>
      </Modal>
      <LeitorCodigo aberto={leitorAberto} onAbertoChange={setLeitorAberto} onLido={aoLer} />
      
      <LeitorCodigo 
        aberto={leitorExclusivoAberto} 
        onAbertoChange={setLeitorExclusivoAberto} 
        onLido={(codigoLido) => {
          aoLer(codigoLido);
          onAbertoChange(true);
        }} 
      />
      
      <LeitorOCR 
        aberto={ocrAberto} 
        onAbertoChange={setOcrAberto} 
        onExtraido={(dados) => {
          if(dados.cliente) setCliente(dados.cliente);
          if(dados.morada) setMorada(dados.morada);
          if(dados.codigo) setCodigo(dados.codigo);
          onAbertoChange(true);
        }}
        onLoteExtraido={async (itens) => {
          if (itens.length > 1) {
            let adicionadas = 0;
            for (let i = 0; i < itens.length; i++) {
              const it = itens[i];
              if (!it.cliente && !it.morada && !it.codigo) continue;
              const coords = navigator.onLine && it.morada
                ? await geocodificar(`${it.morada} ${it.codigoPostal || ""}`.trim())
                : null;
              await inserirParada({
                route_id: routeId,
                ordem: proximaOrdem + adicionadas,
                tipo: "entrega",
                cliente: it.cliente || `Cliente ${it.codigo || i + 1}`,
                morada: it.morada || "Morada pendente de conferência",
                codigo_postal: it.codigoPostal || null,
                objetos: 1,
                lat: coords?.lat ?? null,
                lng: coords?.lng ?? null,
                codigo_barras: it.codigo || null,
                origem: "estafeta",
                criada_por: userId,
              });
              adicionadas++;
            }
            if (adicionadas > 0) {
              toast.success(`${adicionadas} paradas adicionadas via OCR em lote!`);
              onGuardado();
            }
          }
        }}
      />

      <Modal 
        aberto={menuCriarAberto} 
        onAbertoChange={setMenuCriarAberto} 
        titulo="Acrescentar Parada" 
        descricao="Escolha o método de preenchimento:" 
        largura="sm" 
        rodape={<Button variant="outline" onClick={() => setMenuCriarAberto(false)}>Cancelar</Button>}
      >
        <div className="grid grid-cols-1 gap-3 pt-2">
           <Button onClick={() => { setMenuCriarAberto(false); setLeitorExclusivoAberto(true); }} className="h-16 flex justify-start pl-6 gap-4" variant="secondary">
             <ScanBarcode className="size-6 text-primary" /> Ler Código de Barras / QR
           </Button>
           <Button onClick={() => { setMenuCriarAberto(false); setOcrAberto(true); }} className="h-16 flex justify-start pl-6 gap-4" variant="secondary">
             <Camera className="size-6 text-primary" /> Foto Inteligente (OCR)
           </Button>
           <Button onClick={() => { setMenuCriarAberto(false); onAbertoChange(true); }} className="h-16 flex justify-start pl-6 gap-4" variant="secondary">
             <FileSignature className="size-6 text-primary" /> Preenchimento Manual
           </Button>
        </div>
      </Modal>
    </>
  );
}
