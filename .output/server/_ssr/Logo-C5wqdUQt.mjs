import "../_runtime.mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { m as require_jsx_runtime } from "../_libs/@radix-ui/react-avatar+[...].mjs";
import { t as cn } from "./utils-C_uf36nf.mjs";
require_react();
var import_jsx_runtime = require_jsx_runtime();
function Logo({ className, iconOnly = false, size = "md", variant = "padrao" }) {
	const iconSizeClasses = {
		sm: "w-7 h-7 rounded-lg",
		md: "w-9 h-9 rounded-xl",
		lg: "w-11 h-11 rounded-2xl"
	}[size];
	const textSizeClasses = {
		sm: "text-sm",
		md: "text-base",
		lg: "text-lg"
	}[size];
	const inverso = variant === "inverso";
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: cn("inline-flex items-center gap-2.5 select-none", className),
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: cn("relative flex items-center justify-center shrink-0 overflow-hidden shadow-sm shadow-primary/20", inverso && "ring-1 ring-white/10", iconSizeClasses),
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("svg", {
				viewBox: "0 0 64 64",
				fill: "none",
				xmlns: "http://www.w3.org/2000/svg",
				className: "w-full h-full",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", {
						width: "64",
						height: "64",
						rx: "16",
						fill: "#D41A1D"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
						d: "M14 46 L26 22 L38 34 L50 16",
						stroke: "rgba(255,255,255,0.3)",
						strokeWidth: "3",
						strokeLinecap: "round",
						strokeLinejoin: "round"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
						d: "M16 44 L28 20 L40 32 L49 19",
						stroke: "#FFFFFF",
						strokeWidth: "4.5",
						strokeLinecap: "round",
						strokeLinejoin: "round"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
						cx: "16",
						cy: "44",
						r: "3.5",
						fill: "#FFFFFF"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
						cx: "28",
						cy: "20",
						r: "3",
						fill: "#FFFFFF"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
						cx: "40",
						cy: "32",
						r: "3",
						fill: "#FFFFFF"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
						d: "M49 14 C46.2 14 44 16.2 44 19 C44 22.8 49 28 49 28 C49 28 54 22.8 54 19 C54 16.2 51.8 14 49 14 Z",
						fill: "#1D1D1F"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
						cx: "49",
						cy: "18.5",
						r: "1.8",
						fill: "#FFFFFF"
					})
				]
			})
		}), !iconOnly && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "flex flex-col leading-none",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
				className: cn("font-black tracking-tight", inverso ? "text-sidebar-foreground" : "text-foreground", textSizeClasses),
				children: ["PRIME", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: inverso ? "text-sidebar-primary-text" : "text-primary-text",
					children: "ROUTER"
				})]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				className: cn("text-[10px] font-semibold tracking-wider uppercase mt-0.5", inverso ? "text-sidebar-muted-foreground" : "text-muted-foreground"),
				children: "Gestão de Entregas"
			})]
		})]
	});
}
//#endregion
export { Logo as t };
