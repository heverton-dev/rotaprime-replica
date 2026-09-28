/**
 * Calculador de Custo por Entrega (CPD - Cost Per Delivery) e Eficiência Operacional
 * Utilizado nos relatórios executivos para mensurar rentabilidade por rota e estafeta.
 */

export interface DadosRotaCpd {
  id: string;
  nome: string;
  data: string;
  entregasConcluidas: number;
  entregasInsucesso: number;
  receitaTotal: number;
  custosOperacionais: number; // Combustível + Portagens + Diária
  tempoTotalMinutos: number;
}

export interface MetricasRotaCpd extends DadosRotaCpd {
  cpd: number; // Custo Por Entrega (€)
  margemBruta: number; // Receita - Custos (€)
  margemPercentual: number; // %
  paragensPorHora: number;
  rentavel: boolean;
}

export interface SumarioCpdFrota {
  totalRotas: number;
  totalEntregas: number;
  receitaGlobal: number;
  custoGlobal: number;
  margemGlobal: number;
  margemGlobalPercentual: number;
  cpdMedioGlobal: number;
  mediaParagensPorHora: number;
  rotasPrejuizo: number;
}

/**
 * Calcula os indicadores de custo unitário e margem para uma rota individual
 */
export function calcularCpdRota(dados: DadosRotaCpd): MetricasRotaCpd {
  const entregasEfetivas = Math.max(0, dados.entregasConcluidas);
  const cpd = entregasEfetivas > 0 ? Number((dados.custosOperacionais / entregasEfetivas).toFixed(2)) : dados.custosOperacionais;
  const margemBruta = Number((dados.receitaTotal - dados.custosOperacionais).toFixed(2));
  const margemPercentual = dados.receitaTotal > 0
    ? Number(((margemBruta / dados.receitaTotal) * 100).toFixed(1))
    : (dados.custosOperacionais > 0 ? -100 : 0);
  
  const horas = dados.tempoTotalMinutos / 60;
  const paragensPorHora = horas > 0
    ? Number((entregasEfetivas / horas).toFixed(1))
    : 0;

  return {
    ...dados,
    cpd,
    margemBruta,
    margemPercentual,
    paragensPorHora,
    rentavel: margemBruta >= 0,
  };
}

/**
 * Consolida o sumário global de eficiência e CPD de todas as rotas
 */
export function consolidarCpdFrota(rotas: DadosRotaCpd[]): {
  metricasPorRota: MetricasRotaCpd[];
  sumario: SumarioCpdFrota;
} {
  const metricasPorRota = rotas.map(calcularCpdRota);

  const totalRotas = metricasPorRota.length;
  const totalEntregas = metricasPorRota.reduce((acc, r) => acc + r.entregasConcluidas, 0);
  const receitaGlobal = Number(metricasPorRota.reduce((acc, r) => acc + r.receitaTotal, 0).toFixed(2));
  const custoGlobal = Number(metricasPorRota.reduce((acc, r) => acc + r.custosOperacionais, 0).toFixed(2));
  const margemGlobal = Number((receitaGlobal - custoGlobal).toFixed(2));
  const margemGlobalPercentual = receitaGlobal > 0
    ? Number(((margemGlobal / receitaGlobal) * 100).toFixed(1))
    : 0;

  const cpdMedioGlobal = totalEntregas > 0
    ? Number((custoGlobal / totalEntregas).toFixed(2))
    : 0;

  const totalTempoMinutos = metricasPorRota.reduce((acc, r) => acc + r.tempoTotalMinutos, 0);
  const mediaParagensPorHora = totalTempoMinutos > 0
    ? Number((totalEntregas / (totalTempoMinutos / 60)).toFixed(1))
    : 0;

  const rotasPrejuizo = metricasPorRota.filter((r) => !r.rentavel).length;

  return {
    metricasPorRota,
    sumario: {
      totalRotas,
      totalEntregas,
      receitaGlobal,
      custoGlobal,
      margemGlobal,
      margemGlobalPercentual,
      cpdMedioGlobal,
      mediaParagensPorHora,
      rotasPrejuizo,
    },
  };
}
