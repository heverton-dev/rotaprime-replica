import { type ItemFaturaOperadora } from "./parsers/ctt";

export interface PacoteBipadoSistema {
  codigo: string;
  valorEsperado: number;
  estado: string; // 'concluida', 'pendente', 'falhou'
  data: string;
  estafetaId?: string;
  rotaId?: string;
}

export interface DivergenciaItem {
  codigo: string;
  tipo: "nao_faturado" | "valor_divergente" | "penalidade_aplicada" | "faturado_sem_bipagem";
  valorEsperado: number;
  valorFaturado: number;
  diferenca: number;
  motivo?: string;
}

export interface ResultadoConciliacao {
  totalPacotesSistema: number;
  totalPacotesFatura: number;
  totalEsperado: number;
  totalFaturado: number;
  totalPenalidades: number;
  valorLiquidoRecebido: number;
  prejuizoDetectado: number;
  conformidadePercentual: number;
  divergencias: DivergenciaItem[];
  pacotesEmConformidade: number;
}

/**
 * Confronta os itens da fatura recebida da transportadora contratante (CTT, DPD, Paack)
 * contra os pacotes efetivamente bipados e entregues pelo sistema no chão de fábrica.
 */
export function executarConciliacaoReversa(
  faturaItens: ItemFaturaOperadora[],
  pacotesSistema: PacoteBipadoSistema[]
): ResultadoConciliacao {
  const mapaFatura = new Map<string, ItemFaturaOperadora>();
  for (const item of faturaItens) {
    mapaFatura.set(item.codigo.trim().toUpperCase(), item);
  }

  const mapaSistema = new Map<string, PacoteBipadoSistema>();
  for (const p of pacotesSistema) {
    mapaSistema.set(p.codigo.trim().toUpperCase(), p);
  }

  const divergencias: DivergenciaItem[] = [];
  let totalEsperado = 0;
  let totalFaturado = 0;
  let totalPenalidades = 0;
  let pacotesEmConformidade = 0;

  // 1. Verificar pacotes entregues no sistema vs fatura da operadora
  for (const p of pacotesSistema) {
    if (p.estado === "concluida") {
      totalEsperado += p.valorEsperado;
      const faturado = mapaFatura.get(p.codigo.trim().toUpperCase());

      if (!faturado) {
        // Entregue mas não consta na fatura da contratante (Glosado / Esquecido)
        divergencias.push({
          codigo: p.codigo,
          tipo: "nao_faturado",
          valorEsperado: p.valorEsperado,
          valorFaturado: 0,
          diferenca: p.valorEsperado,
          motivo: "Pacote entregue no terreno, mas ausente do extrato de pagamento da operadora.",
        });
      } else {
        totalFaturado += faturado.valorPago;
        totalPenalidades += faturado.penalidade;

        if (faturado.penalidade > 0) {
          divergencias.push({
            codigo: p.codigo,
            tipo: "penalidade_aplicada",
            valorEsperado: p.valorEsperado,
            valorFaturado: faturado.valorPago,
            diferenca: faturado.penalidade,
            motivo: faturado.motivoPenalidade || "Penalização automática debitada na fatura.",
          });
        } else if (faturado.valorPago < p.valorEsperado) {
          divergencias.push({
            codigo: p.codigo,
            tipo: "valor_divergente",
            valorEsperado: p.valorEsperado,
            valorFaturado: faturado.valorPago,
            diferenca: p.valorEsperado - faturado.valorPago,
            motivo: `Tarifa paga (${faturado.valorPago}€) inferior à contratada (${p.valorEsperado}€).`,
          });
        } else {
          pacotesEmConformidade++;
        }
      }
    }
  }

  // 2. Verificar se há itens na fatura que não foram bipados no sistema
  for (const f of faturaItens) {
    if (!mapaSistema.has(f.codigo.trim().toUpperCase())) {
      totalFaturado += f.valorPago;
      divergencias.push({
        codigo: f.codigo,
        tipo: "faturado_sem_bipagem",
        valorEsperado: 0,
        valorFaturado: f.valorPago,
        diferenca: -f.valorPago,
        motivo: "Código constante na fatura sem registo de bipagem no sistema.",
      });
    }
  }

  const prejuizoDetectado = divergencias.reduce((acc, d) => (d.diferenca > 0 ? acc + d.diferenca : acc), 0);
  const valorLiquidoRecebido = totalFaturado - totalPenalidades;
  const conformidadePercentual =
    pacotesSistema.length > 0
      ? Math.round((pacotesEmConformidade / pacotesSistema.length) * 100)
      : 100;

  return {
    totalPacotesSistema: pacotesSistema.length,
    totalPacotesFatura: faturaItens.length,
    totalEsperado: Number(totalEsperado.toFixed(2)),
    totalFaturado: Number(totalFaturado.toFixed(2)),
    totalPenalidades: Number(totalPenalidades.toFixed(2)),
    valorLiquidoRecebido: Number(valorLiquidoRecebido.toFixed(2)),
    prejuizoDetectado: Number(prejuizoDetectado.toFixed(2)),
    conformidadePercentual,
    divergencias,
    pacotesEmConformidade,
  };
}
