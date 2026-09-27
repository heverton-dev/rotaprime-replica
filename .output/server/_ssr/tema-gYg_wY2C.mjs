import { i as __toESM } from "../_runtime.mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/tema-gYg_wY2C.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var CHAVE = "pr.tema";
var CONSULTA_ESCURO = "(prefers-color-scheme: dark)";
function lerPreferencia() {
	if (typeof window === "undefined") return "sistema";
	const v = window.localStorage.getItem(CHAVE);
	return v === "claro" || v === "escuro" ? v : "sistema";
}
/** Tema efetivo (resolve "sistema" pela preferência do SO). */
function temaEfetivo(tema) {
	if (tema !== "sistema") return tema;
	if (typeof window === "undefined") return "claro";
	return window.matchMedia(CONSULTA_ESCURO).matches ? "escuro" : "claro";
}
/**
* Aplica o tema ao documento. A raiz recebe sempre `dark` ou `light` já resolvido,
* por isso só existe uma definição de modo escuro em `styles.css`.
*/
function aplicarTema(tema) {
	if (typeof document === "undefined") return;
	const raiz = document.documentElement;
	const escuro = temaEfetivo(tema) === "escuro";
	raiz.classList.toggle("dark", escuro);
	raiz.classList.toggle("light", !escuro);
	if (tema === "sistema") window.localStorage.removeItem(CHAVE);
	else window.localStorage.setItem(CHAVE, tema);
}
function useTema() {
	const [tema, setTema] = (0, import_react.useState)("sistema");
	const [, setVersao] = (0, import_react.useState)(0);
	(0, import_react.useEffect)(() => {
		const inicial = lerPreferencia();
		setTema(inicial);
		aplicarTema(inicial);
	}, []);
	(0, import_react.useEffect)(() => {
		if (tema !== "sistema") return;
		const mq = window.matchMedia(CONSULTA_ESCURO);
		const aoMudar = () => {
			aplicarTema("sistema");
			setVersao((v) => v + 1);
		};
		mq.addEventListener("change", aoMudar);
		return () => mq.removeEventListener("change", aoMudar);
	}, [tema]);
	function definir(t) {
		setTema(t);
		aplicarTema(t);
	}
	function alternar() {
		definir(temaEfetivo(tema) === "escuro" ? "claro" : "escuro");
	}
	return {
		tema,
		efetivo: temaEfetivo(tema),
		definir,
		alternar
	};
}
/** Script inline para aplicar o tema antes da primeira pintura (evita o piscar). */
var SCRIPT_TEMA = `(function(){try{var t=localStorage.getItem("${CHAVE}");var e=t==="escuro"||(t!=="claro"&&window.matchMedia("${CONSULTA_ESCURO}").matches);var r=document.documentElement;r.classList.add(e?"dark":"light");}catch(x){}})();`;
//#endregion
export { useTema as n, SCRIPT_TEMA as t };
