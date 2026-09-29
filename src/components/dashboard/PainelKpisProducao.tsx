import { KpiStrip } from "@/shared";
import type { calcularKpisPainel } from "@/lib/painel";

interface PainelKpisProducaoProps {
  kpis: ReturnType<typeof calcularKpisPainel>;
  totalVeiculosFrota: number;
}

export function PainelKpisProducao({ kpis, totalVeiculosFrota }: PainelKpisProducaoProps) {
  const percentagem = (parte: number, total: number) =>
    total ? Math.round((parte / total) * 100) : 0;

  return (
    <KpiStrip
      ariaLabel="Indicadores de produção"
      itens={[
        { label: "Rotas", valor: String(kpis.rotasFiltradas.length) },
        { label: "Paradas", valor: String(kpis.totalParadas) },
        { label: "Concluídas", valor: String(kpis.concluidas) },
        {
          label: "Taxa de conclusão",
          valor: `${kpis.taxaConclusao}%`,
          contexto: `${kpis.concluidas} de ${kpis.totalParadas} paradas`,
          tone: kpis.totalParadas ? "success" : "muted",
        },
        {
          label: "Insucessos / reversa",
          valor: String(kpis.insucessos),
          contexto: `${percentagem(kpis.insucessos, kpis.totalParadas)}% das paradas`,
          tone: kpis.insucessos ? "destructive" : "muted",
        },
        {
          label: "Carrinhas ativas",
          valor: String(kpis.carrinhasAtivas),
          contexto: `de ${totalVeiculosFrota} na frota`,
        },
      ]}
    />
  );
}
