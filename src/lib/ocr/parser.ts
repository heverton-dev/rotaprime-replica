export interface DadosEtiquetaExtraidos {
  codigo?: string;
  cliente?: string;
  morada?: string;
  codigoPostal?: string;
  transportadora?: "CTT" | "DPD" | "Paack" | "Outro";
  rawTexto?: string;
}

/**
 * Heurística determinística para analisar texto extraído de etiquetas de logística portuguesas.
 */
export function extrairDadosEtiqueta(texto: string): DadosEtiquetaExtraidos {
  if (!texto || !texto.trim()) {
    return { transportadora: "Outro" };
  }

  const linhas = texto
    .split("\n")
    .map((l) => l.trim())
    .filter((l) => l.length > 1);

  let codigo = "";
  let cliente = "";
  let morada = "";
  let codigoPostal = "";
  let transportadora: DadosEtiquetaExtraidos["transportadora"] = "Outro";

  // 1. Identificação de Tracking Code e Transportadora
  // Padrão CTT: 2 letras + 9 dígitos + 2 letras (ex: DA123456789PT ou RR987654321PT)
  const matchCTT = texto.match(/[A-Z]{2}\d{9}[A-Z]{2}/i);
  // Padrão DPD: 14 dígitos numéricos sequenciais
  const matchDPD = texto.match(/\b\d{14}\b/);
  // Padrão Paack: prefixo PK ou PAACK seguido de números ou código com dígitos
  const matchPaack = texto.match(/\b(?:PAACK|PK)[-_ ]?[0-9]{8,14}\b/i) || texto.match(/\b(?:PAACK|PK)[-_ ]?[A-Z0-9]{2,}\d[A-Z0-9]*\b/i);

  if (matchCTT) {
    codigo = matchCTT[0].toUpperCase();
    transportadora = "CTT";
  } else if (matchDPD) {
    codigo = matchDPD[0];
    transportadora = "DPD";
  } else if (matchPaack) {
    codigo = matchPaack[0].toUpperCase();
    transportadora = "Paack";
  } else {
    // Fallback genérico para tracking alfanumérico
    const matchGenerico = texto.match(/\b[A-Z0-9]{10,20}\b/);
    if (matchGenerico) {
      codigo = matchGenerico[0];
    }
  }

  // 2. Procura padrão de Código Postal Português (4 dígitos - 3 dígitos)
  const matchCP = texto.match(/\b(\d{4}-\d{3})\b/);
  let linhaCPIndex = -1;

  if (matchCP) {
    codigoPostal = matchCP[1];
    linhaCPIndex = linhas.findIndex((l) => l.includes(codigoPostal));
  }

  // 3. Extração contextual de Destinatário / Morada
  if (linhaCPIndex > 0) {
    if (linhaCPIndex >= 2) {
      cliente = linhas[linhaCPIndex - 2];
      morada = `${linhas[linhaCPIndex - 1]} ${linhas[linhaCPIndex]}`.trim();
    } else {
      morada = `${linhas[linhaCPIndex - 1]} ${linhas[linhaCPIndex]}`.trim();
    }
  } else {
    // Fallback se não encontrar código postal estruturado
    if (linhas.length > 0) cliente = linhas[0];
    if (linhas.length > 1) morada = linhas[1];
    if (linhas.length > 2 && !morada.includes(linhas[2])) {
      morada += ` ${linhas[2]}`;
    }
  }

  // Limpeza de ruídos comuns de rótulos de etiquetas (sem remover tipo de rua)
  cliente = cliente
    .replace(/^(?:Destinat[aá]rio|Remetente|Cliente|Client|Nome|To|Dest)\s*[:.-]?\s*/gi, "")
    .trim();

  morada = morada
    .replace(/^(?:Morada|Endere[çc]o|Address|Ship To)\s*[:.-]?\s*/gi, "")
    .trim();

  return {
    codigo: codigo || undefined,
    cliente: cliente || undefined,
    morada: morada || undefined,
    codigoPostal: codigoPostal || undefined,
    transportadora,
    rawTexto: texto,
  };
}

/**
 * Processamento de lote de arquivos de imagem via Tesseract.js com notificação de progresso.
 */
export async function processarLoteImagens(
  files: (File | Blob)[],
  onProgresso?: (atual: number, total: number, texto?: string) => void,
): Promise<DadosEtiquetaExtraidos[]> {
  const resultados: DadosEtiquetaExtraidos[] = [];
  if (!files || files.length === 0) return resultados;

  // Carregamento dinâmico para compatibilidade client-side
  const Tesseract = await import("tesseract.js");

  for (let i = 0; i < files.length; i++) {
    const file = files[i];
    if (onProgresso) {
      onProgresso(i + 1, files.length, `A processar imagem ${i + 1} de ${files.length}...`);
    }

    try {
      const imgUrl = URL.createObjectURL(file);
      const res = await Tesseract.recognize(imgUrl, "por");
      URL.revokeObjectURL(imgUrl);

      const dados = extrairDadosEtiqueta(res.data.text);
      resultados.push(dados);
    } catch (err) {
      console.warn(`[OCR] Falha ao processar arquivo ${i + 1}:`, err);
      resultados.push({ transportadora: "Outro" });
    }
  }

  return resultados;
}
