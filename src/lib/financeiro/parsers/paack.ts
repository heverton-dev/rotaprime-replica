import { type ItemFaturaOperadora } from "./ctt";

/**
 * Parser de relatórios de faturamento da Paack Logistics.
 */
export function parseFaturaPaack(conteudo: string): ItemFaturaOperadora[] {
  if (!conteudo || !conteudo.trim()) return [];
  const linhas = conteudo
    .split("\n")
    .map((l) => l.trim())
    .filter(Boolean);

  const itens: ItemFaturaOperadora[] = [];

  for (const linha of linhas) {
    if (/order|paack_id|tracking/i.test(linha) && /payout|rate/i.test(linha)) {
      continue;
    }

    const matchPaack = linha.match(/\b(?:PAACK|PK)[-_ ]?[A-Z0-9]{8,14}\b/i);
    if (!matchPaack) continue;

    const codigo = matchPaack[0].toUpperCase();
    const partes = linha.split(/[;,|\t]/).map((p) => p.trim());
    const numeros = partes
      .map((p) => Number(p.replace("€", "").replace(",", ".").trim()))
      .filter((n) => !isNaN(n) && n >= 0 && n < 1000);

    const valorPago = numeros[0] ?? 2.0;
    const penalidade = numeros.length > 1 ? numeros[1] : 0;

    itens.push({
      codigo,
      data: new Date().toISOString().slice(0, 10),
      valorPago,
      penalidade,
      statusFatura: penalidade > 0 ? "penalizado" : valorPago === 0 ? "glosado" : "pago",
    });
  }

  return itens;
}
