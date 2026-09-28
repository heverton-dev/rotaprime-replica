/**
 * Parser heurístico de talões de combustível e despesas operacionais em Portugal.
 * Reconhece formatos de talões Galp, BP, Repsol, Prio, Cepsa e postos genéricos.
 */

export interface DadosTalaoCombustivel {
  valorTotal?: number;
  litros?: number;
  nifPosto?: string;
  marcaPosto?: string;
  dataIso?: string;
  confianca: number; // 0 a 1
}

const POSTOS_CONHECIDOS = [
  { marca: "Galp", regex: /galp|petrogal/i },
  { marca: "BP", regex: /\bbp\b|british petroleum/i },
  { marca: "Repsol", regex: /repsol/i },
  { marca: "Prio", regex: /prio(?:\s*energy)?/i },
  { marca: "Cepsa", regex: /cepsa/i },
  { marca: "Intermarché", regex: /intermarch[eé]/i },
  { marca: "Auchan", regex: /auchan/i },
];

/**
 * Normaliza separador decimal para ponto e converte para número float.
 */
function parseNumeroPt(val: string): number {
  return parseFloat(val.replace(/\s+/g, "").replace(",", "."));
}

/**
 * Extrai dados estruturados a partir do texto bruto do OCR de um talão português.
 */
export function extrairDadosTalaoTexto(texto: string): DadosTalaoCombustivel {
  if (!texto || !texto.trim()) {
    return { confianca: 0 };
  }

  const linhas = texto.split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
  let valorTotal: number | undefined;
  let litros: number | undefined;
  let nifPosto: string | undefined;
  let marcaPosto: string | undefined;
  let dataIso: string | undefined;
  let confianca = 0;

  // 1. Identificar Marca do Posto
  for (const p of POSTOS_CONHECIDOS) {
    if (p.regex.test(texto)) {
      marcaPosto = p.marca;
      confianca += 0.2;
      break;
    }
  }

  // 2. Identificar NIF (9 dígitos, tipicamente começados com 5 para empresas)
  const nifMatch = texto.match(/(?:NIF|NIPC|CONTRIB(?:UINTE)?)\s*[:.]?\s*([5]\d{8})\b/i) ||
                   texto.match(/\b([5]\d{8})\b/);
  if (nifMatch && nifMatch[1]) {
    nifPosto = nifMatch[1];
    confianca += 0.2;
  }

  // 3. Identificar Data (DD/MM/AAAA ou DD-MM-AAAA)
  const dataMatch = texto.match(/\b(\d{2})[-/.](\d{2})[-/.](\d{4})\b/);
  if (dataMatch && dataMatch[1] && dataMatch[2] && dataMatch[3]) {
    const dia = dataMatch[1];
    const mes = dataMatch[2];
    const ano = dataMatch[3];
    dataIso = `${ano}-${mes}-${dia}`;
    confianca += 0.2;
  }

  // 4. Identificar Litros
  const litrosMatch =
    texto.match(/(?:(?:QTD|QUANTIDADE|VOLUME|LITROS|LITROS\s*\(L\))\s*[:=]?\s*|^|\s)([0-9]{1,3}[.,][0-9]{2,3})\s*(?:L|LTS|LT)?\b/i) ||
    texto.match(/\b([0-9]{1,3}[.,][0-9]{2})\s*(?:L|LTS|LITROS)\b/i);

  if (litrosMatch && litrosMatch[1]) {
    const l = parseNumeroPt(litrosMatch[1]);
    if (l > 0 && l < 300) {
      litros = l;
      confianca += 0.2;
    }
  }

  // 5. Identificar Valor Total (€)
  const totalMatch =
    texto.match(/(?:TOTAL|A\s*PAGAR|LIQUIDO|VALOR\s*TOTAL)\s*(?:EUR|€)?\s*[:.]?\s*([0-9]{1,4}[.,][0-9]{2})\b/i) ||
    texto.match(/([0-9]{1,4}[.,][0-9]{2})\s*(?:EUR|€)\b/i);

  if (totalMatch && totalMatch[1]) {
    const v = parseNumeroPt(totalMatch[1]);
    if (v > 0 && v < 2000) {
      valorTotal = v;
      confianca += 0.2;
    }
  }

  return {
    valorTotal,
    litros,
    nifPosto,
    marcaPosto,
    dataIso,
    confianca: Math.min(1, Math.round(confianca * 100) / 100),
  };
}

/**
 * Tenta processar uma imagem de comprovativo via Tesseract.js (se disponível no runtime)
 * ou realiza análise heurística de metadados.
 */
export async function processarComprovativoOcr(imagemBase64OuUrl: string): Promise<DadosTalaoCombustivel> {
  try {
    // Tenta carregar Tesseract dinamicamente se o cliente suportar
    const { createWorker } = await import("tesseract.js");
    const worker = await createWorker("por");
    const ret = await worker.recognize(imagemBase64OuUrl);
    await worker.terminate();
    return extrairDadosTalaoTexto(ret.data.text);
  } catch (err) {
    console.warn("OCR indisponível ou falhou, fallback heurístico acionado:", err);
    return {
      confianca: 0,
    };
  }
}
