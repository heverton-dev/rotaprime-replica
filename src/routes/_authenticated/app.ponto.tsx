import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Clock, History } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { MobileShell } from "@/components/MobileShell";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { TIME_TIPOS, dataCurta, hora, minutosEntre } from "@/lib/domain";
import { useAuth } from "@/lib/auth";
import { useMeuPerfil } from "@/lib/useMeuPerfil";
import { useGeolocalizacao } from "@/lib/useGeolocalizacao";
import { guardarPonto } from "@/lib/offline";
import { KpiStrip } from "@/shared";
import { gerarDeviceFingerprint, verificarDesvioRelogio } from "@/lib/seguranca";
import { RadarArmazem } from "@/components/estafeta/RadarArmazem";

const METADADOS_PONTO: Record<
  string,
  { label: string; tone: "success" | "warning" | "info" | "primary" | "muted" }
> = {
  checkin: { label: "Início de dia", tone: "success" },
  pausa_inicio: { label: "Início da pausa", tone: "warning" },
  pausa_fim: { label: "Fim da pausa", tone: "info" },
  checkout: { label: "Fim de expediente", tone: "primary" },
};

export const Route = createFileRoute("/_authenticated/app/ponto")({
  head: () => ({
    meta: [
      { title: "Registo de ponto" },
      {
        name: "description",
        content: "Início de dia, pausas e fim de expediente com registo de localização.",
      },
      { property: "og:title", content: "Registo de ponto" },
      {
        property: "og:description",
        content: "Início de dia, pausas e fim de expediente com localização.",
      },
    ],
  }),
  component: Ponto,
});

