import { i as __toESM } from "../_runtime.mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { m as require_jsx_runtime } from "../_libs/@radix-ui/react-avatar+[...].mjs";
import { t as Button } from "./button-BLZ6ednA.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/studio.api-Chvzgs5b.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var CDN = "https://unpkg.com/swagger-ui-dist@5";
function StudioApi() {
	const ref = (0, import_react.useRef)(null);
	const [erro, setErro] = (0, import_react.useState)(false);
	(0, import_react.useEffect)(() => {
		if (!document.querySelector(`link[data-swagger]`)) {
			const l = document.createElement("link");
			l.rel = "stylesheet";
			l.href = `${CDN}/swagger-ui.css`;
			l.dataset["swagger"] = "1";
			document.head.appendChild(l);
		}
		const iniciar = () => {
			const w = window;
			if (w.SwaggerUIBundle && ref.current) w.SwaggerUIBundle({
				url: "/api/public/openapi.json",
				domNode: ref.current,
				deepLinking: true
			});
		};
		if (document.querySelector("script[data-swagger]")) {
			iniciar();
			return;
		}
		const s = document.createElement("script");
		s.src = `${CDN}/swagger-ui-bundle.js`;
		s.dataset["swagger"] = "1";
		s.onload = iniciar;
		s.onerror = () => setErro(true);
		document.body.appendChild(s);
	}, []);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "space-y-4",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex flex-wrap items-center justify-between gap-3",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-sm text-muted-foreground",
					children: "Documento OpenAPI 3 gerado a partir do esquema real da base de dados."
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
					asChild: true,
					variant: "outline",
					size: "sm",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
						href: "/api/public/openapi.json",
						target: "_blank",
						rel: "noreferrer",
						children: "Abrir openapi.json"
					})
				})]
			}),
			erro && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-sm text-destructive",
				children: "Não foi possível carregar o visualizador. Use o link openapi.json."
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				ref,
				className: "rounded-lg border border-border bg-card p-2"
			})
		]
	});
}
//#endregion
export { StudioApi as component };
