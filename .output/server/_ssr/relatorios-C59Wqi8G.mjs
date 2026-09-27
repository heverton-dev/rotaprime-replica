import { t as supabase } from "./client-eCxTYpAP.mjs";
import { m as require_jsx_runtime } from "../_libs/@radix-ui/react-avatar+[...].mjs";
import { f as euro, m as minutosEntre, u as dataCurta } from "./domain-BgAOnWux.mjs";
import { a as CardTitle, i as CardHeader, n as CardContent, t as Card } from "./card-B8z9sJKX.mjs";
import { t as Button } from "./button-BLZ6ednA.mjs";
import { C as Printer } from "../_libs/lucide-react.mjs";
import { t as StatusBadge } from "./StatusBadge-DWsCmft0.mjs";
import { t as KpiStrip } from "./KpiStrip-Bn7TilFI.mjs";
import { n as useQuery } from "../_libs/tanstack__react-query.mjs";
import { t as AdminShell } from "./AdminShell-BUWMu3uX.mjs";
import { a as Bar, i as CartesianGrid, n as YAxis, o as ResponsiveContainer, r as XAxis, s as Tooltip, t as BarChart } from "../_libs/recharts+[...].mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/relatorios-C59Wqi8G.js
var import_jsx_runtime = require_jsx_runtime();
function Relatorios() {
	const rotas = useQuery({
		queryKey: ["rotas-todas"],
		queryFn: async () => {
			const { data, error } = await supabase.from("delivery_routes").select("id, nome, data, valor_por_parada").order("data", { ascending: false }).limit(14);
			if (error) throw error;
			return data;
		}
	});
	const lista = useQuery({
		queryKey: ["paradas-relatorio", rotas.data?.map((r) => r.id).join(",")],
		enabled: !!rotas.data,
		queryFn: async () => {
			const ids = (rotas.data ?? []).map((r) => r.id);
			if (!ids.length) return [];
			const { data, error } = await supabase.from("stops").select("id, route_id, estado, iniciada_em, concluida_em").in("route_id", ids);
			if (error) throw error;
			return data;
		}
	}).data ?? [];
	const totalParadas = lista.length;
	const concluidas = lista.filter((s) => s.estado === "concluida").length;
	const insucessos = lista.filter((s) => s.estado === "insucesso" || s.estado === "reversa").length;
	const taxaInsucesso = totalParadas ? Math.round(insucessos / totalParadas * 100) : 0;
	const permanencias = lista.map((s) => minutosEntre(s.iniciada_em, s.concluida_em)).filter((m) => m != null && m > 0);
	const media = permanencias.length ? Math.round(permanencias.reduce((a, b) => a + b, 0) / permanencias.length) : 0;
	const foraSla = permanencias.filter((m) => m > 12).length;
	const grafico = (rotas.data ?? []).slice().reverse().map((r) => {
		const dela = lista.filter((s) => s.route_id === r.id);
		return {
			nome: dataCurta(r.data),
			Concluídas: dela.filter((s) => s.estado === "concluida").length,
			Insucessos: dela.filter((s) => s.estado === "insucesso" || s.estado === "reversa").length
		};
	});
	const proventos = (rotas.data ?? []).reduce((t, r) => {
		return t + lista.filter((s) => s.route_id === r.id && s.estado === "concluida").length * Number(r.valor_por_parada);
	}, 0);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(AdminShell, {
		titulo: "Relatórios e SLA",
		descricao: "Consolidação das últimas rotas, tempos de permanência e proventos por parada.",
		acoes: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
			variant: "outline",
			size: "sm",
			onClick: () => window.print(),
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Printer, { className: "mr-1.5 size-4" }), " Imprimir relatório"]
		}),
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(KpiStrip, {
				ariaLabel: "Indicadores das últimas rotas",
				itens: [
					{
						label: "Paradas no período",
						valor: String(totalParadas),
						contexto: `Em ${(rotas.data ?? []).length} rotas`
					},
					{
						label: "Concluídas",
						valor: String(concluidas),
						contexto: `${totalParadas ? Math.round(concluidas / totalParadas * 100) : 0}% das paradas`
					},
					{
						label: "Taxa de insucesso",
						valor: `${taxaInsucesso}%`,
						contexto: `${insucessos} insucessos / reversa`,
						tone: insucessos ? "destructive" : "muted"
					},
					{
						label: "Proventos por parada",
						valor: euro(proventos)
					}
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, {
				className: "mt-4",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardHeader, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardTitle, {
					className: "text-base",
					children: "Produtividade por dia de rota"
				}) }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardContent, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "h-72 w-full",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ResponsiveContainer, {
						width: "100%",
						height: "100%",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(BarChart, {
							data: grafico,
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CartesianGrid, {
									strokeDasharray: "3 3",
									stroke: "var(--color-border)"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(XAxis, {
									dataKey: "nome",
									stroke: "var(--color-muted-foreground)",
									fontSize: 12
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(YAxis, {
									stroke: "var(--color-muted-foreground)",
									fontSize: 12,
									allowDecimals: false
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Tooltip, { contentStyle: {
									background: "var(--color-card)",
									border: "1px solid var(--color-border)",
									borderRadius: 8,
									color: "var(--color-card-foreground)"
								} }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Bar, {
									dataKey: "Concluídas",
									fill: "var(--color-chart-3)",
									radius: [
										3,
										3,
										0,
										0
									]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Bar, {
									dataKey: "Insucessos",
									fill: "var(--color-chart-1)",
									radius: [
										3,
										3,
										0,
										0
									]
								})
							]
						})
					})
				}) })]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, {
				className: "mt-4",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardHeader, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardTitle, {
					className: "text-base",
					children: "Permanência nas paradas"
				}) }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardContent, {
					className: "space-y-2 text-sm",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center justify-between",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "text-muted-foreground",
							children: "Média de permanência"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
							className: "numeric-data",
							children: [media, " min"]
						})]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center justify-between",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
							className: "text-muted-foreground",
							children: [
								"Paradas acima do SLA (",
								12,
								" min)"
							]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(StatusBadge, {
							label: String(foraSla),
							tone: foraSla > 0 ? "warning" : "success"
						})]
					})]
				})]
			})
		]
	});
}
//#endregion
export { Relatorios as component };
