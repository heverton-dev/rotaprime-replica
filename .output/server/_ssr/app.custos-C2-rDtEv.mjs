import { i as __toESM } from "../_runtime.mjs";
import { t as supabase } from "./client-D_6z5-_k.mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { m as require_jsx_runtime } from "../_libs/@radix-ui/react-avatar+[...].mjs";
import { n as useAuth } from "./auth-BAl5ZbN2.mjs";
import { f as euro, n as EXPENSE_ESTADOS, r as EXPENSE_TIPOS, u as dataCurta } from "./domain-BgAOnWux.mjs";
import { t as cn } from "./utils-C_uf36nf.mjs";
import { t as EmptyState } from "./Section-BYEJiJGQ.mjs";
import { t as Button } from "./button-BLZ6ednA.mjs";
import { B as ImagePlus, C as Receipt, R as LoaderCircle, T as Plus, V as Fuel, Z as CircleParking, c as Trash2, ct as Camera, st as Car, u as TicketCheck } from "../_libs/lucide-react.mjs";
import { t as PagedList } from "./PagedList-Ci5g3cG3.mjs";
import { t as StatusBadge } from "./StatusBadge-DWsCmft0.mjs";
import { t as KpiStrip } from "./KpiStrip-Bn7TilFI.mjs";
import { t as Input } from "./input-B8Q2ztVi.mjs";
import { t as FormField } from "./FormField-C2_kT4CA.mjs";
import { n as Modal, t as ConfirmDialog } from "./Modal-BG3trTQC.mjs";
import { t as SegmentedTabs } from "./SegmentedTabs-BLk81-sW.mjs";
import { t as Textarea } from "./textarea-kko37XEX.mjs";
import { i as useQueryClient, n as useQuery } from "../_libs/tanstack__react-query.mjs";
import { n as toast } from "../_libs/sonner.mjs";
import { n as guardarCusto, t as MobileShell, u as useMeuPerfil } from "./MobileShell-BxdudQEv.mjs";
import { n as DataRow } from "./DataField-C1jvMLHr.mjs";
import { n as CampoData } from "./CampoData-BHpj5GwD.mjs";
import { a as periodoRapido, r as PeriodoFiltro, t as FilterBar } from "./FilterBar-90paS7rV.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/app.custos-C2-rDtEv.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
/**
* Utilitários de imagem partilhados: compressão no aparelho antes de guardar
* (comprovativos, recibos de custos, fotografias de checklist e de perfil).
*/
function comprimirImagem(ficheiro, opcoes = {}) {
	const { maxLado = 1024, qualidade = .7, quadrado = false } = opcoes;
	return new Promise((resolve, reject) => {
		const leitor = new FileReader();
		leitor.onerror = () => reject(/* @__PURE__ */ new Error("Não foi possível ler a imagem."));
		leitor.onload = () => {
			const img = new Image();
			img.onerror = () => reject(/* @__PURE__ */ new Error("Imagem inválida."));
			img.onload = () => {
				const canvas = document.createElement("canvas");
				const ctx = canvas.getContext("2d");
				if (!ctx) return reject(/* @__PURE__ */ new Error("Imagem inválida."));
				if (quadrado) {
					const lado = Math.min(img.width, img.height);
					const tamanho = Math.min(maxLado, lado);
					canvas.width = tamanho;
					canvas.height = tamanho;
					ctx.drawImage(img, (img.width - lado) / 2, (img.height - lado) / 2, lado, lado, 0, 0, tamanho, tamanho);
				} else {
					const escala = Math.min(1, maxLado / Math.max(img.width, img.height));
					canvas.width = Math.round(img.width * escala);
					canvas.height = Math.round(img.height * escala);
					ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
				}
				resolve(canvas.toDataURL("image/jpeg", qualidade));
			};
			img.src = String(leitor.result);
		};
		leitor.readAsDataURL(ficheiro);
	});
}
/**
* Captura/seleção de fotografia com compressão no aparelho e pré-visualização.
* `capturar` abre diretamente a câmara traseira em telemóveis.
*/
function FotoInput({ valor, onChange, label = "Fotografia", capturar = true, maxLado = 1024, qualidade = .7, className, compacto }) {
	const input = (0, import_react.useRef)(null);
	const [aProcessar, setAProcessar] = (0, import_react.useState)(false);
	async function escolher(f) {
		if (!f) return;
		setAProcessar(true);
		try {
			onChange(await comprimirImagem(f, {
				maxLado,
				qualidade
			}));
		} catch (e) {
			toast.error(e instanceof Error ? e.message : "Não foi possível preparar a fotografia.");
		} finally {
			setAProcessar(false);
			if (input.current) input.current.value = "";
		}
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: cn("space-y-2", className),
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
			ref: input,
			type: "file",
			accept: "image/*",
			...capturar ? { capture: "environment" } : {},
			className: "sr-only",
			"aria-label": label,
			onChange: (e) => void escolher(e.target.files?.[0])
		}), valor ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "relative overflow-hidden rounded-md border border-border bg-muted",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
				src: valor,
				alt: label,
				className: cn("w-full object-cover", compacto ? "h-28" : "h-44")
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "absolute inset-x-0 bottom-0 flex justify-end gap-1 bg-gradient-to-t from-foreground/60 to-transparent p-2",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
					type: "button",
					size: "sm",
					variant: "secondary",
					className: "h-8",
					onClick: () => input.current?.click(),
					disabled: aProcessar,
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Camera, {}), " Repetir"]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
					type: "button",
					size: "sm",
					variant: "destructive",
					className: "h-8",
					onClick: () => onChange(null),
					"aria-label": "Remover fotografia",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Trash2, {})
				})]
			})]
		}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
			type: "button",
			onClick: () => input.current?.click(),
			disabled: aProcessar,
			className: cn("flex w-full flex-col items-center justify-center gap-1.5 rounded-md border border-dashed border-input bg-muted/40 text-sm text-muted-foreground transition-colors hover:border-primary hover:bg-accent/50 focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none", compacto ? "h-20" : "h-32 touch-target"),
			children: [
				aProcessar ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, { className: "size-5 animate-spin" }) : capturar ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Camera, { className: "size-5" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ImagePlus, { className: "size-5" }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "font-medium",
					children: aProcessar ? "A preparar…" : capturar ? "Tirar fotografia" : "Escolher imagem"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "text-xs",
					children: label
				})
			]
		})]
	});
}
var ICONES = {
	combustivel: Fuel,
	portagem: TicketCheck,
	estacionamento: CircleParking,
	outro: Receipt
};
function CustosEstafeta() {
	const { user } = useAuth();
	const qc = useQueryClient();
	const perfil = useMeuPerfil();
	const [periodo, setPeriodo] = (0, import_react.useState)(() => periodoRapido("mes"));
	const [filtroEstado, setFiltroEstado] = (0, import_react.useState)("todos");
	const [novoAberto, setNovoAberto] = (0, import_react.useState)(false);
	const [detalhe, setDetalhe] = (0, import_react.useState)(null);
	const [apagar, setApagar] = (0, import_react.useState)(null);
	const [aApagar, setAApagar] = (0, import_react.useState)(false);
	const custos = useQuery({
		queryKey: [
			"meus-custos",
			user?.id,
			periodo.inicio,
			periodo.fim
		],
		enabled: !!user,
		queryFn: async () => {
			const { data, error } = await supabase.from("expenses").select("id, tipo, valor, descricao, data, estado, reembolsavel, comprovativo_img, km, route_id").eq("user_id", user.id).gte("data", periodo.inicio).lte("data", periodo.fim).order("data", { ascending: false }).order("created_at", { ascending: false });
			if (error) throw error;
			return (data ?? []).map((c) => ({
				...c,
				valor: Number(c.valor)
			}));
		}
	});
	const rotaHoje = useQuery({
		queryKey: ["minha-rota-id", user?.id],
		enabled: !!user,
		queryFn: async () => {
			const hoje = (/* @__PURE__ */ new Date()).toISOString().slice(0, 10);
			const { data } = await supabase.from("delivery_routes").select("id").eq("estafeta_id", user.id).eq("data", hoje).maybeSingle();
			return data?.id ?? null;
		}
	});
	const lista = custos.data ?? [];
	const filtrados = (0, import_react.useMemo)(() => filtroEstado === "todos" ? lista : lista.filter((c) => c.estado === filtroEstado), [lista, filtroEstado]);
	const total = lista.reduce((t, c) => t + c.valor, 0);
	const listaPorReembolsar = lista.filter((c) => c.reembolsavel && (c.estado === "pendente" || c.estado === "aprovado"));
	const listaReembolsado = lista.filter((c) => c.reembolsavel && c.estado === "pago");
	const listaPorConta = lista.filter((c) => !c.reembolsavel);
	const porReembolsar = listaPorReembolsar.reduce((t, c) => t + c.valor, 0);
	const reembolsado = listaReembolsado.reduce((t, c) => t + c.valor, 0);
	const porConta = listaPorConta.reduce((t, c) => t + c.valor, 0);
	const nPorReembolsar = listaPorReembolsar.length;
	const nReembolsado = listaReembolsado.length;
	const nPorConta = listaPorConta.length;
	const politica = perfil.data?.politica ?? {};
	const reembolsaveis = Object.keys(EXPENSE_TIPOS).filter((t) => politica[t] !== false);
	const naoReembolsaveis = Object.keys(EXPENSE_TIPOS).filter((t) => politica[t] === false);
	async function eliminar() {
		if (!apagar) return;
		setAApagar(true);
		const { error } = await supabase.from("expenses").delete().eq("id", apagar.id);
		setAApagar(false);
		if (error) {
			toast.error("Não foi possível eliminar o custo.");
			return;
		}
		toast.success("Custo eliminado.");
		setApagar(null);
		setDetalhe(null);
		qc.invalidateQueries({ queryKey: ["meus-custos"] });
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(MobileShell, {
		titulo: "Custos em rota",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(KpiStrip, {
				ariaLabel: "Resumo dos custos",
				itens: [
					{
						label: "Total do período",
						valor: euro(total),
						contexto: contagem(lista.length)
					},
					{
						label: "Por reembolsar",
						valor: euro(porReembolsar),
						contexto: contagem(nPorReembolsar),
						tone: nPorReembolsar ? "warning" : "muted"
					},
					{
						label: "Reembolsado",
						valor: euro(reembolsado),
						contexto: contagem(nReembolsado),
						tone: nReembolsado ? "success" : "muted"
					},
					{
						label: "Por sua conta",
						valor: euro(porConta),
						contexto: contagem(nPorConta)
					}
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(FilterBar, {
				className: "mt-4 mb-0",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PeriodoFiltro, {
					valor: periodo,
					onChange: setPeriodo,
					idPrefixo: "custos",
					className: "h-11 w-full sm:w-auto"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SegmentedTabs, {
					ariaLabel: "Estado",
					valor: filtroEstado,
					onChange: setFiltroEstado,
					opcoes: [{
						valor: "todos",
						label: "Todos"
					}, ...Object.entries(EXPENSE_ESTADOS).map(([k, v]) => ({
						valor: k,
						label: v.label
					}))]
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "mt-4 flex items-center justify-between gap-3",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "text-xs text-muted-foreground",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "font-semibold text-foreground",
							children: "Reembolsados:"
						}),
						" ",
						reembolsaveis.length ? reembolsaveis.map((t) => EXPENSE_TIPOS[t]).join(", ") : "nenhum"
					] }), naoReembolsaveis.length ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "font-semibold text-foreground",
							children: "Por sua conta:"
						}),
						" ",
						naoReembolsaveis.map((t) => EXPENSE_TIPOS[t]).join(", ")
					] }) : null]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
					className: "touch-target shrink-0",
					onClick: () => setNovoAberto(true),
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Plus, {}), " Registar custo"]
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "mt-3 overflow-hidden rounded-lg border border-border bg-card",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PagedList, {
					itens: filtrados,
					chave: (c) => c.id,
					aCarregar: custos.isLoading,
					vazio: {
						titulo: "Sem custos neste período",
						descricao: "Registe combustível, portagens ou estacionamento com o comprovativo fotografado.",
						acao: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
							variant: "outline",
							onClick: () => setNovoAberto(true),
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Plus, {}), " Registar custo"]
						})
					},
					render: (c) => {
						const Icone = ICONES[c.tipo] ?? Receipt;
						const e = EXPENSE_ESTADOS[c.estado];
						return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							onClick: () => setDetalhe(c),
							className: "flex w-full items-center gap-3 px-4 py-3 text-left transition-colors hover:bg-accent/60 focus-visible:bg-accent/60 focus-visible:outline-none",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "flex size-10 shrink-0 items-center justify-center rounded-md bg-muted text-foreground",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Icone, { className: "size-5" })
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
									className: "min-w-0 flex-1",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
										className: "flex items-center gap-2",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "truncate text-sm font-semibold",
											children: EXPENSE_TIPOS[c.tipo] ?? c.tipo
										}), !c.reembolsavel ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "eyebrow text-muted-foreground",
											children: "por sua conta"
										}) : null]
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
										className: "block truncate text-xs text-muted-foreground",
										children: [
											dataCurta(c.data),
											c.descricao ? ` · ${c.descricao}` : "",
											c.km ? ` · ${c.km} km` : ""
										]
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
									className: "flex shrink-0 flex-col items-end gap-1",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "numeric-data text-sm",
										children: euro(c.valor)
									}), c.reembolsavel ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(StatusBadge, {
										label: e?.label ?? c.estado,
										tone: e?.tone ?? "muted"
									}) : null]
								})
							]
						});
					}
				})
			}),
			user ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(NovoCustoModal, {
				aberto: novoAberto,
				onAbertoChange: setNovoAberto,
				userId: user.id,
				routeId: rotaHoje.data ?? null,
				politica,
				onGuardado: () => void qc.invalidateQueries({ queryKey: ["meus-custos"] })
			}) : null,
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Modal, {
				aberto: !!detalhe,
				onAbertoChange: (v) => !v && setDetalhe(null),
				titulo: detalhe ? EXPENSE_TIPOS[detalhe.tipo] ?? detalhe.tipo : "",
				descricao: detalhe ? dataCurta(detalhe.data) : void 0,
				largura: "sm",
				variante: "painel",
				rodape: detalhe?.estado === "pendente" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
					variant: "outline",
					className: "text-destructive",
					onClick: () => setApagar(detalhe),
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Trash2, {}), " Eliminar"]
				}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
					variant: "outline",
					onClick: () => setDetalhe(null),
					children: "Fechar"
				}),
				children: detalhe ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "space-y-3 text-sm",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DataRow, {
							label: "Valor",
							valor: euro(detalhe.valor)
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DataRow, {
							label: "Reembolso",
							valor: detalhe.reembolsavel ? EXPENSE_ESTADOS[detalhe.estado]?.label ?? detalhe.estado : "Por sua conta",
							tone: detalhe.reembolsavel ? EXPENSE_ESTADOS[detalhe.estado]?.tone : "muted"
						}),
						detalhe.km ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DataRow, {
							label: "Quilómetros",
							valor: `${detalhe.km} km`
						}) : null,
						detalhe.descricao ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-muted-foreground",
							children: detalhe.descricao
						}) : null,
						detalhe.comprovativo_img ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
							src: detalhe.comprovativo_img,
							alt: "Comprovativo",
							className: "w-full rounded-md border border-border"
						}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(EmptyState, {
							titulo: "Sem comprovativo",
							descricao: "Este custo foi registado sem fotografia do recibo."
						})
					]
				}) : null
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ConfirmDialog, {
				aberto: !!apagar,
				onAbertoChange: (v) => !v && setApagar(null),
				titulo: "Eliminar este custo?",
				descricao: "O registo e o comprovativo são removidos. Esta ação não pode ser anulada.",
				textoConfirmar: "Eliminar",
				destrutivo: true,
				aProcessar: aApagar,
				onConfirmar: eliminar
			})
		]
	});
}
function NovoCustoModal({ aberto, onAbertoChange, userId, routeId, politica, onGuardado }) {
	const [tipo, setTipo] = (0, import_react.useState)("combustivel");
	const [valor, setValor] = (0, import_react.useState)("");
	const [data, setData] = (0, import_react.useState)(() => (/* @__PURE__ */ new Date()).toISOString().slice(0, 10));
	const [km, setKm] = (0, import_react.useState)("");
	const [descricao, setDescricao] = (0, import_react.useState)("");
	const [foto, setFoto] = (0, import_react.useState)(null);
	const [erro, setErro] = (0, import_react.useState)(null);
	const [aGuardar, setAGuardar] = (0, import_react.useState)(false);
	function limpar() {
		setTipo("combustivel");
		setValor("");
		setData((/* @__PURE__ */ new Date()).toISOString().slice(0, 10));
		setKm("");
		setDescricao("");
		setFoto(null);
		setErro(null);
	}
	async function guardar() {
		const v = Number(valor.replace(",", "."));
		if (!Number.isFinite(v) || v <= 0 || v > 1e4) {
			setErro("Indique um valor válido em euros.");
			return;
		}
		if (!data) {
			setErro("Indique a data.");
			return;
		}
		if (tipo === "outro" && descricao.trim().length < 3) {
			setErro("Descreva o custo.");
			return;
		}
		setErro(null);
		setAGuardar(true);
		const r = await guardarCusto({
			user_id: userId,
			route_id: routeId,
			tipo,
			valor: Math.round(v * 100) / 100,
			data,
			km: tipo === "combustivel" && km ? Number(km) : null,
			descricao: descricao.trim() || null,
			comprovativo_img: foto
		});
		setAGuardar(false);
		toast[r.sincronizado ? "success" : "info"](r.sincronizado ? "Custo registado." : "Custo guardado no telemóvel; será enviado quando houver rede.");
		onGuardado();
		limpar();
		onAbertoChange(false);
	}
	const reembolsavel = politica[tipo] !== false;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Modal, {
		aberto,
		onAbertoChange: (v) => {
			if (!v) limpar();
			onAbertoChange(v);
		},
		titulo: "Registar custo",
		descricao: routeId ? "Fica associado à rota de hoje." : "Sem rota hoje: fica associado apenas a si.",
		largura: "sm",
		variante: "painel",
		rodape: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
			variant: "ghost",
			onClick: () => onAbertoChange(false),
			disabled: aGuardar,
			children: "Cancelar"
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
			onClick: () => void guardar(),
			disabled: aGuardar,
			children: [aGuardar ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, { className: "animate-spin" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Plus, {}), "Guardar"]
		})] }),
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "space-y-4",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mb-2 text-sm font-medium",
						children: "Tipo"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "grid grid-cols-2 gap-2",
						role: "radiogroup",
						"aria-label": "Tipo de custo",
						children: Object.keys(EXPENSE_TIPOS).map((t) => {
							const Icone = ICONES[t];
							const ativo = tipo === t;
							return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								role: "radio",
								"aria-checked": ativo,
								onClick: () => setTipo(t),
								className: "touch-target flex items-center gap-2 rounded-md border px-3 py-2 text-left text-sm font-medium transition-colors focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none " + (ativo ? "border-primary bg-primary/8 text-foreground" : "border-border bg-card hover:bg-accent/50"),
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Icone, { className: "size-4 shrink-0" }),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "flex-1",
										children: EXPENSE_TIPOS[t]
									}),
									t === "combustivel" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Car, {
										className: "size-3.5 text-muted-foreground",
										"aria-hidden": "true"
									}) : null
								]
							}, t);
						})
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-2 text-xs text-muted-foreground",
						children: reembolsavel ? "Este tipo é reembolsado pela empresa após aprovação." : "Este tipo é por sua conta segundo a política da empresa."
					})
				] }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "grid grid-cols-2 gap-3",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(FormField, {
						id: "custo-valor",
						label: "Valor (€)",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
							id: "custo-valor",
							type: "number",
							inputMode: "decimal",
							step: "0.01",
							min: "0",
							value: valor,
							onChange: (e) => setValor(e.target.value),
							placeholder: "0,00"
						})
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(FormField, {
						id: "custo-data",
						label: "Data",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CampoData, {
							id: "custo-data",
							valor: data,
							max: (/* @__PURE__ */ new Date()).toISOString().slice(0, 10),
							onChange: setData
						})
					})]
				}),
				tipo === "combustivel" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(FormField, {
					id: "custo-km",
					label: "Quilómetros da carrinha",
					ajuda: "Opcional — ajuda a acompanhar consumos.",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
						id: "custo-km",
						type: "number",
						inputMode: "numeric",
						min: "0",
						value: km,
						onChange: (e) => setKm(e.target.value),
						placeholder: "ex.: 128450"
					})
				}) : null,
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(FormField, {
					id: "custo-descricao",
					label: tipo === "outro" ? "Descrição" : "Nota (opcional)",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Textarea, {
						id: "custo-descricao",
						rows: 2,
						value: descricao,
						onChange: (e) => setDescricao(e.target.value.slice(0, 300)),
						placeholder: tipo === "portagem" ? "ex.: A1 Lisboa–Porto" : "Detalhes úteis para a aprovação"
					})
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(FotoInput, {
					valor: foto,
					onChange: setFoto,
					label: "Comprovativo (recibo ou talão)",
					compacto: true
				}),
				erro ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-sm text-destructive",
					children: erro
				}) : null
			]
		})
	});
}
function contagem(n) {
	return n === 1 ? "1 custo" : `${n} custos`;
}
//#endregion
export { CustosEstafeta as component };
