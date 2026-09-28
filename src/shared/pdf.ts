import type { jsPDF } from "jspdf";

/**
 * Exportação de PDF única da aplicação: o documento gerado com jsPDF abre na
 * janela de impressão do sistema, onde o utilizador pré-visualiza e escolhe
 * imprimir ou guardar como PDF. Usa um iframe oculto para evitar bloqueios de
 * janelas pop-up (a geração é assíncrona e perde o gesto do clique).
 */
const ID_IFRAME = "exportacao-pdf";
let urlAnterior: string | null = null;

export async function criarPdf(): Promise<{
  doc: jsPDF;
  autoTable: typeof import("jspdf-autotable").default;
}> {
  const [{ jsPDF }, { default: autoTable }] = await Promise.all([
    import("jspdf"),
    import("jspdf-autotable"),
  ]);
  return { doc: new jsPDF(), autoTable };
}

export function abrirPdf(doc: jsPDF, titulo: string) {
  doc.setProperties({ title: titulo });
  if (urlAnterior) URL.revokeObjectURL(urlAnterior);
  const url = URL.createObjectURL(doc.output("blob"));
  urlAnterior = url;

  document.getElementById(ID_IFRAME)?.remove();
  const iframe = document.createElement("iframe");
  iframe.id = ID_IFRAME;
  iframe.title = titulo;
  iframe.setAttribute("aria-hidden", "true");
  iframe.style.cssText =
    "position:fixed;right:0;bottom:0;width:0;height:0;border:0;visibility:hidden";
  iframe.onload = () => {
    // O visualizador de PDF do navegador precisa de um instante após o load.
    setTimeout(() => {
      try {
        iframe.contentWindow?.focus();
        iframe.contentWindow?.print();
      } catch {
        window.open(url, "_blank");
      }
    }, 250);
  };
  iframe.src = url;
  document.body.appendChild(iframe);
}

export type OpcoesRelatorioPdf = {
  titulo: string;
  subtitulo?: string;
  kpis?: { label: string; valor: string | number }[];
  colunas: string[];
  linhas: (string | number | null | undefined)[][];
  orientacao?: "portrait" | "landscape";
  nomeArquivo?: string;
};

/**
 * Função utilitária compartilhada para exportar relatórios em PDF com cabeçalho,
 * KPIs destacados e tabela formatada padronizada para toda a empresa.
 */
export async function exportarRelatorioPdf({
  titulo,
  subtitulo,
  kpis,
  colunas,
  linhas,
  orientacao = "portrait",
  nomeArquivo,
}: OpcoesRelatorioPdf) {
  const { doc, autoTable } = await criarPdf();

  // Configurações gerais
  doc.setFontSize(16);
  doc.setTextColor(21, 53, 87); // Azul institucional
  doc.text("Prime Router", 14, 16);

  doc.setFontSize(14);
  doc.setTextColor(33, 37, 41);
  doc.text(titulo, 14, 24);

  doc.setFontSize(9);
  doc.setTextColor(108, 117, 125);
  const dataEmissao = new Date().toLocaleString("pt-PT");
  const subtituloTexto = subtitulo
    ? `${subtitulo} · Emitido em: ${dataEmissao}`
    : `Emitido em: ${dataEmissao}`;
  doc.text(subtituloTexto, 14, 30);

  let proximoY = 36;

  // Se houver KPIs, insere bloco de indicadores resumido
  if (kpis && kpis.length > 0) {
    autoTable(doc, {
      startY: proximoY,
      head: [kpis.map((k) => k.label)],
      body: [kpis.map((k) => String(k.valor))],
      styles: { fontSize: 8.5, halign: "center" },
      headStyles: { fillColor: [240, 243, 246], textColor: [73, 80, 87], fontStyle: "bold" },
      bodyStyles: { fontStyle: "bold", textColor: [21, 53, 87] },
      theme: "grid",
    });
    // @ts-expect-error autoTable adiciona lastAutoTable ao doc
    proximoY = (doc.lastAutoTable?.finalY ?? proximoY) + 6;
  }

  // Tabela principal de dados
  autoTable(doc, {
    startY: proximoY,
    head: [colunas],
    body: linhas.map((linha) => linha.map((celula) => (celula != null ? String(celula) : "—"))),
    styles: { fontSize: 8, cellPadding: 3 },
    headStyles: { fillColor: [218, 30, 40], textColor: [255, 255, 255] }, // Vermelho institucional CTT
    alternateRowStyles: { fillColor: [248, 249, 250] },
    margin: { left: 14, right: 14 },
  });

  const slug = (nomeArquivo || titulo)
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-");

  abrirPdf(doc, `${slug}-${new Date().toISOString().slice(0, 10)}`);
}
