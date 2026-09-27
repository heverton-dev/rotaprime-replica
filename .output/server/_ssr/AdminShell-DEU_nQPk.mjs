import { i as __toESM } from "../_runtime.mjs";
import { t as supabase } from "./client-D_6z5-_k.mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { m as require_jsx_runtime } from "../_libs/@radix-ui/react-avatar+[...].mjs";
import { n as useAuth } from "./auth-BAl5ZbN2.mjs";
import { a as ROLE_LABELS } from "./domain-BgAOnWux.mjs";
import { t as cn } from "./utils-C_uf36nf.mjs";
import { t as Button } from "./button-BLZ6ednA.mjs";
import { $ as ChevronsRight, F as MapPinned, G as Euro, J as CodeXml, L as LogOut, N as Moon, P as Menu, _ as Settings, b as Route, d as Sun, et as ChevronsLeft, i as Users, o as Truck, ot as ChartColumn, p as Smartphone, q as Command, r as Wallet, s as TriangleAlert, t as X, v as Search, w as Radar, z as LayoutDashboard } from "../_libs/lucide-react.mjs";
import { n as DialogContent, o as DialogTitle, t as Dialog } from "./dialog-C5tvgIfN.mjs";
import { t as Logo } from "./Logo-C5wqdUQt.mjs";
import { n as useTema } from "./tema-gYg_wY2C.mjs";
import { _ as useNavigate, g as Link, l as useRouterState } from "../_libs/@tanstack/react-router+[...].mjs";
import { i as useQueryClient, n as useQuery } from "../_libs/tanstack__react-query.mjs";
import { a as Trigger, i as Root3, n as Portal, r as Provider, t as Content2 } from "../_libs/radix-ui__react-tooltip.mjs";
import { t as _e } from "../_libs/cmdk.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/AdminShell-DEU_nQPk.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var TooltipProvider = Provider;
var Tooltip = Root3;
var TooltipTrigger = Trigger;
var TooltipContent = import_react.forwardRef(({ className, sideOffset = 4, ...props }, ref) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Portal, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Content2, {
	ref,
	sideOffset,
	className: cn("z-50 overflow-hidden rounded-md bg-foreground px-3 py-1.5 text-xs text-background shadow-elev-2 animate-in fade-in-0 zoom-in-95 data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=closed]:zoom-out-95 data-[side=bottom]:slide-in-from-top-2 data-[side=left]:slide-in-from-right-2 data-[side=right]:slide-in-from-left-2 data-[side=top]:slide-in-from-bottom-2 origin-(--radix-tooltip-content-transform-origin)", className),
	...props
}) }));
TooltipContent.displayName = Content2.displayName;
/**
* Cabeçalho flutuante padrão das páginas: título, descrição e ações.
* Fica fixo no topo com fundo translúcido enquanto o conteúdo desliza por baixo.
*/
function PageHeader({ titulo, descricao, acoes, antes, className }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("header", {
		className: cn("header-floating border-b border-border bg-card print:hidden", className),
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "flex items-center justify-between gap-3 px-4 py-3 md:px-8 md:py-4",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex min-w-0 items-center gap-2",
				children: [antes, /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "min-w-0",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
						className: "truncate text-lg leading-tight md:text-xl",
						children: titulo
					}), descricao ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-0.5 truncate text-xs text-muted-foreground md:text-sm",
						children: descricao
					}) : null]
				})]
			}), acoes ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "flex shrink-0 items-center gap-2",
				children: acoes
			}) : null]
		})
	});
}
/**
* Estrutura do menu lateral da empresa, ordenada pelo fluxo do dia:
* acompanhar a operação → gerir a equipa e a frota → fechar contas → sistema.
*/
var GRUPOS_NAVEGACAO = [
	{
		id: "operacao",
		titulo: "Operação",
		itens: [
			{
				to: "/dashboard",
				label: "Painel",
				descricao: "Indicadores do dia e relatórios",
				icon: LayoutDashboard,
				tecla: "p"
			},
			{
				to: "/mapa",
				label: "Mapa ao vivo",
				descricao: "Estafetas em tempo real e alertas",
				icon: Radar,
				contador: "alertas",
				tecla: "m"
			},
			{
				to: "/rotas",
				label: "Rotas",
				descricao: "Rotas do dia, paradas e otimização",
				icon: Route,
				tecla: "r"
			},
			{
				to: "/zonas",
				label: "Zonas",
				descricao: "Áreas de atuação, códigos postais e atribuições",
				icon: MapPinned,
				tecla: "z"
			},
			{
				to: "/ocorrencias",
				label: "Ocorrências",
				descricao: "Registo e classificação de incidentes",
				icon: TriangleAlert,
				contador: "ocorrenciasAbertas",
				tecla: "o"
			}
		]
	},
	{
		id: "equipa",
		titulo: "Equipa e frota",
		itens: [{
			to: "/estafetas",
			label: "Estafetas",
			descricao: "Fichas, ponto e permissões",
			icon: Users,
			tecla: "e"
		}, {
			to: "/veiculos",
			label: "Carrinhas",
			descricao: "Frota, atribuições e manutenção",
			icon: Truck,
			tecla: "c"
		}]
	},
	{
		id: "financeiro",
		titulo: "Financeiro",
		itens: [
			{
				to: "/custos",
				label: "Custos",
				descricao: "Despesas em rota e reembolsos",
				icon: Euro,
				contador: "custosPendentes",
				tecla: "d"
			},
			{
				to: "/tesouraria",
				label: "Tesouraria",
				descricao: "Aprovação de fechos e processamento de pagamentos",
				icon: Wallet,
				tecla: "t"
			},
			{
				to: "/relatorios",
				label: "Relatórios e SLA",
				descricao: "Produtividade, SLA e proventos",
				icon: ChartColumn,
				tecla: "l"
			}
		]
	},
	{
		id: "sistema",
		titulo: "Sistema",
		itens: [
			{
				to: "/definicoes",
				label: "Definições",
				descricao: "Valores, política de custos e pagamentos",
				icon: Settings,
				papeis: [
					"god",
					"super_admin",
					"admin"
				],
				tecla: "x"
			},
			{
				to: "/studio/api",
				label: "Studio",
				descricao: "API, eventos, MCP e documentação",
				icon: CodeXml,
				papeis: [
					"god",
					"super_admin",
					"admin"
				],
				tecla: "s"
			},
			{
				to: "/app",
				label: "Ambiente do estafeta",
				descricao: "Abrir a app como estafeta",
				icon: Smartphone,
				tecla: "a"
			}
		]
	}
];
/** Prefixo usado para marcar o item ativo (o Studio tem várias sub-páginas). */
function baseDoItem(to) {
	return to.startsWith("/studio") ? "/studio" : to;
}
function itemAtivo(to, pathname) {
	const base = baseDoItem(to);
	if (base === "/app") return pathname === "/app" || pathname.startsWith("/app/");
	return pathname === base || pathname.startsWith(base + "/");
}
var Command$2 = import_react.forwardRef(({ className, ...props }, ref) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(_e, {
	ref,
	className: cn("flex h-full w-full flex-col overflow-hidden rounded-md bg-popover text-popover-foreground", className),
	...props
}));
Command$2.displayName = _e.displayName;
var CommandInput = import_react.forwardRef(({ className, ...props }, ref) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
	className: "flex items-center border-b px-3",
	"cmdk-input-wrapper": "",
	children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Search, { className: "mr-2 h-4 w-4 shrink-0 opacity-50" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(_e.Input, {
		ref,
		className: cn("flex h-10 w-full rounded-md bg-transparent py-3 text-sm outline-none placeholder:text-muted-foreground disabled:cursor-not-allowed disabled:opacity-50", className),
		...props
	})]
}));
CommandInput.displayName = _e.Input.displayName;
var CommandList = import_react.forwardRef(({ className, ...props }, ref) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(_e.List, {
	ref,
	className: cn("max-h-[300px] overflow-y-auto overflow-x-hidden", className),
	...props
}));
CommandList.displayName = _e.List.displayName;
var CommandEmpty = import_react.forwardRef((props, ref) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(_e.Empty, {
	ref,
	className: "py-6 text-center text-sm",
	...props
}));
CommandEmpty.displayName = _e.Empty.displayName;
var CommandGroup = import_react.forwardRef(({ className, ...props }, ref) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(_e.Group, {
	ref,
	className: cn("overflow-hidden p-1 text-foreground [&_[cmdk-group-heading]]:px-2 [&_[cmdk-group-heading]]:py-1.5 [&_[cmdk-group-heading]]:text-xs [&_[cmdk-group-heading]]:font-medium [&_[cmdk-group-heading]]:text-muted-foreground", className),
	...props
}));
CommandGroup.displayName = _e.Group.displayName;
var CommandSeparator = import_react.forwardRef(({ className, ...props }, ref) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(_e.Separator, {
	ref,
	className: cn("-mx-1 h-px bg-border", className),
	...props
}));
CommandSeparator.displayName = _e.Separator.displayName;
var CommandItem = import_react.forwardRef(({ className, ...props }, ref) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(_e.Item, {
	ref,
	className: cn("relative flex cursor-default gap-2 select-none items-center rounded-sm px-2 py-1.5 text-sm outline-none data-[disabled=true]:pointer-events-none data-[selected=true]:bg-accent data-[selected=true]:text-accent-foreground data-[disabled=true]:opacity-50 [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0", className),
	...props
}));
CommandItem.displayName = _e.Item.displayName;
var CommandShortcut = ({ className, ...props }) => {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
		className: cn("ml-auto text-xs tracking-widest text-muted-foreground", className),
		...props
	});
};
CommandShortcut.displayName = "CommandShortcut";
var CHAVE_RECOLHIDO = "pr.menu-recolhido";
/** Pesquisa sem acentos e sem distinção de maiúsculas (substring, não difusa). */
function normalizar(t) {
	return t.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
}
function filtroPaleta(valor, pesquisa) {
	return normalizar(valor).includes(normalizar(pesquisa.trim())) ? 1 : 0;
}
/** Contadores ao vivo apresentados junto aos itens do menu. */
function useContadores(ativo) {
	const qc = useQueryClient();
	const query = useQuery({
		queryKey: ["nav-contadores"],
		enabled: ativo,
		refetchInterval: 6e4,
		queryFn: async () => {
			const [a, c, o] = await Promise.all([
				supabase.from("courier_alerts").select("id", {
					count: "exact",
					head: true
				}).eq("estado", "aberto"),
				supabase.from("expenses").select("id", {
					count: "exact",
					head: true
				}).eq("estado", "pendente").eq("reembolsavel", true),
				supabase.from("incidents").select("id", {
					count: "exact",
					head: true
				}).eq("estado", "aberta")
			]);
			return {
				alertas: a.count ?? 0,
				custosPendentes: c.count ?? 0,
				ocorrenciasAbertas: o.count ?? 0
			};
		}
	});
	(0, import_react.useEffect)(() => {
		if (!ativo) return;
		const canal = supabase.channel("nav-contadores").on("postgres_changes", {
			event: "*",
			schema: "public",
			table: "courier_alerts"
		}, () => qc.invalidateQueries({ queryKey: ["nav-contadores"] })).on("postgres_changes", {
			event: "*",
			schema: "public",
			table: "expenses"
		}, () => qc.invalidateQueries({ queryKey: ["nav-contadores"] })).on("postgres_changes", {
			event: "*",
			schema: "public",
			table: "incidents"
		}, () => qc.invalidateQueries({ queryKey: ["nav-contadores"] })).subscribe();
		return () => {
			supabase.removeChannel(canal);
		};
	}, [ativo, qc]);
	return query.data ?? {
		alertas: 0,
		custosPendentes: 0,
		ocorrenciasAbertas: 0
	};
}
function iniciais(nome) {
	return nome.split(/\s+/).filter(Boolean).slice(0, 2).map((p) => p[0]?.toUpperCase()).join("");
}
function AdminShell({ titulo, descricao, acoes, children }) {
	const { nome, roles, user } = useAuth();
	const navigate = useNavigate();
	const queryClient = useQueryClient();
	const pathname = useRouterState({ select: (s) => s.location.pathname });
	const [abertoMobile, setAbertoMobile] = (0, import_react.useState)(false);
	const [recolhido, setRecolhido] = (0, import_react.useState)(false);
	const [paleta, setPaleta] = (0, import_react.useState)(false);
	const tema = useTema();
	const contadores = useContadores(!!user);
	const avatar = useQuery({
		queryKey: ["meu-avatar", user?.id],
		enabled: !!user,
		staleTime: 3e5,
		queryFn: async () => {
			const { data } = await supabase.from("profiles").select("avatar_url").eq("id", user.id).maybeSingle();
			return data?.avatar_url ?? null;
		}
	});
	(0, import_react.useEffect)(() => {
		setRecolhido(window.localStorage.getItem(CHAVE_RECOLHIDO) === "1");
	}, []);
	const alternarRecolhido = (0, import_react.useCallback)(() => {
		setRecolhido((v) => {
			window.localStorage.setItem(CHAVE_RECOLHIDO, v ? "0" : "1");
			return !v;
		});
	}, []);
	const grupos = (0, import_react.useMemo)(() => GRUPOS_NAVEGACAO.map((g) => ({
		...g,
		itens: g.itens.filter((i) => !i.papeis || i.papeis.some((p) => roles.includes(p)))
	})).filter((g) => g.itens.length > 0), [roles]);
	(0, import_react.useEffect)(() => {
		setAbertoMobile(false);
	}, [pathname]);
	(0, import_react.useEffect)(() => {
		let prefixo = false;
		let temporizador = 0;
		const emCampo = (el) => {
			const t = el;
			if (!t) return false;
			const tag = t.tagName;
			return tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT" || t.isContentEditable;
		};
		const onKey = (e) => {
			if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
				e.preventDefault();
				setPaleta((v) => !v);
				return;
			}
			if (emCampo(e.target) || e.ctrlKey || e.metaKey || e.altKey) return;
			if (e.key === "g") {
				prefixo = true;
				window.clearTimeout(temporizador);
				temporizador = window.setTimeout(() => prefixo = false, 1200);
				return;
			}
			if (prefixo) {
				const item = grupos.flatMap((g) => g.itens).find((i) => i.tecla === e.key.toLowerCase());
				prefixo = false;
				if (item) {
					e.preventDefault();
					navigate({ to: item.to });
				}
			}
		};
		window.addEventListener("keydown", onKey);
		return () => {
			window.removeEventListener("keydown", onKey);
			window.clearTimeout(temporizador);
		};
	}, [grupos, navigate]);
	(0, import_react.useEffect)(() => {
		function tratarKeyDown(e) {
			if (e.key === "Escape" && abertoMobile) setAbertoMobile(false);
		}
		window.addEventListener("keydown", tratarKeyDown);
		return () => window.removeEventListener("keydown", tratarKeyDown);
	}, [abertoMobile]);
	async function sair() {
		await queryClient.cancelQueries();
		queryClient.clear();
		await supabase.auth.signOut();
		navigate({
			to: "/auth",
			replace: true
		});
	}
	const papel = roles.map((r) => ROLE_LABELS[r]).join(", ") || "Sem nível atribuído";
	const contadorDe = (item) => item.contador ? contadores[item.contador] : 0;
	const conteudoMenu = /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TooltipProvider, {
		delayDuration: 200,
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "flex h-full flex-col",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: cn("flex items-center gap-2.5 px-3 pt-4 pb-3", recolhido ? "md:justify-center md:px-2" : ""),
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
						to: "/dashboard",
						className: "flex min-w-0 items-center gap-2.5",
						"aria-label": "Prime Router — Painel",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Logo, {
							size: "sm",
							iconOnly: recolhido,
							variant: "inverso"
						})
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						onClick: () => setAbertoMobile(false),
						"aria-label": "Fechar menu",
						className: "ml-auto flex size-9 items-center justify-center rounded-md hover:bg-sidebar-accent md:hidden",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, { className: "size-5" })
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: cn("px-3 pb-3", recolhido && "md:px-2"),
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Tooltip, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TooltipTrigger, {
						asChild: true,
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							onClick: () => setPaleta(true),
							className: cn("flex h-9 w-full items-center gap-2 rounded-md border border-sidebar-border bg-sidebar-accent/60 px-2.5 text-xs text-sidebar-foreground/80 transition-colors hover:bg-sidebar-accent hover:text-sidebar-foreground focus-visible:ring-2 focus-visible:ring-sidebar-ring focus-visible:outline-none", recolhido && "md:justify-center md:px-0"),
							"aria-label": "Pesquisa rápida (Ctrl+K)",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Search, { className: "size-4 shrink-0" }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: cn("flex-1 text-left", recolhido && "md:hidden"),
									children: "Ir para…"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("kbd", {
									className: cn("hidden items-center gap-0.5 rounded border border-sidebar-border px-1 font-mono text-[10px] opacity-70 sm:inline-flex", recolhido && "md:hidden"),
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Command, { className: "size-2.5" }), "K"]
								})
							]
						})
					}), recolhido ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TooltipContent, {
						side: "right",
						children: "Pesquisa rápida · Ctrl+K"
					}) : null] })
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("nav", {
					className: "flex-1 overflow-y-auto px-3 pb-3",
					"aria-label": "Navegação principal",
					children: grupos.map((g, gi) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: cn(gi > 0 && "mt-4"),
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: cn("eyebrow px-3 pb-1.5 text-sidebar-foreground/55", recolhido && "md:sr-only"),
								children: g.titulo
							}),
							recolhido && gi > 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "mx-auto mb-2 hidden h-px w-6 bg-sidebar-border md:block" }) : null,
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
								className: "space-y-0.5",
								children: g.itens.map((item) => {
									const ativo = itemAtivo(item.to, pathname);
									const n = contadorDe(item);
									const ligacao = /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
										to: item.to,
										"aria-label": n > 0 ? `${item.label} (${n})` : item.label,
										"aria-current": ativo ? "page" : void 0,
										className: cn("group relative flex h-10 items-center gap-3 rounded-md px-3 text-sm font-medium transition-colors focus-visible:ring-2 focus-visible:ring-sidebar-ring focus-visible:outline-none", ativo ? "bg-sidebar-primary text-sidebar-primary-foreground shadow-elev-1" : "text-sidebar-foreground/85 hover:bg-sidebar-accent hover:text-sidebar-accent-foreground", recolhido && "md:justify-center md:px-0"),
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)(item.icon, {
												className: "size-[18px] shrink-0",
												strokeWidth: ativo ? 2.25 : 2
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: cn("flex-1 truncate", recolhido && "md:hidden"),
												children: item.label
											}),
											n > 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: cn("numeric-data inline-flex min-w-5 items-center justify-center rounded-full px-1.5 text-[11px] leading-5", item.contador === "alertas" ? "bg-destructive text-destructive-foreground" : ativo ? "bg-sidebar-primary-foreground/20 text-sidebar-primary-foreground" : "bg-sidebar-accent text-sidebar-foreground", recolhido && "md:absolute md:top-1 md:right-1 md:min-w-4 md:px-1 md:text-[10px] md:leading-4"),
												"aria-label": `${n} pendente(s)`,
												children: n > 99 ? "99+" : n
											}) : null
										]
									});
									return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: recolhido ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Tooltip, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TooltipTrigger, {
										asChild: true,
										children: ligacao
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TooltipContent, {
										side: "right",
										className: "hidden md:block",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "font-semibold",
											children: item.label
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "block text-xs opacity-80",
											children: item.descricao
										})]
									})] }) : ligacao }, item.to);
								})
							})
						]
					}, g.id))
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: cn("border-t border-sidebar-border p-3", recolhido && "md:p-2"),
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: cn("flex items-center gap-2.5", recolhido && "md:flex-col md:gap-2"),
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "flex size-8 shrink-0 items-center justify-center overflow-hidden rounded-full bg-sidebar-accent text-[11px] font-bold ring-1.5 ring-sidebar-border",
								"aria-hidden": "true",
								children: avatar.data ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
									src: avatar.data,
									alt: "",
									className: "size-full object-cover"
								}) : iniciais(nome || "U") || "U"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: cn("min-w-0 flex-1", recolhido && "md:hidden"),
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "truncate text-sm font-semibold",
									children: nome || "Utilizador"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "truncate text-[11px] text-sidebar-foreground/65",
									children: papel
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: cn("flex shrink-0 items-center gap-0.5", recolhido && "md:flex-col"),
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Tooltip, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TooltipTrigger, {
									asChild: true,
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										type: "button",
										onClick: tema.alternar,
										"aria-label": tema.efetivo === "escuro" ? "Mudar para modo claro" : "Mudar para modo escuro",
										className: "flex size-9 items-center justify-center rounded-md text-sidebar-foreground/80 transition-colors hover:bg-sidebar-accent hover:text-sidebar-foreground focus-visible:ring-2 focus-visible:ring-sidebar-ring focus-visible:outline-none",
										children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
											className: "t-icon-swap",
											"data-state": tema.efetivo === "escuro" ? "b" : "a",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Moon, {
												className: "t-icon size-[18px]",
												"data-icon": "a"
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Sun, {
												className: "t-icon size-[18px]",
												"data-icon": "b"
											})]
										})
									})
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TooltipContent, {
									side: "right",
									children: tema.efetivo === "escuro" ? "Modo claro" : "Modo escuro"
								})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Tooltip, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TooltipTrigger, {
									asChild: true,
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										type: "button",
										onClick: sair,
										"aria-label": "Terminar sessão",
										className: "flex size-9 items-center justify-center rounded-md text-sidebar-foreground/80 transition-colors hover:bg-sidebar-accent hover:text-sidebar-foreground focus-visible:ring-2 focus-visible:ring-sidebar-ring focus-visible:outline-none",
										children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LogOut, { className: "size-[18px]" })
									})
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TooltipContent, {
									side: "right",
									children: "Terminar sessão"
								})] })]
							})
						]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "button",
						onClick: alternarRecolhido,
						"aria-label": recolhido ? "Expandir menu" : "Recolher menu",
						"aria-pressed": recolhido,
						className: cn("mt-2 hidden h-8 w-full items-center justify-center gap-2 rounded-md text-xs font-medium text-sidebar-foreground/65 transition-colors hover:bg-sidebar-accent hover:text-sidebar-foreground md:flex"),
						children: [recolhido ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChevronsRight, { className: "size-4" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChevronsLeft, { className: "size-4" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: cn(recolhido && "md:hidden"),
							children: "Recolher"
						})]
					})]
				})
			]
		})
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: cn("min-h-screen bg-background md:grid md:transition-[grid-template-columns] md:duration-250 md:ease-[var(--t-ease)]", recolhido ? "md:grid-cols-[72px_1fr]" : "md:grid-cols-[256px_1fr]"),
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("aside", {
				className: "hidden bg-sidebar text-sidebar-foreground print:hidden md:sticky md:top-0 md:block md:h-screen md:border-r md:border-sidebar-border",
				"aria-label": "Menu lateral",
				children: conteudoMenu
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: cn("fixed inset-0 z-40 md:hidden", abertoMobile ? "pointer-events-auto" : "pointer-events-none"),
				"aria-hidden": !abertoMobile,
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					tabIndex: -1,
					"aria-label": "Fechar menu",
					onClick: () => setAbertoMobile(false),
					className: cn("absolute inset-0 bg-foreground/50 transition-opacity duration-250", abertoMobile ? "opacity-100" : "opacity-0")
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("aside", {
					className: cn("absolute inset-y-0 left-0 w-[280px] max-w-[85vw] bg-sidebar text-sidebar-foreground shadow-elev-2 transition-transform duration-300 ease-[var(--t-ease)]", abertoMobile ? "translate-x-0" : "-translate-x-full"),
					"aria-label": "Menu lateral",
					children: conteudoMenu
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex min-w-0 flex-col",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PageHeader, {
					titulo,
					descricao,
					acoes,
					antes: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center gap-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							variant: "ghost",
							size: "icon",
							className: "md:hidden",
							onClick: () => setAbertoMobile(true),
							"aria-label": "Abrir menu",
							"aria-expanded": abertoMobile,
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Menu, { className: "size-5" })
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
							to: "/dashboard",
							className: "md:hidden shrink-0",
							"aria-label": "Painel principal",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Logo, {
								size: "sm",
								iconOnly: true
							})
						})]
					})
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("main", {
					className: "min-w-0 flex-1 px-4 py-6 print:p-0 md:px-8",
					children
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Dialog, {
				open: paleta,
				onOpenChange: setPaleta,
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogContent, {
					className: "top-[12%] translate-y-0 overflow-hidden p-0 sm:max-w-xl",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogTitle, {
						className: "sr-only",
						children: "Pesquisa rápida"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Command$2, {
						filter: filtroPaleta,
						className: "[&_[cmdk-group-heading]]:eyebrow [&_[cmdk-group-heading]]:px-2 [&_[cmdk-group-heading]]:pt-2 [&_[cmdk-group]]:px-2 [&_[cmdk-item]]:h-10 [&_[cmdk-item]]:px-2 [&_[cmdk-item]]:rounded-md [&_[cmdk-item]_svg]:size-4",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CommandInput, { placeholder: "Ir para uma página ou executar uma ação…" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CommandList, {
							className: "max-h-[60vh] pb-2",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CommandEmpty, { children: "Sem resultados." }),
								grupos.map((g) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CommandGroup, {
									heading: g.titulo,
									children: g.itens.map((item) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CommandItem, {
										value: `${item.label} ${item.descricao}`,
										onSelect: () => {
											setPaleta(false);
											navigate({ to: item.to });
										},
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)(item.icon, { className: "text-muted-foreground" }),
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
												className: "flex-1",
												children: [item.label, /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
													className: "ml-2 text-xs text-muted-foreground",
													children: item.descricao
												})]
											}),
											item.tecla ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CommandShortcut, { children: ["g ", item.tecla] }) : null
										]
									}, item.to))
								}, g.id)),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CommandSeparator, {}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CommandGroup, {
									heading: "Ações",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CommandItem, {
										value: "tema modo escuro claro",
										onSelect: () => {
											setPaleta(false);
											tema.alternar();
										},
										children: [tema.efetivo === "escuro" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Sun, { className: "text-muted-foreground" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Moon, { className: "text-muted-foreground" }), tema.efetivo === "escuro" ? "Mudar para modo claro" : "Mudar para modo escuro"]
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CommandItem, {
										value: "terminar sessão sair",
										onSelect: () => {
											setPaleta(false);
											sair();
										},
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(LogOut, { className: "text-muted-foreground" }), "Terminar sessão"]
									})]
								})
							]
						})]
					})]
				})
			})
		]
	});
}
//#endregion
export { AdminShell as t };
