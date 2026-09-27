//#region node_modules/.nitro/vite/services/ssr/assets/pdf-CNwwokG5.js
/**
* Exportação de PDF única da aplicação: o documento gerado com jsPDF abre na
* janela de impressão do sistema, onde o utilizador pré-visualiza e escolhe
* imprimir ou guardar como PDF. Usa um iframe oculto para evitar bloqueios de
* janelas pop-up (a geração é assíncrona e perde o gesto do clique).
*/
var ID_IFRAME = "exportacao-pdf";
var urlAnterior = null;
async function criarPdf() {
	const [{ jsPDF }, { default: autoTable }] = await Promise.all([import("../_libs/jspdf.mjs").then((n) => n.t), import("../_libs/jspdf-autotable.mjs").then((n) => n.t)]);
	return {
		doc: new jsPDF(),
		autoTable
	};
}
function abrirPdf(doc, titulo) {
	doc.setProperties({ title: titulo });
	if (urlAnterior) URL.revokeObjectURL(urlAnterior);
	const url = URL.createObjectURL(doc.output("blob"));
	urlAnterior = url;
	document.getElementById(ID_IFRAME)?.remove();
	const iframe = document.createElement("iframe");
	iframe.id = ID_IFRAME;
	iframe.title = titulo;
	iframe.setAttribute("aria-hidden", "true");
	iframe.style.cssText = "position:fixed;right:0;bottom:0;width:0;height:0;border:0;visibility:hidden";
	iframe.onload = () => {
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
//#endregion
export { criarPdf as n, abrirPdf as t };
