import { i as __toESM } from "../_runtime.mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { m as require_jsx_runtime } from "../_libs/@radix-ui/react-avatar+[...].mjs";
import { t as cn } from "./utils-C_uf36nf.mjs";
import { t as Button } from "./button-BLZ6ednA.mjs";
import { R as LoaderCircle, s as TriangleAlert } from "../_libs/lucide-react.mjs";
import { a as DialogHeader, i as DialogFooter, n as DialogContent, o as DialogTitle, r as DialogDescription, t as Dialog } from "./dialog-C5tvgIfN.mjs";
import { a as SheetTitle, i as SheetHeader, n as SheetContent, r as SheetDescription, t as Sheet } from "./sheet-DQiUqonz.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/Modal-BG3trTQC.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var MOBILE_BREAKPOINT = 768;
function useIsMobile() {
	const [isMobile, setIsMobile] = import_react.useState(void 0);
	import_react.useEffect(() => {
		const mql = window.matchMedia(`(max-width: 767px)`);
		const onChange = () => {
			setIsMobile(window.innerWidth < MOBILE_BREAKPOINT);
		};
		mql.addEventListener("change", onChange);
		setIsMobile(window.innerWidth < MOBILE_BREAKPOINT);
		return () => mql.removeEventListener("change", onChange);
	}, []);
	return !!isMobile;
}
var larguras = {
	sm: "sm:max-w-md",
	md: "sm:max-w-lg",
	lg: "sm:max-w-2xl",
	xl: "sm:max-w-4xl"
};
var largurasPainel = {
	sm: "sm:max-w-sm",
	md: "sm:max-w-md",
	lg: "sm:max-w-xl",
	xl: "sm:max-w-3xl"
};
/**
* Modal próprio da aplicação (nunca os diálogos nativos do sistema).
* Conteúdo com scroll interno e rodapé fixo para ações.
*
* - `centro`: diálogo centrado — confirmações e avisos curtos.
* - `painel`: criar, editar e ver detalhe. Painel lateral direito no computador
*   (a lista continua à vista) e gaveta inferior no telemóvel.
*/
function Modal({ aberto, onAbertoChange, titulo, descricao, icone, largura = "md", variante = "centro", rodape, children, className }) {
	const movel = useIsMobile();
	if (variante === "painel") return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Sheet, {
		open: aberto,
		onOpenChange: onAbertoChange,
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(SheetContent, {
			side: movel ? "bottom" : "right",
			className: cn("flex flex-col gap-0 p-0", movel ? "max-h-[92dvh] rounded-t-xl" : cn("w-full", largurasPainel[largura]), className),
			children: [
				movel ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					"aria-hidden": "true",
					className: "mx-auto mt-2 h-1 w-10 shrink-0 rounded-full bg-border"
				}) : null,
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SheetHeader, {
					className: "border-b border-border px-6 py-4 text-left",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-start gap-3 pr-6",
						children: [icone ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "mt-0.5 shrink-0",
							children: icone
						}) : null, /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "min-w-0",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SheetTitle, {
								className: "text-base leading-tight",
								children: titulo
							}), descricao ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SheetDescription, {
								className: "mt-1",
								children: descricao
							}) : null]
						})]
					})
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "min-h-0 flex-1 overflow-y-auto px-6 py-4",
					children
				}),
				rodape ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "flex flex-col-reverse gap-2 border-t border-border bg-muted/30 px-6 py-3 pb-safe sm:flex-row sm:justify-end",
					children: rodape
				}) : null
			]
		})
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Dialog, {
		open: aberto,
		onOpenChange: onAbertoChange,
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogContent, {
			className: cn("flex max-h-[92dvh] flex-col gap-0 overflow-hidden p-0", larguras[largura], className),
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogHeader, {
					className: "border-b border-border px-6 py-4 text-left",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-start gap-3 pr-6",
						children: [icone ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "mt-0.5 shrink-0",
							children: icone
						}) : null, /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "min-w-0",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogTitle, {
								className: "text-base leading-tight",
								children: titulo
							}), descricao ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogDescription, {
								className: "mt-1",
								children: descricao
							}) : null]
						})]
					})
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "min-h-0 flex-1 overflow-y-auto px-6 py-4",
					children
				}),
				rodape ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogFooter, {
					className: "border-t border-border bg-muted/30 px-6 py-3 sm:justify-end",
					children: rodape
				}) : null
			]
		})
	});
}
/** Confirmação própria (substitui window.confirm). */
function ConfirmDialog({ aberto, onAbertoChange, titulo, descricao, textoConfirmar = "Confirmar", textoCancelar = "Cancelar", destrutivo, aProcessar, onConfirmar }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Modal, {
		aberto,
		onAbertoChange,
		titulo,
		descricao,
		largura: "sm",
		icone: destrutivo ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
			className: "flex size-9 items-center justify-center rounded-full bg-destructive/12 text-destructive",
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TriangleAlert, { className: "size-5" })
		}) : void 0,
		rodape: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
			type: "button",
			variant: "outline",
			onClick: () => onAbertoChange(false),
			disabled: aProcessar,
			children: textoCancelar
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
			type: "button",
			variant: destrutivo ? "destructive" : "default",
			disabled: aProcessar,
			onClick: () => void onConfirmar(),
			children: [aProcessar ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, { className: "animate-spin" }) : null, textoConfirmar]
		})] })
	});
}
//#endregion
export { Modal as n, ConfirmDialog as t };
