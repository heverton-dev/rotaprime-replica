import { i as __toESM } from "../_runtime.mjs";
import { t as supabase } from "./client-eCxTYpAP.mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { m as require_jsx_runtime } from "../_libs/@radix-ui/react-avatar+[...].mjs";
import { n as useAuth } from "./auth-DpdnW6qQ.mjs";
import { f as euro, m as minutosEntre, o as ROUTE_ESTADOS, s as STOP_ESTADOS } from "./domain-BgAOnWux.mjs";
import { a as CardTitle, i as CardHeader, n as CardContent, t as Card } from "./card-B8z9sJKX.mjs";
import { t as Button } from "./button-BLZ6ednA.mjs";
import { C as Printer, W as Download, w as Plus } from "../_libs/lucide-react.mjs";
import { t as StatusBadge } from "./StatusBadge-DWsCmft0.mjs";
import { t as KpiStrip } from "./KpiStrip-Bn7TilFI.mjs";
import { _ as useNavigate, g as Link } from "../_libs/@tanstack/react-router+[...].mjs";
import { n as useQuery } from "../_libs/tanstack__react-query.mjs";
import { n as DataRow } from "./DataField-C1jvMLHr.mjs";
import { i as hojeISO, n as FiltroSelect, r as PeriodoFiltro, t as FilterBar } from "./FilterBar-90paS7rV.mjs";
import { t as AdminShell } from "./AdminShell-BUWMu3uX.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/dashboard-B5WQE0bF.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
function Dashboard() {
	const { isGestor, roles } = useAuth();
	const navigate = useNavigate();
	(0, import_react.useEffect)(() => {
		if (roles.length > 0 && !isGestor) navigate({
			to: "/app",
			replace: true
		});
	}, [
		roles,
		isGestor,
		navigate
	]);
	const periodoInicial = () => {
		const hoje = hojeISO();
		return {
			inicio: hoje,
			fim: hoje
		};
	};
	const [periodo, setPeriodo] = (0, import_react.useState)(periodoInicial);
	const { inicio, fim } = periodo;
	const [estado, setEstado] = (0, import_react.useState)("todos");
	const [rotaId, setRotaId] = (0, import_react.useState)("todas");
	const [aExportar, setAExportar] = (0, import_react.useState)(false);
	const rotas = useQuery({
		queryKey: [
			"rotas-painel",
			inicio,
			fim
		],
		queryFn: async () => {
			const { data, error } = await supabase.from("delivery_routes").select("id, nome, data, estado, valor_por_parada, estafeta_id, vehicle_id").gte("data", inicio).lte("data", fim).order("nome");
			if (error) throw error;
			return data;
		}
	});
	const paradas = useQuery({
		queryKey: ["paradas-hoje", rotas.data?.map((r) => r.id).join(",")],
		enabled: !!rotas.data,
		queryFn: async () => {
			const ids = (rotas.data ?? []).map((r) => r.id);
			if (ids.length === 0) return [];
			const { data, error } = await supabase.from("stops").select("id, route_id, ordem, cliente, morada, estado, lat, lng, iniciada_em, concluida_em, tipo").in("route_id", ids).order("ordem");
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
	const custos = useQuery({
		queryKey: [
			"custos-painel",
			inicio,
			fim
		],
		queryFn: async () => {
			const { data, error } = await supabase.from("expenses").select("valor").gte("data", inicio).lte("data", fim);
			if (error) throw error;
			return data;
		}
	});
	const rotasFiltradas = (0, import_react.useMemo)(() => (rotas.data ?? []).filter((r) => (rotaId === "todas" || r.id === rotaId) && (estado === "todos" || r.estado === estado)), [
		rotas.data,
		rotaId,
		estado
	]);
	const idsFiltrados = new Set(rotasFiltradas.map((r) => r.id));
	const lista = (paradas.data ?? []).filter((s) => idsFiltrados.has(s.route_id));
	const concluidas = lista.filter((s) => s.estado === "concluida").length;
	const insucessos = lista.filter((s) => s.estado === "insucesso" || s.estado === "reversa").length;
	const emAtraso = lista.filter((s) => s.estado === "em_curso" && (minutosEntre(s.iniciada_em, s.concluida_em) ?? 0) > 12);
	const totalCustos = (custos.data ?? []).reduce((t, c) => t + Number(c.valor), 0);
	const proventos = rotasFiltradas.reduce((t, r) => {
		return t + lista.filter((s) => s.route_id === r.id && s.estado === "concluida").length * Number(r.valor_por_parada);
	}, 0);
	const pendentes = lista.filter((s) => s.estado === "pendente").length;
	const taxaConclusao = lista.length ? Math.round(concluidas / lista.length * 100) : 0;
	const permanencias = lista.map((s) => minutosEntre(s.iniciada_em, s.concluida_em)).filter((m) => m != null && m > 0);
	const permanenciaMedia = permanencias.length ? Math.round(permanencias.reduce((total, minutos) => total + minutos, 0) / permanencias.length) : 0;
	const slaCumprido = permanencias.length ? Math.round(permanencias.filter((m) => m <= 12).length / permanencias.length * 100) : 100;
	const percentagem = (parte, total) => total ? Math.round(parte / total * 100) : 0;
	const carrinhasAtivas = (veiculos.data ?? []).filter((v) => v.estado === "ativa").length;
	const opcoesEstado = [{
		valor: "todos",
		label: "Todos"
	}, ...Object.entries(ROUTE_ESTADOS).map(([valor, item]) => ({
		valor,
		label: item.label
	}))];
	const opcoesRota = [{
		valor: "todas",
		label: "Todas"
	}, ...(rotas.data ?? []).map((r) => ({
		valor: r.id,
		label: r.nome
	}))];
	const filtrosAtivos = [];
	if (estado !== "todos") filtrosAtivos.push({
		id: "estado",
		label: `Estado: ${ROUTE_ESTADOS[estado]?.label ?? estado}`,
		onRemover: () => setEstado("todos")
	});
	if (rotaId !== "todas") filtrosAtivos.push({
		id: "rota",
		label: `Rota: ${(rotas.data ?? []).find((r) => r.id === rotaId)?.nome ?? "selecionada"}`,
		onRemover: () => setRotaId("todas")
	});
	const limparFiltros = () => {
		setEstado("todos");
		setRotaId("todas");
		setPeriodo(periodoInicial());
	};
	const imprimir = () => window.print();
	const descarregarPdf = async () => {
		setAExportar(true);
		try {
			const [{ jsPDF }, { default: autoTable }] = await Promise.all([import("../_libs/jspdf.mjs").then((n) => n.t), import("../_libs/jspdf-autotable.mjs").then((n) => n.t)]);
			const doc = new jsPDF();
			doc.setFontSize(18);
			doc.text("Prime Router — Relatório operacional", 14, 18);
			doc.setFontSize(10);
			doc.text(`Período: ${inicio} a ${fim}`, 14, 26);
			doc.text(`Gerado em: ${(/* @__PURE__ */ new Date()).toLocaleString("pt-PT")}`, 14, 32);
			autoTable(doc, {
				startY: 39,
				head: [["Indicador", "Valor"]],
				body: [
					["Rotas", String(rotasFiltradas.length)],
					["Paradas", String(lista.length)],
					["Concluídas", String(concluidas)],
					["Pendentes", String(pendentes)],
					["Taxa de conclusão", `${taxaConclusao}%`],
					["Insucessos / reversa", String(insucessos)],
					["SLA cumprido", `${slaCumprido}%`],
					["Permanência média", `${permanenciaMedia} min`],
					["Proventos", euro(proventos)],
					["Custos", euro(totalCustos)],
					["Resultado", euro(proventos - totalCustos)]
				],
				styles: { fontSize: 9 },
				headStyles: { fillColor: [
					218,
					30,
					40
				] }
			});
			autoTable(doc, {
				startY: 125,
				head: [[
					"Rota",
					"Data",
					"Estado",
					"Concluídas",
					"Total"
				]],
				body: rotasFiltradas.map((r) => {
					const paradasRota = lista.filter((s) => s.route_id === r.id);
					return [
						r.nome,
						r.data,
						ROUTE_ESTADOS[r.estado]?.label ?? r.estado,
						String(paradasRota.filter((s) => s.estado === "concluida").length),
						String(paradasRota.length)
					];
				}),
				styles: { fontSize: 8 },
				headStyles: { fillColor: [
					21,
					53,
					87
				] }
			});
			doc.save(`prime-router-relatorio-${inicio}-${fim}.pdf`);
		} finally {
			setAExportar(false);
		}
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(AdminShell, {
		titulo: "Painel de controlo",
		descricao: "Indicadores operacionais, financeiros e de serviço por período.",
		acoes: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "flex items-center gap-2",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
					type: "button",
					variant: "outline",
					size: "sm",
					onClick: imprimir,
					className: "hidden sm:inline-flex",
					title: "Imprimir relatório",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Printer, { className: "mr-1.5 size-4" }), "Imprimir"]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
					type: "button",
					variant: "outline",
					size: "sm",
					disabled: aExportar,
					onClick: () => void descarregarPdf(),
					title: "Descarregar relatório em PDF",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Download, { className: "mr-1.5 size-4" }), "Exportar PDF"]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
					asChild: true,
					size: "sm",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
						to: "/rotas",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Plus, { className: "mr-1.5 size-4" }), "Nova rota"]
					})
				})
			]
		}),
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(FilterBar, {
			ativos: filtrosAtivos,
			onLimpar: limparFiltros,
			acoes: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
				type: "button",
				variant: "outline",
				size: "icon",
				onClick: imprimir,
				title: "Imprimir relatório",
				"aria-label": "Imprimir relatório",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Printer, {})
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
				type: "button",
				size: "icon",
				disabled: aExportar,
				onClick: () => void descarregarPdf(),
				title: "Descarregar PDF",
				"aria-label": "Descarregar relatório em PDF",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Download, {})
			})] }),
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PeriodoFiltro, {
					valor: periodo,
					onChange: setPeriodo,
					idPrefixo: "painel"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(FiltroSelect, {
					rotulo: "Estado",
					valor: estado,
					onChange: setEstado,
					opcoes: opcoesEstado
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(FiltroSelect, {
					rotulo: "Rota",
					valor: rotaId,
					onChange: setRotaId,
					opcoes: opcoesRota
				})
			]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			id: "relatorio-painel",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "mb-4 hidden print:block",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
						className: "text-xl font-bold",
						children: "Prime Router — Relatório operacional"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "text-sm text-muted-foreground",
						children: [
							"Período de ",
							inicio,
							" a ",
							fim
						]
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(KpiStrip, {
					ariaLabel: "Indicadores de produção",
					itens: [
						{
							label: "Rotas",
							valor: String(rotasFiltradas.length)
						},
						{
							label: "Paradas",
							valor: String(lista.length)
						},
						{
							label: "Concluídas",
							valor: String(concluidas)
						},
						{
							label: "Taxa de conclusão",
							valor: `${taxaConclusao}%`,
							contexto: `${concluidas} de ${lista.length} paradas`,
							tone: lista.length ? "success" : "muted"
						},
						{
							label: "Insucessos / reversa",
							valor: String(insucessos),
							contexto: `${percentagem(insucessos, lista.length)}% das paradas`,
							tone: insucessos ? "destructive" : "muted"
						},
						{
							label: "Carrinhas ativas",
							valor: String(carrinhasAtivas),
							contexto: `de ${(veiculos.data ?? []).length} na frota`
						}
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(KpiStrip, {
					className: "mt-4",
					ariaLabel: "Indicadores de serviço",
					itens: [
						{
							label: "Pendentes",
							valor: String(pendentes),
							contexto: `${percentagem(pendentes, lista.length)}% das paradas`
						},
						{
							label: "SLA cumprido",
							valor: `${slaCumprido}%`,
							contexto: `Meta de 12 min por parada`,
							tone: slaCumprido >= 90 ? "success" : "destructive"
						},
						{
							label: "Permanência média",
							valor: `${permanenciaMedia} min`,
							contexto: `${permanencias.length} paradas com tempo registado`
						},
						{
							label: "Alertas SLA",
							valor: String(emAtraso.length),
							contexto: emAtraso.length ? `Acima de 12 min` : "Sem alertas",
							tone: emAtraso.length ? "destructive" : "success"
						}
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "mt-4",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "space-y-4",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardHeader, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardTitle, {
							className: "text-base",
							children: "Financeiro do período"
						}) }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardContent, {
							className: "space-y-3 text-sm",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DataRow, {
									label: "Proventos por parada atendida",
									valor: euro(proventos)
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DataRow, {
									label: "Custos operacionais do mês",
									valor: euro(totalCustos)
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DataRow, {
									label: "Resultado",
									valor: euro(proventos - totalCustos),
									tone: proventos - totalCustos >= 0 ? "success" : "destructive"
								})
							]
						})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardHeader, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardTitle, {
							className: "text-base",
							children: "Alertas de SLA"
						}) }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardContent, {
							className: "space-y-2",
							children: emAtraso.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "text-sm text-muted-foreground",
								children: [
									"Nenhuma parada acima de ",
									12,
									" minutos de permanência."
								]
							}) : emAtraso.map((s) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-center justify-between gap-2 text-sm",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
									className: "truncate",
									children: [
										"#",
										s.ordem,
										" ",
										s.cliente
									]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(StatusBadge, {
									tone: "warning",
									label: `${minutosEntre(s.iniciada_em, s.concluida_em)} min`
								})]
							}, s.id))
						})] })]
					})
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, {
					className: "mt-4",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardHeader, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardTitle, {
						className: "text-base",
						children: "Rotas de hoje"
					}) }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardContent, {
						className: "space-y-2",
						children: rotasFiltradas.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "text-sm text-muted-foreground",
							children: [
								"Ainda não há rotas para hoje.",
								" ",
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
									to: "/rotas",
									className: "font-semibold text-primary-text",
									children: "Criar rota"
								})
							]
						}) : rotasFiltradas.map((r) => {
							const total = lista.filter((s) => s.route_id === r.id).length;
							const feitas = lista.filter((s) => s.route_id === r.id && s.estado === "concluida").length;
							const e = ROUTE_ESTADOS[r.estado];
							return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
								to: "/rotas/$id",
								params: { id: r.id },
								className: "flex items-center justify-between gap-3 rounded-md border border-border px-3 py-3 transition-colors hover:bg-accent",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "min-w-0 truncate text-sm font-semibold",
									children: r.nome
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
									className: "flex shrink-0 items-center gap-3 text-sm",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
										className: "numeric-data",
										children: [
											feitas,
											"/",
											total
										]
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(StatusBadge, {
										label: e?.label ?? r.estado,
										tone: e?.tone ?? "muted"
									})]
								})]
							}, r.id);
						})
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
					className: "mt-4 text-xs text-muted-foreground",
					children: ["Estados das paradas: ", Object.values(STOP_ESTADOS).map((s) => s.label).join(" · ")]
				})
			]
		})]
	});
}
//#endregion
export { Dashboard as component };
