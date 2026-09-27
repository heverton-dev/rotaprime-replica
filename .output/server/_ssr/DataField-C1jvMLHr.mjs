import { m as require_jsx_runtime } from "../_libs/@radix-ui/react-avatar+[...].mjs";
import { t as cn } from "./utils-C_uf36nf.mjs";
import { a as toneText } from "./tones-BHe6SI8D.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/DataField-C1jvMLHr.js
var import_jsx_runtime = require_jsx_runtime();
/** Par etiqueta/valor empilhado (fichas de detalhe). */
function DataField({ label, valor, className }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: cn("min-w-0", className),
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "text-xs text-muted-foreground",
			children: label
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "truncate font-medium",
			children: valor
		})]
	});
}
/** Linha etiqueta/valor alinhada (resumos financeiros e operacionais). */
function DataRow({ label, valor, tone }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "flex items-center justify-between gap-3",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
			className: "text-muted-foreground",
			children: label
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
			className: cn("numeric-data", tone && toneText[tone]),
			children: valor
		})]
	});
}
//#endregion
export { DataRow as n, DataField as t };
