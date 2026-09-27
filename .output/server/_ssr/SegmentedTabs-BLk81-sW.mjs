import { i as __toESM } from "../_runtime.mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { m as require_jsx_runtime } from "../_libs/@radix-ui/react-avatar+[...].mjs";
import { t as cn } from "./utils-C_uf36nf.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/SegmentedTabs-BLk81-sW.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
/**
* Separadores em pílula com indicador deslizante (transitions.dev "tabs sliding").
* Usados para filtros rápidos e alternância de vistas.
*/
function SegmentedTabs({ valor, opcoes, onChange, tamanho = "md", className, ariaLabel }) {
	const barra = (0, import_react.useRef)(null);
	const [pilula, setPilula] = (0, import_react.useState)(null);
	(0, import_react.useLayoutEffect)(() => {
		const raiz = barra.current;
		if (!raiz) return;
		const medir = () => {
			const ativo = raiz.querySelector("[aria-selected=\"true\"]");
			if (!ativo) return setPilula(null);
			setPilula({
				x: ativo.offsetLeft,
				w: ativo.offsetWidth
			});
		};
		medir();
		const ro = new ResizeObserver(medir);
		ro.observe(raiz);
		return () => ro.disconnect();
	}, [valor, opcoes.length]);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		ref: barra,
		role: "tablist",
		"aria-label": ariaLabel,
		className: cn("t-tabs w-full min-w-0 max-w-full gap-0.5 overflow-x-auto rounded-md bg-muted p-1", className),
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
			className: "t-tabs-pill rounded-[5px] bg-card shadow-elev-1",
			style: pilula ? {
				transform: `translateX(${pilula.x}px)`,
				width: pilula.w,
				top: 4,
				height: "calc(100% - 8px)"
			} : { opacity: 0 },
			"aria-hidden": "true"
		}), opcoes.map((o) => {
			const ativo = o.valor === valor;
			return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
				type: "button",
				role: "tab",
				"aria-selected": ativo,
				disabled: o.desativado,
				onClick: () => onChange(o.valor),
				className: cn("t-tab inline-flex shrink-0 items-center justify-center gap-1.5 rounded-[5px] font-semibold whitespace-nowrap transition-colors focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none disabled:opacity-50", tamanho === "sm" ? "h-8 px-3 text-xs" : "h-9 px-3.5 text-sm", ativo ? "text-foreground" : "text-muted-foreground hover:text-foreground"),
				children: [o.icone, o.label]
			}, o.valor);
		})]
	});
}
//#endregion
export { SegmentedTabs as t };
