export interface ParametrosCustosOperacionais {
  custoKmCombustivel: number; // Padrão: 0.16 €/km (8L/100km a 2.00€/L)
  custoKmDesgaste: number; // Padrão: 0.08 €/km (pneus, óleo, depreciação)
  custoMinutoEstafeta: number; // Padrão: 0.15 €/min (9.00€/hora base)
  tempoParadaPadraoMin: number; // Tempo médio de descarga no cliente: 3 min
}

export const CUSTOS_OPERACIONAIS_PADRAO: ParametrosCustosOperacionais = {
  custoKmCombustivel: 0.16,
  custoKmDesgaste: 0.08,
  custoMinutoEstafeta: 0.15,
  tempoParadaPadraoMin: 3,
};

export interface MargemParadaCalculada {
  ordem: number;
  cliente: string;
  distanciaKm: number;
  tempoTotalMin: number;
  receita: number;
  custoCombustivel: number;
  custoDesgaste: number;
  custoMaoDeObra: number;
  custoTotal: number;
  margemLiquida: number;
  margemPercentual: number;
  classificacao: "alta" | "media" | "baixa" | "prejuizo";
}

export interface ResumoMargemRota {
  totalParadas: number;
  receitaTotal: number;
  custoTotalOperacional: number;
  lucroLiquidoTotal: number;
  margemLiquidaMediaPercentual: number;
  paradasComPrejuizo: number;
  paradas: MargemParadaCalculada[];
}

/**
 * Calcula a rentabilidade e margem líquida por parada em tempo real.
 */
export function calcularMargemParada({
  ordem,
  cliente,
  valorRecebido,
  distanciaKm,
  tempoDeslocamentoMin,
  parametros = CUSTOS_OPERACIONAIS_PADRAO,
}: {
  ordem: number;
  cliente: string;
  valorRecebido: number;
  distanciaKm: number;
  tempoDeslocamentoMin: number;
  parametros?: ParametrosCustosOperacionais;
}): MargemParadaCalculada {
  const custoCombustivel = distanciaKm * parametros.custoKmCombustivel;
  const custoDesgaste = distanciaKm * parametros.custoKmDesgaste;
  const tempoTotalMin = tempoDeslocamentoMin + parametros.tempoParadaPadraoMin;
  const custoMaoDeObra = tempoTotalMin * parametros.custoMinutoEstafeta;

  const custoTotal = custoCombustivel + custoDesgaste + custoMaoDeObra;
  const margemLiquida = valorRecebido - custoTotal;
  const margemPercentual = valorRecebido > 0 ? (margemLiquida / valorRecebido) * 100 : -100;

  let classificacao: MargemParadaCalculada["classificacao"] = "media";
  if (margemPercentual < 0) classificacao = "prejuizo";
  else if (margemPercentual < 15) classificacao = "baixa";
  else if (margemPercentual >= 40) classificacao = "alta";

  return {
    ordem,
    cliente,
    distanciaKm: Number(distanciaKm.toFixed(2)),
    tempoTotalMin: Number(tempoTotalMin.toFixed(1)),
    receita: Number(valorRecebido.toFixed(2)),
    custoCombustivel: Number(custoCombustivel.toFixed(2)),
    custoDesgaste: Number(custoDesgaste.toFixed(2)),
    custoMaoDeObra: Number(custoMaoDeObra.toFixed(2)),
    custoTotal: Number(custoTotal.toFixed(2)),
    margemLiquida: Number(margemLiquida.toFixed(2)),
    margemPercentual: Math.round(margemPercentual),
    classificacao,
  };
}

/**
 * Analisa a saúde financeira e densidade de toda a rota.
 */
export function analisarUnitEconomicsRota(
  paradas: { ordem: number; cliente: string; distanciaKm: number; tempoMin?: number }[],
  valorPorParada: number,
  parametros: ParametrosCustosOperacionais = CUSTOS_OPERACIONAIS_PADRAO
): ResumoMargemRota {
  const calculadas: MargemParadaCalculada[] = paradas.map((p) => {
    // Estimativa de tempo de deslocamento por velocidade média urbana (25 km/h)
    const tempoEstimado = p.tempoMin ?? (p.distanciaKm / 25) * 60;
    return calcularMargemParada({
      ordem: p.ordem,
      cliente: p.cliente,
      valorRecebido: valorPorParada,
      distanciaKm: p.distanciaKm,
      tempoDeslocamentoMin: tempoEstimado,
      parametros,
    });
  });

  const receitaTotal = calculadas.reduce((acc, c) => acc + c.receita, 0);
  const custoTotalOperacional = calculadas.reduce((acc, c) => acc + c.custoTotal, 0);
  const lucroLiquidoTotal = receitaTotal - custoTotalOperacional;
  const margemLiquidaMediaPercentual =
    receitaTotal > 0 ? Math.round((lucroLiquidoTotal / receitaTotal) * 100) : 0;
  const paradasComPrejuizo = calculadas.filter((c) => c.classificacao === "prejuizo").length;

  return {
    totalParadas: calculadas.length,
    receitaTotal: Number(receitaTotal.toFixed(2)),
    custoTotalOperacional: Number(custoTotalOperacional.toFixed(2)),
    lucroLiquidoTotal: Number(lucroLiquidoTotal.toFixed(2)),
    margemLiquidaMediaPercentual,
    paradasComPrejuizo,
    paradas: calculadas,
  };
}
