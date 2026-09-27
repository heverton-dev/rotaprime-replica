import { i as __toESM } from "../_runtime.mjs";
import { t as supabase } from "./client-eCxTYpAP.mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { m as require_jsx_runtime } from "../_libs/@radix-ui/react-avatar+[...].mjs";
import { a as CardTitle, i as CardHeader, n as CardContent, t as Card } from "./card-B8z9sJKX.mjs";
import { t as Button } from "./button-BLZ6ednA.mjs";
import { d as Sparkles } from "../_libs/lucide-react.mjs";
import { t as StatusBadge } from "./StatusBadge-DWsCmft0.mjs";
import { t as Textarea } from "./textarea-kko37XEX.mjs";
import { O as isRedirect, v as useRouter } from "../_libs/@tanstack/react-router+[...].mjs";
import { i as useQueryClient, n as useQuery } from "../_libs/tanstack__react-query.mjs";
import { n as toast } from "../_libs/sonner.mjs";
import { t as AdminShell } from "./AdminShell-BUWMu3uX.mjs";
import { c as createServerFn, i as TSS_SERVER_FUNCTION } from "./createServerFn-BFFE07zL.mjs";
import { t as getServerFnById } from "../__23tanstack-start-server-fn-resolver-DLidGCNY.mjs";
import { t as requireSupabaseAuth } from "./auth-middleware-UH_Jp6hR.mjs";
import { a as stringType, r as objectType } from "../_libs/zod.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/ocorrencias-DOjaggM7.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
function useServerFn(serverFn) {
	const router = useRouter();
	return import_react.useCallback(async (...args) => {
		try {
			const res = await serverFn(...args);
			if (isRedirect(res)) throw res;
			return res;
		} catch (err) {
			if (isRedirect(err)) {
				err.options._fromLocation = router.stores.location.get();
				return router.navigate(router.resolveRedirect(err).options);
			}
			throw err;
		}
	}, [router, serverFn]);
}
var createSsrRpc = (functionId) => {
	const url = "/_serverFn/" + functionId;
	const serverFnMeta = { id: functionId };
	const fn = async (...args) => {
		return (await getServerFnById(functionId, { origin: "server" }))(...args);
	};
	return Object.assign(fn, {
		url,
		serverFnMeta,
		[TSS_SERVER_FUNCTION]: true
	});
};
var registarOcorrencia = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator((d) => objectType({
	descricao: stringType().trim().min(10).max(4e3),
	stop_id: stringType().uuid().nullable()
}).parse(d)).handler(createSsrRpc("4b28f043dc4a96c604ec0ddfd340fcbbd49461fde994021c641a9e77e78a785d"));
var CATEGORIAS = {
	destinatario_ausente: "Destinatário ausente",
	morada_incorreta: "Morada incorreta",
	encomenda_danificada: "Encomenda danificada",
	recusa: "Recusa",
	atraso: "Atraso",
	acidente_veiculo: "Acidente / veículo",
	seguranca: "Segurança",
	outro: "Outro"
};
var GRAVIDADE = {
	baixa: {
		label: "Baixa",
		tone: "muted"
	},
	media: {
		label: "Média",
		tone: "info"
	},
	alta: {
		label: "Alta",
		tone: "warning"
	},
	critica: {
		label: "Crítica",
		tone: "destructive"
	}
};
function Ocorrencias() {
	const qc = useQueryClient();
	const registar = useServerFn(registarOcorrencia);
	const [texto, setTexto] = (0, import_react.useState)("");
	const [aEnviar, setAEnviar] = (0, import_react.useState)(false);
	const lista = useQuery({
		queryKey: ["ocorrencias"],
		queryFn: async () => {
			const { data, error } = await supabase.from("incidents").select("*").order("created_at", { ascending: false }).limit(50);
			if (error) throw error;
			return data;
		}
	});
	async function enviar() {
		if (texto.trim().length < 10) {
			toast.error("Descreva a ocorrência com pelo menos 10 caracteres.");
			return;
		}
		setAEnviar(true);
		try {
			await registar({ data: {
				descricao: texto.trim(),
				stop_id: null
			} });
			setTexto("");
			toast.success("Ocorrência classificada.");
			qc.invalidateQueries({ queryKey: ["ocorrencias"] });
		} catch (e) {
			toast.error(e instanceof Error ? e.message : "Falha ao registar.");
		} finally {
			setAEnviar(false);
		}
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(AdminShell, {
		titulo: "Ocorrências",
		descricao: "Descreva o que aconteceu. A IA classifica e sugere os próximos passos.",
		acoes: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
			size: "sm",
			disabled: aEnviar || texto.trim().length < 10,
			onClick: () => void enviar(),
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Sparkles, { className: "mr-1.5 size-4" }), " Classificar ocorrência"]
		}),
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardHeader, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardTitle, {
			className: "text-base",
			children: "Nova ocorrência"
		}) }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardContent, {
			className: "space-y-3",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Textarea, {
				rows: 5,
				value: texto,
				onChange: (e) => setTexto(e.target.value),
				placeholder: "Ex.: O estafeta da rota Lisboa Centro chegou à Rua Augusta 120 e a caixa estava amolgada; o cliente recusou receber."
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
				onClick: () => void enviar(),
				disabled: aEnviar,
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Sparkles, { className: "size-4" }), aEnviar ? "A classificar…" : "Classificar ocorrência"]
			})]
		})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "mt-6 space-y-3",
			children: [lista.data?.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-sm text-muted-foreground",
				children: "Ainda não há ocorrências registadas."
			}) : null, lista.data?.map((o) => {
				const g = GRAVIDADE[o.gravidade ?? ""];
				const passos = Array.isArray(o.proximos_passos) ? o.proximos_passos : [];
				return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Card, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardContent, {
					className: "space-y-2 pt-5",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex flex-wrap items-center gap-2",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "text-sm font-semibold",
									children: CATEGORIAS[o.categoria ?? ""] ?? "Sem categoria"
								}),
								g ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(StatusBadge, {
									label: `Gravidade ${g.label.toLowerCase()}`,
									tone: g.tone
								}) : null,
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "ml-auto text-xs text-muted-foreground",
									children: new Date(o.created_at).toLocaleString("pt-PT")
								})
							]
						}),
						o.resumo ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-sm",
							children: o.resumo
						}) : null,
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-xs text-muted-foreground",
							children: o.descricao
						}),
						passos.length ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ol", {
							className: "list-decimal space-y-1 pl-5 text-sm",
							children: passos.map((p, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: p }, i))
						}) : null
					]
				}) }, o.id);
			})]
		})]
	});
}
//#endregion
export { Ocorrencias as component };
