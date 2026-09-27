import { i as __toESM } from "../_runtime.mjs";
import { t as supabase } from "./client-D_6z5-_k.mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { m as require_jsx_runtime } from "../_libs/@radix-ui/react-avatar+[...].mjs";
import { n as useAuth } from "./auth-BAl5ZbN2.mjs";
import { f as euro, r as EXPENSE_TIPOS, u as dataCurta } from "./domain-BgAOnWux.mjs";
import { a as CardTitle, i as CardHeader, n as CardContent, t as Card } from "./card-B8z9sJKX.mjs";
import { t as Button } from "./button-BLZ6ednA.mjs";
import { T as Plus } from "../_libs/lucide-react.mjs";
import { a as SelectValue, i as SelectTrigger, n as SelectContent, r as SelectItem, t as Select } from "./select-Dg1urBTx.mjs";
import { t as KpiStrip } from "./KpiStrip-Bn7TilFI.mjs";
import { t as Input } from "./input-B8Q2ztVi.mjs";
import { t as Label } from "./label-Cb_EBg5p.mjs";
import { i as useQueryClient, n as useQuery, t as useMutation } from "../_libs/tanstack__react-query.mjs";
import { n as toast } from "../_libs/sonner.mjs";
import { n as CampoData } from "./CampoData-BHpj5GwD.mjs";
import { t as AdminShell } from "./AdminShell-DEU_nQPk.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/custos-Bz0ZWLWE.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
function Custos() {
	const qc = useQueryClient();
	const { user } = useAuth();
	const [tipo, setTipo] = (0, import_react.useState)("combustivel");
	const [valor, setValor] = (0, import_react.useState)("");
	const [descricao, setDescricao] = (0, import_react.useState)("");
	const [data, setData] = (0, import_react.useState)((/* @__PURE__ */ new Date()).toISOString().slice(0, 10));
	const custos = useQuery({
		queryKey: ["custos"],
		queryFn: async () => {
			const { data: d, error } = await supabase.from("expenses").select("id, tipo, valor, descricao, data, user_id").order("data", { ascending: false });
			if (error) throw error;
			return d;
		}
	});
	const perfis = useQuery({
		queryKey: ["perfis"],
		queryFn: async () => {
			const { data: d, error } = await supabase.from("profiles").select("id, nome");
			if (error) throw error;
			return d;
		}
	});
	const criar = useMutation({
		mutationFn: async () => {
			const { error } = await supabase.from("expenses").insert({
				user_id: user.id,
				tipo,
				valor: Number(valor.replace(",", ".")) || 0,
				descricao: descricao || null,
				data
			});
			if (error) throw error;
		},
		onSuccess: () => {
			toast.success("Custo registado.");
			setValor("");
			setDescricao("");
			qc.invalidateQueries({ queryKey: ["custos"] });
		},
		onError: (e) => toast.error(e.message)
	});
	const remover = useMutation({
		mutationFn: async (id) => {
			const { error } = await supabase.from("expenses").delete().eq("id", id);
			if (error) throw error;
		},
		onSuccess: () => void qc.invalidateQueries({ queryKey: ["custos"] }),
		onError: (e) => toast.error(e.message)
	});
	const lista = custos.data ?? [];
	const total = lista.reduce((t, c) => t + Number(c.valor), 0);
	const porTipo = Object.keys(EXPENSE_TIPOS).map((k) => ({
		tipo: k,
		total: lista.filter((c) => c.tipo === k).reduce((t, c) => t + Number(c.valor), 0)
	}));
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AdminShell, {
		titulo: "Custos operacionais",
		descricao: "Combustível, portagens e estacionamento registados em euros.",
		acoes: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
			size: "sm",
			disabled: !valor || criar.isPending,
			onClick: () => criar.mutate(),
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Plus, { className: "mr-1.5 size-4" }), " Registar custo"]
		}),
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "grid gap-4 lg:grid-cols-[360px_1fr]",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardHeader, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardTitle, {
				className: "text-base",
				children: "Registar custo"
			}) }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardContent, {
				className: "space-y-3",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "space-y-1.5",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, { children: "Tipo" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Select, {
							value: tipo,
							onValueChange: (v) => setTipo(v),
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectTrigger, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectValue, {}) }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectContent, { children: Object.entries(EXPENSE_TIPOS).map(([k, label]) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectItem, {
								value: k,
								children: label
							}, k)) })]
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "space-y-1.5",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
							htmlFor: "valor",
							children: "Valor (€)"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
							id: "valor",
							inputMode: "decimal",
							value: valor,
							onChange: (e) => setValor(e.target.value),
							placeholder: "24,50"
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "space-y-1.5",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
							htmlFor: "data",
							children: "Data"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CampoData, {
							id: "data",
							valor: data,
							onChange: setData
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "space-y-1.5",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
							htmlFor: "desc",
							children: "Descrição"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
							id: "desc",
							value: descricao,
							onChange: (e) => setDescricao(e.target.value)
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						className: "w-full",
						disabled: !valor || criar.isPending,
						onClick: () => criar.mutate(),
						children: "Registar"
					})
				]
			})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "space-y-4",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(KpiStrip, {
					ariaLabel: "Totais por tipo de custo",
					itens: porTipo.map((t) => ({
						label: EXPENSE_TIPOS[t.tipo],
						valor: euro(t.total),
						contexto: total > 0 ? `${Math.round(t.total / total * 100)}% do total` : void 0
					}))
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardHeader, {
					className: "flex-row items-center justify-between",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardTitle, {
						className: "text-base",
						children: "Lançamentos"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "text-sm numeric-data",
						children: euro(total)
					})]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardContent, {
					className: "divide-y divide-border p-0",
					children: lista.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "p-6 text-sm text-muted-foreground",
						children: "Sem custos registados."
					}) : lista.map((c) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center justify-between gap-3 px-4 py-3",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "min-w-0",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-sm font-semibold",
								children: EXPENSE_TIPOS[c.tipo] ?? c.tipo
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "text-xs text-muted-foreground",
								children: [
									dataCurta(c.data),
									" ·",
									" ",
									(perfis.data ?? []).find((p) => p.id === c.user_id)?.nome ?? "—",
									c.descricao ? ` · ${c.descricao}` : ""
								]
							})]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex shrink-0 items-center gap-3",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "text-sm numeric-data",
								children: euro(Number(c.valor))
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
								variant: "ghost",
								size: "sm",
								onClick: () => remover.mutate(c.id),
								children: "Remover"
							})]
						})]
					}, c.id))
				})] })]
			})]
		})
	});
}
//#endregion
export { Custos as component };
