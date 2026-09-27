import { i as __toESM } from "../_runtime.mjs";
import { t as supabase } from "./client-D_6z5-_k.mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { m as require_jsx_runtime } from "../_libs/@radix-ui/react-avatar+[...].mjs";
import { t as AuthProvider } from "./auth-BAl5ZbN2.mjs";
import { t as Logo } from "./Logo-C5wqdUQt.mjs";
import { t as SCRIPT_TEMA } from "./tema-gYg_wY2C.mjs";
import { c as HeadContent, d as createRouter, f as Outlet, g as Link, h as createRootRouteWithContext, j as redirect, m as createFileRoute, p as lazyRouteComponent, s as Scripts, v as useRouter } from "../_libs/@tanstack/react-router+[...].mjs";
import { r as QueryClientProvider } from "../_libs/tanstack__react-query.mjs";
import { t as QueryClient } from "../_libs/tanstack__query-core.mjs";
import { t as Toaster } from "../_libs/sonner.mjs";
import { t as Route$30 } from "./app.parada._id-4c9Dg8i8.mjs";
import { a as stringType, i as recordType, n as numberType, o as unionType, r as objectType, s as unknownType, t as literalType } from "../_libs/zod.mjs";
import { t as Route$31 } from "./rotas._id-C6PyphnU.mjs";
import { a as ROTAS_APP, c as buildOpenApi, i as MCP_TOOLS, n as APP_VERSION, o as TABELAS, r as EVENTOS, s as TOKENS, t as APP_NAME } from "./studio-D0j9A4Co.mjs";
import processModule from "node:process";
//#region node_modules/.nitro/vite/services/ssr/assets/router-2-Bvkv2K.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var styles_default = "/assets/styles-C5rh5xog.css";
function reportLovableError(error, context = {}) {
	if (typeof window === "undefined") return;
	window.__lovableEvents?.captureException?.(error, {
		source: "react_error_boundary",
		route: window.location.pathname,
		...context
	}, {
		mechanism: "react_error_boundary",
		handled: false,
		severity: "error"
	});
	const message = error instanceof Response ? `Response ${error.status}${error.url ? ` at ${error.url}` : ""}` : error instanceof Error ? error.message : String(error);
	const stack = error instanceof Error ? error.stack : void 0;
	window.__lovableReportRuntimeError?.({
		message,
		...stack !== void 0 && { stack },
		filename: window.location.pathname
	});
}
var Toaster$1 = ({ ...props }) => {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Toaster, {
		className: "toaster group",
		toastOptions: { classNames: {
			toast: "group toast group-[.toaster]:bg-background group-[.toaster]:text-foreground group-[.toaster]:border-border group-[.toaster]:shadow-lg",
			description: "group-[.toast]:text-muted-foreground",
			actionButton: "group-[.toast]:bg-primary group-[.toast]:text-primary-foreground",
			cancelButton: "group-[.toast]:bg-muted group-[.toast]:text-muted-foreground"
		} },
		...props
	});
};
function NotFoundComponent() {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "flex min-h-screen items-center justify-center bg-background px-4",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "max-w-md text-center",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "mb-6 flex justify-center",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Logo, { size: "md" })
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
					className: "text-7xl font-bold text-primary",
					children: "404"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
					className: "mt-4 text-xl font-semibold text-foreground",
					children: "Página não encontrada"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-2 text-sm text-muted-foreground",
					children: "O endereço que abriu não existe ou foi movido."
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "mt-6",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
						to: "/",
						className: "inline-flex items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90",
						children: "Voltar ao início"
					})
				})
			]
		})
	});
}
function ErrorComponent({ error, reset }) {
	console.error(error);
	const router = useRouter();
	(0, import_react.useEffect)(() => {
		reportLovableError(error, { boundary: "tanstack_root_error_component" });
	}, [error]);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "flex min-h-screen items-center justify-center bg-background px-4",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "max-w-md text-center",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "mb-6 flex justify-center",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Logo, { size: "md" })
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
					className: "text-xl font-semibold tracking-tight text-foreground",
					children: "Esta página não carregou"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-2 text-sm text-muted-foreground",
					children: "Ocorreu um problema. Tente novamente ou volte ao início."
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "mt-6 flex flex-wrap justify-center gap-2",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						onClick: () => {
							router.invalidate();
							reset();
						},
						className: "inline-flex items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90",
						children: "Tentar novamente"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
						href: "/",
						className: "inline-flex items-center justify-center rounded-md border border-input bg-background px-4 py-2 text-sm font-medium text-foreground transition-colors hover:bg-accent",
						children: "Início"
					})]
				})
			]
		})
	});
}
var Route$29 = createRootRouteWithContext()({
	head: () => ({
		meta: [
			{ charSet: "utf-8" },
			{
				name: "viewport",
				content: "width=device-width, initial-scale=1"
			},
			{ title: "Prime Router — Gestão de Entregas" },
			{
				name: "description",
				content: "Plataforma de gestão de frota, roteirização e entregas para estafetas em Portugal."
			},
			{
				property: "og:title",
				content: "Prime Router — Gestão de Entregas"
			},
			{
				property: "og:description",
				content: "Plataforma de gestão de frota, roteirização e entregas para estafetas em Portugal."
			},
			{
				property: "og:image",
				content: "/logo.svg"
			},
			{
				property: "og:type",
				content: "website"
			},
			{
				name: "twitter:card",
				content: "summary_large_image"
			},
			{
				name: "twitter:image",
				content: "/logo.svg"
			},
			{
				name: "theme-color",
				content: "#1d1d1f",
				media: "(prefers-color-scheme: light)"
			},
			{
				name: "theme-color",
				content: "#060607",
				media: "(prefers-color-scheme: dark)"
			},
			{
				name: "application-name",
				content: "Prime Router"
			},
			{
				name: "apple-mobile-web-app-capable",
				content: "yes"
			},
			{
				name: "mobile-web-app-capable",
				content: "yes"
			},
			{
				name: "apple-mobile-web-app-title",
				content: "Prime Router"
			},
			{
				name: "apple-mobile-web-app-status-bar-style",
				content: "black-translucent"
			}
		],
		links: [
			{
				rel: "stylesheet",
				href: styles_default
			},
			{
				rel: "manifest",
				href: "/manifest.webmanifest"
			},
			{
				rel: "apple-touch-icon",
				href: "/icons/apple-touch-icon.png"
			},
			{
				rel: "preconnect",
				href: "https://fonts.googleapis.com"
			},
			{
				rel: "preconnect",
				href: "https://fonts.gstatic.com",
				crossOrigin: "anonymous"
			},
			{
				rel: "stylesheet",
				href: "https://fonts.googleapis.com/css2?family=Public+Sans:wght@400;500;600;700;800&display=swap"
			},
			{
				rel: "icon",
				href: "/favicon.svg",
				type: "image/svg+xml"
			},
			{
				rel: "icon",
				href: "/favicon-32x32.png",
				type: "image/png",
				sizes: "32x32"
			},
			{
				rel: "icon",
				href: "/favicon-16x16.png",
				type: "image/png",
				sizes: "16x16"
			},
			{
				rel: "shortcut icon",
				href: "/favicon.ico"
			}
		]
	}),
	shellComponent: RootShell,
	component: RootComponent,
	notFoundComponent: NotFoundComponent,
	errorComponent: ErrorComponent
});
function RootShell({ children }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("html", {
		lang: "pt-PT",
		suppressHydrationWarning: true,
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("head", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("script", { dangerouslySetInnerHTML: { __html: SCRIPT_TEMA } }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(HeadContent, {})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("body", { children: [children, /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Scripts, {})] })]
	});
}
function RootComponent() {
	const { queryClient } = Route$29.useRouteContext();
	const router = useRouter();
	(0, import_react.useEffect)(() => {
		const { data: sub } = supabase.auth.onAuthStateChange((event) => {
			if (event !== "SIGNED_IN" && event !== "SIGNED_OUT" && event !== "USER_UPDATED") return;
			router.invalidate();
			if (event !== "SIGNED_OUT") queryClient.invalidateQueries();
		});
		return () => sub.subscription.unsubscribe();
	}, [router, queryClient]);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(QueryClientProvider, {
		client: queryClient,
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(AuthProvider, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Outlet, {}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Toaster$1, {})] })
	});
}
var $$splitComponentImporter$25 = () => import("./routes-Bf_wgBj-.mjs");
var Route$28 = createFileRoute("/")({
	head: () => ({ meta: [
		{ title: "Prime Router — Gestão e Roteirização de Entregas" },
		{
			name: "description",
			content: "Painel de gestão de frota e aplicação para estafetas: roteirização, ponto, geofencing, custos e comprovativos de entrega em Portugal."
		},
		{
			property: "og:title",
			content: "Prime Router — Gestão e Roteirização de Entregas"
		},
		{
			property: "og:description",
			content: "Painel de gestão de frota e aplicação para estafetas: roteirização, ponto, geofencing, custos e comprovativos de entrega."
		}
	] }),
	component: lazyRouteComponent($$splitComponentImporter$25, "component")
});
var $$splitComponentImporter$24 = () => import("./route-Di7iQBCH.mjs");
var Route$27 = createFileRoute("/_authenticated")({
	ssr: false,
	beforeLoad: async () => {
		const { data, error } = await supabase.auth.getUser();
		if (error || !data.user) throw redirect({ to: "/auth" });
		return { user: data.user };
	},
	component: lazyRouteComponent($$splitComponentImporter$24, "component")
});
var $$splitComponentImporter$23 = () => import("./auth-D5KogF0C.mjs");
var Route$26 = createFileRoute("/auth")({
	head: () => ({ meta: [
		{ title: "Entrar — Prime Router" },
		{
			name: "description",
			content: "Acesso ao painel de gestão e à aplicação do estafeta."
		},
		{
			property: "og:title",
			content: "Entrar — Prime Router"
		},
		{
			property: "og:description",
			content: "Acesso ao painel de gestão e à aplicação do estafeta."
		},
		{
			name: "robots",
			content: "noindex"
		}
	] }),
	component: lazyRouteComponent($$splitComponentImporter$23, "component")
});
var $$splitComponentImporter$22 = () => import("./custos-Bz0ZWLWE.mjs");
var Route$25 = createFileRoute("/_authenticated/custos")({
	head: () => ({ meta: [
		{ title: "Custos operacionais — Prime Router" },
		{
			name: "description",
			content: "Registo e consolidação de combustível, portagens e estacionamento em euros."
		},
		{
			property: "og:title",
			content: "Custos operacionais — Prime Router"
		},
		{
			property: "og:description",
			content: "Combustível, portagens e estacionamento consolidados em euros."
		}
	] }),
	component: lazyRouteComponent($$splitComponentImporter$22, "component")
});
var $$splitComponentImporter$21 = () => import("./dashboard-BxvGObDb.mjs");
var Route$24 = createFileRoute("/_authenticated/dashboard")({
	head: () => ({ meta: [
		{ title: "Painel de controlo — Prime Router" },
		{
			name: "description",
			content: "Indicadores operacionais, financeiros e alertas de SLA do dia."
		},
		{
			property: "og:title",
			content: "Painel de controlo — Prime Router"
		},
		{
			property: "og:description",
			content: "Indicadores operacionais e alertas de SLA do dia."
		}
	] }),
	component: lazyRouteComponent($$splitComponentImporter$21, "component")
});
var $$splitComponentImporter$20 = () => import("./definicoes-DGud_rFj.mjs");
var Route$23 = createFileRoute("/_authenticated/definicoes")({
	head: () => ({ meta: [
		{ title: "Definições da empresa — Prime Router" },
		{
			name: "description",
			content: "Valores por entrega e recolha, política de custos e periodicidade de pagamento."
		},
		{
			property: "og:title",
			content: "Definições da empresa — Prime Router"
		},
		{
			property: "og:description",
			content: "Valores globais, política de custos e pagamentos."
		}
	] }),
	component: lazyRouteComponent($$splitComponentImporter$20, "component")
});
var $$splitComponentImporter$19 = () => import("./estafetas-DaG5DEex.mjs");
var Route$22 = createFileRoute("/_authenticated/estafetas")({
	head: () => ({ meta: [
		{ title: "Estafetas — Prime Router" },
		{
			name: "description",
			content: "Cadastro de estafetas, carta de condução, base operacional e níveis de acesso."
		},
		{
			property: "og:title",
			content: "Estafetas — Prime Router"
		},
		{
			property: "og:description",
			content: "Cadastro de estafetas, carta de condução e níveis de acesso."
		}
	] }),
	component: lazyRouteComponent($$splitComponentImporter$19, "component")
});
var $$splitComponentImporter$18 = () => import("./mapa-N8JdFJQT.mjs");
var Route$21 = createFileRoute("/_authenticated/mapa")({
	head: () => ({ meta: [
		{ title: "Mapa ao vivo — Prime Router" },
		{
			name: "description",
			content: "Localização em tempo real dos estafetas e estado das entregas do dia."
		},
		{
			property: "og:title",
			content: "Mapa ao vivo — Prime Router"
		},
		{
			property: "og:description",
			content: "Acompanhe estafetas e entregas em tempo real."
		},
		{
			property: "og:type",
			content: "website"
		},
		{
			name: "twitter:card",
			content: "summary"
		}
	] }),
	component: lazyRouteComponent($$splitComponentImporter$18, "component")
});
var $$splitComponentImporter$17 = () => import("./ocorrencias-B1xwi05L.mjs");
var Route$20 = createFileRoute("/_authenticated/ocorrencias")({
	head: () => ({ meta: [
		{ title: "Ocorrências — Prime Router" },
		{
			name: "description",
			content: "Registo de ocorrências de entrega com classificação e próximos passos por IA."
		},
		{
			property: "og:title",
			content: "Ocorrências — Prime Router"
		},
		{
			property: "og:description",
			content: "Descreva a ocorrência e receba classificação e próximos passos."
		},
		{
			property: "og:type",
			content: "website"
		},
		{
			name: "twitter:card",
			content: "summary"
		}
	] }),
	component: lazyRouteComponent($$splitComponentImporter$17, "component")
});
var $$splitComponentImporter$16 = () => import("./relatorios-qyXF_iHR.mjs");
var Route$19 = createFileRoute("/_authenticated/relatorios")({
	head: () => ({ meta: [
		{ title: "Relatórios e SLA — Prime Router" },
		{
			name: "description",
			content: "Produtividade por rota, taxa de insucesso, tempos de permanência e proventos."
		},
		{
			property: "og:title",
			content: "Relatórios e SLA — Prime Router"
		},
		{
			property: "og:description",
			content: "Produtividade, taxa de insucesso, tempos de permanência e proventos."
		}
	] }),
	component: lazyRouteComponent($$splitComponentImporter$16, "component")
});
var $$splitComponentImporter$15 = () => import("./studio-DPUgaQQm.mjs");
var Route$18 = createFileRoute("/_authenticated/studio")({
	head: () => ({ meta: [
		{ title: "Studio — Prime Router" },
		{
			name: "description",
			content: "Studio de desenvolvimento: API, eventos, MCP e documentação."
		},
		{
			property: "og:title",
			content: "Studio — Prime Router"
		},
		{
			property: "og:description",
			content: "API, eventos, MCP e documentação da plataforma."
		},
		{
			property: "og:type",
			content: "website"
		},
		{
			name: "twitter:card",
			content: "summary"
		}
	] }),
	component: lazyRouteComponent($$splitComponentImporter$15, "component")
});
var $$splitComponentImporter$14 = () => import("./tesouraria-CmeggdI7.mjs");
var Route$17 = createFileRoute("/_authenticated/tesouraria")({
	head: () => ({ meta: [{ title: "Tesouraria — Prime Router" }] }),
	component: lazyRouteComponent($$splitComponentImporter$14, "component")
});
var $$splitComponentImporter$13 = () => import("./veiculos-DVCKKVrT.mjs");
var Route$16 = createFileRoute("/_authenticated/veiculos")({
	head: () => ({ meta: [
		{ title: "Carrinhas e manutenção — Prime Router" },
		{
			name: "description",
			content: "Atribuição de carrinhas a estafetas, quilómetros e pedidos de manutenção."
		},
		{
			property: "og:title",
			content: "Carrinhas e manutenção — Prime Router"
		},
		{
			property: "og:description",
			content: "Atribuição de carrinhas, quilómetros e pedidos de manutenção."
		}
	] }),
	component: lazyRouteComponent($$splitComponentImporter$13, "component")
});
var $$splitComponentImporter$12 = () => import("./zonas-IArcSQg0.mjs");
var Route$15 = createFileRoute("/_authenticated/zonas")({
	head: () => ({ meta: [
		{ title: "Zonas — Prime Router" },
		{
			name: "description",
			content: "Zonas geográficas de atuação, códigos postais, carrinhas e estafetas atribuídos."
		},
		{
			property: "og:title",
			content: "Zonas — Prime Router"
		},
		{
			property: "og:description",
			content: "Zonas de atuação com carrinha e estafeta fixos ou dinâmicos."
		},
		{
			property: "og:type",
			content: "website"
		},
		{
			name: "twitter:card",
			content: "summary"
		}
	] }),
	component: lazyRouteComponent($$splitComponentImporter$12, "component")
});
var $$splitComponentImporter$11 = () => import("./app.index-C9sQE-jv.mjs");
var Route$14 = createFileRoute("/_authenticated/app/")({
	head: () => ({ meta: [
		{ title: "Rota do dia — Estafeta CTT" },
		{
			name: "description",
			content: "Sequência de paradas do dia, com estado, objetos e navegação assistida."
		},
		{
			property: "og:title",
			content: "Rota do dia — Estafeta CTT"
		},
		{
			property: "og:description",
			content: "Sequência de paradas do dia, com estado e navegação assistida."
		}
	] }),
	component: lazyRouteComponent($$splitComponentImporter$11, "component")
});
var $$splitComponentImporter$10 = () => import("./app.carga-C9Ms97Th.mjs");
var Route$13 = createFileRoute("/_authenticated/app/carga")({
	head: () => ({ meta: [
		{ title: "Carga do dia — Prime Router" },
		{
			name: "description",
			content: "Confira os objetos a carregar na carrinha, leia etiquetas e acrescente paradas autorizadas."
		},
		{
			property: "og:title",
			content: "Carga do dia — Prime Router"
		},
		{
			property: "og:description",
			content: "Conferência da carga, leitura de etiquetas e paradas autorizadas."
		}
	] }),
	component: lazyRouteComponent($$splitComponentImporter$10, "component")
});
var $$splitComponentImporter$9 = () => import("./app.custos-BwBA_P3W.mjs");
var Route$12 = createFileRoute("/_authenticated/app/custos")({
	head: () => ({ meta: [
		{ title: "Custos em rota — Prime Router" },
		{
			name: "description",
			content: "Registe combustível, portagens e estacionamento com comprovativo e acompanhe o reembolso."
		},
		{
			property: "og:title",
			content: "Custos em rota — Prime Router"
		},
		{
			property: "og:description",
			content: "Custos em rota com comprovativo e estado do reembolso."
		}
	] }),
	component: lazyRouteComponent($$splitComponentImporter$9, "component")
});
var $$splitComponentImporter$8 = () => import("./app.fecho-DVxp9xAJ.mjs");
var Route$11 = createFileRoute("/_authenticated/app/fecho")({
	head: () => ({ meta: [{ title: "Fecho Cego — Prime Router" }] }),
	component: lazyRouteComponent($$splitComponentImporter$8, "component")
});
var $$splitComponentImporter$7 = () => import("./app.ponto-DQunQ4mu.mjs");
var Route$10 = createFileRoute("/_authenticated/app/ponto")({
	head: () => ({ meta: [
		{ title: "Registo de ponto — Estafeta CTT" },
		{
			name: "description",
			content: "Início de dia, pausas e fim de expediente com registo de localização."
		},
		{
			property: "og:title",
			content: "Registo de ponto — Estafeta CTT"
		},
		{
			property: "og:description",
			content: "Início de dia, pausas e fim de expediente com localização."
		}
	] }),
	component: lazyRouteComponent($$splitComponentImporter$7, "component")
});
var $$splitComponentImporter$6 = () => import("./app.recibos-DdI1wo_6.mjs");
var Route$9 = createFileRoute("/_authenticated/app/recibos")({
	head: () => ({ meta: [{ title: "Meus Recibos — Prime Router" }] }),
	component: lazyRouteComponent($$splitComponentImporter$6, "component")
});
var $$splitComponentImporter$5 = () => import("./app.resumo-lHCKXAS6.mjs");
var Route$8 = createFileRoute("/_authenticated/app/resumo")({
	head: () => ({ meta: [
		{ title: "Resumo e proventos — Estafeta CTT" },
		{
			name: "description",
			content: "Paradas atendidas, insucessos e proventos acumulados por rota."
		},
		{
			property: "og:title",
			content: "Resumo e proventos — Estafeta CTT"
		},
		{
			property: "og:description",
			content: "Paradas atendidas, insucessos e proventos acumulados."
		}
	] }),
	component: lazyRouteComponent($$splitComponentImporter$5, "component")
});
var $$splitComponentImporter$4 = () => import("./rotas.index-Ceh7LWFE.mjs");
var Route$7 = createFileRoute("/_authenticated/rotas/")({
	head: () => ({ meta: [
		{ title: "Rotas — Prime Router" },
		{
			name: "description",
			content: "Criação, otimização e acompanhamento das rotas diárias de entrega e recolha."
		},
		{
			property: "og:title",
			content: "Rotas — Prime Router"
		},
		{
			property: "og:description",
			content: "Criação e acompanhamento das rotas diárias."
		}
	] }),
	component: lazyRouteComponent($$splitComponentImporter$4, "component")
});
var Route$6 = createFileRoute("/_authenticated/studio/")({ beforeLoad: () => {
	throw redirect({ to: "/studio/api" });
} });
var $$splitComponentImporter$3 = () => import("./studio.api-Chvzgs5b.mjs");
var Route$5 = createFileRoute("/_authenticated/studio/api")({
	head: () => ({ meta: [{ title: "Studio API — Prime Router" }, {
		name: "description",
		content: "OpenAPI / Swagger com todas as rotas de dados."
	}] }),
	component: lazyRouteComponent($$splitComponentImporter$3, "component")
});
var $$splitComponentImporter$2 = () => import("./studio.docs-hhbsOWHj.mjs");
var Route$4 = createFileRoute("/_authenticated/studio/docs")({
	head: () => ({ meta: [{ title: "Studio Doc — Prime Router" }, {
		name: "description",
		content: "Documentação completa da plataforma e design system."
	}] }),
	component: lazyRouteComponent($$splitComponentImporter$2, "component")
});
var $$splitComponentImporter$1 = () => import("./studio.mcp-DwgEtTaU.mjs");
var Route$3 = createFileRoute("/_authenticated/studio/mcp")({
	head: () => ({ meta: [{ title: "Studio MCP — Prime Router" }, {
		name: "description",
		content: "Servidor MCP para desenvolvimento assistido por IA."
	}] }),
	component: lazyRouteComponent($$splitComponentImporter$1, "component")
});
var $$splitComponentImporter = () => import("./studio.webhooks-DnUtRt_z.mjs");
var Route$2 = createFileRoute("/_authenticated/studio/webhooks")({
	head: () => ({ meta: [{ title: "Studio Webhook — Prime Router" }, {
		name: "description",
		content: "Catálogo de todos os eventos da plataforma."
	}] }),
	component: lazyRouteComponent($$splitComponentImporter, "component")
});
var SPEC_default = "# SPEC.md — Prime Router (estado real, v2.0.0)\n\nEspecificação do sistema tal como está implementado. Substitui a SPEC original (React Native/Flutter, Mapbox, PostGIS), que serviu de ponto de partida.\n\n## 1. Visão geral\nPlataforma híbrida para gestão de entregas e recolhas de estafetas em Portugal:\n- **Gestão (web)** — painel, rotas, estafetas, carrinhas, custos, relatórios/SLA e Studio.\n- **App do estafeta (PWA, mobile-first)** — rota do dia, parada com geofencing, ponto, resumo; funciona sem rede.\n\nUma única base de dados e um único login; a área mostrada depende do papel.\n\n## 2. Arquitetura real\n| Camada | Implementação |\n|---|---|\n| Frontend | TanStack Start v1 (React 19, Vite 7), Tailwind CSS v4, shadcn/ui, lucide-react |\n| Mapas | Leaflet + react-leaflet com OpenStreetMap (sem chave), carregado só no cliente |\n| Geocodificação | Nominatim (OpenStreetMap) |\n| Backend | Lovable Cloud (PostgreSQL, Auth, RLS) |\n| Servidor | Server routes TanStack em `/api/public/*` (OpenAPI e MCP) |\n| Offline | Fila local em `localStorage` (`ctt.fila-sincronizacao`) |\n| Gráficos | recharts |\n\nDiferenças face à SPEC original: app do estafeta é PWA (não React Native/Flutter); distâncias/geofencing calculados no cliente (Haversine) em vez de PostGIS; mapas OSM em vez de Mapbox/Google; tempo real via recarregamento de consultas.\n\n## 3. Papéis e acesso\n| Papel | Rótulo | Área |\n|---|---|---|\n| god | God (bypass invisível) | Gestão + Studio |\n| super_admin | Super Administrador | Gestão + Studio |\n| admin | Administrador Empresa | Gestão + Studio |\n| colaborador | Colaborador | Gestão + Studio |\n| estafeta | Estafeta | App |\n\n- Papéis em tabela própria `user_roles`; verificação com `has_role` / `is_gestor` (SECURITY DEFINER).\n- Sem registo público, sem login social. Acessos criados pela administração (Admin Empresa ou God).\n- Confirmação de e-mail desativada: contas ficam prontas a usar.\n\n## 4. Páginas\n| Caminho | Área | Função |\n|---|---|---|\n| `/` | Pública | Página institucional |\n| `/auth` | Pública | Entrada por e-mail/palavra-passe |\n| `/dashboard` | Gestão | KPIs do dia, mapa, financeiro, alertas SLA |\n| `/rotas`, `/rotas/$id` | Gestão | Criação (moradas \"cliente \\| morada \\| código postal\"), detalhe, atribuição, auditoria, otimização |\n| `/estafetas` | Gestão | Cadastro e ponto do dia |\n| `/veiculos` | Gestão | Carrinhas, atribuição, manutenção |\n| `/custos` | Gestão | Custos em euros |\n| `/relatorios` | Gestão | Produtividade, SLA, proventos |\n| `/app` | Estafeta | Rota do dia, mapa, sincronização |\n| `/app/parada/$id` | Estafeta | Geofencing, checklist, comprovativo, foto, insucesso, Waze/Maps |\n| `/app/ponto` | Estafeta | Início/pausa/fim com localização |\n| `/app/resumo` | Estafeta | Atendidas e proventos |\n| `/studio/api` | Studio | OpenAPI / Swagger |\n| `/studio/webhooks` | Studio | Catálogo de eventos |\n| `/studio/mcp` | Studio | Servidor MCP (desenvolvimento assistido por IA) |\n| `/studio/docs` | Studio | Documentação e design system |\n\nEndpoints públicos (sem dados pessoais): `GET /api/public/openapi.json`, `GET|POST /api/public/mcp` (JSON-RPC 2.0).\n\n## 5. Modelo de dados\n- **profiles**: id, nome, telefone, carta_conducao, base, ativo.\n- **user_roles**: user_id, role (enum app_role).\n- **vehicles**: matricula, modelo, estado (ativa/manutencao/inativa), km, estafeta_id, proxima_manutencao.\n- **delivery_routes**: nome, data, estado (planeada/em_curso/concluida/cancelada), estafeta_id, vehicle_id, valor_por_parada.\n- **stops**: route_id, ordem, tipo (entrega/recolha), cliente, morada, codigo_postal, telefone, lat, lng, objetos, estado (pendente/em_curso/entregue/insucesso), checklist (JSONB), assinatura_nome, foto_url, motivo_insucesso, iniciada_em, concluida_em.\n- **time_entries**: user_id, tipo (inicio_dia/pausa_inicio/pausa_fim/fim_dia), lat, lng.\n- **expenses**: user_id, route_id, tipo, valor (€), descricao, data.\n- **maintenance_requests**: vehicle_id, descricao, estado, criado_por.\n\nRLS: gestores veem e gerem tudo; estafeta só as suas rotas, paradas e registos. Trigger `handle_new_user` cria perfil e papel.\n\n## 6. Regras de negócio\n- Pagamento por parada atendida: `valor_por_parada × paradas entregues`.\n- Geofencing: parada só inicia dentro de **120 m**.\n- SLA de permanência: **12 min** por parada.\n- Otimização: vizinho mais próximo sobre as coordenadas.\n- Insucesso exige motivo (logística reversa).\n- Fotografia comprimida no aparelho antes de guardar.\n\n## 7. Offline-first\nAtualizações de paradas e ponto sem rede entram numa fila local e são enviadas por ordem quando a ligação volta (botão \"Sincronizar\" e evento `online`).\n\n## 8. Eventos (Studio Webhook)\nauth.sessao_iniciada, utilizador.criado, rota.criada, rota.atribuida, rota.estado_alterado, rota.otimizada, parada.iniciada, parada.proximidade, parada.entregue, parada.insucesso, parada.fora_sla, ponto.registado, sincronizacao.concluida, veiculo.registado, veiculo.manutencao_pedida, custo.registado.\nEnvelope: `{ \"evento\", \"ocorrido_em\", \"dados\" }`. Envio para n8n/WhatsApp pendente de configuração do destino.\n\n## 9. Studio MCP\nFerramentas só de leitura: `get_spec`, `list_routes`, `get_schema`, `list_events`, `get_design_tokens`, `get_openapi`.\n\n## 10. Design system\n- Corporativo e minimalista, sem elementos lúdicos. Tipografia Inter.\n- Cores (OKLCH): primário vermelho CTT `0.575 0.232 28.5`; secundário azul escuro `0.32 0.088 253`; sucesso `0.47 0.125 152`; aviso `0.73 0.165 65`; destrutivo `0.56 0.225 27`; info `0.52 0.12 253`.\n- Só tokens semânticos (sem cores fixas nos componentes). Modo escuro automático.\n- Alvos de toque ≥ 48 px (`touch-target`); números tabulares (`numeric-data`); moeda `pt-PT` em euros.\n\n## 11. Fora do âmbito atual\nIntegração oficial CTT, n8n + Evolution API (WhatsApp), pagamentos, leitura de códigos de barras/OCR, telemetria em segundo plano nativa, PostGIS.\n";
/**
* Servidor MCP (JSON-RPC 2.0 sobre HTTP) — só leitura, sem dados pessoais.
* Destina-se exclusivamente a desenvolvimento assistido por IA.
*/
var cors$1 = {
	"Access-Control-Allow-Origin": "*",
	"Access-Control-Allow-Methods": "GET, POST, OPTIONS",
	"Access-Control-Allow-Headers": "content-type, mcp-session-id, mcp-protocol-version"
};
var Rpc = objectType({
	jsonrpc: literalType("2.0"),
	id: unionType([stringType().max(100), numberType()]).optional(),
	method: stringType().max(100),
	params: recordType(stringType(), unknownType()).optional()
});
function texto(dados) {
	return { content: [{
		type: "text",
		text: typeof dados === "string" ? dados : JSON.stringify(dados, null, 2)
	}] };
}
function chamar(nome, args) {
	switch (nome) {
		case "get_spec": return texto(SPEC_default);
		case "list_routes": return texto(ROTAS_APP);
		case "get_schema": return texto(typeof args["table"] === "string" ? TABELAS.filter((x) => x.nome === args["table"]) : TABELAS);
		case "list_events": return texto(EVENTOS);
		case "get_design_tokens": return texto(TOKENS);
		case "get_openapi": return texto(buildOpenApi(processModule.env["SUPABASE_URL"] ?? ""));
		default: return null;
	}
}
var Route$1 = createFileRoute("/api/public/mcp")({ server: { handlers: {
	OPTIONS: async () => new Response(null, {
		status: 204,
		headers: cors$1
	}),
	GET: async () => Response.json({
		name: APP_NAME,
		version: APP_VERSION,
		transport: "http (JSON-RPC 2.0)",
		tools: MCP_TOOLS.map((t) => t.name)
	}, { headers: cors$1 }),
	POST: async ({ request }) => {
		let body;
		try {
			body = await request.json();
		} catch {
			return Response.json({
				jsonrpc: "2.0",
				id: null,
				error: {
					code: -32700,
					message: "Parse error"
				}
			}, {
				status: 400,
				headers: cors$1
			});
		}
		const parsed = Rpc.safeParse(body);
		if (!parsed.success) return Response.json({
			jsonrpc: "2.0",
			id: null,
			error: {
				code: -32600,
				message: "Invalid Request"
			}
		}, {
			status: 400,
			headers: cors$1
		});
		const { id, method, params } = parsed.data;
		if (id === void 0) return new Response(null, {
			status: 202,
			headers: cors$1
		});
		const ok = (result) => Response.json({
			jsonrpc: "2.0",
			id,
			result
		}, { headers: cors$1 });
		const err = (code, message) => Response.json({
			jsonrpc: "2.0",
			id,
			error: {
				code,
				message
			}
		}, { headers: cors$1 });
		switch (method) {
			case "initialize": return ok({
				protocolVersion: "2025-06-18",
				capabilities: { tools: {} },
				serverInfo: {
					name: "rotas-ctt-studio",
					version: APP_VERSION
				}
			});
			case "ping": return ok({});
			case "tools/list": return ok({ tools: MCP_TOOLS });
			case "tools/call": {
				const nome = String(params?.["name"] ?? "");
				const res = chamar(nome, params?.["arguments"] ?? {});
				return res ? ok(res) : err(-32602, `Ferramenta desconhecida: ${nome}`);
			}
			default: return err(-32601, `Método não suportado: ${method}`);
		}
	}
} } });
var cors = {
	"Access-Control-Allow-Origin": "*",
	"Access-Control-Allow-Methods": "GET, OPTIONS",
	"Access-Control-Allow-Headers": "content-type"
};
var Route = createFileRoute("/api/public/openapi.json")({ server: { handlers: {
	OPTIONS: async () => new Response(null, {
		status: 204,
		headers: cors
	}),
	GET: async () => Response.json(buildOpenApi(processModule.env["SUPABASE_URL"] ?? ""), { headers: cors })
} } });
var IndexRoute = Route$28.update({
	id: "/",
	path: "/",
	getParentRoute: () => Route$29
});
var AuthenticatedRouteRoute = Route$27.update({
	id: "/_authenticated",
	getParentRoute: () => Route$29
});
var AuthRoute = Route$26.update({
	id: "/auth",
	path: "/auth",
	getParentRoute: () => Route$29
});
var AuthenticatedCustosRoute = Route$25.update({
	id: "/custos",
	path: "/custos",
	getParentRoute: () => AuthenticatedRouteRoute
});
var AuthenticatedDashboardRoute = Route$24.update({
	id: "/dashboard",
	path: "/dashboard",
	getParentRoute: () => AuthenticatedRouteRoute
});
var AuthenticatedDefinicoesRoute = Route$23.update({
	id: "/definicoes",
	path: "/definicoes",
	getParentRoute: () => AuthenticatedRouteRoute
});
var AuthenticatedEstafetasRoute = Route$22.update({
	id: "/estafetas",
	path: "/estafetas",
	getParentRoute: () => AuthenticatedRouteRoute
});
var AuthenticatedMapaRoute = Route$21.update({
	id: "/mapa",
	path: "/mapa",
	getParentRoute: () => AuthenticatedRouteRoute
});
var AuthenticatedOcorrenciasRoute = Route$20.update({
	id: "/ocorrencias",
	path: "/ocorrencias",
	getParentRoute: () => AuthenticatedRouteRoute
});
var AuthenticatedRelatoriosRoute = Route$19.update({
	id: "/relatorios",
	path: "/relatorios",
	getParentRoute: () => AuthenticatedRouteRoute
});
var AuthenticatedStudioRoute = Route$18.update({
	id: "/studio",
	path: "/studio",
	getParentRoute: () => AuthenticatedRouteRoute
});
var AuthenticatedTesourariaRoute = Route$17.update({
	id: "/tesouraria",
	path: "/tesouraria",
	getParentRoute: () => AuthenticatedRouteRoute
});
var AuthenticatedVeiculosRoute = Route$16.update({
	id: "/veiculos",
	path: "/veiculos",
	getParentRoute: () => AuthenticatedRouteRoute
});
var AuthenticatedZonasRoute = Route$15.update({
	id: "/zonas",
	path: "/zonas",
	getParentRoute: () => AuthenticatedRouteRoute
});
var AuthenticatedAppIndexRoute = Route$14.update({
	id: "/app/",
	path: "/app/",
	getParentRoute: () => AuthenticatedRouteRoute
});
var AuthenticatedAppCargaRoute = Route$13.update({
	id: "/app/carga",
	path: "/app/carga",
	getParentRoute: () => AuthenticatedRouteRoute
});
var AuthenticatedAppCustosRoute = Route$12.update({
	id: "/app/custos",
	path: "/app/custos",
	getParentRoute: () => AuthenticatedRouteRoute
});
var AuthenticatedAppFechoRoute = Route$11.update({
	id: "/app/fecho",
	path: "/app/fecho",
	getParentRoute: () => AuthenticatedRouteRoute
});
var AuthenticatedAppPontoRoute = Route$10.update({
	id: "/app/ponto",
	path: "/app/ponto",
	getParentRoute: () => AuthenticatedRouteRoute
});
var AuthenticatedAppRecibosRoute = Route$9.update({
	id: "/app/recibos",
	path: "/app/recibos",
	getParentRoute: () => AuthenticatedRouteRoute
});
var AuthenticatedAppResumoRoute = Route$8.update({
	id: "/app/resumo",
	path: "/app/resumo",
	getParentRoute: () => AuthenticatedRouteRoute
});
var AuthenticatedRotasIndexRoute = Route$7.update({
	id: "/rotas/",
	path: "/rotas/",
	getParentRoute: () => AuthenticatedRouteRoute
});
var AuthenticatedRotasIdRoute = Route$31.update({
	id: "/rotas/$id",
	path: "/rotas/$id",
	getParentRoute: () => AuthenticatedRouteRoute
});
var AuthenticatedStudioIndexRoute = Route$6.update({
	id: "/",
	path: "/",
	getParentRoute: () => AuthenticatedStudioRoute
});
var AuthenticatedStudioApiRoute = Route$5.update({
	id: "/api",
	path: "/api",
	getParentRoute: () => AuthenticatedStudioRoute
});
var AuthenticatedStudioDocsRoute = Route$4.update({
	id: "/docs",
	path: "/docs",
	getParentRoute: () => AuthenticatedStudioRoute
});
var AuthenticatedStudioMcpRoute = Route$3.update({
	id: "/mcp",
	path: "/mcp",
	getParentRoute: () => AuthenticatedStudioRoute
});
var AuthenticatedStudioWebhooksRoute = Route$2.update({
	id: "/webhooks",
	path: "/webhooks",
	getParentRoute: () => AuthenticatedStudioRoute
});
var ApiPublicMcpRoute = Route$1.update({
	id: "/api/public/mcp",
	path: "/api/public/mcp",
	getParentRoute: () => Route$29
});
var ApiPublicOpenapiDotjsonRoute = Route.update({
	id: "/api/public/openapi.json",
	path: "/api/public/openapi.json",
	getParentRoute: () => Route$29
});
var AuthenticatedAppParadaIdRoute = Route$30.update({
	id: "/app/parada/$id",
	path: "/app/parada/$id",
	getParentRoute: () => AuthenticatedRouteRoute
});
var AuthenticatedStudioRouteChildren = {
	AuthenticatedStudioApiRoute,
	AuthenticatedStudioDocsRoute,
	AuthenticatedStudioMcpRoute,
	AuthenticatedStudioWebhooksRoute,
	AuthenticatedStudioIndexRoute
};
var AuthenticatedRouteRouteChildren = {
	AuthenticatedCustosRoute,
	AuthenticatedDashboardRoute,
	AuthenticatedDefinicoesRoute,
	AuthenticatedEstafetasRoute,
	AuthenticatedMapaRoute,
	AuthenticatedOcorrenciasRoute,
	AuthenticatedRelatoriosRoute,
	AuthenticatedStudioRoute: AuthenticatedStudioRoute._addFileChildren(AuthenticatedStudioRouteChildren),
	AuthenticatedTesourariaRoute,
	AuthenticatedVeiculosRoute,
	AuthenticatedZonasRoute,
	AuthenticatedAppCargaRoute,
	AuthenticatedAppCustosRoute,
	AuthenticatedAppFechoRoute,
	AuthenticatedAppPontoRoute,
	AuthenticatedAppRecibosRoute,
	AuthenticatedAppResumoRoute,
	AuthenticatedRotasIdRoute,
	AuthenticatedAppIndexRoute,
	AuthenticatedRotasIndexRoute,
	AuthenticatedAppParadaIdRoute
};
var rootRouteChildren = {
	IndexRoute,
	AuthenticatedRouteRoute: AuthenticatedRouteRoute._addFileChildren(AuthenticatedRouteRouteChildren),
	AuthRoute,
	ApiPublicMcpRoute,
	ApiPublicOpenapiDotjsonRoute
};
var routeTree = Route$29._addFileChildren(rootRouteChildren)._addFileTypes();
var getRouter = () => {
	const queryClient = new QueryClient();
	return createRouter({
		routeTree,
		context: { queryClient },
		scrollRestoration: true,
		defaultPreloadStaleTime: 0
	});
};
//#endregion
export { getRouter };
