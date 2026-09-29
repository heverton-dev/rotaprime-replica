import { KpiStrip, StatusBadge } from "@/shared";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { SLA_PARADA_MIN } from "@/lib/domain";
import type { calcularKpisPainel } from "@/lib/painel";

interface PainelSlaProps {
  kpis: ReturnType<typeof calcularKpisPainel>;
}

export function PainelSla({ kpis }: PainelSlaProps) {
  const percentagem = (parte: number, total: number) =>
    total ? Math.round((parte / total) * 100) : 0;

  const slaFormatado = kpis.slaCumprido !== null ? `${kpis.slaCumprido}%` : "—";
  const slaContexto =
    kpis.permanenciasMin.length > 0
      ? `Meta de ${SLA_PARADA_MIN} min por parada`
      : "Sem paradas concluídas no período";
  const slaTone =
    kpis.slaCumprido !== null ? (kpis.slaCumprido >= 90 ? "success" : "destructive") : "muted";

  const permMediaFormatada = kpis.permanenciaMedia !== null ? `${kpis.permanenciaMedia} min` : "—";

  return (
    <div>
      <h3 className="mb-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
        Alertas de SLA & Desempenho
      </h3>
      <KpiStrip
        ariaLabel="Alertas de SLA e Desempenho"
        itens={[
          {
            label: "Alertas críticos",
            valor: String(kpis.emAtraso.length),
            contexto: kpis.emAtraso.length
              ? `Acima de ${SLA_PARADA_MIN} min no local`
              : "Nenhum atraso crítico",
            tone: kpis.emAtraso.length ? "destructive" : "success",
          },
          {
            label: "SLA cumprido",
            valor: slaFormatado,
            contexto: slaContexto,
            tone: slaTone,
          },
          {
            label: "Permanência média",
            valor: permMediaFormatada,
            contexto: `${kpis.permanenciasMin.length} paradas com tempo registado`,
          },
          {
            label: "Pendentes",
            valor: String(kpis.pendentes),
            contexto: `${percentagem(kpis.pendentes, kpis.totalParadas)}% das paradas`,
            tone: kpis.pendentes ? "warning" : "muted",
          },
        ]}
      />

      {kpis.emAtraso.length > 0 ? (
        <Card className="mt-2 border-destructive/20 bg-destructive/5">
          <CardHeader className="py-2.5">
            <CardTitle className="text-xs font-semibold text-destructive">
              Paradas em atraso crítico ({kpis.emAtraso.length})
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-1.5 pb-2.5 text-xs">
            {kpis.emAtraso.map((s) => (
              <div key={s.id} className="flex items-center justify-between gap-2">
                <span className="truncate text-foreground font-medium">
                  #{s.ordem} {s.cliente}
                </span>
                <StatusBadge tone="destructive" label={`${s.minutosNoLocal} min no local`} />
              </div>
            ))}
          </CardContent>
        </Card>
      ) : null}
    </div>
  );
}
