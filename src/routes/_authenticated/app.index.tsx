import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { ChevronRight, RefreshCw, MapPin, Navigation, ReceiptText, FlaskConical } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { buscarRotaDoDiaComFallback } from "@/lib/estafetaRota";
import { MobileShell } from "@/components/MobileShell";
import { FleetMap, type MapPonto } from "@/components/FleetMap";
import { corDoEstado } from "@/shared/tones";
import { KpiStrip, SegmentedTabs, StatusBadge, SearchInput } from "@/shared";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { STOP_ESTADOS, euro, distanciaM } from "@/lib/domain";
import { useAuth } from "@/lib/auth";
import { enviarPosicao, guardarParada, sincronizarFila, tamanhoFila } from "@/lib/offline";
import {
  alteracoesOrdem,
  descreverOrigem,
  escolherOrigem,
  paradaFechada,
  reotimizarRota,
} from "@/lib/routing/reotimizacao";
import { abrirNavegacao, isIosDevice } from "@/lib/geo/navegacaoAssistida";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/_authenticated/app/")({
  head: () => ({
    meta: [
      { title: "Rota do dia" },
      {
        name: "description",
        content: "Sequência de paradas do dia, com estado, objetos e navegação assistida.",
      },
      { property: "og:title", content: "Rota do dia" },
      {
        property: "og:description",
        content: "Sequência de paradas do dia, com estado e navegação assistida.",
      },
    ],
  }),
  component: RotaDoDia,
});

