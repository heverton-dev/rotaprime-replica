import { i as __toESM } from "../_runtime.mjs";
import { t as supabase } from "./client-eCxTYpAP.mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { m as require_jsx_runtime } from "../_libs/@radix-ui/react-avatar+[...].mjs";
import { i as PERIODICIDADES, r as EXPENSE_TIPOS } from "./domain-BgAOnWux.mjs";
import { n as Section } from "./Section-BYEJiJGQ.mjs";
import { t as Button } from "./button-BLZ6ednA.mjs";
import { a as SelectValue, i as SelectTrigger, n as SelectContent, r as SelectItem, t as Select } from "./select-Dg1urBTx.mjs";
import { t as Input } from "./input-B8Q2ztVi.mjs";
import { t as FormField } from "./FormField-C2_kT4CA.mjs";
import { i as useQueryClient, n as useQuery, t as useMutation } from "../_libs/tanstack__react-query.mjs";
import { n as toast } from "../_libs/sonner.mjs";
import { t as AdminShell } from "./AdminShell-BUWMu3uX.mjs";
import { t as Switch } from "./switch-Cn1w-cIH.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/definicoes-ChoVQm3v.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
function Definicoes() {
	const qc = useQueryClient();
	const [f, setF] = (0, import_react.useState)(null);
	const q = useQuery({
		queryKey: ["company-settings"],
		queryFn: async () => {
			const { data, error } = await supabase.from("company_settings").select("*").eq("id", 1).maybeSingle();
			if (error) throw error;
			return data;
		}
	});
	(0, import_react.useEffect)(() => {
		if (!q.data || f) return;
		const d = q.data;
		setF({
			nome_empresa: d.nome_empresa ?? "",
			nif: d.nif ?? "",
			morada: d.morada ?? "",
			telefone: d.telefone ?? "",
			email: d.email ?? "",
			valor_entrega: String(d.valor_entrega ?? 0),
			valor_recolha: String(d.valor_recolha ?? 0),
			periodicidade_pagamento: d.periodicidade_pagamento ?? "mensal",
			otimizacao_por_estafeta: !!d.otimizacao_por_estafeta,
			custos_reembolsaveis: d.custos_reembolsaveis ?? {}
		});
	}, [q.data, f]);
	const guardar = useMutation({
		mutationFn: async () => {
			if (!f) return;
			const { error } = await supabase.from("company_settings").upsert({
				id: 1,
				nome_empresa: f.nome_empresa.trim() || "Empresa",
				nif: f.nif || null,
				morada: f.morada || null,
				telefone: f.telefone || null,
				email: f.email || null,
				valor_entrega: Number(f.valor_entrega) || 0,
				valor_recolha: Number(f.valor_recolha) || 0,
				periodicidade_pagamento: f.periodicidade_pagamento,
				otimizacao_por_estafeta: f.otimizacao_por_estafeta,
				custos_reembolsaveis: f.custos_reembolsaveis
			});
			if (error) throw error;
		},
		onSuccess: () => {
			toast.success("Definições guardadas.");
			qc.invalidateQueries({ queryKey: ["company-settings"] });
			qc.invalidateQueries({ queryKey: ["meu-perfil"] });
		},
		onError: (e) => toast.error(e.message)
	});
	const set = (k, v) => setF((o) => o ? {
		...o,
		[k]: v
	} : o);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AdminShell, {
		titulo: "Definições da empresa",
		descricao: "Valores globais aplicados a todos os estafetas, salvo valores específicos na ficha de cada um.",
		acoes: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
			disabled: !f || guardar.isPending,
			onClick: () => guardar.mutate(),
			children: guardar.isPending ? "A guardar…" : "Guardar alterações"
		}),
		children: !f ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "text-sm text-muted-foreground",
			children: "A carregar…"
		}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "grid gap-4 lg:grid-cols-2",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Section, {
					titulo: "Dados da empresa",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(FormField, {
							id: "nome",
							label: "Nome",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
								id: "nome",
								value: f.nome_empresa,
								onChange: (e) => set("nome_empresa", e.target.value)
							})
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "grid gap-3 sm:grid-cols-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(FormField, {
								id: "nif",
								label: "NIF",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
									id: "nif",
									value: f.nif,
									onChange: (e) => set("nif", e.target.value)
								})
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(FormField, {
								id: "tel",
								label: "Telefone",
								ajuda: "Usado no botão 'Ligar à empresa' do alerta.",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
									id: "tel",
									value: f.telefone,
									onChange: (e) => set("telefone", e.target.value)
								})
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(FormField, {
							id: "email",
							label: "E-mail",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
								id: "email",
								type: "email",
								value: f.email,
								onChange: (e) => set("email", e.target.value)
							})
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(FormField, {
							id: "morada",
							label: "Morada",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
								id: "morada",
								value: f.morada,
								onChange: (e) => set("morada", e.target.value)
							})
						})
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Section, {
					titulo: "Valores e pagamentos",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "grid gap-3 sm:grid-cols-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(FormField, {
								id: "ve",
								label: "Valor por entrega (€)",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
									id: "ve",
									type: "number",
									step: "0.05",
									value: f.valor_entrega,
									onChange: (e) => set("valor_entrega", e.target.value)
								})
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(FormField, {
								id: "vr",
								label: "Valor por recolha (€)",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
									id: "vr",
									type: "number",
									step: "0.05",
									value: f.valor_recolha,
									onChange: (e) => set("valor_recolha", e.target.value)
								})
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(FormField, {
							label: "Periodicidade de pagamento",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Select, {
								value: f.periodicidade_pagamento,
								onValueChange: (v) => set("periodicidade_pagamento", v),
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectTrigger, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectValue, {}) }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectContent, { children: Object.entries(PERIODICIDADES).map(([k, l]) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectItem, {
									value: k,
									children: l
								}, k)) })]
							})
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
							className: "flex items-center justify-between gap-3 rounded-md border border-border px-3 py-2.5",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "block font-medium",
								children: "Otimização pelos estafetas"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "block text-xs text-muted-foreground",
								children: "Permite ativar, por estafeta, a otimização da própria rota."
							})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Switch, {
								checked: f.otimizacao_por_estafeta,
								onCheckedChange: (v) => set("otimizacao_por_estafeta", v)
							})]
						})
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Section, {
					titulo: "Política de custos em rota",
					className: "lg:col-span-2",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-muted-foreground",
						children: "Ative os tipos reembolsados pela empresa. Os restantes ficam a cargo do estafeta."
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "grid gap-2 sm:grid-cols-2 lg:grid-cols-4",
						children: Object.entries(EXPENSE_TIPOS).map(([k, l]) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
							className: "flex items-center justify-between gap-3 rounded-md border border-border px-3 py-2.5",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "font-medium",
								children: l
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Switch, {
								checked: !!f.custos_reembolsaveis[k],
								onCheckedChange: (v) => set("custos_reembolsaveis", {
									...f.custos_reembolsaveis,
									[k]: v
								})
							})]
						}, k))
					})]
				})
			]
		})
	});
}
//#endregion
export { Definicoes as component };
