import { m as require_jsx_runtime } from "../_libs/@radix-ui/react-avatar+[...].mjs";
import { t as cn } from "./utils-C_uf36nf.mjs";
import { a as toneText } from "./tones-BHe6SI8D.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/KpiStrip-Bn7TilFI.js
var import_jsx_runtime = require_jsx_runtime();
var colunasLg = {
	2: "lg:grid-cols-2",
	3: "lg:grid-cols-3",
	4: "lg:grid-cols-4",
	5: "lg:grid-cols-5",
	6: "lg:grid-cols-6"
};
/**
* Faixa de indicadores (KPIs): um único cartão dividido por linhas finas.
* `compacto` mantém tudo numa linha, para a app do estafeta.
*/
function KpiStrip({ itens, compacto, ariaLabel = "Indicadores", className }) {
	const n = Math.min(Math.max(itens.length, 2), 6);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("section", {
		"aria-label": ariaLabel,
		className: cn("overflow-hidden rounded-lg border border-border bg-border shadow-elev-1", className),
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("dl", {
			className: cn("grid gap-px", compacto ? n === 2 ? "grid-cols-2" : "grid-cols-3" : cn("grid-cols-2 [&>*:last-child:nth-child(odd)]:col-span-2 lg:[&>*:last-child:nth-child(odd)]:col-span-1", colunasLg[n])),
			children: itens.map((k) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: cn("min-w-0 bg-card", compacto ? "px-3 py-2.5" : "px-4 py-3.5"),
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("dt", {
						className: "truncate text-xs text-muted-foreground",
						children: k.label
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("dd", {
						className: cn("numeric-data mt-0.5 truncate", compacto ? "text-lg" : "text-2xl"),
						children: k.valor
					}),
					k.contexto ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("dd", {
						className: cn("mt-0.5 truncate text-xs", k.tone ? toneText[k.tone] : "text-muted-foreground"),
						children: k.contexto
					}) : null
				]
			}, k.label))
		})
	});
}
//#endregion
export { KpiStrip as t };
