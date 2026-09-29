import { Link } from "@tanstack/react-router";
import { AlertCircle, AlertTriangle, CheckCircle2, ChevronRight, ShieldAlert } from "lucide-react";
import { hora } from "@/lib/domain";

export interface IncidenteOperacional {
  id: string;
  tipo: "insucesso" | "sla_atraso" | "sos" | "anomalia";
  titulo: string;
  detalhe: string;
  horaIso?: string | null;
  rotaId?: string | null;
  paradaId?: string | null;
}

interface IncidentesTickerProps {
  incidentes: IncidenteOperacional[];
  ultimaAtualizacao?: Date | null;
}

export function IncidentesTicker({ incidentes, ultimaAtualizacao }: IncidentesTickerProps) {
  const rotuloAtualizacao = ultimaAtualizacao
    ? `Atualizado às ${ultimaAtualizacao.toLocaleTimeString("pt-PT")}`
    : "Atualização ao vivo";

  if (incidentes.length === 0) {
    return (
      <div className="flex items-center justify-between gap-2 rounded-lg border border-emerald-500/20 bg-emerald-500/5 px-3 py-2 text-xs text-emerald-600 dark:text-emerald-400">
        <div className="flex items-center gap-2">
          <CheckCircle2 className="size-4 shrink-0 text-emerald-500" />
          <span className="font-medium">Operação em pleno ritmo</span>
          <span className="text-muted-foreground">— Zero incidentes críticos ou alertas não resolvidos no período.</span>
        </div>
        <span className="text-[11px] text-muted-foreground shrink-0">{rotuloAtualizacao}</span>
      </div>
    );
  }

  return (
    <div className="rounded-lg border border-amber-500/30 bg-amber-500/5 p-3">
      <div className="flex items-center justify-between mb-2">
        <div className="flex items-center gap-1.5 text-xs font-semibold text-amber-700 dark:text-amber-400">
          <ShieldAlert className="size-4" />
          <span>Ticker de Incidentes em Tempo Real ({incidentes.length})</span>
        </div>
        <span className="text-[11px] text-muted-foreground">{rotuloAtualizacao}</span>
      </div>

      <div className="divide-y divide-border/40 max-h-48 overflow-y-auto pr-1">
        {incidentes.map((inc) => {
          const Icone =
            inc.tipo === "sos"
              ? AlertCircle
              : inc.tipo === "insucesso"
                ? AlertTriangle
                : AlertCircle;

          const corTone =
            inc.tipo === "sos"
              ? "text-destructive"
              : inc.tipo === "insucesso"
                ? "text-orange-500"
                : "text-amber-500";

          return (
            <div key={inc.id} className="flex items-center justify-between gap-2 py-2 text-xs">
              <div className="flex items-center gap-2 min-w-0">
                <Icone className={`size-3.5 shrink-0 ${corTone}`} />
                <span className="font-semibold shrink-0 text-muted-foreground">{hora(inc.horaIso)}</span>
                <span className="font-medium text-foreground truncate">{inc.titulo}</span>
                <span className="text-muted-foreground truncate hidden sm:inline">{inc.detalhe}</span>
              </div>

              {inc.rotaId ? (
                <Link
                  to="/rotas/$id"
                  params={{ id: inc.rotaId }}
                  className="flex items-center gap-0.5 text-primary hover:underline shrink-0 text-[11px] font-medium"
                >
                  Auditar <ChevronRight className="size-3" />
                </Link>
              ) : null}
            </div>
          );
        })}
      </div>
    </div>
  );
}
