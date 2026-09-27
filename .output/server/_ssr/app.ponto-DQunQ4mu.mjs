import { t as supabase } from "./client-D_6z5-_k.mjs";
import { m as require_jsx_runtime } from "../_libs/@radix-ui/react-avatar+[...].mjs";
import { n as useAuth } from "./auth-BAl5ZbN2.mjs";
import { c as TIME_TIPOS, m as minutosEntre, p as hora } from "./domain-BgAOnWux.mjs";
import { a as CardTitle, i as CardHeader, n as CardContent, t as Card } from "./card-B8z9sJKX.mjs";
import { t as Button } from "./button-BLZ6ednA.mjs";
import { t as KpiStrip } from "./KpiStrip-Bn7TilFI.mjs";
import { i as useQueryClient, n as useQuery } from "../_libs/tanstack__react-query.mjs";
import { n as toast } from "../_libs/sonner.mjs";
import { i as guardarPonto, l as useGeolocalizacao, t as MobileShell } from "./MobileShell-CEyeQ088.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/app.ponto-DQunQ4mu.js
var import_jsx_runtime = require_jsx_runtime();
function Ponto() {
	const { user } = useAuth();
	const qc = useQueryClient();
	const { posicao, erro } = useGeolocalizacao();
	const lista = useQuery({
		queryKey: ["meu-ponto", user?.id],
		enabled: !!user,
		queryFn: async () => {
			const inicio = /* @__PURE__ */ new Date();
			inicio.setHours(0, 0, 0, 0);
			const { data, error } = await supabase.from("time_entries").select("id, tipo, created_at").eq("user_id", user.id).gte("created_at", inicio.toISOString()).order("created_at");
			if (error) throw error;
			return data;
		}
	}).data ?? [];
	const ultimo = lista[lista.length - 1];
	const checkin = lista.find((r) => r.tipo === "checkin");
	const checkout = lista.find((r) => r.tipo === "checkout");
	const emPausa = ultimo?.tipo === "pausa_inicio";
	const decorrido = checkin ? minutosEntre(checkin.created_at, checkout?.created_at) : null;
	async function marcar(tipo) {
		const r = await guardarPonto({
			user_id: user.id,
			tipo,
			lat: posicao?.lat ?? null,
			lng: posicao?.lng ?? null
		});
		toast[r.sincronizado ? "success" : "info"](r.sincronizado ? `${TIME_TIPOS[tipo]} registado.` : `${TIME_TIPOS[tipo]} guardado no dispositivo até haver rede.`);
		qc.invalidateQueries({ queryKey: ["meu-ponto", user?.id] });
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(MobileShell, {
		titulo: "Registo de ponto",
		children: [
			checkin && decorrido != null ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(KpiStrip, {
				compacto: true,
				ariaLabel: "Expediente de hoje",
				className: "mb-4",
				itens: [{
					label: "Tempo de expediente",
					valor: `${Math.floor(decorrido / 60)}h${String(decorrido % 60).padStart(2, "0")}`,
					contexto: checkout ? "Terminado" : emPausa ? "Em pausa" : "Em curso",
					tone: checkout ? "muted" : emPausa ? "warning" : "success"
				}, {
					label: "Início",
					valor: hora(checkin.created_at),
					...checkout ? { contexto: `Fim ${hora(checkout.created_at)}` } : {}
				}]
			}) : null,
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Card, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardContent, {
				className: "space-y-3 py-5",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-xs text-muted-foreground",
					children: posicao ? `Localização confirmada (±${posicao.precisao} m)` : erro ?? "A obter localização…"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "grid gap-2",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							className: "touch-target",
							disabled: !!checkin,
							onClick: () => void marcar("checkin"),
							children: "Iniciar dia"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							className: "touch-target",
							variant: "outline",
							disabled: !checkin || !!checkout,
							onClick: () => void marcar(emPausa ? "pausa_fim" : "pausa_inicio"),
							children: emPausa ? "Terminar pausa" : "Iniciar pausa"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							className: "touch-target",
							variant: "secondary",
							disabled: !checkin || !!checkout,
							onClick: () => void marcar("checkout"),
							children: "Terminar expediente"
						})
					]
				})]
			}) }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, {
				className: "mt-4",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardHeader, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardTitle, {
					className: "text-base",
					children: "Registos de hoje"
				}) }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardContent, {
					className: "divide-y divide-border p-0",
					children: lista.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "p-5 text-sm text-muted-foreground",
						children: "Sem registos hoje."
					}) : lista.map((r) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center justify-between px-4 py-3 text-sm",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: TIME_TIPOS[r.tipo] ?? r.tipo }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "numeric-data text-muted-foreground",
							children: hora(r.created_at)
						})]
					}, r.id))
				})]
			})
		]
	});
}
//#endregion
export { Ponto as component };
