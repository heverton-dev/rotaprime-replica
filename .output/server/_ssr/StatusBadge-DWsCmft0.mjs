import { m as require_jsx_runtime } from "../_libs/@radix-ui/react-avatar+[...].mjs";
import { t as cn } from "./utils-C_uf36nf.mjs";
import { i as toneSoft } from "./tones-BHe6SI8D.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/StatusBadge-DWsCmft0.js
var import_jsx_runtime = require_jsx_runtime();
/** Etiqueta de estado padrão (rotas, paradas, carrinhas, ocorrências). */
function StatusBadge({ label, tone = "muted", className }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
		className: cn("inline-flex items-center rounded-md px-2 py-0.5 text-xs font-semibold whitespace-nowrap", toneSoft[tone], className),
		children: label
	});
}
//#endregion
export { StatusBadge as t };
