/**
 * Utilitário de Cálculo de Manutenção Preventiva e Inspeção Periódica (IPO) da Frota.
 * Analisa prazos legais (IPO, Seguro) e ciclos de quilometragem da frota de carrinhas.
 */

export interface DadosVeiculoManutencao {
  km?: number | null;
  inspecao_vencimento?: string | null;
  seguro_vencimento?: string | null;
  intervaloRevisaoKm?: number; // padrão 20.000 km
}

export interface StatusManutencaoVeiculo {
  diasAteInspecao: number | null;
  diasAteSeguro: number | null;
  kmParaRevisao: number;
  proximaRevisaoKm: number;
  nivelAlerta: "normal" | "atencao" | "critico";
  motivosAlerta: string[];
}

export function calcularStatusManutencaoVeiculo(
  veiculo: DadosVeiculoManutencao,
  dataReferencia: Date = new Date(),
): StatusManutencaoVeiculo {
  const intervalo = veiculo.intervaloRevisaoKm || 20000;
  const kmAtual = Math.max(0, Number(veiculo.km) || 0);

  // 1. Próxima revisão por km
  const proximaRevisaoKm = Math.ceil((kmAtual + 1) / intervalo) * intervalo;
  const kmParaRevisao = proximaRevisaoKm - kmAtual;

  let diasAteInspecao: number | null = null;
  let diasAteSeguro: number | null = null;
  const motivosAlerta: string[] = [];
  let nivelAlerta: "normal" | "atencao" | "critico" = "normal";

  const hojeMs = dataReferencia.getTime();

  // 2. Análise de Inspeção (IPO)
  if (veiculo.inspecao_vencimento) {
    const dataInsp = new Date(veiculo.inspecao_vencimento).getTime();
    diasAteInspecao = Math.round((dataInsp - hojeMs) / (1000 * 60 * 60 * 24));

    if (diasAteInspecao < 0) {
      nivelAlerta = "critico";
      motivosAlerta.push(`IPO vencida há ${Math.abs(diasAteInspecao)} dias!`);
    } else if (diasAteInspecao <= 15) {
      nivelAlerta = "critico";
      motivosAlerta.push(`IPO expira em ${diasAteInspecao} dias.`);
    } else if (diasAteInspecao <= 30) {
      if (nivelAlerta !== "critico") nivelAlerta = "atencao";
      motivosAlerta.push(`IPO expira em ${diasAteInspecao} dias.`);
    }
  }

  // 3. Análise de Seguro Obrigatório
  if (veiculo.seguro_vencimento) {
    const dataSeg = new Date(veiculo.seguro_vencimento).getTime();
    diasAteSeguro = Math.round((dataSeg - hojeMs) / (1000 * 60 * 60 * 24));

    if (diasAteSeguro < 0) {
      nivelAlerta = "critico";
      motivosAlerta.push(`Seguro vencido há ${Math.abs(diasAteSeguro)} dias!`);
    } else if (diasAteSeguro <= 15) {
      nivelAlerta = "critico";
      motivosAlerta.push(`Seguro expira em ${diasAteSeguro} dias.`);
    } else if (diasAteSeguro <= 30) {
      if (nivelAlerta !== "critico") nivelAlerta = "atencao";
      motivosAlerta.push(`Seguro expira em ${diasAteSeguro} dias.`);
    }
  }

  // 4. Análise de Revisão Mecânica por KM
  if (kmParaRevisao <= 500) {
    if (nivelAlerta !== "critico") nivelAlerta = "critico";
    motivosAlerta.push(`Revisão iminente: faltam ${kmParaRevisao} km para os ${proximaRevisaoKm} km.`);
  } else if (kmParaRevisao <= 1500) {
    if (nivelAlerta === "normal") nivelAlerta = "atencao";
    motivosAlerta.push(`Revisão próxima: faltam ${kmParaRevisao} km.`);
  }

  return {
    diasAteInspecao,
    diasAteSeguro,
    kmParaRevisao,
    proximaRevisaoKm,
    nivelAlerta,
    motivosAlerta,
  };
}
