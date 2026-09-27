import { m as require_jsx_runtime } from "../_libs/@radix-ui/react-avatar+[...].mjs";
import { a as CardTitle, i as CardHeader, n as CardContent, t as Card } from "./card-B8z9sJKX.mjs";
import { r as EVENTOS } from "./studio-D0j9A4Co.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/studio.webhooks-DnUtRt_z.js
var import_jsx_runtime = require_jsx_runtime();
function StudioWebhooks() {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "space-y-4",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
			className: "text-sm text-muted-foreground",
			children: [
				EVENTOS.length,
				" eventos. Envelope comum:",
				" ",
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("code", {
					className: "numeric-data",
					children: `{ "evento", "ocorrido_em", "dados" }`
				}),
				". O envio para n8n / WhatsApp fica ativo quando o destino for configurado."
			]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "grid gap-4 lg:grid-cols-2",
			children: EVENTOS.map((e) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardHeader, {
				className: "pb-2",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardTitle, {
					className: "font-mono text-sm",
					children: e.nome
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
					className: "text-xs text-muted-foreground",
					children: [
						e.quando,
						" · origem: ",
						e.origem
					]
				})]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardContent, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("pre", {
				className: "overflow-x-auto rounded-md bg-muted p-3 text-xs",
				children: JSON.stringify({
					evento: e.nome,
					ocorrido_em: "2026-09-25T09:00:00Z",
					dados: e.exemplo
				}, null, 2)
			}) })] }, e.nome))
		})]
	});
}
//#endregion
export { StudioWebhooks as component };
