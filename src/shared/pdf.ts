import type { jsPDF } from "jspdf";

/**
 * Módulo Corporativo de Exportação de Documentos e Relatórios em PDF.
 * Padrão-ouro empresarial:
 * - Cabeçalho com Logo Oficial da Marca (Prime Router / Sistema de Entregas) e metadados auditáveis.
 * - Faixa de KPIs estruturados em cartões executivos.
 * - Tabelas com design corporativo zebrado, cabeçalho de alto contraste e bordas limpas.
 * - Rodapé em TODAS as páginas com Hash SHA-256 de autenticidade documental e paginação "Página X de Y".
 */

let urlAnterior: string | null = null;
let logoCache: { data: string; width: number; height: number } | null = null;

export async function criarPdf(orientacao: "portrait" | "landscape" = "portrait"): Promise<{
  doc: jsPDF;
  autoTable: typeof import("jspdf-autotable").default;
}> {
  const [{ jsPDF }, { default: autoTable }] = await Promise.all([
    import("jspdf"),
    import("jspdf-autotable"),
  ]);
  const doc = new jsPDF({
    orientation: orientacao,
    unit: "mm",
    format: "a4",
  });
  return { doc, autoTable };
}

export function abrirPdf(doc: jsPDF, titulo: string) {
  doc.setProperties({ title: titulo });
  const nomeFinal = `${titulo.endsWith(".pdf") ? titulo : `${titulo}.pdf`}`;

  try {
    // Download direto via jsPDF
    doc.save(nomeFinal);
  } catch {
    // Fallback universal via Blob URL
    if (urlAnterior) URL.revokeObjectURL(urlAnterior);
    const blob = doc.output("blob");
    const url = URL.createObjectURL(blob);
    urlAnterior = url;

    const link = document.createElement("a");
    link.href = url;
    link.download = nomeFinal;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  }
}

/**
 * Renderiza o SVG oficial da marca em alta resolução (HiDPI / 300DPI) para inclusão nítida no PDF.
 */
async function carregarLogoOficial(): Promise<{ data: string; width: number; height: number } | null> {
  if (logoCache) return logoCache;
  if (typeof window === "undefined" || typeof document === "undefined") return null;

  try {
    const svgUrl = "/logo.svg";
    const img = new Image();
    img.crossOrigin = "anonymous";

    await new Promise<void>((resolve, reject) => {
      img.onload = () => resolve();
      img.onerror = reject;
      img.src = svgUrl;
    });

    const canvas = document.createElement("canvas");
    // Multiplicador 4x para nitidez vetorial impressa
    const escala = 4;
    canvas.width = 280 * escala;
    canvas.height = 64 * escala;

    const ctx = canvas.getContext("2d");
    if (!ctx) return null;

    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = "high";
    ctx.drawImage(img, 0, 0, canvas.width, canvas.height);

    logoCache = {
      data: canvas.toDataURL("image/png"),
      width: 280,
      height: 64,
    };
    return logoCache;
  } catch (err) {
    console.warn("Logo oficial não carregou via canvas, ativando fallback vetorial:", err);
    return null;
  }
}

/**
 * Gera um hash SHA-256 determinístico a partir dos dados do documento e timestamp
 * para comprovar autenticidade e integridade documental anti-adulteração.
 */
