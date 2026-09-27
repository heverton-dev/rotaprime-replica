import { i as __toESM } from "../_runtime.mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { m as require_jsx_runtime } from "../_libs/@radix-ui/react-avatar+[...].mjs";
import { a as CardTitle, i as CardHeader, n as CardContent, t as Card } from "./card-B8z9sJKX.mjs";
import { t as Button } from "./button-BLZ6ednA.mjs";
import { i as MCP_TOOLS } from "./studio-D0j9A4Co.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/studio.mcp-DwgEtTaU.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
function StudioMcp() {
	const [origem, setOrigem] = (0, import_react.useState)("");
	const [saida, setSaida] = (0, import_react.useState)("");
	(0, import_react.useEffect)(() => setOrigem(window.location.origin), []);
	const url = `${origem}/api/public/mcp`;
	async function testar(nome) {
		const j = await (await fetch("/api/public/mcp", {
			method: "POST",
			headers: { "content-type": "application/json" },
			body: JSON.stringify({
				jsonrpc: "2.0",
				id: 1,
				method: "tools/call",
				params: {
					name: nome,
					arguments: {}
				}
			})
		})).json();
		setSaida(j.result?.content?.[0]?.text ?? JSON.stringify(j, null, 2));
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "space-y-4",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardHeader, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardTitle, {
				className: "text-base",
				children: "Ligação"
			}) }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardContent, {
				className: "space-y-2 text-sm",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-muted-foreground",
					children: "Exclusivo para desenvolvimento assistido por IA. Só leitura: especificação, esquema, rotas, eventos e design system — nunca dados de clientes."
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("pre", {
					className: "overflow-x-auto rounded-md bg-muted p-3 text-xs",
					children: JSON.stringify({ mcpServers: { "rotas-ctt": {
						type: "http",
						url
					} } }, null, 2)
				})]
			})] }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "grid gap-3 md:grid-cols-2",
				children: MCP_TOOLS.map((t) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Card, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardContent, {
					className: "flex items-center justify-between gap-3 p-4",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "font-mono text-sm font-semibold",
						children: t.name
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-xs text-muted-foreground",
						children: t.description
					})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						size: "sm",
						variant: "outline",
						onClick: () => void testar(t.name),
						children: "Testar"
					})]
				}) }, t.name))
			}),
			saida && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("pre", {
				className: "max-h-[480px] overflow-auto rounded-md border border-border bg-card p-3 text-xs",
				children: saida
			})
		]
	});
}
//#endregion
export { StudioMcp as component };
