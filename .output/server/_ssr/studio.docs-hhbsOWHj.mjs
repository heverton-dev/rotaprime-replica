import { m as require_jsx_runtime } from "../_libs/@radix-ui/react-avatar+[...].mjs";
import { a as ROLE_LABELS } from "./domain-BgAOnWux.mjs";
import { n as Section } from "./Section-BYEJiJGQ.mjs";
import { t as Button } from "./button-BLZ6ednA.mjs";
import { t as StatusBadge } from "./StatusBadge-DWsCmft0.mjs";
import { t as Logo } from "./Logo-C5wqdUQt.mjs";
import { a as ROTAS_APP, o as TABELAS, r as EVENTOS, s as TOKENS } from "./studio-D0j9A4Co.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/studio.docs-hhbsOWHj.js
var import_jsx_runtime = require_jsx_runtime();
var secoes = [
	"Visão geral",
	"Papéis",
	"Páginas",
	"Dados",
	"Regras de negócio",
	"Offline",
	"Eventos",
	"Design system"
];
function StudioDocs() {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "grid gap-6 lg:grid-cols-[180px_1fr]",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("nav", {
			className: "hidden space-y-1 text-sm lg:block",
			children: secoes.map((s) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
				href: `#${s}`,
				className: "block rounded px-2 py-1 text-muted-foreground hover:bg-muted",
				children: s
			}, s))
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "space-y-6",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Section, {
					id: "Visão geral",
					titulo: "Visão geral",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: "Plataforma híbrida de gestão de entregas em Portugal: área de gestão (web) e app do estafeta (telemóvel, instalável), com base de dados única, permissões por papel, mapas OpenStreetMap, geofencing e funcionamento sem rede." })
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Section, {
					id: "Papéis",
					titulo: "Papéis",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
						className: "grid gap-1 sm:grid-cols-2",
						children: Object.entries(ROLE_LABELS).map(([k, v]) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", { children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("code", { children: k }),
							" — ",
							v
						] }, k))
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-muted-foreground",
						children: "Acessos criados só pela administração. Sem registo público nem login social. E-mail confirmado automaticamente."
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Section, {
					id: "Páginas",
					titulo: "Páginas",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("table", {
						className: "w-full text-left text-sm",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("tbody", { children: ROTAS_APP.map((r) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", {
							className: "border-b border-border",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
									className: "py-1.5 font-mono",
									children: r.caminho
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", { children: r.area }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
									className: "text-muted-foreground",
									children: r.desc
								})
							]
						}, r.caminho)) })
					})
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Section, {
					id: "Dados",
					titulo: "Dados",
					children: TABELAS.map((t) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "mb-3",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "font-mono font-semibold",
								children: t.nome
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "text-muted-foreground",
								children: [
									t.desc,
									" ",
									t.acesso
								]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "font-mono text-xs",
								children: t.colunas.map((c) => c.nome).join(", ")
							})
						]
					}, t.nome))
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Section, {
					id: "Regras de negócio",
					titulo: "Regras de negócio",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("ul", {
						className: "list-disc space-y-1 pl-5",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: "Pagamento por parada atendida (valor_por_parada × entregues)." }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", { children: [
								"Geofencing: a parada só inicia dentro de ",
								120,
								" m."
							] }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", { children: [
								"SLA de permanência: ",
								12,
								" min por parada."
							] }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: "Otimização da ordem por vizinho mais próximo." }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: "Insucesso exige motivo (logística reversa)." })
						]
					})
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Section, {
					id: "Offline",
					titulo: "Offline",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: "Atualizações de paradas e ponto sem rede ficam numa fila no aparelho e são enviadas por ordem quando a ligação volta." })
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Section, {
					id: "Eventos",
					titulo: "Eventos",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [EVENTOS.length, " eventos catalogados — ver Studio Webhook."] })
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Section, {
					id: "Design system",
					titulo: "Design system",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-muted-foreground",
							children: "Corporativo, minimalista, sem elementos lúdicos. Tipografia Inter. Alvos de toque ≥ 48 px. Modo escuro automático."
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex flex-wrap items-center gap-6 rounded-md border border-border p-4 bg-card",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Logo, { size: "lg" }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Logo, { size: "md" }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Logo, { size: "sm" }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Logo, {
									size: "md",
									iconOnly: true
								})
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "grid gap-3 sm:grid-cols-2 xl:grid-cols-3",
							children: TOKENS.map((t) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-center gap-3 rounded-md border border-border p-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "h-10 w-10 shrink-0 rounded-md border border-border",
									style: { background: `var(${t.nome})` }
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "text-xs",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "font-mono font-semibold",
										children: t.nome
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-muted-foreground",
										children: t.uso
									})]
								})]
							}, t.nome))
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex flex-wrap items-center gap-2 pt-2",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, { children: "Primário" }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
									variant: "secondary",
									children: "Secundário"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
									variant: "outline",
									children: "Contorno"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
									variant: "destructive",
									children: "Remover"
								})
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex flex-wrap gap-2",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(StatusBadge, { label: "Pendente" }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(StatusBadge, {
									label: "Em curso",
									tone: "warning"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(StatusBadge, {
									label: "Entregue",
									tone: "success"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(StatusBadge, {
									label: "Insucesso",
									tone: "destructive"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(StatusBadge, {
									label: "Info",
									tone: "info"
								})
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "numeric-data text-2xl font-bold",
							children: "1 234,56 €"
						})
					]
				})
			]
		})]
	});
}
//#endregion
export { StudioDocs as component };