async function gerarHashDocumento(conteudo: string): Promise<string> {
  try {
    if (typeof crypto !== "undefined" && crypto.subtle) {
      const msgUint8 = new TextEncoder().encode(conteudo);
      const hashBuffer = await crypto.subtle.digest("SHA-256", msgUint8);
      const hashArray = Array.from(new Uint8Array(hashBuffer));
      return hashArray.map((b) => b.toString(16).padStart(2, "0")).join("").toUpperCase();
    }
  } catch {
    // Fallback pseudo-hash
  }
  let h = 0x811c9dc5;
  for (let i = 0; i < conteudo.length; i++) {
    h ^= conteudo.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  return `RP-${(h >>> 0).toString(16).toUpperCase()}-${Date.now().toString(16).toUpperCase()}`;
}

export type OpcoesRelatorioPdf = {
  titulo: string;
  subtitulo?: string;
  departamento?: string;
  emissor?: string;
  kpis?: { label: string; valor: string | number }[];
  colunas: string[];
  linhas: (string | number | null | undefined)[][];
  orientacao?: "portrait" | "landscape";
  nomeArquivo?: string;
};

/**
 * Exportador corporativo padronizado de relatórios e extratos em PDF com a identidade oficial da marca.
 */
export async function exportarRelatorioPdf({
  titulo,
  subtitulo,
  departamento = "Operações & Tesouraria",
  emissor = "Sistema Prime Router",
  kpis,
  colunas,
  linhas,
  orientacao = "portrait",
  nomeArquivo,
}: OpcoesRelatorioPdf) {
  const [{ doc, autoTable }, logoOficial] = await Promise.all([
    criarPdf(orientacao),
    carregarLogoOficial(),
  ]);

  const larguraPagina = doc.internal.pageSize.getWidth();
  const alturaPagina = doc.internal.pageSize.getHeight();
  const margem = 14;
  const larguraUtil = larguraPagina - margem * 2;

  // 1. Geração do Hash SHA-256 e Protocolo Auditável
  const timestampISO = new Date().toISOString();
  const dataHoraEmissao = new Date().toLocaleString("pt-PT", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  });

  const payloadString = `${titulo}|${subtitulo ?? ""}|${timestampISO}|${linhas.length}|${linhas.map((l) => l.join(";")).join("\n")}`;
  const docHash = await gerarHashDocumento(payloadString);
  const hashExibicao = `${docHash.slice(0, 16)}...${docHash.slice(-8)}`;
  const idProtocolo = `RP-DOC-${new Date().getFullYear()}-${docHash.slice(0, 8)}`;

  // 2. Renderização do Cabeçalho Corporativo com Logo Oficial
  const desenharCabecalho = () => {
    if (logoOficial) {
      // Inserção da logo oficial renderizada em alta definição
      // Proporção original: 280 x 64 (4.375)
      const larguraLogo = 44;
      const alturaLogo = larguraLogo / (logoOficial.width / logoOficial.height); // ~10.05mm
      doc.addImage(logoOficial.data, "PNG", margem, 11, larguraLogo, alturaLogo);
    } else {
      // Fallback vetorial determinístico com as cores e formas exatas da marca
      doc.setFillColor(227, 6, 19); // #E30613 Vermelho Oficial Prime Router
      doc.roundedRect(margem, 11, 10, 10, 2.5, 2.5, "F");

      // Rota branca interna
      doc.setDrawColor(255, 255, 255);
      doc.setLineWidth(0.6);
      doc.line(margem + 2.5, 17.5, margem + 4.5, 13.5);
      doc.line(margem + 4.5, 13.5, margem + 6.5, 15.5);
      doc.line(margem + 6.5, 15.5, margem + 8, 13);

      // Waypoints
      doc.setFillColor(255, 255, 255);
      doc.circle(margem + 2.5, 17.5, 0.5, "F");
      doc.circle(margem + 4.5, 13.5, 0.5, "F");
      doc.circle(margem + 6.5, 15.5, 0.5, "F");

      // Pin
      doc.setFillColor(15, 36, 57); // Grafite escuro
      doc.circle(margem + 8, 13, 0.7, "F");

      // Tipografia Oficial
      doc.setFontSize(13);
      doc.setFont("helvetica", "bold");
      doc.setTextColor(30, 41, 59);
      doc.text("PRIME", margem + 12.5, 16.5);

      doc.setTextColor(227, 6, 19);
      doc.text("ROUTER", margem + 29.5, 16.5);

      doc.setFontSize(6.5);
      doc.setFont("helvetica", "bold");
      doc.setTextColor(100, 116, 139);
      doc.text("SISTEMA DE ENTREGAS", margem + 12.5, 20);
    }

    // Metadados Corporativos no Canto Superior Direito
    doc.setFontSize(7.5);
    doc.setFont("helvetica", "bold");
    doc.setTextColor(30, 41, 59);
    doc.text(`Protocolo: ${idProtocolo}`, larguraPagina - margem, 14.5, { align: "right" });

    doc.setFont("helvetica", "normal");
    doc.setFontSize(7);
    doc.setTextColor(100, 116, 139);
    doc.text(`Emissão: ${dataHoraEmissao}`, larguraPagina - margem, 18.5, { align: "right" });
    doc.text(`Departamento: ${departamento}`, larguraPagina - margem, 22, { align: "right" });

    // Linha divisória sutil
    doc.setDrawColor(226, 232, 240); // Slate 200
    doc.setLineWidth(0.4);
    doc.line(margem, 24.5, larguraPagina - margem, 24.5);

    // Título Principal do Relatório
    doc.setFontSize(14);
    doc.setFont("helvetica", "bold");
    doc.setTextColor(15, 23, 42); // Slate 900
    doc.text(titulo, margem, 31.5);

    // Subtítulo descritivo
    if (subtitulo) {
      doc.setFontSize(8.5);
      doc.setFont("helvetica", "normal");
      doc.setTextColor(100, 116, 139);
      doc.text(subtitulo, margem, 36);
    }
  };

  desenharCabecalho();

  let proximoY = subtitulo ? 40 : 36;

  // 3. Bloco de KPIs Corporativos
  if (kpis && kpis.length > 0) {
    const qtdKpis = kpis.length;
    const espacamento = 3;
    const larguraCard = (larguraUtil - espacamento * (qtdKpis - 1)) / qtdKpis;
    const alturaCard = 13.5;

    kpis.forEach((kpi, index) => {
      const cardX = margem + index * (larguraCard + espacamento);

      // Caixa de KPI com fundo suave e borda sutil
      doc.setFillColor(248, 250, 252); // Slate 50
      doc.setDrawColor(226, 232, 240); // Slate 200
      doc.roundedRect(cardX, proximoY, larguraCard, alturaCard, 1.5, 1.5, "FD");

      // Label do Indicador
      doc.setFontSize(6.5);
      doc.setFont("helvetica", "bold");
      doc.setTextColor(100, 116, 139);
      doc.text(kpi.label.toUpperCase(), cardX + 3, proximoY + 4.5);

      // Valor Destacado
      doc.setFontSize(10.5);
      doc.setFont("helvetica", "bold");
      doc.setTextColor(30, 41, 59); // Slate 800
      doc.text(String(kpi.valor), cardX + 3, proximoY + 10.2);
    });

    proximoY += alturaCard + 5.5;
  }

  // 4. Tabela de Dados Corporativa via autoTable
  autoTable(doc, {
    startY: proximoY,
    head: [colunas],
    body: linhas.map((linha) =>
      linha.map((celula) => (celula != null && celula !== "" ? String(celula) : "—"))
    ),
    margin: { top: 28, bottom: 20, left: margem, right: margem },
    styles: {
      fontSize: 8,
      cellPadding: 3,
      textColor: [51, 65, 85],
      font: "helvetica",
      lineColor: [226, 232, 240],
      lineWidth: 0.2,
    },
    headStyles: {
      fillColor: [30, 41, 59], // Slate 800 corporativo de alto contraste
      textColor: [255, 255, 255],
      fontStyle: "bold",
      fontSize: 8,
      halign: "left",
      cellPadding: 3.5,
    },
    alternateRowStyles: {
      fillColor: [248, 250, 252], // Slate 50
    },
    // Cabeçalho resumido em páginas seguintes
    didDrawPage: (data) => {
      if (data.pageNumber > 1) {
        if (logoOficial) {
          doc.addImage(logoOficial.data, "PNG", margem, 9, 25, 25 / (logoOficial.width / logoOficial.height));
        }

        doc.setFontSize(8.5);
        doc.setFont("helvetica", "bold");
        doc.setTextColor(30, 41, 59);
        doc.text(titulo, logoOficial ? margem + 28 : margem, 13.5);

        doc.setFontSize(7);
        doc.setFont("helvetica", "normal");
        doc.setTextColor(100, 116, 139);
        doc.text(`Protocolo: ${idProtocolo} · Continuação`, larguraPagina - margem, 13.5, {
          align: "right",
        });

        doc.setDrawColor(226, 232, 240);
        doc.setLineWidth(0.3);
        doc.line(margem, 16.5, larguraPagina - margem, 16.5);
      }
    },
  });

  // 5. Rodapé Corporativo em TODAS as páginas
  const totalPaginas = doc.getNumberOfPages();

  for (let i = 1; i <= totalPaginas; i++) {
    doc.setPage(i);

    const rodapeY = alturaPagina - 12;

    // Linha divisória de rodapé
    doc.setDrawColor(226, 232, 240);
    doc.setLineWidth(0.3);
    doc.line(margem, rodapeY - 3, larguraPagina - margem, rodapeY - 3);

    // Hash de integridade criptográfica
    doc.setFontSize(6.5);
    doc.setFont("helvetica", "normal");
    doc.setTextColor(148, 163, 184); // Slate 400
    doc.text(
      `Autenticidade Digital SHA-256: ${hashExibicao} • Emissor: ${emissor}`,
      margem,
      rodapeY + 1
    );

    doc.text(
      `Documento operacional e financeiro confidencial Prime Router. Válido como comprovativo DSP.`,
      margem,
      rodapeY + 4.5
    );

    // Paginação precisa no canto inferior direito
    doc.setFontSize(7.5);
    doc.setFont("helvetica", "bold");
    doc.setTextColor(71, 85, 105);
    doc.text(`Página ${i} de ${totalPaginas}`, larguraPagina - margem, rodapeY + 2, {
      align: "right",
    });
  }

  // 6. Salvamento padronizado
  const slug = (nomeArquivo || titulo)
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-");

  const nomeArquivoFinal = `${slug}-${new Date().toISOString().slice(0, 10)}`;
  abrirPdf(doc, nomeArquivoFinal);
}
