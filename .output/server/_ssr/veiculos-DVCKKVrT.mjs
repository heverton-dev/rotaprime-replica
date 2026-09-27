import { i as __toESM } from "../_runtime.mjs";
import { t as supabase } from "./client-D_6z5-_k.mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { m as require_jsx_runtime } from "../_libs/@radix-ui/react-avatar+[...].mjs";
import { n as useAuth } from "./auth-BAl5ZbN2.mjs";
import { l as VEHICLE_ESTADOS } from "./domain-BgAOnWux.mjs";
import { a as CardTitle, i as CardHeader, n as CardContent, t as Card } from "./card-B8z9sJKX.mjs";
import { t as Button } from "./button-BLZ6ednA.mjs";
import { a as SelectValue, i as SelectTrigger, n as SelectContent, r as SelectItem, t as Select } from "./select-Dg1urBTx.mjs";
import { t as StatusBadge } from "./StatusBadge-DWsCmft0.mjs";
import { t as Input } from "./input-B8Q2ztVi.mjs";
import { t as Label } from "./label-Cb_EBg5p.mjs";
import { n as Modal } from "./Modal-BrTej_6K.mjs";
import { t as Textarea } from "./textarea-kko37XEX.mjs";
import { i as useQueryClient, n as useQuery, t as useMutation } from "../_libs/tanstack__react-query.mjs";
import { n as toast } from "../_libs/sonner.mjs";
import { t as AdminShell } from "./AdminShell-DEU_nQPk.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/veiculos-DVCKKVrT.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
function Veiculos() {
	const qc = useQueryClient();
	const { user } = useAuth();
	const [matricula, setMatricula] = (0, import_react.useState)("");
	const [modelo, setModelo] = (0, import_react.useState)("");
	const [km, setKm] = (0, import_react.useState)("0");
	const [aberto, setAberto] = (0, import_react.useState)(false);
	const veiculos = useQuery({
		queryKey: ["veiculos-lista"],
		queryFn: async () => {
			const { data, error } = await supabase.from("vehicles").select("id, matricula, modelo, estado, km, proxima_manutencao, estafeta_id").order("matricula");
			if (error) throw error;
			return data;
		}
	});
	const estafetas = useQuery({
		queryKey: ["perfis"],
		queryFn: async () => {
			const { data, error } = await supabase.from("profiles").select("id, nome").order("nome");
			if (error) throw error;
			return data;
		}
	});
	const manutencoes = useQuery({
		queryKey: ["manutencoes"],
		queryFn: async () => {
			const { data, error } = await supabase.from("maintenance_requests").select("id, vehicle_id, descricao, estado, created_at").order("created_at", { ascending: false });
			if (error) throw error;
			return data;
		}
	});
	const criar = useMutation({
		mutationFn: async () => {
			const { error } = await supabase.from("vehicles").insert({
				matricula,
				modelo,
				km: Number(km) || 0
			});
			if (error) throw error;
		},
		onSuccess: () => {
			toast.success("Carrinha registada.");
			setMatricula("");
			setModelo("");
			setKm("0");
			setAberto(false);
			qc.invalidateQueries({ queryKey: ["veiculos-lista"] });
		},
		onError: (e) => toast.error(e.message)
	});
	const atualizar = useMutation({
		mutationFn: async (v) => {
			const { error } = await supabase.from("vehicles").update(v.campos).eq("id", v.id);
			if (error) throw error;
		},
		onSuccess: () => void qc.invalidateQueries({ queryKey: ["veiculos-lista"] }),
		onError: (e) => toast.error(e.message)
	});
	const pedirManutencao = useMutation({
		mutationFn: async (v) => {
			const { error } = await supabase.from("maintenance_requests").insert({
				vehicle_id: v.vehicle_id,
				descricao: v.descricao,
				criado_por: user?.id ?? null
			});
			if (error) throw error;
			await supabase.from("vehicles").update({ estado: "manutencao" }).eq("id", v.vehicle_id);
		},
		onSuccess: () => {
			toast.success("Manutenção acionada.");
			qc.invalidateQueries({ queryKey: ["manutencoes"] });
			qc.invalidateQueries({ queryKey: ["veiculos-lista"] });
		},
		onError: (e) => toast.error(e.message)
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AdminShell, {
		titulo: "Carrinhas",
		descricao: "Frota, atribuição de veículos e acionamento de manutenção.",
		acoes: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
			onClick: () => setAberto(true),
			children: "Nova carrinha"
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Modal, {
			aberto,
			onAbertoChange: setAberto,
			variante: "painel",
			titulo: "Registar carrinha",
			rodape: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
				variant: "outline",
				onClick: () => setAberto(false),
				disabled: criar.isPending,
				children: "Cancelar"
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
				disabled: !matricula || criar.isPending,
				onClick: () => criar.mutate(),
				children: "Guardar"
			})] }),
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "space-y-3",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "space-y-1.5",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
							htmlFor: "mat",
							children: "Matrícula"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
							id: "mat",
							value: matricula,
							onChange: (e) => setMatricula(e.target.value.toUpperCase()),
							placeholder: "AA-00-BB"
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "space-y-1.5",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
							htmlFor: "mod",
							children: "Modelo"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
							id: "mod",
							value: modelo,
							onChange: (e) => setModelo(e.target.value)
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "space-y-1.5",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
							htmlFor: "km",
							children: "Quilómetros"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
							id: "km",
							type: "number",
							value: km,
							onChange: (e) => setKm(e.target.value)
						})]
					})
				]
			})
		})] }),
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "grid gap-4 md:grid-cols-2",
			children: (veiculos.data ?? []).map((v) => {
				const e = VEHICLE_ESTADOS[v.estado];
				const pedidos = (manutencoes.data ?? []).filter((m) => m.vehicle_id === v.id);
				return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardHeader, {
					className: "flex-row items-start justify-between gap-3",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardTitle, {
						className: "text-base",
						children: v.matricula
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-sm text-muted-foreground",
						children: v.modelo || "Sem modelo"
					})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(StatusBadge, {
						label: e?.label ?? v.estado,
						tone: e?.tone ?? "muted"
					})]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardContent, {
					className: "space-y-3 text-sm",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex justify-between",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "text-muted-foreground",
								children: "Quilómetros"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
								className: "numeric-data",
								children: [v.km.toLocaleString("pt-PT"), " km"]
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex justify-between",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "text-muted-foreground",
								children: "Próxima manutenção"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "numeric-data",
								children: v.proxima_manutencao ?? "—"
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "space-y-1.5",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, { children: "Estafeta atribuído" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Select, {
								value: v.estafeta_id ?? "nenhum",
								onValueChange: (val) => atualizar.mutate({
									id: v.id,
									campos: { estafeta_id: val === "nenhum" ? null : val }
								}),
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectTrigger, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectValue, {}) }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(SelectContent, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectItem, {
									value: "nenhum",
									children: "Sem atribuição"
								}), (estafetas.data ?? []).map((p) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectItem, {
									value: p.id,
									children: p.nome || "Sem nome"
								}, p.id))] })]
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "space-y-1.5",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, { children: "Estado" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Select, {
								value: v.estado,
								onValueChange: (val) => atualizar.mutate({
									id: v.id,
									campos: { estado: val }
								}),
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectTrigger, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectValue, {}) }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectContent, { children: Object.entries(VEHICLE_ESTADOS).map(([k, val]) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectItem, {
									value: k,
									children: val.label
								}, k)) })]
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ManutencaoForm, { onSubmit: (descricao) => pedirManutencao.mutate({
							vehicle_id: v.id,
							descricao
						}) }),
						pedidos.length > 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
							className: "space-y-1 border-t border-border pt-3 text-xs text-muted-foreground",
							children: pedidos.slice(0, 3).map((m) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
								className: "flex justify-between gap-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "truncate",
									children: m.descricao
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "shrink-0 font-semibold",
									children: m.estado
								})]
							}, m.id))
						}) : null
					]
				})] }, v.id);
			})
		})
	});
}
function ManutencaoForm({ onSubmit }) {
	const [texto, setTexto] = (0, import_react.useState)("");
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "space-y-2 border-t border-border pt-3",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, { children: "Acionar manutenção" }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Textarea, {
				rows: 2,
				value: texto,
				onChange: (e) => setTexto(e.target.value),
				placeholder: "Descreva a avaria ou revisão necessária"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
				variant: "secondary",
				size: "sm",
				disabled: !texto.trim(),
				onClick: () => {
					onSubmit(texto.trim());
					setTexto("");
				},
				children: "Abrir pedido"
			})
		]
	});
}
//#endregion
export { Veiculos as component };
