import { KpiStrip } from "@/shared";
import { euro } from "@/lib/domain";
import type { calcularKpisPainel } from "@/lib/painel";

interface PainelFinanceiroProps {
  kpis: ReturnType<typeof calcularKpisPainel>;
  rotuloCustos: string;
  rotuloContextoCustos?: string;
}

export function PainelFinanceiro({
  kpis,
  rotuloCustos,
  rotuloContextoCustos,
}: PainelFinanceiroProps) {
  const contextoDespesas = rotuloContextoCustos ?? `${kpis.totalDespesas} despesas registadas`;

  return (
    <div>
      <h3 className="mb-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
        Financeiro do período
      </h3>
      <KpiStrip
        ariaLabel="Financeiro do período"
        itens={[
          {
            label: "Proventos estimados",
            valor: euro(kpis.proventos),
            contexto: "Por paradas atendidas",
            tone: "info",
          },
          {
            label: rotuloCustos,
            valor: euro(kpis.totalCustos),
            contexto: contextoDespesas,
            tone: kpis.totalCustos > 0 ? "warning" : "muted",
          },
          {
            label: "Resultado operacional",
            valor: euro(kpis.resultadoLiquido),
            contexto:
              kpis.proventos > 0
                ? `${Math.round((kpis.resultadoLiquido / kpis.proventos) * 100)}% de margem líquida`
                : "Sem proventos no período",
            tone: kpis.resultadoLiquido >= 0 ? "success" : "destructive",
          },
        ]}
      />
    </div>
  );
}
