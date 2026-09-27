import { i as __toESM } from "../_runtime.mjs";
import { t as supabase } from "./client-D_6z5-_k.mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { m as require_jsx_runtime } from "../_libs/@radix-ui/react-avatar+[...].mjs";
import { n as useAuth } from "./auth-BAl5ZbN2.mjs";
import { d as distanciaM, f as euro, s as STOP_ESTADOS } from "./domain-BgAOnWux.mjs";
import { n as CardContent, t as Card } from "./card-B8z9sJKX.mjs";
import { t as Button } from "./button-BLZ6ednA.mjs";
import { I as MapPin, nt as ChevronRight, x as RefreshCw } from "../_libs/lucide-react.mjs";
import { n as corDoEstado } from "./tones-BHe6SI8D.mjs";
import { t as StatusBadge } from "./StatusBadge-DWsCmft0.mjs";
import { t as KpiStrip } from "./KpiStrip-Bn7TilFI.mjs";
import { g as Link } from "../_libs/@tanstack/react-router+[...].mjs";
import { i as useQueryClient, n as useQuery, t as useMutation } from "../_libs/tanstack__react-query.mjs";
import { n as toast } from "../_libs/sonner.mjs";
import { c as tamanhoFila, s as sincronizarFila, t as MobileShell } from "./MobileShell-CEyeQ088.mjs";
import { t as FleetMap } from "./FleetMap-BMRDKTtQ.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/app.index-C9sQE-jv.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
function RotaDoDia() {
	const { user } = useAuth();
	const qc = useQueryClient();
	const [pendentes, setPendentes] = (0, import_react.useState)(0);
	(0, import_react.useEffect)(() => {
		const ler = () => setPendentes(tamanhoFila());
		ler();
		window.addEventListener("ctt-fila", ler);
		window.addEventListener("online", ler);
		return () => {
			window.removeEventListener("ctt-fila", ler);
			window.removeEventListener("online", ler);
		};
	}, []);
	const rota = useQuery({
		queryKey: ["minha-rota", user?.id],
		enabled: !!user,
		queryFn: async () => {
			const hoje = (/* @__PURE__ */ new Date()).toISOString().slice(0, 10);
			const { data, error } = await supabase.from("delivery_routes").select("id, nome, data, estado, valor_por_parada").eq("estafeta_id", user.id).eq("data", hoje).maybeSingle();
			if (error) throw error;
			return data;
		}
	});
	const perfil = useQuery({
		queryKey: ["meu-perfil", user?.id],
		enabled: !!user,
		queryFn: async () => {
			const { data, error } = await supabase.from("profiles").select("pode_otimizar, valor_entrega").eq("id", user.id).single();
			if (error) throw error;
			return data;
		}
	});
	const paradas = useQuery({
		queryKey: ["minhas-paradas", rota.data?.id],
		enabled: !!rota.data?.id,
		queryFn: async () => {
			const { data, error } = await supabase.from("stops").select("id, ordem, cliente, morada, codigo_postal, estado, tipo, objetos, lat, lng").eq("route_id", rota.data.id).order("ordem");
			if (error) throw error;
			return data;
		}
	});
	const lista = paradas.data ?? [];
	const concluidas = lista.filter((s) => s.estado === "concluida").length;
	const ganho = concluidas * Number(rota.data?.valor_por_parada ?? 0);
	const pontos = lista.filter((s) => s.lat != null && s.lng != null).map((s) => ({
		id: s.id,
		lat: s.lat,
		lng: s.lng,
		titulo: `#${s.ordem} ${s.cliente}`,
		subtitulo: s.morada,
		cor: corDoEstado(s.estado)
	}));
	async function sincronizar() {
		const n = await sincronizarFila();
		setPendentes(tamanhoFila());
		if (n) {
			toast.success(`${n} registo(s) sincronizado(s).`);
			qc.invalidateQueries();
		} else toast.info("Nada para sincronizar ou ainda sem rede.");
	}
	const otimizar = useMutation({
		mutationFn: async () => {
			const listas = (paradas.data ?? []).filter((s) => s.lat != null && s.lng != null);
			if (listas.length < 3) throw new Error("A rota precisa de pelo menos três paradas localizadas.");
			const restantes = [...listas];
			const ordenadas = [restantes.shift()];
			while (restantes.length) {
				const atual = ordenadas[ordenadas.length - 1];
				let melhor = 0;
				let melhorDist = Infinity;
				restantes.forEach((cand, i) => {
					const d = distanciaM({
						lat: atual.lat,
						lng: atual.lng
					}, {
						lat: cand.lat,
						lng: cand.lng
					});
					if (d < melhorDist) {
						melhorDist = d;
						melhor = i;
					}
				});
				ordenadas.push(restantes.splice(melhor, 1)[0]);
			}
			const semCoords = (paradas.data ?? []).filter((s) => s.lat == null || s.lng == null);
			const finais = [...ordenadas, ...semCoords];
			for (let i = 0; i < finais.length; i++) {
				const { error } = await supabase.from("stops").update({ ordem: i + 1 }).eq("id", finais[i].id);
				if (error) throw error;
			}
		},
		onSuccess: () => {
			toast.success("Rota otimizada para o percurso mais curto.");
			qc.invalidateQueries({ queryKey: ["minhas-paradas", rota.data?.id] });
		},
		onError: (e) => toast.error(e.message)
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(MobileShell, {
		titulo: rota.data?.nome ?? "Sem rota atribuída",
		children: [pendentes > 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Card, {
			className: "mb-4 border-warning/40",
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardContent, {
				className: "flex items-center justify-between gap-3 py-4",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
					className: "text-sm font-semibold",
					children: [pendentes, " registo(s) por sincronizar"]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-xs text-muted-foreground",
					children: "Guardados no dispositivo até haver rede."
				})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
					size: "sm",
					onClick: sincronizar,
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(RefreshCw, { className: "size-4" }), " Sincronizar"]
				})]
			})
		}) : null, !rota.data ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Card, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardContent, {
			className: "py-10 text-center text-sm text-muted-foreground",
			children: "Não existe rota atribuída para hoje. Fale com a coordenação."
		}) }) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(KpiStrip, {
				compacto: true,
				ariaLabel: "Resumo do dia",
				className: "mb-4",
				itens: [{
					label: "Progresso",
					valor: `${concluidas}/${lista.length}`,
					contexto: lista.length ? `${Math.round(concluidas / lista.length * 100)}% concluído` : void 0
				}, {
					label: "Proventos do dia",
					valor: euro(ganho),
					contexto: rota.data.valor_por_parada != null ? `${euro(Number(rota.data.valor_por_parada))} por parada` : void 0
				}]
			}),
			pontos.length ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "mb-4 space-y-3",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(FleetMap, {
						pontos,
						ligar: true,
						altura: 220
					}),
					perfil.data?.pode_otimizar ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
						variant: "outline",
						className: "w-full",
						onClick: () => otimizar.mutate(),
						disabled: otimizar.isPending || lista.length < 3,
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MapPin, { className: "mr-2 size-4" }), otimizar.isPending ? "A otimizar..." : "Otimizar ordem (Mais Próximo)"]
					}) : null,
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
						to: "/app/fecho",
						className: "block w-full",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							variant: "secondary",
							className: "w-full",
							children: "Fecho Cego (Validar Caixa)"
						})
					})
				]
			}) : null,
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "space-y-2",
				children: lista.map((s) => {
					const e = STOP_ESTADOS[s.estado];
					return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
						to: "/app/parada/$id",
						params: { id: s.id },
						className: "block rounded-lg border border-border bg-card px-4 py-3 transition-colors hover:bg-accent",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center justify-between gap-3",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "min-w-0",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
										className: "truncate text-sm font-semibold",
										children: [
											"#",
											s.ordem,
											" ",
											s.cliente
										]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
										className: "truncate text-xs text-muted-foreground",
										children: [
											s.morada,
											" ",
											s.codigo_postal ? `· ${s.codigo_postal}` : ""
										]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
										className: "mt-1 text-xs text-muted-foreground",
										children: [
											s.tipo === "recolha" ? "Recolha" : "Entrega",
											" · ",
											s.objetos,
											" objeto(s)"
										]
									})
								]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex shrink-0 items-center gap-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(StatusBadge, {
									label: e?.label ?? s.estado,
									tone: e?.tone ?? "muted"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChevronRight, { className: "size-4 text-muted-foreground" })]
							})]
						})
					}, s.id);
				})
			})
		] })]
	});
}
//#endregion
export { RotaDoDia as component };
