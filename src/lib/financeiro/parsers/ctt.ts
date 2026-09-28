export interface ItemFaturaOperadora {
  codigo: string;
  data: string;
  valorPago: number;
  penalidade: number;
  motivoPenalidade?: string;
  pesoKg?: number;
  statusFatura: "pago" | "parcial" | "glosado" | "penalizado";
}

/**
 * Parser de faturas e extratos de remessa CTT Expresso (formato CSV/TSV e texto delimitado).
 * Padrão comum CTT: Objeto;Data;Valor;Desconto/Penalidade;Motivo
 */
export function parseFaturaCTT(conteudo: string): ItemFaturaOperadora[] {
  if (!conteudo || !conteudo.trim()) return [];
  const linhas = conteudo
    .split("\n")
    .map((l) => l.trim())
    .filter(Boolean);

  const itens: ItemFaturaOperadora[] = [];

  for (const linha of linhas) {
    // Ignora cabeçalhos
    if (/objeto|tracking|referencia|guia/i.test(linha) && /valor|preco/i.test(linha)) {
      continue;
    }

    const partes = linha.split(/[;,|\t]/).map((p) => p.trim());
    if (partes.length < 2) continue;

    // Procura código CTT (ex: DA123456789PT)
    const codigoMatch = linha.match(/[A-Z]{2}\d{9}[A-Z]{2}/i);
    if (!codigoMatch) continue;

    const codigo = codigoMatch[0].toUpperCase();
    let valorPago = 0;
    let penalidade = 0;
    let motivo = "";
    let data = new Date().toISOString().slice(0, 10);

    // Identificação de valores numéricos na linha
    const numeros = partes
      .map((p) => Number(p.replace("€", "").replace(",", ".").trim()))
      .filter((n) => !isNaN(n) && n >= 0);

    if (numeros.length >= 1) valorPago = numeros[0];
    if (numeros.length >= 2) penalidade = numeros[1];

    if (/sla|atraso|extravio|dano|falha/i.test(linha)) {
      motivo = "Penalização SLA / Operacional";
    }

    const statusFatura =
      penalidade > 0 ? "penalizado" : valorPago === 0 ? "glosado" : "pago";

    itens.push({
      codigo,
      data,
      valorPago,
      penalidade,
      motivoPenalidade: motivo || undefined,
      statusFatura,
    });
  }

  return itens;
}
