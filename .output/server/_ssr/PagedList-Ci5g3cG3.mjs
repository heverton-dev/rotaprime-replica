import { i as __toESM } from "../_runtime.mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { m as require_jsx_runtime } from "../_libs/@radix-ui/react-avatar+[...].mjs";
import { t as cn } from "./utils-C_uf36nf.mjs";
import { t as EmptyState } from "./Section-BYEJiJGQ.mjs";
import { t as Button } from "./button-BLZ6ednA.mjs";
import { nt as ChevronRight, rt as ChevronLeft } from "../_libs/lucide-react.mjs";
import { a as SelectValue, i as SelectTrigger, n as SelectContent, r as SelectItem, t as Select } from "./select-Dg1urBTx.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/PagedList-Ci5g3cG3.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var TAMANHOS_PAGINA = [
	10,
	25,
	50
];
/**
* Paginação em memória partilhada por todas as listas da aplicação.
* Volta à primeira página quando a lista muda de tamanho ou o tamanho da página é alterado.
*/
function usePaginacao(itens, tamanhoInicial = 10) {
	const [pagina, setPagina] = (0, import_react.useState)(1);
	const [tamanho, setTamanho] = (0, import_react.useState)(tamanhoInicial);
	const total = itens.length;
	const totalPaginas = Math.max(1, Math.ceil(total / tamanho));
	(0, import_react.useEffect)(() => {
		if (pagina > totalPaginas) setPagina(totalPaginas);
	}, [pagina, totalPaginas]);
	const inicio = (Math.min(pagina, totalPaginas) - 1) * tamanho;
	const fim = Math.min(inicio + tamanho, total);
	const visiveis = (0, import_react.useMemo)(() => itens.slice(inicio, fim), [
		itens,
		inicio,
		fim
	]);
	return {
		pagina: Math.min(pagina, totalPaginas),
		tamanho,
		total,
		totalPaginas,
		inicio,
		fim,
		visiveis,
		irPara: (p) => setPagina(Math.min(Math.max(1, p), totalPaginas)),
		anterior: () => setPagina((p) => Math.max(1, p - 1)),
		seguinte: () => setPagina((p) => Math.min(totalPaginas, p + 1)),
		definirTamanho: (t) => {
			setTamanho(t);
			setPagina(1);
		},
		reiniciar: () => setPagina(1)
	};
}
/** Barra de paginação padrão: intervalo visível, itens por página (10/25/50) e navegação. */
function Paginacao({ estado, className }) {
	const { pagina, totalPaginas, total, inicio, fim, tamanho } = estado;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: cn("flex flex-wrap items-center justify-between gap-3 border-t border-border px-4 py-3 text-xs text-muted-foreground", className),
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex items-center gap-2",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Por página" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Select, {
					value: String(tamanho),
					onValueChange: (v) => estado.definirTamanho(Number(v)),
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectTrigger, {
						className: "h-8 w-[72px] text-xs",
						"aria-label": "Itens por página",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectValue, {})
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectContent, { children: TAMANHOS_PAGINA.map((t) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectItem, {
						value: String(t),
						children: t
					}, t)) })]
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "numeric-data font-medium",
				"aria-live": "polite",
				children: total === 0 ? "0 registos" : `${inicio + 1}–${fim} de ${total}`
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex items-center gap-1",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						type: "button",
						variant: "outline",
						size: "icon",
						className: "size-8",
						onClick: estado.anterior,
						disabled: pagina <= 1,
						"aria-label": "Página anterior",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChevronLeft, {})
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
						className: "numeric-data min-w-[64px] text-center font-medium",
						children: [
							pagina,
							" / ",
							totalPaginas
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						type: "button",
						variant: "outline",
						size: "icon",
						className: "size-8",
						onClick: estado.seguinte,
						disabled: pagina >= totalPaginas,
						"aria-label": "Página seguinte",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChevronRight, {})
					})
				]
			})
		]
	});
}
/** Esqueleto de lista (pulsação do transitions.dev) usado enquanto os dados carregam. */
function ListSkeleton({ linhas = 4, className }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: cn("t-skel-pulse divide-y divide-border", className),
		"aria-busy": "true",
		"aria-live": "polite",
		children: [Array.from({ length: linhas }).map((_, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "flex items-center gap-3 px-4 py-3.5",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "size-9 shrink-0 rounded-full bg-muted" }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex-1 space-y-2",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "h-3 w-2/5 rounded bg-muted" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "h-2.5 w-3/5 rounded bg-muted" })]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "h-5 w-16 rounded bg-muted" })
			]
		}, i)), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
			className: "sr-only",
			children: "A carregar…"
		})]
	});
}
/** Lista paginada padrão (linhas personalizadas, 10/25/50 por página, vazio e a carregar). */
function PagedList({ itens, chave, render, aCarregar, vazio, tamanhoInicial = 10, semPaginacao, className, classeLista }) {
	const estado = usePaginacao(itens, tamanhoInicial);
	const visiveis = semPaginacao ? itens : estado.visiveis;
	if (aCarregar) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ListSkeleton, { linhas: 4 });
	if (itens.length === 0) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "p-4",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(EmptyState, {
			titulo: vazio?.titulo ?? "Sem registos",
			descricao: vazio?.descricao,
			acao: vazio?.acao
		})
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: cn("flex flex-col", className),
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: cn("divide-y divide-border", classeLista),
			children: visiveis.map((item, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { children: render(item, i) }, chave(item)))
		}), semPaginacao ? null : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Paginacao, { estado })]
	});
}
//#endregion
export { PagedList as t };