function RotaDoDia() {
  const { user } = useAuth();
  const qc = useQueryClient();
  const [pendentes, setPendentes] = useState(0);
  const [abaParadas, setAbaParadas] = useState<string>("pendentes");
  const [pesquisa, setPesquisa] = useState("");
  const isIos = useMemo(() => isIosDevice(), []);

  useEffect(() => {
    const ler = () => setPendentes(tamanhoFila());
    ler();
    window.addEventListener("ctt-fila", ler);
    window.addEventListener("online", ler);
    return () => {
      window.removeEventListener("ctt-fila", ler);
      window.removeEventListener("online", ler);
    };
  }, []);

  const rota = useQuery({
    queryKey: ["minha-rota", user?.id],
    enabled: !!user,
    queryFn: async () => {
      return await buscarRotaDoDiaComFallback(supabase, user?.id);
    },
  });

  const perfil = useQuery({
    queryKey: ["meu-perfil", user?.id],
    enabled: !!user,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("profiles")
        .select("pode_otimizar, valor_entrega")
        .eq("id", user!.id)
        .single();
      if (error) throw error;
      return data;
    },
  });

  const paradas = useQuery({
    queryKey: ["minhas-paradas", rota.data?.id],
    enabled: !!rota.data?.id,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("stops")
        .select("id, ordem, cliente, morada, codigo_postal, estado, tipo, objetos, lat, lng")
        .eq("route_id", rota.data!.id)
        .order("ordem");
      if (error) throw error;
      return data;
    },
  });

  const lista = paradas.data ?? [];
  const concluidas = lista.filter((s) => s.estado === "concluida").length;
  const ganho = concluidas * Number(rota.data?.valor_por_parada ?? 0);
  const proximaParada = lista.find((s) => s.estado === "pendente");

  const listaFiltrada = useMemo(() => {
    const termo = pesquisa.trim().toLowerCase();
    if (!termo) return lista;
    return lista.filter(
      (s) =>
        s.cliente.toLowerCase().includes(termo) ||
        s.morada.toLowerCase().includes(termo) ||
        (s.codigo_postal && s.codigo_postal.toLowerCase().includes(termo)),
    );
  }, [lista, pesquisa]);
  const pontos: MapPonto[] = lista
    .filter((s) => s.lat != null && s.lng != null)
    .map((s) => ({
      id: s.id,
      lat: s.lat as number,
      lng: s.lng as number,
      titulo: `#${s.ordem} ${s.cliente}`,
      subtitulo: s.morada,
      cor: corDoEstado(s.estado),
      ordem: s.ordem,
    }));

  async function sincronizar() {
    const n = await sincronizarFila();
    setPendentes(tamanhoFila());
    if (n) {
      toast.success(`${n} registo(s) sincronizado(s).`);
      void qc.invalidateQueries();
    } else {
      toast.info("Nada para sincronizar ou ainda sem rede.");
    }
  }

  const otimizar = useMutation({
    mutationFn: async () => {
      const atuais = paradas.data ?? [];
      if (atuais.filter((s) => !paradaFechada(s.estado) && s.lat != null && s.lng != null).length < 2)
        throw new Error("São precisas pelo menos duas paradas abertas localizadas para re-otimizar.");
      // O GPS funciona sem rede; só a gravação depende de sinal (fica em fila offline).
      const gps = await lerPosicaoAtual();
      if (gps) void enviarPosicao(gps.lat, gps.lng, gps.precisao);
      const origem = escolherOrigem(atuais, gps ? { ...gps, updated_at: new Date().toISOString() } : null);
      const nova = reotimizarRota(atuais, origem.ponto);
      let emFila = 0;
      for (const a of alteracoesOrdem(nova)) {
        const r = await guardarParada(a.id, { ordem: a.ordem });
        if (!r.sincronizado) emFila++;
      }
      qc.setQueryData(
        ["minhas-paradas", rota.data?.id],
        nova.map((s, i) => ({ ...s, ordem: i + 1 })),
      );
      setPendentes(tamanhoFila());
      return { origem, emFila };
    },
    onSuccess: ({ origem, emFila }) => {
      if (emFila) {
        toast.info(`Rota re-otimizada ${descreverOrigem(origem)}. Sem rede: a nova ordem é enviada quando houver sinal.`);
        return;
      }
      toast.success(`Rota re-otimizada ${descreverOrigem(origem)}.`);
      void qc.invalidateQueries({ queryKey: ["minhas-paradas", rota.data?.id] });
    },
    onError: (e: Error) => toast.error(e.message),
  });

  return (
    <MobileShell
      titulo={rota.data?.nome ?? "Sem rota atribuída"}
      acoes={
        <div className="flex items-center gap-1.5">
          <Button
            variant="outline"
            size="icon"
            className="size-9 touch-target"
            onClick={() => void sincronizar()}
            title="Sincronizar rota"
            aria-label="Sincronizar rota"
          >
            <RefreshCw className={cn("size-4", pendentes > 0 && "text-warning animate-spin")} />
          </Button>
          {perfil.data?.pode_otimizar ? (
            <Button
              variant="outline"
              size="icon"
              className="size-9 touch-target"
              onClick={() => otimizar.mutate()}
              disabled={otimizar.isPending || lista.filter((s) => !paradaFechada(s.estado)).length < 2}
              title="Re-otimizar paradas"
              aria-label="Re-otimizar paradas"
            >
              <MapPin className="size-4" />
            </Button>
          ) : null}
          <Button
            variant="outline"
            size="icon"
            className="size-9 touch-target"
            asChild
            title="Fecho operacional de caixa"
            aria-label="Fecho operacional de caixa"
          >
            <Link to="/app/fecho">
              <ReceiptText className="size-4" />
            </Link>
          </Button>
        </div>
      }
    >
      {pendentes > 0 ? (
        <Card className="mb-4 border-warning/40">
          <CardContent className="flex items-center justify-between gap-3 py-4">
            <div>
              <p className="text-sm font-semibold">{pendentes} registo(s) por sincronizar</p>
              <p className="text-xs text-muted-foreground">
                Guardados no dispositivo até haver rede.
              </p>
            </div>
            <Button size="sm" onClick={sincronizar}>
              <RefreshCw className="size-4" /> Sincronizar
            </Button>
          </CardContent>
        </Card>
      ) : null}

      {!rota.data ? (
        <Card>
          <CardContent className="py-10 text-center text-sm text-muted-foreground">
            Não existe rota atribuída para hoje. Fale com a coordenação.
          </CardContent>
        </Card>
      ) : (
        <>
          {rota.data.isDemoFallback ? (
            <div className="mb-3 px-3 py-2 bg-indigo-50 dark:bg-indigo-950/40 border border-indigo-200 dark:border-indigo-800 rounded-lg flex items-center justify-between text-xs text-indigo-700 dark:text-indigo-300">
              <span className="flex items-center gap-1.5 font-medium">
                <FlaskConical className="size-3.5" />
                Modo Demonstração — A interagir com Rota Showcase
              </span>
              <span className="text-[10px] bg-indigo-100 dark:bg-indigo-900/60 px-1.5 py-0.5 rounded font-mono">
                MOC Interativo
              </span>
            </div>
          ) : null}

          <KpiStrip
            compacto
            ariaLabel="Resumo do dia"
            className="mb-4"
            itens={[
              {
                label: "Progresso",
                valor: `${concluidas}/${lista.length}`,
                contexto: lista.length
                  ? `${Math.round((concluidas / lista.length) * 100)}% concluído`
                  : undefined,
              },
              {
                label: "Proventos do dia",
                valor: euro(ganho),
                contexto:
                  rota.data.valor_por_parada != null
                    ? `${euro(Number(rota.data.valor_por_parada))} por parada`
                    : undefined,
              },
            ]}
          />

          {pontos.length ? (
            <div className="mb-4 space-y-3">
              <FleetMap
                pontos={pontos}
                ligar
                altura={240}
                permiteExpandir
                tituloModal={rota.data?.nome ? `Percurso · ${rota.data.nome}` : "Percurso do Dia"}
                descricaoModal={`${concluidas} de ${lista.length} paradas concluídas (${pontos.length} no mapa)`}
              />

              {perfil.data?.pode_otimizar ? (
                <Button
                  variant="outline"
                  className="w-full"
                  onClick={() => otimizar.mutate()}
                  disabled={otimizar.isPending || lista.filter((s) => !paradaFechada(s.estado)).length < 2}
                >
                  <MapPin className="mr-2 size-4" />
                  {otimizar.isPending ? "A re-otimizar…" : "Re-otimizar a partir da minha posição"}
                </Button>
              ) : null}
              <Link to="/app/fecho" className="block w-full">
                 <Button variant="secondary" className="w-full">
                    Fecho Cego (Validar Caixa)
                 </Button>
              </Link>
            </div>
          ) : null}

          {proximaParada ? (
            <Card className="mb-4 border-primary/30 bg-primary/5">
              <CardContent className="p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="flex size-6 items-center justify-center rounded-full bg-primary text-primary-foreground text-xs font-bold">
                      #{proximaParada.ordem}
                    </span>
                    <span className="text-xs font-semibold uppercase tracking-wider text-primary">
                      Próxima Parada
                    </span>
                  </div>
                  <Link
                    to="/app/parada/$id"
                    params={{ id: proximaParada.id }}
                    className="text-xs font-medium text-primary hover:underline"
                  >
                    Ver detalhes →
                  </Link>
                </div>
                <div>
                  <h4 className="font-semibold text-sm line-clamp-1">{proximaParada.cliente}</h4>
                  <p className="text-xs text-muted-foreground line-clamp-1">{proximaParada.morada}</p>
                </div>
                <div className={cn("grid gap-2 pt-1", isIos ? "grid-cols-3" : "grid-cols-2")}>
                  <Button
                    size="sm"
                    variant="outline"
                    className="h-8 text-xs bg-background px-2"
                    title="Navegar com Waze"
                    onClick={() =>
                      abrirNavegacao(
                        {
                          lat: proximaParada.lat,
                          lng: proximaParada.lng,
                          morada: proximaParada.morada,
                          cliente: proximaParada.cliente,
                        },
                        "waze",
                      )
                    }
                  >
                    <Navigation className="mr-1.5 size-3.5 text-primary" /> Waze
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    className="h-8 text-xs bg-background px-2"
                    title="Navegar com Google Maps"
                    onClick={() =>
                      abrirNavegacao(
                        {
                          lat: proximaParada.lat,
                          lng: proximaParada.lng,
                          morada: proximaParada.morada,
                          cliente: proximaParada.cliente,
                        },
                        "google_maps",
                      )
                    }
                  >
                    <Navigation className="mr-1.5 size-3.5 text-success" /> Maps
                  </Button>
                  {isIos ? (
                    <Button
                      size="sm"
                      variant="outline"
                      className="h-8 text-xs bg-background px-2"
                      title="Navegar com Apple Maps no iPhone"
                      onClick={() =>
                        abrirNavegacao(
                          {
                            lat: proximaParada.lat,
                            lng: proximaParada.lng,
                            morada: proximaParada.morada,
                            cliente: proximaParada.cliente,
                          },
                          "apple",
                        )
                      }
                    >
                      <Navigation className="mr-1.5 size-3.5 text-sky-500" /> Apple
                    </Button>
                  ) : null}
                </div>
              </CardContent>
            </Card>
          ) : null}

          <SearchInput
            valor={pesquisa}
            onChange={setPesquisa}
            placeholder="Filtrar por morada, cliente ou código postal..."
            className="mb-3"
          />

          <div className="space-y-4">
            <SegmentedTabs
              ariaLabel="Estado das paradas"
              valor={abaParadas}
              onChange={setAbaParadas}
              opcoes={ABAS_PARADAS.map((aba) => ({
                valor: aba.valor,
                label: aba.label,
                contagem: listaFiltrada.filter((s) => s.estado === aba.estado).length,
              }))}
            />

            {ABAS_PARADAS.filter((aba) => aba.valor === abaParadas).map((aba) => {
              const filtradas = listaFiltrada.filter((s) => s.estado === aba.estado);

              return (
                <div key={aba.valor} role="tabpanel" aria-label={aba.label} className="space-y-2">
                  {filtradas.map((s) => {
                    const e = STOP_ESTADOS[s.estado as keyof typeof STOP_ESTADOS];
                    const isRecolha = s.tipo === "recolha";
                    return (
                      <Link
                        key={s.id}
                        to="/app/parada/$id"
                        params={{ id: s.id }}
                        className="block rounded-lg border border-border bg-card px-4 py-3 transition-colors hover:bg-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                      >
                        <div className="flex items-center justify-between gap-3">
                          <div className="min-w-0">
                            <p className="truncate text-sm font-semibold">
                              #{s.ordem} {s.cliente}
                            </p>
                            <p className="truncate text-xs text-muted-foreground">
                              {s.morada} {s.codigo_postal ? `· ${s.codigo_postal}` : ""}
                            </p>
                            <p className="mt-1 flex items-center gap-1 text-xs text-muted-foreground">
                              <span className={cn("eyebrow", isRecolha ? "text-warning-foreground" : "text-primary")}>
                                {isRecolha ? "Recolha" : "Entrega"}
                              </span>
                              <span aria-hidden="true">·</span>
                              <span>{s.objetos} objeto(s)</span>
                            </p>
                          </div>
                          <div className="flex shrink-0 items-center gap-2">
                            <StatusBadge label={e?.label ?? s.estado} tone={e?.tone ?? "muted"} />
                            <ChevronRight className="size-4 text-muted-foreground" />
                          </div>
                        </div>
                      </Link>
                    );
                  })}
                  {filtradas.length === 0 && (
                     <div className="py-8 text-center text-sm text-muted-foreground border border-dashed rounded-lg">
                        Sem encomendas nesta aba.
                     </div>
                  )}
                </div>
              );
            })}
          </div>
        </>
      )}
    </MobileShell>
  );
}

const ABAS_PARADAS = [
  { valor: "pendentes", label: "Pendentes", estado: "pendente" },
  { valor: "concluidas", label: "Concluídas", estado: "concluida" },
  { valor: "devolucoes", label: "Devoluções", estado: "insucesso" },
] as const;

/** Posição GPS do dispositivo (não requer rede); null se negada, indisponível ou sem fix em 8 s. */
function lerPosicaoAtual(): Promise<{ lat: number; lng: number; precisao: number | null } | null> {
  if (typeof navigator === "undefined" || !navigator.geolocation) return Promise.resolve(null);
  return new Promise((resolve) => {
    navigator.geolocation.getCurrentPosition(
      (pos) => resolve({ lat: pos.coords.latitude, lng: pos.coords.longitude, precisao: pos.coords.accuracy ?? null }),
      () => resolve(null),
      { enableHighAccuracy: true, timeout: 8000, maximumAge: 60000 },
    );
  });
}
