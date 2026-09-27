import { i as __toESM } from "../_runtime.mjs";
import { t as supabase } from "./client-D_6z5-_k.mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { m as require_jsx_runtime } from "../_libs/@radix-ui/react-avatar+[...].mjs";
import { s as STOP_ESTADOS } from "./domain-BgAOnWux.mjs";
import { t as cn } from "./utils-C_uf36nf.mjs";
import { a as CardTitle, i as CardHeader, n as CardContent, t as Card } from "./card-B8z9sJKX.mjs";
import { t as Button } from "./button-BLZ6ednA.mjs";
import { T as Plus, b as Route, m as Siren, x as RefreshCw } from "../_libs/lucide-react.mjs";
import { n as corDoEstado, t as MAP_COLORS } from "./tones-BHe6SI8D.mjs";
import { t as StatusBadge } from "./StatusBadge-DWsCmft0.mjs";
import { t as KpiStrip } from "./KpiStrip-Bn7TilFI.mjs";
import { n as Modal } from "./Modal-BrTej_6K.mjs";
import { g as Link } from "../_libs/@tanstack/react-router+[...].mjs";
import { i as useQueryClient, n as useQuery } from "../_libs/tanstack__react-query.mjs";
import { t as DataField } from "./DataField-C1jvMLHr.mjs";
import { t as FleetMap } from "./FleetMap-BMRDKTtQ.mjs";
import { t as AdminShell } from "./AdminShell-DEU_nQPk.mjs";
import { n as AvatarFallback, r as AvatarImage, t as Avatar } from "./avatar-gunzrkKA.mjs";
import { n as Root, t as Indicator } from "../_libs/radix-ui__react-progress.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/mapa-N8JdFJQT.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var Progress = import_react.forwardRef(({ className, value, ...props }, ref) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Root, {
	ref,
	className: cn("relative h-2 w-full overflow-hidden rounded-full bg-primary/20", className),
	...props,
	children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Indicator, {
		className: "h-full w-full flex-1 bg-primary transition-all",
		style: { transform: `translateX(-${100 - (value || 0)}%)` }
	})
}));
Progress.displayName = Root.displayName;
var COR_ESTAFETA = MAP_COLORS.estafeta;
function MapaAoVivo() {
	const qc = useQueryClient();
	const [estafetaSelecionado, setEstafetaSelecionado] = (0, import_react.useState)(null);
	const [alertaAviso, setAlertaAviso] = (0, import_react.useState)(null);
	const hoje = (/* @__PURE__ */ new Date()).toISOString().slice(0, 10);
	const dados = useQuery({
		queryKey: ["mapa-vivo", hoje],
		refetchInterval: 6e4,
		queryFn: async () => {
			const [rotas, locs, perfis, alertas] = await Promise.all([
				supabase.from("delivery_routes").select("id, nome, estafeta_id, estado").eq("data", hoje),
				supabase.from("courier_locations").select("*"),
				supabase.from("profiles").select("id, nome, telefone, carta_conducao, base, ativo, avatar_url"),
				supabase.from("courier_alerts").select("*").eq("estado", "aberto").order("created_at", { ascending: false })
			]);
			if (rotas.error) throw rotas.error;
			const ids = (rotas.data ?? []).map((r) => r.id);
			const stops = ids.length ? await supabase.from("stops").select("id, route_id, ordem, cliente, morada, estado, lat, lng").in("route_id", ids) : {
				data: [],
				error: null
			};
			if (stops.error) throw stops.error;
			return {
				rotas: rotas.data ?? [],
				locs: locs.data ?? [],
				perfis: perfis.data ?? [],
				stops: stops.data ?? [],
				alertas: alertas.data ?? []
			};
		}
	});
	(0, import_react.useEffect)(() => {
		const canal = supabase.channel("mapa-vivo").on("postgres_changes", {
			event: "*",
			schema: "public",
			table: "courier_locations"
		}, () => void qc.invalidateQueries({ queryKey: ["mapa-vivo"] })).on("postgres_changes", {
			event: "*",
			schema: "public",
			table: "stops"
		}, () => void qc.invalidateQueries({ queryKey: ["mapa-vivo"] })).on("postgres_changes", {
			event: "INSERT",
			schema: "public",
			table: "courier_alerts"
		}, (payload) => {
			setAlertaAviso(payload.new.id);
			qc.invalidateQueries({ queryKey: ["mapa-vivo"] });
		}).on("postgres_changes", {
			event: "UPDATE",
			schema: "public",
			table: "courier_alerts"
		}, () => void qc.invalidateQueries({ queryKey: ["mapa-vivo"] })).on("postgres_changes", {
			event: "*",
			schema: "public",
			table: "delivery_routes"
		}, () => void qc.invalidateQueries({ queryKey: ["mapa-vivo"] })).subscribe();
		return () => {
			supabase.removeChannel(canal);
		};
	}, [qc]);
	const d = dados.data;
	const nomeDe = (id) => d?.perfis.find((p) => p.id === id)?.nome || "Estafeta";
	const iniciaisDe = (nome) => nome.split(/\s+/).slice(0, 2).map((parte) => parte[0]).join("").toUpperCase();
	const emAlerta = new Set((d?.alertas ?? []).map((a) => a.user_id));
	const alertaAtual = (d?.alertas ?? []).find((a) => a.id === alertaAviso);
	const alertaAberto = alertaAviso ? alertaAtual : void 0;
	const [aResolver, setAResolver] = (0, import_react.useState)(false);
	async function resolverAlerta(id) {
		setAResolver(true);
		const { data: u } = await supabase.auth.getUser();
		await supabase.from("courier_alerts").update({
			estado: "resolvido",
			resolvido_em: (/* @__PURE__ */ new Date()).toISOString(),
			resolvido_por: u.user?.id ?? null
		}).eq("id", id);
		setAResolver(false);
		setAlertaAviso(null);
		qc.invalidateQueries({ queryKey: ["mapa-vivo"] });
	}
	const locsComAlerta = [...d?.locs ?? []];
	for (const a of d?.alertas ?? []) if (!locsComAlerta.some((l) => l.user_id === a.user_id) && a.lat != null && a.lng != null) locsComAlerta.push({
		user_id: a.user_id,
		lat: a.lat,
		lng: a.lng,
		precisao: null,
		updated_at: a.created_at
	});
	const pontos = [...(d?.stops ?? []).filter((s) => s.lat != null && s.lng != null).map((s) => ({
		id: s.id,
		lat: s.lat,
		lng: s.lng,
		titulo: `#${s.ordem} ${s.cliente}`,
		subtitulo: `${s.morada} · ${STOP_ESTADOS[s.estado]?.label ?? s.estado}`,
		cor: corDoEstado(s.estado)
	})), ...locsComAlerta.map((l) => ({
		id: `loc-${l.user_id}`,
		lat: l.lat,
		lng: l.lng,
		titulo: nomeDe(l.user_id),
		subtitulo: `Atualizado às ${new Date(l.updated_at).toLocaleTimeString("pt-PT")}`,
		cor: COR_ESTAFETA,
		tipo: "estafeta",
		fotoUrl: d?.perfis.find((p) => p.id === l.user_id)?.avatar_url,
		iniciais: iniciaisDe(nomeDe(l.user_id)),
		alerta: emAlerta.has(l.user_id),
		onClick: () => setEstafetaSelecionado(l.user_id)
	}))];
	const perfilSelecionado = d?.perfis.find((p) => p.id === estafetaSelecionado);
	const localizacaoSelecionada = d?.locs.find((l) => l.user_id === estafetaSelecionado);
	const rotaSelecionada = d?.rotas.find((r) => r.estafeta_id === estafetaSelecionado);
	const paradasSelecionadas = (d?.stops ?? []).filter((s) => s.route_id === rotaSelecionada?.id).sort((a, b) => a.ordem - b.ordem);
	const concluidas = paradasSelecionadas.filter((s) => s.estado === "concluida" || s.estado === "entregue").length;
	const progresso = paradasSelecionadas.length ? Math.round(concluidas / paradasSelecionadas.length * 100) : 0;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(AdminShell, {
		titulo: "Mapa ao vivo",
		descricao: "Posição dos estafetas e estado das entregas de hoje, atualizado em tempo real.",
		acoes: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "flex items-center gap-2",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
				variant: "outline",
				size: "sm",
				onClick: () => void qc.invalidateQueries({ queryKey: ["mapa-tempo-real"] }),
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(RefreshCw, { className: "mr-1.5 size-4" }), " Atualizar"]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
				asChild: true,
				size: "sm",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
					to: "/rotas",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Plus, { className: "mr-1.5 size-4" }), " Nova rota"]
				})
			})]
		}),
		children: [
			(d?.alertas?.length ?? 0) > 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				role: "alert",
				className: "mb-4 space-y-2",
				children: (d?.alertas ?? []).map((a) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex flex-wrap items-center gap-3 rounded-lg border border-destructive bg-destructive/10 p-3 text-sm",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Siren, { className: "size-5 text-destructive" }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
							className: "flex-1 font-semibold",
							children: [
								nomeDe(a.user_id),
								" emitiu um alerta às",
								" ",
								new Date(a.created_at).toLocaleTimeString("pt-PT")
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							size: "sm",
							variant: "outline",
							onClick: () => setEstafetaSelecionado(a.user_id),
							children: "Ver estafeta"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							size: "sm",
							variant: "destructive",
							disabled: aResolver,
							onClick: () => void resolverAlerta(a.id),
							children: "Marcar como resolvido"
						})
					]
				}, a.id))
			}) : null,
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Modal, {
				aberto: Boolean(alertaAberto),
				onAbertoChange: (o) => !o && setAlertaAviso(null),
				variante: "centro",
				className: "border-destructive",
				icone: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "flex size-9 items-center justify-center rounded-full bg-destructive/12 text-destructive",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Siren, { className: "size-5" })
				}),
				titulo: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "text-destructive",
					children: "Alerta de estafeta"
				}),
				descricao: alertaAberto ? `${nomeDe(alertaAberto.user_id)} acionou um alerta às ${new Date(alertaAberto.created_at).toLocaleTimeString("pt-PT")}.` : void 0,
				rodape: alertaAberto ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
					variant: "outline",
					onClick: () => {
						setEstafetaSelecionado(alertaAberto.user_id);
						setAlertaAviso(null);
					},
					children: "Ver estafeta"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
					variant: "destructive",
					disabled: aResolver,
					onClick: () => void resolverAlerta(alertaAberto.id),
					children: "Marcar como resolvido"
				})] }) : void 0,
				children: alertaAberto ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-sm",
					children: alertaAberto.lat != null && alertaAberto.lng != null ? `Localização: ${alertaAberto.lat.toFixed(5)}, ${alertaAberto.lng.toFixed(5)}` : "Sem localização disponível no momento do alerta."
				}) : null
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "grid gap-6 lg:grid-cols-[1fr_320px]",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(FleetMap, {
					pontos,
					altura: 560
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardHeader, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardTitle, {
					className: "text-base",
					children: "Estafetas em rota"
				}) }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardContent, {
					className: "space-y-4",
					children: [
						(d?.rotas ?? []).length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-sm text-muted-foreground",
							children: "Sem rotas para hoje."
						}) : null,
						(d?.rotas ?? []).map((r) => {
							const s = d.stops.filter((x) => x.route_id === r.id);
							const feitas = s.filter((x) => x.estado !== "pendente" && x.estado !== "em_curso").length;
							const loc = d.locs.find((l) => l.user_id === r.estafeta_id);
							const minutos = loc ? Math.round((Date.now() - new Date(loc.updated_at).getTime()) / 6e4) : null;
							const perfil = d.perfis.find((p) => p.id === r.estafeta_id);
							const nome = nomeDe(r.estafeta_id);
							return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex gap-3 border-b border-border pb-4 last:border-0",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Avatar, {
									className: "h-10 w-10 shrink-0 border border-border",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AvatarImage, {
										src: perfil?.avatar_url ?? void 0,
										alt: nome
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AvatarFallback, { children: iniciaisDe(nome) })]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "min-w-0 flex-1 space-y-1",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
											type: "button",
											variant: "link",
											className: "h-auto max-w-full justify-start overflow-hidden p-0 text-left text-sm font-semibold",
											onClick: () => r.estafeta_id && setEstafetaSelecionado(r.estafeta_id),
											children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "truncate",
												children: nome
											})
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "truncate text-xs text-muted-foreground",
											children: r.nome
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "flex flex-wrap items-center gap-2",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(StatusBadge, {
												label: `${feitas}/${s.length} paradas`,
												tone: "info"
											}), minutos == null ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(StatusBadge, {
												label: "Sem sinal",
												tone: "muted"
											}) : minutos <= 5 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(StatusBadge, {
												label: "Ao vivo",
												tone: "success"
											}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(StatusBadge, {
												label: `Há ${minutos} min`,
												tone: "warning"
											})]
										})
									]
								})]
							}, r.id);
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-xs text-muted-foreground",
							children: "Fotografia no mapa = estafeta; cores = estado da parada."
						})
					]
				})] })]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Modal, {
				aberto: Boolean(estafetaSelecionado),
				onAbertoChange: (aberto) => !aberto && setEstafetaSelecionado(null),
				variante: "painel",
				largura: "lg",
				icone: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Avatar, {
					className: "h-12 w-12 border border-border",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AvatarImage, {
						src: perfilSelecionado?.avatar_url ?? void 0,
						alt: perfilSelecionado?.nome ?? "Estafeta"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AvatarFallback, { children: iniciaisDe(perfilSelecionado?.nome || "Estafeta") })]
				}),
				titulo: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "block truncate",
					children: perfilSelecionado?.nome || "Estafeta"
				}),
				descricao: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
					className: "flex items-center gap-1",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
						className: "relative flex h-2 w-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "absolute inline-flex h-full w-full animate-ping rounded-full bg-success opacity-75" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "relative inline-flex h-2 w-2 rounded-full bg-success" })]
					}), "Atualização em tempo real"]
				}),
				children: rotaSelecionada ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "space-y-5",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "grid gap-x-6 gap-y-3 rounded-md border border-border p-4 text-sm sm:grid-cols-2",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DataField, {
									label: "Telefone",
									valor: perfilSelecionado?.telefone || "Não indicado"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DataField, {
									label: "Carta de condução",
									valor: perfilSelecionado?.carta_conducao || "Não indicada"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DataField, {
									label: "Base operacional",
									valor: perfilSelecionado?.base || "Não indicada"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DataField, {
									label: "Estado do cadastro",
									valor: perfilSelecionado?.ativo ? "Ativo" : "Inativo"
								})
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "space-y-3",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
									className: "flex min-w-0 items-center gap-2 text-sm",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Route, { className: "size-4 shrink-0 text-muted-foreground" }),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "text-muted-foreground",
											children: "Rota"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "truncate font-semibold",
											children: rotaSelecionada.nome
										})
									]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(KpiStrip, {
									compacto: true,
									ariaLabel: "Progresso do estafeta",
									itens: [
										{
											label: "Paradas concluídas",
											valor: `${concluidas}/${paradasSelecionadas.length}`
										},
										{
											label: "Progresso",
											valor: `${progresso}%`
										},
										{
											label: "Último sinal",
											valor: localizacaoSelecionada ? new Date(localizacaoSelecionada.updated_at).toLocaleTimeString("pt-PT", {
												hour: "2-digit",
												minute: "2-digit",
												second: "2-digit"
											}) : "Sem sinal"
										}
									]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Progress, {
									value: progresso,
									"aria-label": "Progresso da rota"
								})
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "space-y-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
								className: "text-sm font-semibold",
								children: "Paradas de hoje"
							}), paradasSelecionadas.map((parada) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-start gap-3 rounded-md border border-border p-3",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-secondary text-xs font-bold text-secondary-foreground numeric-data",
										children: parada.ordem
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "min-w-0 flex-1",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "truncate text-sm font-medium",
											children: parada.cliente
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "truncate text-xs text-muted-foreground",
											children: parada.morada
										})]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(StatusBadge, {
										label: STOP_ESTADOS[parada.estado]?.label ?? parada.estado,
										tone: parada.estado === "concluida" || parada.estado === "entregue" ? "success" : parada.estado === "insucesso" ? "destructive" : parada.estado === "em_curso" ? "info" : "muted"
									})
								]
							}, parada.id))]
						})
					]
				}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "py-8 text-center text-sm text-muted-foreground",
					children: "Este estafeta não tem rota atribuída para hoje."
				})
			})
		]
	});
}
//#endregion
export { MapaAoVivo as component };
