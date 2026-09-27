import { i as __toESM } from "../_runtime.mjs";
import { t as supabase } from "./client-D_6z5-_k.mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { m as require_jsx_runtime } from "../_libs/@radix-ui/react-avatar+[...].mjs";
import { n as CardContent, t as Card } from "./card-B8z9sJKX.mjs";
import { t as EmptyState } from "./Section-BYEJiJGQ.mjs";
import { t as Button } from "./button-BLZ6ednA.mjs";
import { F as MapPinned, O as Pencil, R as LoaderCircle, T as Plus, a as Undo2, c as Trash2 } from "../_libs/lucide-react.mjs";
import { a as SelectValue, i as SelectTrigger, n as SelectContent, r as SelectItem, t as Select } from "./select-Dg1urBTx.mjs";
import { t as StatusBadge } from "./StatusBadge-DWsCmft0.mjs";
import { t as Input } from "./input-B8Q2ztVi.mjs";
import { t as FormField } from "./FormField-C2_kT4CA.mjs";
import { n as Modal, t as ConfirmDialog } from "./Modal-BrTej_6K.mjs";
import { t as Textarea } from "./textarea-kko37XEX.mjs";
import { i as useQueryClient, n as useQuery, t as useMutation } from "../_libs/tanstack__react-query.mjs";
import { n as toast } from "../_libs/sonner.mjs";
import { a as Polygon, c as CircleMarker, l as useMapEvents, n as TileLayer, s as MapContainer, t as Tooltip } from "../_libs/react-leaflet.mjs";
import { t as AdminShell } from "./AdminShell-DEU_nQPk.mjs";
import { t as Switch } from "./switch-Cn1w-cIH.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/zonas-IArcSQg0.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
function Cliques({ onClique }) {
	useMapEvents({ click: (e) => onClique([e.latlng.lat, e.latlng.lng]) });
	return null;
}
/** Mapa de zonas: mostra polígonos e, em modo de edição, acrescenta vértices com um clique. */
function ZonaMapa({ zonas, edicao, altura = 420 }) {
	const centro = edicao?.vertices[0] ?? zonas.find((z) => z.poligono.length)?.poligono[0] ?? [38.7223, -9.1393];
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "relative isolate z-0 overflow-hidden rounded-lg border border-border",
		style: { height: altura },
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(MapContainer, {
			center: centro,
			zoom: 12,
			scrollWheelZoom: true,
			style: {
				height: "100%",
				width: "100%"
			},
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TileLayer, {
					attribution: "© <a href=\"https://www.openstreetmap.org/copyright\">OpenStreetMap</a>",
					url: "https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
				}),
				zonas.map((z) => z.poligono.length > 2 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Polygon, {
					positions: z.poligono,
					pathOptions: {
						color: z.cor,
						fillColor: z.cor,
						fillOpacity: z.destacada ? .35 : .15,
						weight: z.destacada ? 3 : 2
					},
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Tooltip, {
						sticky: true,
						children: z.nome
					})
				}, z.id) : null),
				edicao ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Cliques, { onClique: (v) => edicao.onChange([...edicao.vertices, v]) }),
					edicao.vertices.length > 1 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Polygon, {
						positions: edicao.vertices,
						pathOptions: {
							color: edicao.cor,
							fillColor: edicao.cor,
							fillOpacity: .3,
							dashArray: "6 4"
						}
					}) : null,
					edicao.vertices.map((v, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleMarker, {
						center: v,
						radius: 6,
						pathOptions: {
							color: edicao.cor,
							fillColor: edicao.cor,
							fillOpacity: 1
						},
						eventHandlers: { click: (e) => {
							e.originalEvent.stopPropagation();
							edicao.onChange(edicao.vertices.filter((_, j) => j !== i));
						} },
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Tooltip, { children: [
							"Vértice ",
							i + 1,
							" — clique para remover"
						] })
					}, i))
				] }) : null
			]
		})
	});
}
var CORES = [
	"#c8102e",
	"#1f3f66",
	"#2f7d4f",
	"#b8860b",
	"#6b4c9a",
	"#0f7c8c"
];
var NENHUM = "__nenhum";
var vazio = () => ({
	nome: "",
	descricao: "",
	cor: CORES[0],
	codigos_postais: [],
	cps: "",
	poligono: [],
	vehicle_id: null,
	estafeta_id: null,
	atribuicao: "fixa",
	ativa: true
});
function Zonas() {
	const qc = useQueryClient();
	const [rascunho, setRascunho] = (0, import_react.useState)(null);
	const [apagar, setApagar] = (0, import_react.useState)(null);
	const [destaque, setDestaque] = (0, import_react.useState)(null);
	const zonas = useQuery({
		queryKey: ["zonas"],
		queryFn: async () => {
			const { data, error } = await supabase.from("zones").select("*").order("nome");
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
	const carrinhas = useQuery({
		queryKey: ["veiculos-opcoes"],
		queryFn: async () => {
			const { data, error } = await supabase.from("vehicles").select("id, matricula, modelo").order("matricula");
			if (error) throw error;
			return data;
		}
	});
	const guardar = useMutation({
		mutationFn: async (r) => {
			const pts = r.poligono;
			const centro = pts.length ? {
				centro_lat: pts.reduce((s, p) => s + p[0], 0) / pts.length,
				centro_lng: pts.reduce((s, p) => s + p[1], 0) / pts.length
			} : {
				centro_lat: null,
				centro_lng: null
			};
			const linha = {
				nome: r.nome.trim(),
				descricao: r.descricao?.trim() || null,
				cor: r.cor,
				codigos_postais: r.cps.split(/[\s,;]+/).map((c) => c.trim()).filter(Boolean),
				poligono: pts,
				vehicle_id: r.vehicle_id,
				estafeta_id: r.estafeta_id,
				atribuicao: r.atribuicao,
				ativa: r.ativa,
				...centro
			};
			const { error } = r.id ? await supabase.from("zones").update(linha).eq("id", r.id) : await supabase.from("zones").insert(linha);
			if (error) throw error;
		},
		onSuccess: () => {
			toast.success("Zona guardada.");
			setRascunho(null);
			qc.invalidateQueries({ queryKey: ["zonas"] });
		},
		onError: (e) => toast.error(e.message)
	});
	const remover = useMutation({
		mutationFn: async (id) => {
			const { error } = await supabase.from("zones").delete().eq("id", id);
			if (error) throw error;
		},
		onSuccess: () => {
			toast.success("Zona eliminada.");
			setApagar(null);
			qc.invalidateQueries({ queryKey: ["zonas"] });
		},
		onError: (e) => toast.error(e.message)
	});
	const lista = zonas.data ?? [];
	const nomeEstafeta = (id) => estafetas.data?.find((e) => e.id === id)?.nome;
	const matricula = (id) => carrinhas.data?.find((c) => c.id === id)?.matricula;
	const editar = (z) => setRascunho({
		...z,
		poligono: Array.isArray(z.poligono) ? z.poligono : [],
		cps: z.codigos_postais.join(", ")
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(AdminShell, {
		titulo: "Zonas",
		descricao: "Porções geográficas de atuação, cada uma com carrinha e estafeta fixos ou dinâmicos.",
		acoes: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
			onClick: () => setRascunho(vazio()),
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Plus, {}), " Nova zona"]
		}),
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "grid gap-4 lg:grid-cols-[minmax(0,1fr)_380px]",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ZonaMapa, {
					altura: 560,
					zonas: lista.map((z) => ({
						id: z.id,
						nome: z.nome,
						cor: z.cor,
						destacada: z.id === destaque,
						poligono: Array.isArray(z.poligono) ? z.poligono : []
					}))
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "space-y-3",
					children: [
						zonas.isLoading ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, { className: "mx-auto animate-spin text-muted-foreground" }) : null,
						!zonas.isLoading && !lista.length ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(EmptyState, {
							titulo: "Sem zonas",
							descricao: "Crie a primeira zona desenhando-a no mapa."
						}) : null,
						lista.map((z) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Card, {
							onMouseEnter: () => setDestaque(z.id),
							onMouseLeave: () => setDestaque(null),
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardContent, {
								className: "space-y-2 p-4",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex items-start justify-between gap-2",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "flex min-w-0 items-center gap-2",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "size-3 shrink-0 rounded-full",
												style: { background: z.cor }
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
												className: "truncate font-medium",
												children: z.nome
											})]
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "flex gap-1",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
												size: "icon",
												variant: "ghost",
												"aria-label": `Editar ${z.nome}`,
												onClick: () => editar(z),
												children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Pencil, {})
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
												size: "icon",
												variant: "ghost",
												"aria-label": `Eliminar ${z.nome}`,
												onClick: () => setApagar(z),
												children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Trash2, {})
											})]
										})]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex flex-wrap gap-1.5",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(StatusBadge, {
											label: z.ativa ? "Ativa" : "Inativa",
											tone: z.ativa ? "success" : "muted"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(StatusBadge, {
											label: z.atribuicao === "fixa" ? "Atribuição fixa" : "Atribuição dinâmica",
											tone: "info"
										})]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
										className: "text-xs text-muted-foreground",
										children: [
											"Estafeta: ",
											nomeEstafeta(z.estafeta_id) ?? "por atribuir",
											" · Carrinha:",
											" ",
											matricula(z.vehicle_id) ?? "por atribuir"
										]
									}),
									z.codigos_postais.length ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
										className: "text-xs text-muted-foreground",
										children: ["Códigos postais: ", z.codigos_postais.join(", ")]
									}) : null
								]
							})
						}, z.id))
					]
				})]
			}),
			rascunho ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Modal, {
				aberto: true,
				onAbertoChange: (a) => !a && setRascunho(null),
				variante: "painel",
				largura: "xl",
				icone: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(MapPinned, { className: "size-5 text-primary" }),
				titulo: rascunho.id ? "Editar zona" : "Nova zona",
				descricao: "Clique no mapa para desenhar o limite; clique num vértice para o remover.",
				rodape: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
					variant: "outline",
					onClick: () => setRascunho(null),
					children: "Cancelar"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
					disabled: !rascunho.nome.trim() || guardar.isPending,
					onClick: () => guardar.mutate(rascunho),
					children: [guardar.isPending ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, { className: "animate-spin" }) : null, " Guardar zona"]
				})] }),
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "grid gap-4 md:grid-cols-2",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "space-y-3",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ZonaMapa, {
							altura: 340,
							zonas: lista.filter((z) => z.id !== rascunho.id).map((z) => ({
								id: z.id,
								nome: z.nome,
								cor: z.cor,
								poligono: Array.isArray(z.poligono) ? z.poligono : []
							})),
							edicao: {
								cor: rascunho.cor,
								vertices: rascunho.poligono,
								onChange: (v) => setRascunho({
									...rascunho,
									poligono: v
								})
							}
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center justify-between text-xs text-muted-foreground",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [rascunho.poligono.length, " vértices"] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex gap-1",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
									size: "sm",
									variant: "ghost",
									disabled: !rascunho.poligono.length,
									onClick: () => setRascunho({
										...rascunho,
										poligono: rascunho.poligono.slice(0, -1)
									}),
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Undo2, {}), " Desfazer"]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
									size: "sm",
									variant: "ghost",
									disabled: !rascunho.poligono.length,
									onClick: () => setRascunho({
										...rascunho,
										poligono: []
									}),
									children: "Limpar"
								})]
							})]
						})]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "space-y-3",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(FormField, {
								id: "z-nome",
								label: "Nome",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
									id: "z-nome",
									value: rascunho.nome,
									onChange: (e) => setRascunho({
										...rascunho,
										nome: e.target.value
									}),
									placeholder: "Ex.: Lisboa Oriente"
								})
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(FormField, {
								label: "Cor",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "flex gap-2",
									children: CORES.map((c) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										type: "button",
										"aria-label": `Cor ${c}`,
										onClick: () => setRascunho({
											...rascunho,
											cor: c
										}),
										className: `size-7 rounded-full border-2 ${rascunho.cor === c ? "border-foreground" : "border-transparent"}`,
										style: { background: c }
									}, c))
								})
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(FormField, {
								id: "z-cps",
								label: "Códigos postais",
								ajuda: "Separados por vírgula; aceita prefixos (ex.: 1990, 1800-).",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Textarea, {
									id: "z-cps",
									rows: 2,
									value: rascunho.cps,
									onChange: (e) => setRascunho({
										...rascunho,
										cps: e.target.value
									})
								})
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(FormField, {
								label: "Atribuição",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Select, {
									value: rascunho.atribuicao,
									onValueChange: (v) => setRascunho({
										...rascunho,
										atribuicao: v
									}),
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectTrigger, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectValue, {}) }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(SelectContent, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectItem, {
										value: "fixa",
										children: "Fixa — sempre o mesmo estafeta e carrinha"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectItem, {
										value: "dinamica",
										children: "Dinâmica — definida em cada rota do dia"
									})] })]
								})
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "grid gap-3 sm:grid-cols-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(FormField, {
									label: rascunho.atribuicao === "fixa" ? "Estafeta" : "Estafeta preferencial",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Select, {
										value: rascunho.estafeta_id ?? NENHUM,
										onValueChange: (v) => setRascunho({
											...rascunho,
											estafeta_id: v === NENHUM ? null : v
										}),
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectTrigger, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectValue, {}) }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(SelectContent, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectItem, {
											value: NENHUM,
											children: "Por atribuir"
										}), (estafetas.data ?? []).map((e) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectItem, {
											value: e.id,
											children: e.nome
										}, e.id))] })]
									})
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(FormField, {
									label: rascunho.atribuicao === "fixa" ? "Carrinha" : "Carrinha preferencial",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Select, {
										value: rascunho.vehicle_id ?? NENHUM,
										onValueChange: (v) => setRascunho({
											...rascunho,
											vehicle_id: v === NENHUM ? null : v
										}),
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectTrigger, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectValue, {}) }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(SelectContent, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectItem, {
											value: NENHUM,
											children: "Por atribuir"
										}), (carrinhas.data ?? []).map((c) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(SelectItem, {
											value: c.id,
											children: [
												c.matricula,
												" · ",
												c.modelo
											]
										}, c.id))] })]
									})
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(FormField, {
								id: "z-desc",
								label: "Notas",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Textarea, {
									id: "z-desc",
									rows: 2,
									value: rascunho.descricao ?? "",
									onChange: (e) => setRascunho({
										...rascunho,
										descricao: e.target.value
									})
								})
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
								className: "flex items-center justify-between gap-3 text-sm",
								children: ["Zona ativa", /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Switch, {
									checked: rascunho.ativa,
									onCheckedChange: (v) => setRascunho({
										...rascunho,
										ativa: v
									})
								})]
							})
						]
					})]
				})
			}) : null,
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ConfirmDialog, {
				aberto: !!apagar,
				onAbertoChange: (a) => !a && setApagar(null),
				destrutivo: true,
				titulo: `Eliminar ${apagar?.nome ?? "zona"}?`,
				descricao: "As rotas desta zona ficam sem zona associada.",
				textoConfirmar: "Eliminar",
				aProcessar: remover.isPending,
				onConfirmar: () => {
					if (apagar) remover.mutate(apagar.id);
				}
			})
		]
	});
}
//#endregion
export { Zonas as component };
