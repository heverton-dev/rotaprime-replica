import { i as __toESM } from "../_runtime.mjs";
import { t as supabase } from "./client-D_6z5-_k.mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { m as require_jsx_runtime } from "../_libs/@radix-ui/react-avatar+[...].mjs";
import { n as useAuth } from "./auth-BAl5ZbN2.mjs";
import { a as CardTitle, i as CardHeader, n as CardContent, r as CardDescription, t as Card } from "./card-B8z9sJKX.mjs";
import { t as Button } from "./button-BLZ6ednA.mjs";
import { Q as CircleCheck } from "../_libs/lucide-react.mjs";
import { t as Input } from "./input-B8Q2ztVi.mjs";
import { t as Label } from "./label-Cb_EBg5p.mjs";
import { _ as useNavigate } from "../_libs/@tanstack/react-router+[...].mjs";
import { n as useQuery } from "../_libs/tanstack__react-query.mjs";
import { n as toast } from "../_libs/sonner.mjs";
import { t as MobileShell } from "./MobileShell-BxdudQEv.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/app.fecho-DhQi0Wd5.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
function FechoCego() {
	const { user } = useAuth();
	const nav = useNavigate();
	const [declarado, setDeclarado] = (0, import_react.useState)("");
	const [passo, setPasso] = (0, import_react.useState)("form");
	const rotaAtual = useQuery({
		queryKey: ["app-rota-fecho", user?.id],
		enabled: !!user?.id,
		queryFn: async () => {
			const hoje = (/* @__PURE__ */ new Date()).toISOString().slice(0, 10);
			const { data: route, error } = await supabase.from("delivery_routes").select("id, nome").eq("estafeta_id", user.id).eq("data", hoje).in("estado", [
				"planeada",
				"em_distribuicao",
				"concluida"
			]).maybeSingle();
			if (error) throw error;
			if (!route) return null;
			const { count, error: cErr } = await supabase.from("stops").select("*", {
				count: "exact",
				head: true
			}).eq("route_id", route.id).eq("estado", "entregue");
			if (cErr) throw cErr;
			return {
				id: route.id,
				entregues: count ?? 0
			};
		}
	});
	function validar() {
		if (rotaAtual.isPending) return;
		if (!rotaAtual.data) {
			toast.error("Nenhuma rota ativa para fecho de caixa hoje.");
			return;
		}
		const real = rotaAtual.data.entregues;
		const digitado = parseInt(declarado, 10);
		if (isNaN(digitado)) {
			toast.error("Digite um número válido.");
			return;
		}
		if (digitado === real) {
			toast.success("Fecho validado com sucesso! Os valores conferem.");
			setPasso("sucesso");
		} else toast.error(`Inconsistência! Declarou ${digitado}, mas o sistema registou ${real}. Verifique os volumes e comprovativos.`);
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(MobileShell, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "p-4 space-y-4",
		children: [passo === "form" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardHeader, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardTitle, { children: "Fecho Operacional" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardDescription, { children: "Declare o total de objetos entregues com sucesso hoje. Esta validação cega garante que os registos do sistema batem perfeitamente." })] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardContent, {
			className: "space-y-4",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "space-y-2",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
					htmlFor: "entregas",
					children: "Total de Entregas Realizadas"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
					id: "entregas",
					type: "number",
					inputMode: "numeric",
					value: declarado,
					onChange: (e) => setDeclarado(e.target.value),
					placeholder: "Ex: 42",
					className: "text-lg py-6"
				})]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
				size: "lg",
				className: "w-full",
				onClick: validar,
				disabled: !declarado || rotaAtual.isPending,
				children: "Validar Fecho"
			})]
		})] }), passo === "sucesso" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Card, {
			className: "border-success bg-success/5",
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardContent, {
				className: "flex flex-col items-center py-10 text-center space-y-4",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleCheck, { className: "size-16 text-success" }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "space-y-1",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
							className: "font-semibold text-lg text-success",
							children: "Fecho Validado!"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-sm text-muted-foreground",
							children: "O seu registo operacional coincide com o sistema."
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						variant: "outline",
						className: "mt-4",
						onClick: () => nav({ to: "/app" }),
						children: "Voltar à App"
					})
				]
			})
		})]
	}) });
}
//#endregion
export { FechoCego as component };
