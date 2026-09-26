import { createFileRoute } from "@tanstack/react-router";
import { useEffect } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { AdminShell } from "@/components/AdminShell";
import { FleetMap, type MapPonto } from "@/components/FleetMap";
import { StatusBadge } from "@/components/StatusBadge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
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

const CORES: Record<string, string> = {
  pendente: "#94a3b8",
  em_curso: "#1f6feb",
  concluida: "#15803d",
  insucesso: "#e30613",
  reversa: "#ea8c0c",
};
const COR_ESTAFETA = "#111827";

function MapaAoVivo() {
  const qc = useQueryClient();
  const hoje = new Date().toISOString().slice(0, 10);

  const dados = useQuery({
    queryKey: ["mapa-vivo", hoje],
    refetchInterval: 60000,
    queryFn: async () => {
      const [rotas, locs, perfis] = await Promise.all([
        supabase.from("delivery_routes").select("id, nome, estafeta_id").eq("data", hoje),
        supabase.from("courier_locations").select("*"),
        supabase.from("profiles").select("id, nome"),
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
      .subscribe();
    return () => {
      void supabase.removeChannel(canal);
    };
  }, [qc]);

  const d = dados.data;
  const nomeDe = (id: string | null) => d?.perfis.find((p) => p.id === id)?.nome || "Estafeta";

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
    ...(d?.locs ?? []).map((l) => ({
      id: `loc-${l.user_id}`,
      lat: l.lat,
      lng: l.lng,
      titulo: nomeDe(l.user_id),
      subtitulo: `Atualizado às ${new Date(l.updated_at).toLocaleTimeString("pt-PT")}`,
      cor: COR_ESTAFETA,
    })),
  ];

  return (
    <AdminShell titulo="Mapa ao vivo" descricao="Posição dos estafetas e estado das entregas de hoje, atualizado em tempo real.">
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
              return (
                <div key={r.id} className="space-y-1 border-b border-border pb-3 last:border-0">
                  <p className="text-sm font-semibold">{nomeDe(r.estafeta_id)}</p>
                  <p className="text-xs text-muted-foreground">{r.nome}</p>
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
              );
            })}
            <p className="text-xs text-muted-foreground">Ponto escuro no mapa = estafeta; cores = estado da parada.</p>
          </CardContent>
        </Card>
      </div>
    </AdminShell>
  );
}
