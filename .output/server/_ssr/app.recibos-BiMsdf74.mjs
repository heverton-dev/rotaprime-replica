import { t as supabase } from "./client-D_6z5-_k.mjs";
import { m as require_jsx_runtime } from "../_libs/@radix-ui/react-avatar+[...].mjs";
import { n as useAuth } from "./auth-BAl5ZbN2.mjs";
import { f as euro, u as dataCurta } from "./domain-BgAOnWux.mjs";
import { a as CardTitle, i as CardHeader, n as CardContent, r as CardDescription, t as Card } from "./card-B8z9sJKX.mjs";
import { Q as CircleCheck, S as ReceiptText } from "../_libs/lucide-react.mjs";
import { t as StatusBadge } from "./StatusBadge-DWsCmft0.mjs";
import { n as useQuery } from "../_libs/tanstack__react-query.mjs";
import { t as MobileShell } from "./MobileShell-BxdudQEv.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/app.recibos-BiMsdf74.js
var import_jsx_runtime = require_jsx_runtime();
function RecibosEstafeta() {
	const { user } = useAuth();
	const recibos = useQuery({
		queryKey: ["meus-recibos", user?.id],
		enabled: !!user?.id,
		queryFn: async () => {
			const { data, error } = await supabase.from("courier_payments").select("*").eq("user_id", user.id).order("created_at", { ascending: false });
			if (error) throw error;
			return data;
		}
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(MobileShell, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "p-4 space-y-4",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
				className: "text-xl font-bold",
				children: "Meus Recibos"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-sm text-muted-foreground mb-4",
				children: "Acompanhe os seus ganhos, reembolsos e o estado dos pagamentos."
			}),
			recibos.isPending && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-sm text-muted-foreground",
				children: "A sincronizar com a base de dados..."
			}),
			recibos.data?.length === 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Card, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardContent, {
				className: "py-10 text-center text-muted-foreground flex flex-col items-center",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ReceiptText, { className: "size-10 text-muted/30 mb-2" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: "Nenhum recibo faturado." })]
			}) }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "space-y-4",
				children: recibos.data?.map((r) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, {
					className: "overflow-hidden",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: `h-1.5 w-full ${r.data_pagamento ? "bg-success" : "bg-warning"}` }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardHeader, {
							className: "pb-2",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex justify-between items-start",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardTitle, {
									className: "text-base font-semibold",
									children: "Ciclo de Faturação"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardDescription, { children: [
									dataCurta(r.periodo_inicio),
									" a ",
									dataCurta(r.periodo_fim)
								] })] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "text-lg font-bold text-primary",
									children: euro(Number(r.valor_total))
								})]
							})
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardContent, {
							className: "space-y-3",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex justify-between text-sm",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "text-muted-foreground",
										children: "Valor pelas entregas"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: euro(Number(r.valor_paradas)) })]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex justify-between text-sm",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "text-muted-foreground",
										children: "Reembolsos (Combustível/Portagem)"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: euro(Number(r.valor_reembolsos)) })]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex justify-between text-sm",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "text-muted-foreground",
										children: "Ajustes / Bónus"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: euro(Number(r.ajustes)) })]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "pt-3 border-t flex justify-between items-center mt-2",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "text-sm font-medium",
										children: "Estado"
									}), r.data_pagamento ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex items-center text-success text-sm font-semibold",
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleCheck, { className: "size-4 mr-1" }),
											" Pago a ",
											dataCurta(r.data_pagamento)
										]
									}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(StatusBadge, {
										label: "Em processamento",
										tone: "warning"
									})]
								})
							]
						})
					]
				}, r.id))
			})
		]
	}) });
}
//#endregion
export { RecibosEstafeta as component };
