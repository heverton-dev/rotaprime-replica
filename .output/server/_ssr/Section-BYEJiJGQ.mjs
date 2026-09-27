import { m as require_jsx_runtime } from "../_libs/@radix-ui/react-avatar+[...].mjs";
import { t as cn } from "./utils-C_uf36nf.mjs";
import { a as CardTitle, i as CardHeader, n as CardContent, t as Card } from "./card-B8z9sJKX.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/Section-BYEJiJGQ.js
var import_jsx_runtime = require_jsx_runtime();
/** Secção em cartão com título e ação opcional. */
function Section({ titulo, acao, id, className, children }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, {
		id,
		className,
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardHeader, {
			className: "flex flex-row items-center justify-between gap-3 space-y-0 pb-2",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardTitle, {
				className: "text-base",
				children: titulo
			}), acao]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardContent, {
			className: cn("space-y-2 text-sm"),
			children
		})]
	});
}
/** Estado vazio consistente para listas e tabelas. */
function EmptyState({ titulo, descricao, acao }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "rounded-lg border border-dashed px-6 py-10 text-center",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "font-medium",
				children: titulo
			}),
			descricao ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-1 text-sm text-muted-foreground",
				children: descricao
			}) : null,
			acao ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "mt-4",
				children: acao
			}) : null
		]
	});
}
//#endregion
export { Section as n, EmptyState as t };
