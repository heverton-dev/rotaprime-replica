import { createFileRoute } from "@tanstack/react-router";
import { DataField, StatusBadge } from "@/shared";
import { useEffect, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Clock3, MapPin, Route as RouteIcon, Siren } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { AdminShell } from "@/components/AdminShell";
import { FleetMap, type MapPonto } from "@/components/FleetMap";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Progress } from "@/components/ui/progress";
import { STOP_ESTADOS } from "@/lib/domain";

export const Route = createFileRoute("/_authenticated/mapa")({
  head: () => ({
    meta: [
      { title: "Mapa ao vivo — Prime Router" },
      { name: "description", content: "Localização em tempo real dos estafetas e estado das entregas do dia." },
      { property: "og:title", content: "Mapa ao vivo — Prime Router" },
      { property: "og:description", content: "Acompanhe estafetas e entregas em tempo real." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: MapaAoVivo,
});

import { MAP_COLORS } from "@/shared/tones";

const CORES: Record<string, string> = {
  pendente: MAP_COLORS.pendente,
  em_curso: MAP_COLORS.em_curso,
  concluida: MAP_COLORS.concluida,
  insucesso: MAP_COLORS.insucesso,
  reversa: MAP_COLORS.reversa,
};
const COR_ESTAFETA = MAP_COLORS.estafeta;

function MapaAoVivo() {
  const qc = useQueryClient();
  const [estafetaSelecionado, setEstafetaSelecionado] = useState<string | null>(null);
  const [alertaAviso, setAlertaAviso] = useState<string | null>(null);
  const hoje = new Date().toISOString().slice(0, 10);

  const dados = useQuery({
    queryKey: ["mapa-vivo", hoje],
    refetchInterval: 60000,
    queryFn: async () => {
      const [rotas, locs, perfis, alertas] = await Promise.all([
        supabase.from("delivery_routes").select("id, nome, estafeta_id, estado").eq("data", hoje),
        supabase.from("courier_locations").select("*"),
        supabase.from("profiles").select("id, nome, telefone, carta_conducao, base, ativo, avatar_url"),
        supabase.from("courier_alerts").select("*").eq("estado", "aberto").order("created_at", { ascending: false }),
      ]);
      if (rotas.error) throw rotas.error;
      const ids = (rotas.data ?? []).map((r) => r.id);
      const stops = ids.length
        ? await supabase
            .from("stops")
            .select("id, route_id, ordem, cliente, morada, estado, lat, lng")
            .in("route_id", ids)
        : { data: [], error: null };
      if (stops.error) throw stops.error;
      return {
        rotas: rotas.data ?? [],
        locs: locs.data ?? [],
        perfis: perfis.data ?? [],
        stops: stops.data ?? [],
        alertas: alertas.data ?? [],
      };
    },
  });

  useEffect(() => {
    const canal = supabase
      .channel("mapa-vivo")
      .on("postgres_changes", { event: "*", schema: "public", table: "courier_locations" }, () =>
        void qc.invalidateQueries({ queryKey: ["mapa-vivo"] }),
      )
      .on("postgres_changes", { event: "*", schema: "public", table: "stops" }, () =>
        void qc.invalidateQueries({ queryKey: ["mapa-vivo"] }),
      )
      .on("postgres_changes", { event: "INSERT", schema: "public", table: "courier_alerts" }, (payload) => {
        setAlertaAviso((payload.new as { id: string }).id);
        void qc.invalidateQueries({ queryKey: ["mapa-vivo"] });
      })
      .on("postgres_changes", { event: "UPDATE", schema: "public", table: "courier_alerts" }, () =>
        void qc.invalidateQueries({ queryKey: ["mapa-vivo"] }),
      )
      .on("postgres_changes", { event: "*", schema: "public", table: "delivery_routes" }, () =>
        void qc.invalidateQueries({ queryKey: ["mapa-vivo"] }),
      )
      .subscribe();
    return () => {
      void supabase.removeChannel(canal);
    };
  }, [qc]);

  const d = dados.data;
  const nomeDe = (id: string | null) => d?.perfis.find((p) => p.id === id)?.nome || "Estafeta";
  const iniciaisDe = (nome: string) => nome.split(/\s+/).slice(0, 2).map((parte) => parte[0]).join("").toUpperCase();

  const emAlerta = new Set((d?.alertas ?? []).map((a) => a.user_id));
  const alertaAtual = (d?.alertas ?? []).find((a) => a.id === alertaAviso);
  const alertaAberto = alertaAviso ? alertaAtual : undefined;
  const [aResolver, setAResolver] = useState(false);
  async function resolverAlerta(id: string) {
    setAResolver(true);
    const { data: u } = await supabase.auth.getUser();
    await supabase
      .from("courier_alerts")
      .update({ estado: "resolvido", resolvido_em: new Date().toISOString(), resolvido_por: u.user?.id ?? null })
      .eq("id", id);
    setAResolver(false);
    setAlertaAviso(null);
    void qc.invalidateQueries({ queryKey: ["mapa-vivo"] });
  }
  const locsComAlerta = [...(d?.locs ?? [])];
  for (const a of d?.alertas ?? []) {
    if (!locsComAlerta.some((l) => l.user_id === a.user_id) && a.lat != null && a.lng != null) {
      locsComAlerta.push({ user_id: a.user_id, lat: a.lat, lng: a.lng, precisao: null, updated_at: a.created_at });
    }
  }

  const pontos: MapPonto[] = [
    ...(d?.stops ?? [])
      .filter((s) => s.lat != null && s.lng != null)
      .map((s) => ({
        id: s.id,
        lat: s.lat as number,
        lng: s.lng as number,
        titulo: `#${s.ordem} ${s.cliente}`,
        subtitulo: `${s.morada} · ${STOP_ESTADOS[s.estado as keyof typeof STOP_ESTADOS]?.label ?? s.estado}`,
        cor: CORES[s.estado] ?? "#94a3b8",
      })),
    ...locsComAlerta.map((l) => ({
      id: `loc-${l.user_id}`,
      lat: l.lat,
      lng: l.lng,
      titulo: nomeDe(l.user_id),
      subtitulo: `Atualizado às ${new Date(l.updated_at).toLocaleTimeString("pt-PT")}`,
      cor: COR_ESTAFETA,
      tipo: "estafeta" as const,
      fotoUrl: d?.perfis.find((p) => p.id === l.user_id)?.avatar_url,
      iniciais: iniciaisDe(nomeDe(l.user_id)),
      alerta: emAlerta.has(l.user_id),
      onClick: () => setEstafetaSelecionado(l.user_id),
    })),
  ];

  const perfilSelecionado = d?.perfis.find((p) => p.id === estafetaSelecionado);
  const localizacaoSelecionada = d?.locs.find((l) => l.user_id === estafetaSelecionado);
  const rotaSelecionada = d?.rotas.find((r) => r.estafeta_id === estafetaSelecionado);
  const paradasSelecionadas = (d?.stops ?? [])
    .filter((s) => s.route_id === rotaSelecionada?.id)
    .sort((a, b) => a.ordem - b.ordem);
  const concluidas = paradasSelecionadas.filter((s) => s.estado === "concluida" || s.estado === "entregue").length;
  const progresso = paradasSelecionadas.length ? Math.round((concluidas / paradasSelecionadas.length) * 100) : 0;

  return (
    <AdminShell titulo="Mapa ao vivo" descricao="Posição dos estafetas e estado das entregas de hoje, atualizado em tempo real.">
      {(d?.alertas?.length ?? 0) > 0 ? (
        <div role="alert" className="mb-4 space-y-2">
          {(d?.alertas ?? []).map((a) => (
            <div key={a.id} className="flex flex-wrap items-center gap-3 rounded-lg border border-destructive bg-destructive/10 p-3 text-sm">
              <Siren className="size-5 text-destructive" />
              <span className="flex-1 font-semibold">
                {nomeDe(a.user_id)} emitiu um alerta às {new Date(a.created_at).toLocaleTimeString("pt-PT")}
              </span>
              <Button size="sm" variant="outline" onClick={() => setEstafetaSelecionado(a.user_id)}>Ver estafeta</Button>
              <Button size="sm" variant="destructive" disabled={aResolver} onClick={() => void resolverAlerta(a.id)}>Marcar como resolvido</Button>
            </div>
          ))}
        </div>
      ) : null}
      <Dialog open={Boolean(alertaAberto)} onOpenChange={(o) => !o && setAlertaAviso(null)}>
        <DialogContent className="border-destructive">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-destructive">
              <Siren className="size-5" /> Alerta de estafeta
            </DialogTitle>
            <DialogDescription>
              {alertaAberto ? `${nomeDe(alertaAberto.user_id)} acionou um alerta às ${new Date(alertaAberto.created_at).toLocaleTimeString("pt-PT")}.` : ""}
            </DialogDescription>
          </DialogHeader>
          {alertaAberto ? (
            <div className="space-y-3 text-sm">
              <p>
                {alertaAberto.lat != null && alertaAberto.lng != null
                  ? `Localização: ${alertaAberto.lat.toFixed(5)}, ${alertaAberto.lng.toFixed(5)}`
                  : "Sem localização disponível no momento do alerta."}
              </p>
              <div className="flex flex-wrap justify-end gap-2">
                <Button variant="outline" onClick={() => { setEstafetaSelecionado(alertaAberto.user_id); setAlertaAviso(null); }}>
                  Ver estafeta
                </Button>
                <Button variant="destructive" disabled={aResolver} onClick={() => void resolverAlerta(alertaAberto.id)}>
                  Marcar como resolvido
                </Button>
              </div>
            </div>
          ) : null}
        </DialogContent>
      </Dialog>
      <div className="grid gap-6 lg:grid-cols-[1fr_320px]">
        <FleetMap pontos={pontos} altura={560} />
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Estafetas em rota</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {(d?.rotas ?? []).length === 0 ? (
              <p className="text-sm text-muted-foreground">Sem rotas para hoje.</p>
            ) : null}
            {(d?.rotas ?? []).map((r) => {
              const s = d!.stops.filter((x) => x.route_id === r.id);
              const feitas = s.filter((x) => x.estado !== "pendente" && x.estado !== "em_curso").length;
              const loc = d!.locs.find((l) => l.user_id === r.estafeta_id);
              const minutos = loc ? Math.round((Date.now() - new Date(loc.updated_at).getTime()) / 60000) : null;
              const perfil = d!.perfis.find((p) => p.id === r.estafeta_id);
              const nome = nomeDe(r.estafeta_id);
              return (
                <div key={r.id} className="flex gap-3 border-b border-border pb-4 last:border-0">
                  <Avatar className="h-10 w-10 shrink-0 border border-border">
                    <AvatarImage src={perfil?.avatar_url ?? undefined} alt={nome} />
                    <AvatarFallback>{iniciaisDe(nome)}</AvatarFallback>
                  </Avatar>
                  <div className="min-w-0 flex-1 space-y-1">
                    <Button
                      type="button"
                      variant="link"
                      className="h-auto max-w-full justify-start overflow-hidden p-0 text-left text-sm font-semibold"
                      onClick={() => r.estafeta_id && setEstafetaSelecionado(r.estafeta_id)}
                    >
                      <span className="truncate">{nome}</span>
                    </Button>
                    <p className="truncate text-xs text-muted-foreground">{r.nome}</p>
                    <div className="flex flex-wrap items-center gap-2">
                    <StatusBadge label={`${feitas}/${s.length} paradas`} tone="info" />
                    {minutos == null ? (
                      <StatusBadge label="Sem sinal" tone="muted" />
                    ) : minutos <= 5 ? (
                      <StatusBadge label="Ao vivo" tone="success" />
                    ) : (
                      <StatusBadge label={`Há ${minutos} min`} tone="warning" />
                    )}
                    </div>
                  </div>
                </div>
              );
            })}
            <p className="text-xs text-muted-foreground">Fotografia no mapa = estafeta; cores = estado da parada.</p>
          </CardContent>
        </Card>
      </div>

      <Dialog open={Boolean(estafetaSelecionado)} onOpenChange={(aberto) => !aberto && setEstafetaSelecionado(null)}>
        <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-2xl">
          <DialogHeader>
            <div className="flex items-center gap-3 pr-8">
              <Avatar className="h-12 w-12 border border-border">
                <AvatarImage src={perfilSelecionado?.avatar_url ?? undefined} alt={perfilSelecionado?.nome ?? "Estafeta"} />
                <AvatarFallback>{iniciaisDe(perfilSelecionado?.nome || "Estafeta")}</AvatarFallback>
              </Avatar>
              <div className="min-w-0">
                <DialogTitle className="truncate">{perfilSelecionado?.nome || "Estafeta"}</DialogTitle>
                <DialogDescription className="flex items-center gap-1">
                  <span className="relative flex h-2 w-2">
                    <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-success opacity-75" />
                    <span className="relative inline-flex h-2 w-2 rounded-full bg-success" />
                  </span>
                  Atualização em tempo real
                </DialogDescription>
              </div>
            </div>
          </DialogHeader>

          {rotaSelecionada ? (
            <div className="space-y-5">
              <div className="grid gap-x-6 gap-y-3 rounded-md border border-border p-4 text-sm sm:grid-cols-2">
                <DataField label="Telefone" valor={perfilSelecionado?.telefone || "Não indicado"} />
                <DataField label="Carta de condução" valor={perfilSelecionado?.carta_conducao || "Não indicada"} />
                <DataField label="Base operacional" valor={perfilSelecionado?.base || "Não indicada"} />
                <DataField label="Estado do cadastro" valor={perfilSelecionado?.ativo ? "Ativo" : "Inativo"} />
              </div>
              <div className="grid gap-3 sm:grid-cols-3">
                <div className="rounded-md border border-border p-3">
                  <div className="flex items-center gap-2 text-xs text-muted-foreground"><RouteIcon /> Rota</div>
                  <p className="mt-1 truncate text-sm font-semibold">{rotaSelecionada.nome}</p>
                </div>
                <div className="rounded-md border border-border p-3">
                  <div className="flex items-center gap-2 text-xs text-muted-foreground"><MapPin /> Progresso</div>
                  <p className="mt-1 text-sm font-semibold numeric-data">{concluidas}/{paradasSelecionadas.length} paradas</p>
                </div>
                <div className="rounded-md border border-border p-3">
                  <div className="flex items-center gap-2 text-xs text-muted-foreground"><Clock3 /> Último sinal</div>
                  <p className="mt-1 text-sm font-semibold numeric-data">
                    {localizacaoSelecionada ? new Date(localizacaoSelecionada.updated_at).toLocaleTimeString("pt-PT", { hour: "2-digit", minute: "2-digit", second: "2-digit" }) : "Sem sinal"}
                  </p>
                </div>
              </div>
              <div className="space-y-2">
                <div className="flex items-center justify-between text-sm">
                  <span>Progresso da rota</span><span className="font-semibold numeric-data">{progresso}%</span>
                </div>
                <Progress value={progresso} />
              </div>
              <div className="space-y-2">
                <h3 className="text-sm font-semibold">Paradas de hoje</h3>
                {paradasSelecionadas.map((parada) => (
                  <div key={parada.id} className="flex items-start gap-3 rounded-md border border-border p-3">
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-secondary text-xs font-bold text-secondary-foreground numeric-data">{parada.ordem}</span>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-medium">{parada.cliente}</p>
                      <p className="truncate text-xs text-muted-foreground">{parada.morada}</p>
                    </div>
                    <StatusBadge label={STOP_ESTADOS[parada.estado as keyof typeof STOP_ESTADOS]?.label ?? parada.estado} tone={parada.estado === "concluida" || parada.estado === "entregue" ? "success" : parada.estado === "insucesso" ? "destructive" : parada.estado === "em_curso" ? "info" : "muted"} />
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <p className="py-8 text-center text-sm text-muted-foreground">Este estafeta não tem rota atribuída para hoje.</p>
          )}
        </DialogContent>
      </Dialog>
    </AdminShell>
  );
}
