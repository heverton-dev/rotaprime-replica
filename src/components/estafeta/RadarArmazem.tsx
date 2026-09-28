import { useMemo } from "react";
import { Building2, AlertTriangle, ShieldCheck, Navigation } from "lucide-react";
import { distanciaM } from "@/lib/domain";
import { Badge } from "@/components/ui/badge";

export interface RadarArmazemProps {
  motoristaLat?: number | null;
  motoristaLng?: number | null;
  armazemLat?: number;
  armazemLng?: number;
  nomeArmazem?: string;
  minutosTrabalhadosHoje?: number | null;
  raioToleranciaM?: number;
}

// Hub padrão Prime Router (Centro Operacional Logístico)
const ARMAZEM_PADRAO_LAT = 38.7562;
const ARMAZEM_PADRAO_LNG = -9.1172;
const RAIO_PADRAO_M = 250;

export function RadarArmazem({
  motoristaLat,
  motoristaLng,
  armazemLat = ARMAZEM_PADRAO_LAT,
  armazemLng = ARMAZEM_PADRAO_LNG,
  nomeArmazem = "Hub Central Prime Router",
  minutosTrabalhadosHoje = 0,
  raioToleranciaM = RAIO_PADRAO_M,
}: RadarArmazemProps) {
  const distanciaHub = useMemo(() => {
    if (motoristaLat == null || motoristaLng == null) return null;
    return Math.round(distanciaM(motoristaLat, motoristaLng, armazemLat, armazemLng));
  }, [motoristaLat, motoristaLng, armazemLat, armazemLng]);

  const noHub = distanciaHub != null && distanciaHub <= raioToleranciaM;

  // Cálculos de Conformidade Laboral (ACT Portugal - Código do Trabalho)
  const minutos = minutosTrabalhadosHoje ?? 0;
  const horas = minutos / 60;
  const alertaExcessoJornada = horas >= 8;
  const alertaCriticoFadiga = horas >= 10;

  return (
    <div className="space-y-2 rounded-lg border bg-card p-3 shadow-xs">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <div className={`flex size-7 items-center justify-center rounded-full ${noHub ? "bg-emerald-500/15 text-emerald-600" : "bg-muted text-muted-foreground"}`}>
            <Building2 className="size-4" />
          </div>
          <div>
            <p className="text-xs font-semibold leading-none">{nomeArmazem}</p>
            <p className="text-[11px] text-muted-foreground mt-0.5">
              {distanciaHub != null
                ? `${distanciaHub} m do armazém`
                : "A calcular proximidade…"}
            </p>
          </div>
        </div>

        {distanciaHub != null ? (
          noHub ? (
            <Badge variant="outline" className="border-emerald-500/30 bg-emerald-500/10 text-emerald-600 text-[11px]">
              <ShieldCheck className="mr-1 size-3" /> No Hub
            </Badge>
          ) : (
            <Badge variant="outline" className="text-[11px] text-muted-foreground">
              <Navigation className="mr-1 size-3" /> Em rota
            </Badge>
          )
        ) : null}
      </div>

      {alertaCriticoFadiga ? (
        <div className="flex items-start gap-2 rounded-md bg-destructive/10 p-2 text-xs text-destructive">
          <AlertTriangle className="size-4 shrink-0 mt-0.5" />
          <div>
            <p className="font-semibold">Alerta Crítico ACT: Limite Máximo de Condução</p>
            <p className="text-[11px] opacity-90">
              Jornada ultrapassou 10h diárias. Proceda ao fim de turno para cumprir as 11h de descanso obrigatório.
            </p>
          </div>
        </div>
      ) : alertaExcessoJornada ? (
        <div className="flex items-start gap-2 rounded-md bg-amber-500/10 p-2 text-xs text-amber-700 dark:text-amber-400">
          <AlertTriangle className="size-4 shrink-0 mt-0.5" />
          <div>
            <p className="font-semibold">Aviso ACT: Jornada Ordinária Completa (8h)</p>
            <p className="text-[11px] opacity-90">
              Tempo adicional entra em regime de horas extraordinárias sujeitas a descanso compensatório.
            </p>
          </div>
        </div>
      ) : null}
    </div>
  );
}
