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
