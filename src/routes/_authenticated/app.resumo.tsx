import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { MobileShell } from "@/components/MobileShell";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { RefreshCw } from "lucide-react";
import { cn } from "@/lib/utils";
import { dataCurta, euro } from "@/lib/domain";
import { KpiStrip } from "@/shared";
import { useAuth } from "@/lib/auth";

export const Route = createFileRoute("/_authenticated/app/resumo")({
  head: () => ({
    meta: [
      { title: "Resumo e proventos — Prime Router" },
      {
        name: "description",
        content: "Paradas atendidas, insucessos e proventos acumulados por rota.",
      },
      { property: "og:title", content: "Resumo e proventos — Prime Router" },
      {
        property: "og:description",
        content: "Paradas atendidas, insucessos e proventos acumulados.",
      },
    ],
  }),
  component: Resumo,
});

function Resumo() {
  const { user } = useAuth();

  const rotas = useQuery({
    queryKey: ["minhas-rotas", user?.id],
    enabled: !!user,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("delivery_routes")
        .select("id, nome, data, valor_por_parada")
        .eq("estafeta_id", user!.id)
        .order("data", { ascending: false })
        .limit(20);
      if (error) throw error;
      return data;
    },
  });

  const paradas = useQuery({
    queryKey: ["paradas-resumo", rotas.data?.map((r) => r.id).join(",")],
    enabled: !!rotas.data?.length,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("stops")
        .select("id, route_id, estado")
        .in(
          "route_id",
          (rotas.data ?? []).map((r) => r.id),
        );
      if (error) throw error;
      return data;
    },
  });

  const lista = paradas.data ?? [];
  const porRota = (rotas.data ?? []).map((r) => {
    const dela = lista.filter((s) => s.route_id === r.id);
    const concluidas = dela.filter((s) => s.estado === "concluida").length;
    const insucessos = dela.filter(
      (s) => s.estado === "insucesso" || s.estado === "reversa",
    ).length;
    return {
      ...r,
      concluidas,
      insucessos,
      total: dela.length,
      valor: concluidas * Number(r.valor_por_parada),
    };
  });

  const totalGanho = porRota.reduce((t, r) => t + r.valor, 0);
  const totalConcluidas = porRota.reduce((t, r) => t + r.concluidas, 0);
  const totalInsucessos = porRota.reduce((t, r) => t + r.insucessos, 0);
  const totalParadas = porRota.reduce((t, r) => t + r.total, 0);
  const pct = (n: number) => `${Math.round((n / totalParadas) * 100)}% das paradas`;

  const carregando = rotas.isFetching || paradas.isFetching;

  return (
    <MobileShell
      titulo="Resumo"
      acoes={
        <Button
          variant="outline"
          size="icon"
          className="size-9 touch-target"
          onClick={() => {
            void rotas.refetch();
            void paradas.refetch();
          }}
          title="Atualizar dados do resumo"
          aria-label="Atualizar dados do resumo"
        >
          <RefreshCw className={cn("size-4", carregando && "animate-spin text-primary")} />
        </Button>
      }
    >
      <KpiStrip
        compacto
        ariaLabel="Totais das últimas rotas"
        itens={[
          {
            label: "Atendidas",
            valor: totalConcluidas,
            contexto: totalParadas ? pct(totalConcluidas) : undefined,
          },
          {
            label: "Insucessos",
            valor: totalInsucessos,
            contexto: totalParadas ? pct(totalInsucessos) : undefined,
            tone: totalInsucessos ? "warning" : "muted",
          },
          {
            label: "Proventos",
            valor: euro(totalGanho),
            contexto: porRota.length
              ? porRota.length === 1
                ? "1 rota"
                : `${porRota.length} rotas`
              : undefined,
          },
        ]}
      />

      <Card className="mt-4">
        <CardHeader>
          <CardTitle className="text-base">Por rota</CardTitle>
        </CardHeader>
        <CardContent className="divide-y divide-border p-0">
          {porRota.length === 0 ? (
            <p className="p-5 text-sm text-muted-foreground">Ainda sem rotas atribuídas.</p>
          ) : (
            porRota.map((r) => (
              <div key={r.id} className="flex items-center justify-between gap-3 px-4 py-3">
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold">{r.nome}</p>
                  <p className="text-xs text-muted-foreground">
                    {dataCurta(r.data)} · {r.concluidas}/{r.total} atendidas
                    {r.insucessos ? ` · ${r.insucessos} insucesso(s)` : ""}
                  </p>
                </div>
                <span className="shrink-0 text-sm numeric-data">{euro(r.valor)}</span>
              </div>
            ))
          )}
        </CardContent>
      </Card>
    </MobileShell>
  );
}
