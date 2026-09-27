import { i as __toESM } from "../_runtime.mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { m as require_jsx_runtime } from "../_libs/@radix-ui/react-avatar+[...].mjs";
import { n as useAuth } from "./auth-BAl5ZbN2.mjs";
import { t as cn } from "./utils-C_uf36nf.mjs";
import { t as Button } from "./button-BLZ6ednA.mjs";
import { dt as ArrowLeft } from "../_libs/lucide-react.mjs";
import { _ as useNavigate, f as Outlet, g as Link } from "../_libs/@tanstack/react-router+[...].mjs";
import { t as AdminShell } from "./AdminShell-DEU_nQPk.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/studio-DPUgaQQm.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var tabs = [
	{
		to: "/studio/api",
		label: "Studio API"
	},
	{
		to: "/studio/webhooks",
		label: "Studio Webhook"
	},
	{
		to: "/studio/mcp",
		label: "Studio MCP"
	},
	{
		to: "/studio/docs",
		label: "Studio Doc"
	}
];
function StudioLayout() {
	const { isGestor, loading, roles } = useAuth();
	const navigate = useNavigate();
	(0, import_react.useEffect)(() => {
		if (!loading && roles.length && !isGestor) navigate({ to: "/app" });
	}, [
		loading,
		roles,
		isGestor,
		navigate
	]);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(AdminShell, {
		titulo: "Studio",
		descricao: "Ferramentas de desenvolvimento e documentação da plataforma.",
		acoes: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
			variant: "outline",
			size: "sm",
			asChild: true,
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
				to: "/dashboard",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowLeft, { className: "mr-1.5 size-4" }), " Painel"]
			})
		}),
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "mb-6 flex flex-wrap gap-2 border-b border-border pb-3",
			children: tabs.map((t) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
				to: t.to,
				className: cn("rounded-md px-3 py-2 text-sm font-medium text-muted-foreground hover:bg-muted"),
				activeProps: { className: "bg-secondary text-secondary-foreground hover:bg-secondary" },
				children: t.label
			}, t.to))
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Outlet, {})]
	});
}
//#endregion
export { StudioLayout as component };
