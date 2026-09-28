import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { ChevronRight, RefreshCw, MapPin } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { MobileShell } from "@/components/MobileShell";
import { FleetMap, type MapPonto } from "@/components/FleetMap";
import { corDoEstado } from "@/shared/tones";
import { KpiStrip, StatusBadge } from "@/shared";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent } from "@/components/ui/card";
import { STOP_ESTADOS, euro, distanciaM } from "@/lib/domain";
import { useAuth } from "@/lib/auth";
import { sincronizarFila, tamanhoFila } from "@/lib/offline";

export const Route = createFileRoute("/_authenticated/app/")({
  head: () => ({
    meta: [
      { title: "Rota do dia — Estafeta CTT" },
      {
        name: "description",
        content: "Sequência de paradas do dia, com estado, objetos e navegação assistida.",
      },
      { property: "og:title", content: "Rota do dia — Estafeta CTT" },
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
      const hoje = new Date().toISOString().slice(0, 10);
      const { data, error } = await supabase
        .from("delivery_routes")
        .select("id, nome, data, estado, valor_por_parada")
        .eq("estafeta_id", user!.id)
        .eq("data", hoje)
        .maybeSingle();
      if (error) throw error;
      return data;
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
      const listas = (paradas.data ?? []).filter((s) => s.lat != null && s.lng != null);
      if (listas.length < 3)
        throw new Error("A rota precisa de pelo menos três paradas localizadas.");
      const restantes = [...listas];
      const ordenadas = [restantes.shift()!];
      while (restantes.length) {
        const atual = ordenadas[ordenadas.length - 1]!;
        let melhor = 0;
        let melhorDist = Infinity;
        restantes.forEach((cand, i) => {
          const d = distanciaM(
            { lat: atual.lat as number, lng: atual.lng as number },
            { lat: cand.lat as number, lng: cand.lng as number },
          );
          if (d < melhorDist) {
            melhorDist = d;
            melhor = i;
          }
        });
        ordenadas.push(restantes.splice(melhor, 1)[0]!);
      }
      const semCoords = (paradas.data ?? []).filter((s) => s.lat == null || s.lng == null);
      const finais = [...ordenadas, ...semCoords];
      for (let i = 0; i < finais.length; i++) {
        const { error } = await supabase
          .from("stops")
          .update({ ordem: i + 1 })
          .eq("id", finais[i]!.id);
        if (error) throw error;
      }
    },
    onSuccess: () => {
      toast.success("Rota otimizada para o percurso mais curto.");
      void qc.invalidateQueries({ queryKey: ["minhas-paradas", rota.data?.id] });
    },
    onError: (e: Error) => toast.error(e.message),
  });

  return (
    <MobileShell titulo={rota.data?.nome ?? "Sem rota atribuída"}>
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
              <FleetMap pontos={pontos} ligar altura={220} />

              {perfil.data?.pode_otimizar ? (
                <Button
                  variant="outline"
                  className="w-full"
                  onClick={() => otimizar.mutate()}
                  disabled={otimizar.isPending || lista.length < 3}
                >
                  <MapPin className="mr-2 size-4" />
                  {otimizar.isPending ? "A otimizar..." : "Otimizar ordem (Mais Próximo)"}
                </Button>
              ) : null}
              <Link to="/app/fecho" className="block w-full">
                 <Button variant="secondary" className="w-full">
                    Fecho Cego (Validar Caixa)
                 </Button>
              </Link>
            </div>
          ) : null}

          <Tabs defaultValue="pendentes" className="space-y-4">
            <TabsList className="w-full h-auto grid grid-cols-3">
              <TabsTrigger value="pendentes" className="py-2 text-xs">Pendentes ({lista.filter(s => s.estado === "pendente").length})</TabsTrigger>
              <TabsTrigger value="concluidas" className="py-2 text-xs">Concluídas ({concluidas})</TabsTrigger>
              <TabsTrigger value="devolucoes" className="py-2 text-xs">Devoluções ({lista.filter(s => s.estado === "insucesso").length})</TabsTrigger>
            </TabsList>

            {["pendentes", "concluidas", "devolucoes"].map((tab) => {
              const filtradas = lista.filter(s => {
                 if (tab === "pendentes") return s.estado === "pendente";
                 if (tab === "concluidas") return s.estado === "concluida";
                 if (tab === "devolucoes") return s.estado === "insucesso";
                 return false;
              });

              return (
                <TabsContent key={tab} value={tab} className="space-y-2 mt-0">
                  {filtradas.map((s) => {
                    const e = STOP_ESTADOS[s.estado as keyof typeof STOP_ESTADOS];
                    const isRecolha = s.tipo === "recolha";
                    return (
                      <Link
                        key={s.id}
                        to="/app/parada/$id"
                        params={{ id: s.id }}
                        className={`block rounded-lg border bg-card px-4 py-3 transition-colors hover:bg-accent ${isRecolha ? 'border-l-4 border-l-orange-500 border-y-border border-r-border' : 'border-l-4 border-l-blue-500 border-y-border border-r-border'}`}
                      >
                        <div className="flex items-center justify-between gap-3">
                          <div className="min-w-0">
                            <p className="truncate text-sm font-semibold">
                              #{s.ordem} {s.cliente}
                            </p>
                            <p className="truncate text-xs text-muted-foreground">
                              {s.morada} {s.codigo_postal ? `· ${s.codigo_postal}` : ""}
                            </p>
                            <p className={`mt-1 text-xs font-medium ${isRecolha ? 'text-orange-600' : 'text-blue-600'}`}>
                              {isRecolha ? "📦 Logística Inversa (Recolha)" : "🚚 Entrega Normal"} · {s.objetos} objeto(s)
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
                </TabsContent>
              );
            })}
          </Tabs>
        </>
      )}
    </MobileShell>
  );
}
