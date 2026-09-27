import { m as require_jsx_runtime } from "../_libs/@radix-ui/react-avatar+[...].mjs";
import { t as Input } from "./input-B8Q2ztVi.mjs";
import { t as Label } from "./label-Cb_EBg5p.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/FormField-C2_kT4CA.js
var import_jsx_runtime = require_jsx_runtime();
/** Campo de formulário com etiqueta, ajuda e erro. */
function FormField({ id, label, ajuda, erro, children }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "space-y-1.5",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
				htmlFor: id,
				children: label
			}),
			children,
			erro ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-xs text-destructive",
				children: erro
			}) : ajuda ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-xs text-muted-foreground",
				children: ajuda
			}) : null
		]
	});
}
/** Campo que guarda ao sair (edição em linha). */
function InlineEditField({ label, valor, onGuardar }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(FormField, {
		label,
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
			defaultValue: valor,
			onBlur: (e) => {
				if (e.target.value !== valor) onGuardar(e.target.value);
			}
		})
	});
}
//#endregion
export { InlineEditField as n, FormField as t };
