import { type DivergenciaItem } from "./conciliador";

export interface MetricasCapitalDivergencias {
  capitalRetido: number;
  eficienciaCobrancaPercentual: number;
  taxaRiscoPercentual: number;
  totalCasos: number;
  maiorDiscrepancia: DivergenciaItem | null;
  contagemPorTipo: Record<string, number>;
}

/**
 * Calcula os indicadores executivos de capital retido em glosas e eficiência de cobrança.
 */
export function calcularMetricasCapitalDivergencias(
  divergencias: DivergenciaItem[],
  totalEsperado: number = 0,
): MetricasCapitalDivergencias {
  const casosPositivos = divergencias.filter((d) => d.diferenca > 0);
  const capitalRetido = casosPositivos.reduce((acc, d) => acc + d.diferenca, 0);

  let maiorDiscrepancia: DivergenciaItem | null = null;
  let maxDiferenca = 0;

  const contagemPorTipo: Record<string, number> = {
    nao_faturado: 0,
    valor_divergente: 0,
    penalidade_aplicada: 0,
    faturado_sem_bipagem: 0,
  };

  for (const d of divergencias) {
    contagemPorTipo[d.tipo] = (contagemPorTipo[d.tipo] || 0) + 1;
    if (d.diferenca > maxDiferenca) {
      maxDiferenca = d.diferenca;
      maiorDiscrepancia = d;
    }
  }

  const baseTotal = totalEsperado > 0 ? totalEsperado : capitalRetido;
  const taxaRiscoPercentual =
    baseTotal > 0 ? Math.min(100, Math.round((capitalRetido / baseTotal) * 100)) : 0;
  const eficienciaCobrancaPercentual = Math.max(0, 100 - taxaRiscoPercentual);

  return {
    capitalRetido: Number(capitalRetido.toFixed(2)),
    eficienciaCobrancaPercentual,
    taxaRiscoPercentual,
    totalCasos: divergencias.length,
    maiorDiscrepancia,
    contagemPorTipo,
  };
}