function Ponto() {
  const { user, isGod } = useAuth();
  const meuPerfil = useMeuPerfil();
  const qc = useQueryClient();
  const { posicao, telemetria, erro } = useGeolocalizacao();

  const registos = useQuery({
    queryKey: ["meu-ponto", user?.id],
    enabled: !!user,
    queryFn: async () => {
      const inicio = new Date();
      inicio.setHours(0, 0, 0, 0);
      const { data, error } = await supabase
        .from("time_entries")
        .select("id, tipo, created_at, lat, lng")
        .eq("user_id", user!.id)
        .gte("created_at", inicio.toISOString())
        .order("created_at");
      if (error) throw error;
      return data;
    },
  });

  const lista = registos.data ?? [];
  const ultimo = lista[lista.length - 1];
  const checkin = lista.find((r) => r.tipo === "checkin");
  const checkout = lista.find((r) => r.tipo === "checkout");
  const pausaInicio = lista.find((r) => r.tipo === "pausa_inicio");
  const pausaFim = lista.find((r) => r.tipo === "pausa_fim");
  const emPausa = ultimo?.tipo === "pausa_inicio";
  const decorrido = checkin ? minutosEntre(checkin.created_at, checkout?.created_at) : null;

  async function marcar(tipo: keyof typeof TIME_TIPOS) {
    const timestampDispositivo = new Date().toISOString();
    const flagsAnomalia: Record<string, boolean> = {
      ...(telemetria?.anomalias ?? {}),
      tempo_divergente: verificarDesvioRelogio(timestampDispositivo),
    };

    const payloadAuditoria = {
      user_id: user!.id,
      tipo_evento: tipo,
      timestamp_dispositivo: timestampDispositivo,
      lat: telemetria?.lat ?? posicao?.lat ?? null,
      lng: telemetria?.lng ?? posicao?.lng ?? null,
      precisao_m: telemetria?.precisao ?? posicao?.precisao ?? null,
      velocidade_kmh: telemetria?.velocidadeKmh ?? null,
      is_mock_location: telemetria?.isMocked ?? false,
      flag_anomalia: flagsAnomalia,
      is_god_bypass: isGod && !!telemetria?.isGodBypass,
      dispositivo_hash: gerarDeviceFingerprint(),
    };

    const r = await guardarPonto(
      {
        user_id: user!.id,
        tipo,
        lat: posicao?.lat ?? null,
        lng: posicao?.lng ?? null,
      },
      payloadAuditoria
    );

    toast[r.sincronizado ? "success" : "info"](
      r.sincronizado
        ? `${TIME_TIPOS[tipo]} registado.`
        : `${TIME_TIPOS[tipo]} guardado no dispositivo até haver rede.`,
    );
    void qc.invalidateQueries({ queryKey: ["meu-ponto", user?.id] });
  }

  return (
    <MobileShell
      titulo="Registo de ponto"
      subtitulo={meuPerfil.data?.perfil?.nome ?? user?.email ?? undefined}
      acoes={
        <Button variant="ghost" size="sm" asChild className="h-8 gap-1.5 text-xs text-muted-foreground hover:text-foreground">
          <Link to="/app/resumo" search={{ aba: "ponto" } as never}>
            <History className="size-3.5" />
            <span>Histórico</span>
          </Link>
        </Button>
      }
    >
      <div className="mb-4 space-y-2">
        <h2 className="text-sm font-semibold tracking-tight text-foreground px-1">Turno de hoje</h2>
        <KpiStrip
          compacto
          ariaLabel="Turno de hoje"
          itens={[
            {
              label: "Expediente",
              valor: decorrido != null ? `${Math.floor(decorrido / 60)}h${String(decorrido % 60).padStart(2, "0")}` : "0h00",
              contexto: checkout ? "Terminado" : emPausa ? "Em pausa" : checkin ? "Em curso" : "Não iniciado",
              tone: checkout ? "muted" : emPausa ? "warning" : checkin ? "success" : "neutral",
            },
            {
              label: "Início",
              valor: checkin ? hora(checkin.created_at) : "--:--",
              contexto: checkin ? "Entrada" : "Aguardando",
              tone: checkin ? "success" : "muted",
            },
            {
              label: "Pausa",
              valor: pausaInicio ? hora(pausaInicio.created_at) : "--:--",
              contexto: pausaFim
                ? `Fim ${hora(pausaFim.created_at)}`
                : emPausa
                  ? "Em curso"
                  : pausaInicio
                    ? "Iniciada"
                    : "Sem pausa",
              tone: emPausa ? "warning" : pausaInicio ? "neutral" : "muted",
            },
            {
              label: "Fim",
              valor: checkout ? hora(checkout.created_at) : "--:--",
              contexto: checkout ? "Saída" : checkin ? "Em curso" : "Aguardando",
              tone: checkout ? "success" : "muted",
            },
          ]}
        />
      </div>

      <div className="mb-4">
        <RadarArmazem
          motoristaLat={posicao?.lat}
          motoristaLng={posicao?.lng}
          minutosTrabalhadosHoje={decorrido}
        />
      </div>

      <Card>
        <CardContent className="space-y-3 py-5">
          <p className="text-xs text-muted-foreground">
            {posicao
              ? `Localização confirmada (±${posicao.precisao} m)`
              : (erro ?? "A obter localização…")}
          </p>
          <div className="grid grid-cols-3 gap-2">
            <Button
              className="touch-target px-2 text-xs sm:text-sm font-semibold"
              disabled={!!checkin}
              onClick={() => void marcar("checkin")}
            >
              INICIAR
            </Button>
            <Button
              className="touch-target px-2 text-xs sm:text-sm font-semibold"
              variant="outline"
              disabled={!checkin || !!checkout}
              onClick={() => void marcar(emPausa ? "pausa_fim" : "pausa_inicio")}
            >
              {emPausa ? "RETOMAR" : "PAUSAR"}
            </Button>
            <Button
              className="touch-target px-2 text-xs sm:text-sm font-semibold"
              variant="secondary"
              disabled={!checkin || !!checkout}
              onClick={() => void marcar("checkout")}
            >
              TERMINAR
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Lista de Registos de Hoje */}
      <div className="mt-6 space-y-3">
        <div className="flex items-center justify-between px-1">
          <div>
            <h2 className="text-sm font-semibold tracking-tight text-foreground">Marcações do Turno de Hoje</h2>
            <p className="text-xs text-muted-foreground">Eventos registados na data atual</p>
          </div>
          <Button variant="ghost" size="sm" asChild className="text-xs text-primary hover:text-primary/90 h-8">
            <Link to="/app/resumo" search={{ aba: "ponto" } as never}>
              Histórico no Resumo →
            </Link>
          </Button>
        </div>

        <div className="overflow-hidden rounded-lg border border-border bg-card shadow-elev-1">
          {lista.length === 0 ? (
            <div className="py-8 text-center text-sm text-muted-foreground">
              Ainda não registou nenhuma marcação de ponto hoje.
            </div>
          ) : (
            <div className="divide-y divide-border">
              {lista.map((p) => {
                const meta = METADADOS_PONTO[p.tipo] ?? { label: p.tipo, tone: "muted" as const };
                return (
                  <div key={p.id} className="flex items-center justify-between gap-2.5 px-3 py-2.5 text-sm">
                    <div className="flex min-w-0 items-center gap-2.5">
                      <div className="flex size-8 shrink-0 items-center justify-center rounded-md bg-muted text-foreground">
                        <Clock className="size-4 text-muted-foreground" />
                      </div>
                      <div className="min-w-0">
                        <p className="truncate font-semibold text-foreground text-sm">
                          {meta.label}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          {dataCurta(p.created_at.slice(0, 10))}
                        </p>
                      </div>
                    </div>
                    <span className="numeric-data font-semibold text-sm sm:text-base text-foreground shrink-0">
                      {hora(p.created_at)}
                    </span>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </MobileShell>
  );
}
