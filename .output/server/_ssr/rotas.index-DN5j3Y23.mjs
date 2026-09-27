import { i as __toESM } from "../_runtime.mjs";
import { t as supabase } from "./client-eCxTYpAP.mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { m as require_jsx_runtime } from "../_libs/@radix-ui/react-avatar+[...].mjs";
import { f as euro, o as ROUTE_ESTADOS, u as dataCurta } from "./domain-BgAOnWux.mjs";
import { n as CardContent, t as Card } from "./card-B8z9sJKX.mjs";
import { t as Button } from "./button-BLZ6ednA.mjs";
import { a as SelectValue, i as SelectTrigger, n as SelectContent, r as SelectItem, t as Select } from "./select-Dg1urBTx.mjs";
import { t as StatusBadge } from "./StatusBadge-DWsCmft0.mjs";
import { t as Input } from "./input-B8Q2ztVi.mjs";
import { t as Label } from "./label-Cb_EBg5p.mjs";
import { n as Modal } from "./Modal-BrTej_6K.mjs";
import { t as Textarea } from "./textarea-kko37XEX.mjs";
import { g as Link } from "../_libs/@tanstack/react-router+[...].mjs";
import { i as useQueryClient, n as useQuery, t as useMutation } from "../_libs/tanstack__react-query.mjs";
import { n as toast } from "../_libs/sonner.mjs";
import { t as geocodificar } from "./geocode-Q0ebrla9.mjs";
import { n as CampoData } from "./CampoData-BHpj5GwD.mjs";
import { t as AdminShell } from "./AdminShell-BUWMu3uX.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/rotas.index-DN5j3Y23.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
function Rotas() {
	const qc = useQueryClient();
	const [aberto, setAberto] = (0, import_react.useState)(false);
	const [nome, setNome] = (0, import_react.useState)("");
	const [data, setData] = (0, import_react.useState)((/* @__PURE__ */ new Date()).toISOString().slice(0, 10));
	const [valor, setValor] = (0, import_react.useState)("0.85");
	const [estafeta, setEstafeta] = (0, import_react.useState)("nenhum");
	const [veiculo, setVeiculo] = (0, import_react.useState)("nenhum");
	const [moradas, setMoradas] = (0, import_react.useState)("");
	const rotas = useQuery({
		queryKey: ["rotas-todas"],
		queryFn: async () => {
			const { data: d, error } = await supabase.from("delivery_routes").select("id, nome, data, estado, valor_por_parada, estafeta_id, vehicle_id").order("data", { ascending: false });
			if (error) throw error;
			return d;
		}
	});
	const contagens = useQuery({
		queryKey: ["contagem-paradas"],
		queryFn: async () => {
			const { data: d, error } = await supabase.from("stops").select("route_id, estado");
			if (error) throw error;
			return d;
		}
	});
	const perfis = useQuery({
		queryKey: ["perfis"],
		queryFn: async () => {
			const { data: d, error } = await supabase.from("profiles").select("id, nome").order("nome");
			if (error) throw error;
			return d;
		}
	});
	const veiculos = useQuery({
		queryKey: ["veiculos"],
		queryFn: async () => {
			const { data: d, error } = await supabase.from("vehicles").select("id, matricula, estado");
			if (error) throw error;
			return d;
		}
	});
	const criar = useMutation({
		mutationFn: async () => {
			const { data: rota, error } = await supabase.from("delivery_routes").insert({
				nome,
				data,
				valor_por_parada: Number(valor) || 0,
				estafeta_id: estafeta === "nenhum" ? null : estafeta,
				vehicle_id: veiculo === "nenhum" ? null : veiculo
			}).select("id").single();
			if (error) throw error;
			const linhas = moradas.split("\n").map((l) => l.trim()).filter(Boolean);
			let ordem = 1;
			for (const linha of linhas) {
				const [cliente = "", morada = "", codigo_postal = ""] = linha.split("|").map((p) => p.trim());
				const coords = morada ? await geocodificar(`${morada} ${codigo_postal} Portugal`) : null;
				const { error: err2 } = await supabase.from("stops").insert({
					route_id: rota.id,
					ordem: ordem++,
					cliente: cliente || "Destinatário",
					morada: morada || cliente,
					codigo_postal: codigo_postal || null,
					lat: coords?.lat ?? null,
					lng: coords?.lng ?? null
				});
				if (err2) throw err2;
			}
			return rota.id;
		},
		onSuccess: () => {
			toast.success("Rota criada.");
			setAberto(false);
			setNome("");
			setMoradas("");
			qc.invalidateQueries({ queryKey: ["rotas-todas"] });
			qc.invalidateQueries({ queryKey: ["contagem-paradas"] });
		},
		onError: (e) => toast.error(e.message)
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AdminShell, {
		titulo: "Rotas",
		descricao: "Criação da rota do dia, atribuição de estafeta e carrinha, e acompanhamento.",
		acoes: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
			onClick: () => setAberto(true),
			children: "Nova rota"
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Modal, {
			aberto,
			onAbertoChange: setAberto,
			variante: "painel",
			largura: "lg",
			titulo: "Criar rota",
			descricao: "As moradas são localizadas automaticamente no mapa a partir do código postal.",
			rodape: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
				variant: "outline",
				onClick: () => setAberto(false),
				disabled: criar.isPending,
				children: "Cancelar"
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
				disabled: !nome || criar.isPending,
				onClick: () => criar.mutate(),
				children: criar.isPending ? "A criar e localizar moradas…" : "Criar rota"
			})] }),
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "space-y-3",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "space-y-1.5",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
							htmlFor: "nome",
							children: "Nome da rota"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
							id: "nome",
							value: nome,
							onChange: (e) => setNome(e.target.value),
							placeholder: "Lisboa Centro - Manhã"
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "grid gap-3 sm:grid-cols-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "space-y-1.5",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
								htmlFor: "data",
								children: "Data"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CampoData, {
								id: "data",
								valor: data,
								onChange: setData
							})]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "space-y-1.5",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
								htmlFor: "valor",
								children: "Valor por parada (€)"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
								id: "valor",
								type: "number",
								step: "0.05",
								value: valor,
								onChange: (e) => setValor(e.target.value)
							})]
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "grid gap-3 sm:grid-cols-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "space-y-1.5",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, { children: "Estafeta" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Select, {
								value: estafeta,
								onValueChange: setEstafeta,
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectTrigger, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectValue, {}) }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(SelectContent, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectItem, {
									value: "nenhum",
									children: "Sem atribuição"
								}), (perfis.data ?? []).map((p) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectItem, {
									value: p.id,
									children: p.nome || "Sem nome"
								}, p.id))] })]
							})]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "space-y-1.5",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, { children: "Carrinha" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Select, {
								value: veiculo,
								onValueChange: setVeiculo,
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectTrigger, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectValue, {}) }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(SelectContent, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectItem, {
									value: "nenhum",
									children: "Sem atribuição"
								}), (veiculos.data ?? []).map((v) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectItem, {
									value: v.id,
									children: v.matricula
								}, v.id))] })]
							})]
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "space-y-1.5",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
								htmlFor: "moradas",
								children: "Paradas (uma por linha)"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Textarea, {
								id: "moradas",
								rows: 6,
								value: moradas,
								onChange: (e) => setMoradas(e.target.value),
								placeholder: "Ana Marques | Rua Augusta 24, Lisboa | 1100-048"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-xs text-muted-foreground",
								children: "Formato: nome do cliente | morada | código postal"
							})
						]
					})
				]
			})
		})] }),
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Card, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardContent, {
			className: "divide-y divide-border p-0",
			children: (rotas.data ?? []).length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "p-6 text-sm text-muted-foreground",
				children: "Ainda não há rotas registadas."
			}) : (rotas.data ?? []).map((r) => {
				const paradas = (contagens.data ?? []).filter((s) => s.route_id === r.id);
				const feitas = paradas.filter((s) => s.estado === "concluida").length;
				const e = ROUTE_ESTADOS[r.estado];
				return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
					to: "/rotas/$id",
					params: { id: r.id },
					className: "flex flex-wrap items-center justify-between gap-3 px-4 py-4 transition-colors hover:bg-accent",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "min-w-0",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "truncate text-sm font-semibold",
							children: r.nome
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "text-xs text-muted-foreground",
							children: [
								dataCurta(r.data),
								" · ",
								euro(Number(r.valor_por_parada)),
								" por parada"
							]
						})]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center gap-3 text-sm",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
							className: "numeric-data",
							children: [
								feitas,
								"/",
								paradas.length
							]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(StatusBadge, {
							label: e?.label ?? r.estado,
							tone: e?.tone ?? "muted"
						})]
					})]
				}, r.id);
			})
		}) })
	});
}
//#endregion
export { Rotas as component };
