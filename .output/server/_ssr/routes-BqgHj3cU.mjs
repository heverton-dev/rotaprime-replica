import { m as require_jsx_runtime } from "../_libs/@radix-ui/react-avatar+[...].mjs";
import { n as useAuth } from "./auth-DpdnW6qQ.mjs";
import { t as Button } from "./button-BLZ6ednA.mjs";
import { F as MapPin, J as ClipboardCheck, U as Euro, a as Truck, c as Timer, m as ShieldCheck, st as ArrowRight } from "../_libs/lucide-react.mjs";
import { t as Logo } from "./Logo-C5wqdUQt.mjs";
import { g as Link } from "../_libs/@tanstack/react-router+[...].mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/routes-BqgHj3cU.js
var import_jsx_runtime = require_jsx_runtime();
var modulos = [
	{
		icon: Truck,
		titulo: "Frota e carrinhas",
		texto: "Atribuição de veículos e pedidos de manutenção."
	},
	{
		icon: MapPin,
		titulo: "Roteirização",
		texto: "Rota do dia ordenada e acompanhamento no mapa."
	},
	{
		icon: ClipboardCheck,
		titulo: "Prova de entrega",
		texto: "Checklist, assinatura, fotografia e insucessos."
	},
	{
		icon: Timer,
		titulo: "Ponto e SLA",
		texto: "Entrada, pausa, saída e alertas de permanência."
	},
	{
		icon: Euro,
		titulo: "Custos e proventos",
		texto: "Pagamento por parada, combustível e portagens."
	},
	{
		icon: ShieldCheck,
		titulo: "Permissões",
		texto: "Níveis de acesso por empresa, colaborador e estafeta."
	}
];
function Landing() {
	const { session, isGestor, loading } = useAuth();
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "min-h-screen bg-background",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("header", {
				className: "border-b border-border bg-secondary text-secondary-foreground",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "mx-auto flex max-w-6xl items-center justify-between px-4 py-4",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Logo, {
						size: "md",
						className: "[&_span]:text-secondary-foreground"
					}), loading ? null : session ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						asChild: true,
						variant: "default",
						size: "sm",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
							to: isGestor ? "/dashboard" : "/app",
							children: "Abrir plataforma"
						})
					}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						asChild: true,
						variant: "default",
						size: "sm",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
							to: "/auth",
							children: "Entrar"
						})
					})]
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("main", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				className: "mx-auto max-w-6xl px-4 py-16 md:py-24",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-xs font-bold tracking-[0.18em] text-primary-text uppercase",
						children: "Gestão operacional de entregas · Portugal"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
						className: "mt-4 max-w-3xl text-4xl leading-tight md:text-5xl",
						children: "Frota, rotas e estafetas sob controlo: do check-in ao comprovativo de entrega."
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-5 max-w-2xl text-base text-muted-foreground",
						children: "Painel corporativo para a gestão e aplicação móvel para o estafeta, com validação de proximidade por satélite, registo de custos e pagamento por parada atendida."
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "mt-8 flex flex-wrap gap-3",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							asChild: true,
							size: "lg",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
								to: session ? isGestor ? "/dashboard" : "/app" : "/auth",
								children: [session ? "Abrir plataforma" : "Entrar na plataforma", /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowRight, { className: "size-4" })]
							})
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							asChild: true,
							size: "lg",
							variant: "outline",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
								to: "/app",
								children: "Ambiente do estafeta"
							})
						})]
					})
				]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("section", {
				className: "border-t border-border bg-card",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "mx-auto grid max-w-6xl gap-px px-4 py-14 sm:grid-cols-2 lg:grid-cols-3",
					children: modulos.map((m) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "p-5",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(m.icon, { className: "size-5 text-primary" }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
								className: "mt-3 text-base",
								children: m.titulo
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "mt-1 text-sm text-muted-foreground",
								children: m.texto
							})
						]
					}, m.titulo))
				})
			})] }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("footer", {
				className: "border-t border-border py-8",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "mx-auto flex max-w-6xl flex-col sm:flex-row items-center justify-between gap-4 px-4 text-xs text-muted-foreground",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Logo, { size: "sm" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Prime Router · Sistema de gestão e roteirização de entregas" })]
				})
			})
		]
	});
}
//#endregion
export { Landing as component };
