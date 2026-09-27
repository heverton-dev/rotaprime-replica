import { i as __toESM } from "../_runtime.mjs";
import { t as supabase } from "./client-D_6z5-_k.mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { m as require_jsx_runtime } from "../_libs/@radix-ui/react-avatar+[...].mjs";
import { d as distanciaM, f as euro, m as minutosEntre, o as ROUTE_ESTADOS, p as hora, s as STOP_ESTADOS, u as dataCurta } from "./domain-BgAOnWux.mjs";
import { a as CardTitle, i as CardHeader, n as CardContent, t as Card } from "./card-B8z9sJKX.mjs";
import { t as Button } from "./button-BLZ6ednA.mjs";
import { dt as ArrowLeft } from "../_libs/lucide-react.mjs";
import { a as SelectValue, i as SelectTrigger, n as SelectContent, r as SelectItem, t as Select } from "./select-Dg1urBTx.mjs";
import { n as corDoEstado } from "./tones-BHe6SI8D.mjs";
import { t as StatusBadge } from "./StatusBadge-DWsCmft0.mjs";
import { t as Label } from "./label-Cb_EBg5p.mjs";
import { n as Modal } from "./Modal-BrTej_6K.mjs";
import { g as Link } from "../_libs/@tanstack/react-router+[...].mjs";
import { i as useQueryClient, n as useQuery, t as useMutation } from "../_libs/tanstack__react-query.mjs";
import { n as toast } from "../_libs/sonner.mjs";
import { t as FleetMap } from "./FleetMap-BMRDKTtQ.mjs";
import { t as Checkbox } from "./checkbox-kt6FvQcE.mjs";
import { t as AdminShell } from "./AdminShell-DEU_nQPk.mjs";
import { t as Route } from "./rotas._id-C6PyphnU.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/rotas2._id-BpfyxNVb.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
function DetalheRota() {
	const { id } = Route.useParams();
	const qc = useQueryClient();
	const rota = useQuery({
		queryKey: ["rota", id],
		queryFn: async () => {
			const { data, error } = await supabase.from("delivery_routes").select("id, nome, data, estado, valor_por_parada, estafeta_id, vehicle_id").eq("id", id).single();
			if (error) throw error;
			return data;
		}
	});
	const paradas = useQuery({
		queryKey: ["paradas", id],
		queryFn: async () => {
			const { data, error } = await supabase.from("stops").select("*").eq("route_id", id).order("ordem");
			if (error) throw error;
			return data;
		}
	});
	const perfis = useQuery({
		queryKey: ["perfis"],
		queryFn: async () => {
			const { data, error } = await supabase.from("profiles").select("id, nome").order("nome");
			if (error) throw error;
			return data;
		}
	});
	const veiculos = useQuery({
		queryKey: ["veiculos"],
		queryFn: async () => {
			const { data, error } = await supabase.from("vehicles").select("id, matricula, estado");
			if (error) throw error;
			return data;
		}
	});
	const atualizarRota = useMutation({
		mutationFn: async (campos) => {
			const { error } = await supabase.from("delivery_routes").update(campos).eq("id", id);
			if (error) throw error;
		},
		onSuccess: () => {
			qc.invalidateQueries({ queryKey: ["rota", id] });
			qc.invalidateQueries({ queryKey: ["rotas-todas"] });
		},
		onError: (e) => toast.error(e.message)
	});
	const otimizar = useMutation({
		mutationFn: async () => {
			const lista = (paradas.data ?? []).filter((s) => s.lat != null && s.lng != null);
			if (lista.length < 3) throw new Error("A rota precisa de pelo menos três paradas localizadas.");
			const restantes = [...lista];
			const ordenadas = [restantes.shift()];
			while (restantes.length) {
				const atual = ordenadas[ordenadas.length - 1];
				let melhor = 0;
				let melhorDist = Infinity;
				restantes.forEach((cand, i) => {
					const d = distanciaM({
						lat: atual.lat,
						lng: atual.lng
					}, {
						lat: cand.lat,
						lng: cand.lng
					});
					if (d < melhorDist) {
						melhorDist = d;
						melhor = i;
					}
				});
				ordenadas.push(restantes.splice(melhor, 1)[0]);
			}
			const semCoords = (paradas.data ?? []).filter((s) => s.lat == null || s.lng == null);
			const finais = [...ordenadas, ...semCoords];
			for (let i = 0; i < finais.length; i++) {
				const { error } = await supabase.from("stops").update({ ordem: i + 1 }).eq("id", finais[i].id);
				if (error) throw error;
			}
		},
		onSuccess: () => {
			toast.success("Ordem otimizada por proximidade.");
			qc.invalidateQueries({ queryKey: ["paradas", id] });
		},
		onError: (e) => toast.error(e.message)
	});
	const lista = paradas.data ?? [];
	const concluidas = lista.filter((s) => s.estado === "concluida").length;
	const pontos = lista.filter((s) => s.lat != null && s.lng != null).map((s) => ({
		id: s.id,
		lat: s.lat,
		lng: s.lng,
		titulo: `#${s.ordem} ${s.cliente}`,
		subtitulo: s.morada,
		cor: corDoEstado(s.estado)
	}));
	const estadoRota = rota.data ? ROUTE_ESTADOS[rota.data.estado] : void 0;
	const [selecionadas, setSelecionadas] = (0, import_react.useState)([]);
	const [modalTransferir, setModalTransferir] = (0, import_react.useState)(false);
	const [rotaDestino, setRotaDestino] = (0, import_react.useState)("nenhum");
	const rotasAtivas = useQuery({
		queryKey: ["rotas-ativas", rota.data?.data],
		enabled: !!rota.data?.data,
		queryFn: async () => {
			const { data, error } = await supabase.from("delivery_routes").select("id, nome").eq("data", rota.data.data).neq("id", id).neq("estado", "concluida");
			if (error) throw error;
			return data;
		}
	});
	const transferir = useMutation({
		mutationFn: async () => {
			if (rotaDestino === "nenhum") throw new Error("Selecione a rota destino.");
			const { error } = await supabase.from("stops").update({ route_id: rotaDestino }).in("id", selecionadas);
			if (error) throw error;
		},
		onSuccess: () => {
			toast.success(`${selecionadas.length} paradas transferidas com sucesso.`);
			setSelecionadas([]);
			setModalTransferir(false);
			qc.invalidateQueries({ queryKey: ["paradas", id] });
		},
		onError: (e) => toast.error(e.message)
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(AdminShell, {
		titulo: rota.data?.nome ?? "Rota",
		descricao: rota.data ? `${dataCurta(rota.data.data)} · ${euro(Number(rota.data.valor_por_parada))} por parada · ${concluidas}/${lista.length} concluídas` : "A carregar…",
		acoes: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
			variant: "outline",
			asChild: true,
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
				to: "/rotas",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowLeft, { className: "size-4" }), " Rotas"]
			})
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
			onClick: () => otimizar.mutate(),
			disabled: otimizar.isPending,
			children: "Otimizar ordem"
		})] }),
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "grid gap-4 lg:grid-cols-3",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, {
					className: "lg:col-span-2",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardHeader, {
						className: "flex-row items-center justify-between",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardTitle, {
							className: "text-base",
							children: "Percurso"
						}), estadoRota ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(StatusBadge, {
							label: estadoRota.label,
							tone: estadoRota.tone
						}) : null]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardContent, { children: pontos.length ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(FleetMap, {
						pontos,
						ligar: true,
						altura: 360
					}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "py-10 text-center text-sm text-muted-foreground",
						children: "Nenhuma parada localizada no mapa."
					}) })]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardHeader, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardTitle, {
					className: "text-base",
					children: "Definições da rota"
				}) }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardContent, {
					className: "space-y-4",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "space-y-1.5",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, { children: "Estafeta" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Select, {
								value: rota.data?.estafeta_id ?? "nenhum",
								onValueChange: (v) => atualizarRota.mutate({ estafeta_id: v === "nenhum" ? null : v }),
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectTrigger, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectValue, {}) }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(SelectContent, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectItem, {
									value: "nenhum",
									children: "Sem atribuição"
								}), (perfis.data ?? []).map((p) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectItem, {
									value: p.id,
									children: p.nome || "Sem nome"
								}, p.id))] })]
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "space-y-1.5",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, { children: "Carrinha" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Select, {
								value: rota.data?.vehicle_id ?? "nenhum",
								onValueChange: (v) => atualizarRota.mutate({ vehicle_id: v === "nenhum" ? null : v }),
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectTrigger, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectValue, {}) }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(SelectContent, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectItem, {
									value: "nenhum",
									children: "Sem atribuição"
								}), (veiculos.data ?? []).map((v) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectItem, {
									value: v.id,
									children: v.matricula
								}, v.id))] })]
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "space-y-1.5",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, { children: "Estado" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Select, {
								value: rota.data?.estado ?? "planeada",
								onValueChange: (v) => atualizarRota.mutate({ estado: v }),
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectTrigger, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectValue, {}) }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectContent, { children: Object.entries(ROUTE_ESTADOS).map(([k, val]) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectItem, {
									value: k,
									children: val.label
								}, k)) })]
							})]
						})
					]
				})] })]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, {
				className: "mt-4",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardHeader, {
					className: "flex flex-row items-center justify-between",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardTitle, {
						className: "text-base",
						children: "Auditoria das paradas"
					}), selecionadas.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
						variant: "secondary",
						size: "sm",
						onClick: () => setModalTransferir(true),
						children: [
							"Transferir (",
							selecionadas.length,
							")"
						]
					})]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardContent, {
					className: "divide-y divide-border p-0",
					children: [lista.map((s) => {
						const e = STOP_ESTADOS[s.estado];
						const permanencia = minutosEntre(s.iniciada_em, s.concluida_em);
						const excedeu = permanencia != null && permanencia > 12;
						return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-start gap-3 px-4 py-4",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "pt-1",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Checkbox, {
										checked: selecionadas.includes(s.id),
										onCheckedChange: (c) => setSelecionadas((curr) => c ? [...curr, s.id] : curr.filter((x) => x !== s.id))
									})
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "min-w-0 flex-1",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
											className: "text-sm font-semibold",
											children: [
												"#",
												s.ordem,
												" ",
												s.cliente,
												" ",
												/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
													className: "font-normal text-muted-foreground",
													children: [
														"· ",
														s.tipo === "recolha" ? "Recolha" : "Entrega",
														" · ",
														s.objetos,
														" objeto(s)"
													]
												})
											]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
											className: "text-xs text-muted-foreground",
											children: [
												s.morada,
												" ",
												s.codigo_postal ? `· ${s.codigo_postal}` : ""
											]
										}),
										s.motivo_insucesso ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
											className: "mt-1 text-xs text-destructive",
											children: ["Insucesso: ", s.motivo_insucesso]
										}) : null,
										s.assinatura_nome ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
											className: "mt-1 text-xs text-muted-foreground",
											children: [
												"Comprovativo assinado por ",
												s.assinatura_nome,
												s.prova_em ? ` · ${new Date(s.prova_em).toLocaleString("pt-PT")}` : "",
												s.prova_lat != null && s.prova_lng != null ? ` · ${s.prova_lat.toFixed(5)}, ${s.prova_lng.toFixed(5)}` : ""
											]
										}) : null,
										s.foto_url || s.assinatura_img ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "mt-2 flex gap-2",
											children: [s.foto_url ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
												href: s.foto_url,
												target: "_blank",
												rel: "noreferrer",
												children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
													src: s.foto_url,
													alt: "Fotografia do comprovativo",
													className: "h-16 w-16 rounded border border-border object-cover"
												})
											}) : null, s.assinatura_img ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
												src: s.assinatura_img,
												alt: "Assinatura do destinatário",
												className: "h-16 w-32 rounded border border-border bg-card object-contain"
											}) : null]
										}) : null
									]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex shrink-0 items-center gap-3 text-xs",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
											className: "text-muted-foreground",
											children: [
												hora(s.iniciada_em),
												" → ",
												hora(s.concluida_em)
											]
										}),
										permanencia != null ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(StatusBadge, {
											label: `${permanencia} min`,
											tone: excedeu ? "warning" : "muted"
										}) : null,
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(StatusBadge, {
											label: e?.label ?? s.estado,
											tone: e?.tone ?? "muted"
										})
									]
								})
							]
						}, s.id);
					}), lista.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "p-6 text-sm text-muted-foreground",
						children: "Esta rota não tem paradas."
					}) : null]
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Modal, {
				aberto: modalTransferir,
				onAbertoChange: setModalTransferir,
				titulo: `Transferir ${selecionadas.length} parada(s)`,
				descricao: "As paradas selecionadas serão movidas para a rota escolhida abaixo.",
				rodape: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
					variant: "outline",
					onClick: () => setModalTransferir(false),
					children: "Cancelar"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
					disabled: rotaDestino === "nenhum" || transferir.isPending,
					onClick: () => transferir.mutate(),
					children: transferir.isPending ? "A transferir..." : "Confirmar Transferência"
				})] }),
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "space-y-1.5",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, { children: "Rota Destino" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Select, {
						value: rotaDestino,
						onValueChange: setRotaDestino,
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectTrigger, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectValue, { placeholder: "Selecione a Rota" }) }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(SelectContent, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectItem, {
							value: "nenhum",
							children: "Nenhuma selecionada"
						}), (rotasAtivas.data ?? []).map((r) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectItem, {
							value: r.id,
							children: r.nome
						}, r.id))] })]
					})]
				})
			})
		]
	});
}
//#endregion
export { DetalheRota as component };
