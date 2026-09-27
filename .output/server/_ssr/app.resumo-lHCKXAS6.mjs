import { t as supabase } from "./client-D_6z5-_k.mjs";
import { m as require_jsx_runtime } from "../_libs/@radix-ui/react-avatar+[...].mjs";
import { n as useAuth } from "./auth-BAl5ZbN2.mjs";
import { f as euro, u as dataCurta } from "./domain-BgAOnWux.mjs";
import { a as CardTitle, i as CardHeader, n as CardContent, t as Card } from "./card-B8z9sJKX.mjs";
import { t as KpiStrip } from "./KpiStrip-Bn7TilFI.mjs";
import { n as useQuery } from "../_libs/tanstack__react-query.mjs";
import { t as MobileShell } from "./MobileShell-CEyeQ088.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/app.resumo-lHCKXAS6.js
var import_jsx_runtime = require_jsx_runtime();
function Resumo() {
	const { user } = useAuth();
	const rotas = useQuery({
		queryKey: ["minhas-rotas", user?.id],
		enabled: !!user,
		queryFn: async () => {
			const { data, error } = await supabase.from("delivery_routes").select("id, nome, data, valor_por_parada").eq("estafeta_id", user.id).order("data", { ascending: false }).limit(20);
			if (error) throw error;
			return data;
		}
	});
	const lista = useQuery({
		queryKey: ["paradas-resumo", rotas.data?.map((r) => r.id).join(",")],
		enabled: !!rotas.data?.length,
		queryFn: async () => {
			const { data, error } = await supabase.from("stops").select("id, route_id, estado").in("route_id", (rotas.data ?? []).map((r) => r.id));
			if (error) throw error;
			return data;
		}
	}).data ?? [];
	const porRota = (rotas.data ?? []).map((r) => {
		const dela = lista.filter((s) => s.route_id === r.id);
		const concluidas = dela.filter((s) => s.estado === "concluida").length;
		const insucessos = dela.filter((s) => s.estado === "insucesso" || s.estado === "reversa").length;
		return {
			...r,
			concluidas,
			insucessos,
			total: dela.length,
			valor: concluidas * Number(r.valor_por_parada)
		};
	});
	const totalGanho = porRota.reduce((t, r) => t + r.valor, 0);
	const totalConcluidas = porRota.reduce((t, r) => t + r.concluidas, 0);
	const totalInsucessos = porRota.reduce((t, r) => t + r.insucessos, 0);
	const totalParadas = porRota.reduce((t, r) => t + r.total, 0);
	const pct = (n) => `${Math.round(n / totalParadas * 100)}% das paradas`;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(MobileShell, {
		titulo: "Resumo",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(KpiStrip, {
			compacto: true,
			ariaLabel: "Totais das últimas rotas",
			itens: [
				{
					label: "Atendidas",
					valor: totalConcluidas,
					contexto: totalParadas ? pct(totalConcluidas) : void 0
				},
				{
					label: "Insucessos",
					valor: totalInsucessos,
					contexto: totalParadas ? pct(totalInsucessos) : void 0,
					tone: totalInsucessos ? "warning" : "muted"
				},
				{
					label: "Proventos",
					valor: euro(totalGanho),
					contexto: porRota.length ? porRota.length === 1 ? "1 rota" : `${porRota.length} rotas` : void 0
				}
			]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, {
			className: "mt-4",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardHeader, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardTitle, {
				className: "text-base",
				children: "Por rota"
			}) }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardContent, {
				className: "divide-y divide-border p-0",
				children: porRota.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "p-5 text-sm text-muted-foreground",
					children: "Ainda sem rotas atribuídas."
				}) : porRota.map((r) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-center justify-between gap-3 px-4 py-3",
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
								r.concluidas,
								"/",
								r.total,
								" atendidas",
								r.insucessos ? ` · ${r.insucessos} insucesso(s)` : ""
							]
						})]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "shrink-0 text-sm numeric-data",
						children: euro(r.valor)
					})]
				}, r.id))
			})]
		})]
	});
}
//#endregion
export { Resumo as component };
