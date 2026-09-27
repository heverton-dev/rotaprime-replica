import { i as __toESM } from "../_runtime.mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { m as require_jsx_runtime } from "../_libs/@radix-ui/react-avatar+[...].mjs";
import { t as cn } from "./utils-C_uf36nf.mjs";
import { t as Button } from "./button-BLZ6ednA.mjs";
import { it as ChevronDown, lt as CalendarDays, t as X } from "../_libs/lucide-react.mjs";
import { a as SelectValue, i as SelectTrigger, n as SelectContent, r as SelectItem, t as Select } from "./select-Dg1urBTx.mjs";
import { M as pt } from "../_libs/date-fns.mjs";
import { a as PopoverTrigger, c as isoLocal, i as PopoverContent, o as dataCurta, r as Popover, s as dataDeIso, t as Calendar } from "./CampoData-BHpj5GwD.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/FilterBar-90paS7rV.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
/**
* Barra de filtros padrão: controlos em linha, ações à direita e,
* por baixo, os filtros ativos como chips removíveis com "Limpar filtros".
*/
function FilterBar({ children, acoes, ativos, onLimpar, className }) {
	const temAtivos = Boolean(ativos && ativos.length);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		"aria-label": "Filtros",
		className: cn("mb-4 space-y-2 print:hidden", className),
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "flex flex-wrap items-center gap-2",
			children: [children, acoes ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "ml-auto flex flex-wrap items-center gap-2",
				children: acoes
			}) : null]
		}), temAtivos ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "flex flex-wrap items-center gap-1.5",
			children: [ativos.map((f) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
				type: "button",
				onClick: f.onRemover,
				"aria-label": `Remover filtro ${f.label}`,
				className: "inline-flex h-7 items-center gap-1 rounded-full bg-accent px-2.5 text-xs font-medium text-accent-foreground transition-colors hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none",
				children: [f.label, /* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, { className: "size-3.5 text-muted-foreground" })]
			}, f.id)), onLimpar ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
				type: "button",
				variant: "link",
				size: "sm",
				className: "h-7 px-1.5 text-primary-text",
				onClick: onLimpar,
				children: "Limpar filtros"
			}) : null]
		}) : null]
	});
}
/** Seleção de filtro em botão com o rótulo e o valor visíveis ("Estado: Todos"). */
function FiltroSelect({ rotulo, valor, onChange, opcoes, className }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Select, {
		value: valor,
		onValueChange: onChange,
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(SelectTrigger, {
			"aria-label": rotulo,
			className: cn("w-auto max-w-full gap-1.5 bg-card", className),
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
				className: "text-muted-foreground",
				children: [rotulo, ":"]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				className: "truncate font-medium",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectValue, {})
			})]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectContent, { children: opcoes.map((o) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectItem, {
			value: o.valor,
			children: o.label
		}, o.valor)) })]
	});
}
var PERIODOS_RAPIDOS = [
	{
		id: "hoje",
		label: "Hoje"
	},
	{
		id: "7dias",
		label: "7 dias"
	},
	{
		id: "30dias",
		label: "30 dias"
	},
	{
		id: "mes",
		label: "Este mês"
	},
	{
		id: "mes_anterior",
		label: "Mês anterior"
	}
];
function hojeISO() {
	return isoLocal(/* @__PURE__ */ new Date());
}
/** Calcula um período a partir de um atalho. */
function periodoRapido(id) {
	const fim = /* @__PURE__ */ new Date();
	const inicio = /* @__PURE__ */ new Date();
	if (id === "7dias") inicio.setDate(fim.getDate() - 6);
	if (id === "30dias") inicio.setDate(fim.getDate() - 29);
	if (id === "mes") inicio.setDate(1);
	if (id === "mes_anterior") {
		inicio.setMonth(inicio.getMonth() - 1, 1);
		fim.setDate(0);
	}
	return {
		inicio: isoLocal(inicio),
		fim: isoLocal(fim)
	};
}
/** Texto curto de um período: "21 – 27 set 2026" ou "27 set 2026". */
function textoPeriodo(p) {
	const a = dataDeIso(p.inicio);
	const b = dataDeIso(p.fim);
	if (!a || !b) return "Escolher período";
	if (p.inicio === p.fim) return dataCurta(a);
	const mesmoAno = a.getFullYear() === b.getFullYear();
	if (mesmoAno && a.getMonth() === b.getMonth()) return `${a.getDate()} – ${dataCurta(b)}`;
	const inicio = dataCurta(a);
	return `${mesmoAno ? inicio.replace(/ \d{4}$/, "") : inicio} – ${dataCurta(b)}`;
}
/**
* Botão de período: abre um calendário de intervalo com atalhos
* (Hoje, 7 dias, 30 dias, Este mês, Mês anterior).
*/
function PeriodoFiltro({ valor, onChange, idPrefixo = "periodo", className }) {
	const [aberto, setAberto] = (0, import_react.useState)(false);
	const [rascunho, setRascunho] = (0, import_react.useState)();
	const ativo = PERIODOS_RAPIDOS.find((p) => {
		const c = periodoRapido(p.id);
		return c.inicio === valor.inicio && c.fim === valor.fim;
	})?.id;
	const selecao = rascunho ?? {
		from: dataDeIso(valor.inicio),
		to: dataDeIso(valor.fim)
	};
	function abrir(o) {
		setAberto(o);
		if (!o) setRascunho(void 0);
	}
	function aoSelecionar(_r, dia) {
		const inicio = rascunho?.from;
		if (!inicio) {
			setRascunho({
				from: dia,
				to: void 0
			});
			return;
		}
		const [a, b] = inicio <= dia ? [inicio, dia] : [dia, inicio];
		onChange({
			inicio: isoLocal(a),
			fim: isoLocal(b)
		});
		abrir(false);
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Popover, {
		open: aberto,
		onOpenChange: abrir,
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PopoverTrigger, {
			asChild: true,
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
				id: `${idPrefixo}-periodo`,
				type: "button",
				variant: "outline",
				"aria-label": `Período: ${textoPeriodo(valor)}`,
				className: cn("justify-between gap-2 bg-card font-medium numeric-data", className),
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CalendarDays, { className: "text-muted-foreground" }),
					textoPeriodo(valor),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChevronDown, { className: "text-muted-foreground" })
				]
			})
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(PopoverContent, {
			className: "flex w-auto flex-col p-0 sm:flex-row",
			align: "start",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "flex gap-1 overflow-x-auto border-b border-border p-2 sm:flex-col sm:border-r sm:border-b-0",
				children: PERIODOS_RAPIDOS.map((p) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
					type: "button",
					size: "sm",
					variant: "ghost",
					className: cn("justify-start whitespace-nowrap", ativo === p.id && "bg-accent font-semibold"),
					onClick: () => {
						onChange(periodoRapido(p.id));
						abrir(false);
					},
					children: p.label
				}, p.id))
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Calendar, {
				mode: "range",
				locale: pt,
				weekStartsOn: 1,
				selected: selecao,
				...selecao.to ?? selecao.from ? { defaultMonth: selecao.to ?? selecao.from } : {},
				onSelect: aoSelecionar,
				disabled: { after: /* @__PURE__ */ new Date() }
			})]
		})]
	});
}
//#endregion
export { periodoRapido as a, hojeISO as i, FiltroSelect as n, PeriodoFiltro as r, FilterBar as t };
