import { type ItemFaturaOperadora } from "./ctt";

/**
 * Parser de relatórios de faturamento da DPD Portugal (14 dígitos).
 */
export function parseFaturaDPD(conteudo: string): ItemFaturaOperadora[] {
  if (!conteudo || !conteudo.trim()) return [];
  const linhas = conteudo
    .split("\n")
    .map((l) => l.trim())
    .filter(Boolean);

  const itens: ItemFaturaOperadora[] = [];

  for (const linha of linhas) {
    if (/parcel|encomenda|guia/i.test(linha) && /preco|tarifa/i.test(linha)) {
      continue;
    }

    const matchDPD = linha.match(/\b\d{14}\b/);
    if (!matchDPD) continue;

    const codigo = matchDPD[0];
    const partes = linha.split(/[;,|\t]/).map((p) => p.trim());
    const numeros = partes
      .map((p) => Number(p.replace("€", "").replace(",", ".").trim()))
      .filter((n) => !isNaN(n) && n >= 0 && n < 1000);

    const valorPago = numeros[0] ?? 1.5;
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
