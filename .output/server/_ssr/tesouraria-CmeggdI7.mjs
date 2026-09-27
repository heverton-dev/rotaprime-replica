import { t as supabase } from "./client-D_6z5-_k.mjs";
import { m as require_jsx_runtime } from "../_libs/@radix-ui/react-avatar+[...].mjs";
import { f as euro, u as dataCurta } from "./domain-BgAOnWux.mjs";
import { a as CardTitle, i as CardHeader, n as CardContent, t as Card } from "./card-B8z9sJKX.mjs";
import { t as Button } from "./button-BLZ6ednA.mjs";
import { t as StatusBadge } from "./StatusBadge-DWsCmft0.mjs";
import { i as useQueryClient, n as useQuery, t as useMutation } from "../_libs/tanstack__react-query.mjs";
import { n as toast } from "../_libs/sonner.mjs";
import { t as AdminShell } from "./AdminShell-DEU_nQPk.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/tesouraria-CmeggdI7.js
var import_jsx_runtime = require_jsx_runtime();
function Tesouraria() {
	const qc = useQueryClient();
	const pagamentos = useQuery({
		queryKey: ["pagamentos-tesouraria"],
		queryFn: async () => {
			const { data, error } = await supabase.from("courier_payments").select("*, profile:user_id(nome, iban, periodicidade_pagamento)").order("created_at", { ascending: false });
			if (error) throw error;
			return data;
		}
	});
	const liquidar = useMutation({
		mutationFn: async (id) => {
			const { error } = await supabase.from("courier_payments").update({ data_pagamento: (/* @__PURE__ */ new Date()).toISOString() }).eq("id", id);
			if (error) throw error;
		},
		onSuccess: () => {
			toast.success("Pagamento marcado como liquidado.");
			qc.invalidateQueries({ queryKey: ["pagamentos-tesouraria"] });
		},
		onError: (e) => toast.error(e.message)
	});
	const gerarSemana = useMutation({
		mutationFn: async () => {
			const { data: perfis, error: err } = await supabase.from("profiles").select("id, periodicidade_pagamento");
			if (err) throw err;
			const inicio = /* @__PURE__ */ new Date();
			inicio.setDate(inicio.getDate() - 7);
			for (const p of perfis) await supabase.from("courier_payments").insert({
				user_id: p.id,
				periodicidade: p.periodicidade_pagamento || "semanal",
				periodo_inicio: inicio.toISOString().slice(0, 10),
				periodo_fim: (/* @__PURE__ */ new Date()).toISOString().slice(0, 10),
				paradas_pagas: 0,
				valor_paradas: 0,
				valor_reembolsos: 0,
				valor_total: 0
			});
		},
		onSuccess: () => {
			toast.success("Ciclo de faturação inicializado com sucesso.");
			qc.invalidateQueries({ queryKey: ["pagamentos-tesouraria"] });
		},
		onError: (e) => toast.error(e.message)
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AdminShell, {
		titulo: "Tesouraria",
		descricao: "Aprovação e liquidação de contas com os estafetas",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardHeader, {
			className: "flex flex-row justify-between items-center",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardTitle, { children: "Extratos e Pagamentos Pendentes" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
				onClick: () => gerarSemana.mutate(),
				disabled: gerarSemana.isPending,
				children: gerarSemana.isPending ? "A gerar..." : "Gerar Ciclo Automático"
			})]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardContent, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "space-y-4",
			children: (pagamentos.data ?? []).length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "p-4 text-sm text-muted-foreground text-center",
				children: "Nenhum registo financeiro encontrado."
			}) : pagamentos.data?.map((p) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex flex-col sm:flex-row items-start sm:items-center justify-between p-4 border border-border rounded-lg bg-card",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "space-y-1",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "font-semibold",
							children: p.profile?.nome ?? "Desconhecido"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "text-xs text-muted-foreground",
							children: [
								"IBAN: ",
								p.profile?.iban ?? "Não registado",
								" · ",
								p.periodicidade
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "text-xs text-muted-foreground",
							children: [
								dataCurta(p.periodo_inicio),
								" até ",
								dataCurta(p.periodo_fim)
							]
						})
					]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "mt-4 sm:mt-0 flex flex-col items-end gap-2 min-w-[120px]",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "text-lg font-bold text-primary",
						children: euro(Number(p.valor_total))
					}), p.data_pagamento ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(StatusBadge, {
						label: `Pago a ${dataCurta(p.data_pagamento)}`,
						tone: "success"
					}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						size: "sm",
						variant: "default",
						onClick: () => liquidar.mutate(p.id),
						disabled: liquidar.isPending,
						children: "Liquidar Fatura"
					})]
				})]
			}, p.id))
		}) })] })
	});
}
//#endregion
export { Tesouraria as component };
