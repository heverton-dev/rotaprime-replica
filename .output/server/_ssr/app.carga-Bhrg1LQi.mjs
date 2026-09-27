import { i as __toESM } from "../_runtime.mjs";
import { t as supabase } from "./client-eCxTYpAP.mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { m as require_jsx_runtime } from "../_libs/@radix-ui/react-avatar+[...].mjs";
import { n as useAuth } from "./auth-DpdnW6qQ.mjs";
import { o as ROUTE_ESTADOS, s as STOP_ESTADOS } from "./domain-BgAOnWux.mjs";
import { t as cn } from "./utils-C_uf36nf.mjs";
import { t as EmptyState } from "./Section-BYEJiJGQ.mjs";
import { t as Button } from "./button-BLZ6ednA.mjs";
import { $ as ChevronRight, A as PackageCheck, L as LoaderCircle, O as Package, T as Play, k as PackageOpen, nt as Check, v as ScanBarcode, w as Plus } from "../_libs/lucide-react.mjs";
import { n as SegmentedTabs, t as PagedList } from "./SegmentedTabs-CMg8zQeB.mjs";
import { t as StatusBadge } from "./StatusBadge-DWsCmft0.mjs";
import { t as KpiStrip } from "./KpiStrip-Bn7TilFI.mjs";
import { t as Input } from "./input-B8Q2ztVi.mjs";
import { t as FormField } from "./FormField-C2_kT4CA.mjs";
import { n as Modal, t as ConfirmDialog } from "./Modal-BrTej_6K.mjs";
import { t as Textarea } from "./textarea-kko37XEX.mjs";
import { g as Link } from "../_libs/@tanstack/react-router+[...].mjs";
import { i as useQueryClient, n as useQuery } from "../_libs/tanstack__react-query.mjs";
import { n as toast } from "../_libs/sonner.mjs";
import { a as guardarRota, o as inserirParada, t as MobileShell, u as useMeuPerfil } from "./MobileShell-BM9UwUno.mjs";
import { t as geocodificar } from "./geocode-Q0ebrla9.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/app.carga-Bhrg1LQi.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
/** Visto de sucesso desenhado (transitions.dev "success check"). */
function SuccessCheck({ tamanho = 56, className }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
		className: cn("t-success-check text-success", className),
		"data-state": "in",
		role: "img",
		"aria-label": "Concluído",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("svg", {
			width: tamanho,
			height: tamanho,
			viewBox: "0 0 24 24",
			fill: "none",
			stroke: "currentColor",
			strokeWidth: 2.5,
			strokeLinecap: "round",
			strokeLinejoin: "round",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
				cx: "12",
				cy: "12",
				r: "10",
				opacity: .18
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", { d: "M7 12.5l3.2 3.2L17 9" })]
		})
	});
}
/** Leitor de códigos de barras/QR com a câmara (API BarcodeDetector quando disponível). */
function suportaLeitor() {
	return typeof window !== "undefined" && "BarcodeDetector" in window && !!navigator.mediaDevices?.getUserMedia;
}
function LeitorCodigo({ aberto, onAbertoChange, onLido }) {
	const video = (0, import_react.useRef)(null);
	const [erro, setErro] = (0, import_react.useState)(null);
	const [ultimo, setUltimo] = (0, import_react.useState)(null);
	(0, import_react.useEffect)(() => {
		if (!aberto) return;
		let ativo = true;
		let stream = null;
		let temporizador = 0;
		setErro(null);
		setUltimo(null);
		(async () => {
			if (!suportaLeitor()) {
				setErro("Este navegador não lê códigos com a câmara. Escreva o código manualmente.");
				return;
			}
			try {
				stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: "environment" } });
				if (!ativo || !video.current) return;
				video.current.srcObject = stream;
				await video.current.play();
				const Ctor = window.BarcodeDetector;
				const detetor = new Ctor({ formats: [
					"code_128",
					"code_39",
					"ean_13",
					"ean_8",
					"qr_code",
					"itf",
					"data_matrix"
				] });
				const ler = async () => {
					if (!ativo || !video.current) return;
					try {
						const v = (await detetor.detect(video.current))[0]?.rawValue?.trim();
						if (v) {
							setUltimo(v);
							if ("vibrate" in navigator) navigator.vibrate?.(60);
							onLido(v);
							onAbertoChange(false);
							return;
						}
					} catch {}
					temporizador = window.setTimeout(() => void ler(), 250);
				};
				ler();
			} catch {
				setErro("Sem acesso à câmara. Permita a câmara nas definições ou escreva o código.");
			}
		})();
		return () => {
			ativo = false;
			window.clearTimeout(temporizador);
			stream?.getTracks().forEach((t) => t.stop());
		};
	}, [
		aberto,
		onAbertoChange,
		onLido
	]);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Modal, {
		aberto,
		onAbertoChange,
		titulo: "Ler código da etiqueta",
		descricao: "Aponte a câmara ao código de barras ou QR da etiqueta CTT.",
		largura: "sm",
		icone: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
			className: "flex size-9 items-center justify-center rounded-full bg-primary/12 text-primary",
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ScanBarcode, { className: "size-5" })
		}),
		rodape: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
			variant: "outline",
			onClick: () => onAbertoChange(false),
			children: "Fechar"
		}),
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "relative overflow-hidden rounded-md bg-foreground/90",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("video", {
					ref: video,
					className: "aspect-[3/4] w-full object-cover",
					muted: true,
					playsInline: true
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "pointer-events-none absolute inset-x-8 top-1/2 h-24 -translate-y-1/2 rounded-md border-2 border-primary/80 shadow-[0_0_0_9999px_oklch(0_0_0/0.35)]" })]
			}),
			erro ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-3 text-sm text-destructive",
				children: erro
			}) : null,
			ultimo ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
				className: "mt-3 text-sm",
				children: ["Lido: ", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "numeric-data",
					children: ultimo
				})]
			}) : null
		]
	});
}
function chaveConferidos(routeId) {
	return `pr.carga.${routeId}`;
}
function CargaDoDia() {
	const { user } = useAuth();
	const qc = useQueryClient();
	const perfil = useMeuPerfil();
	const [filtro, setFiltro] = (0, import_react.useState)("todas");
	const [conferidos, setConferidos] = (0, import_react.useState)({});
	const [novoAberto, setNovoAberto] = (0, import_react.useState)(false);
	const [iniciarAberto, setIniciarAberto] = (0, import_react.useState)(false);
	const [aIniciar, setAIniciar] = (0, import_react.useState)(false);
	const [aCriar, setACriar] = (0, import_react.useState)(false);
	const hoje = (/* @__PURE__ */ new Date()).toISOString().slice(0, 10);
	const rota = useQuery({
		queryKey: ["minha-rota", user?.id],
		enabled: !!user,
		queryFn: async () => {
			const { data, error } = await supabase.from("delivery_routes").select("id, nome, data, estado, valor_por_parada").eq("estafeta_id", user.id).eq("data", hoje).maybeSingle();
			if (error) throw error;
			return data;
		}
	});
	const paradas = useQuery({
		queryKey: ["minhas-paradas", rota.data?.id],
		enabled: !!rota.data?.id,
		queryFn: async () => {
			const { data, error } = await supabase.from("stops").select("id, ordem, tipo, cliente, morada, codigo_postal, objetos, estado, codigo_barras").eq("route_id", rota.data.id).order("ordem");
			if (error) throw error;
			return data;
		}
	});
	const routeId = rota.data?.id;
	(0, import_react.useEffect)(() => {
		if (!routeId) return;
		try {
			setConferidos(JSON.parse(window.localStorage.getItem(chaveConferidos(routeId)) ?? "{}"));
		} catch {
			setConferidos({});
		}
	}, [routeId]);
	const alternarConferido = (0, import_react.useCallback)((id) => {
		if (!routeId) return;
		setConferidos((c) => {
			const n = {
				...c,
				[id]: !c[id]
			};
			window.localStorage.setItem(chaveConferidos(routeId), JSON.stringify(n));
			return n;
		});
	}, [routeId]);
	const lista = paradas.data ?? [];
	const totalObjetos = lista.reduce((t, s) => t + (s.objetos || 0), 0);
	const entregas = lista.filter((s) => s.tipo !== "recolha");
	const recolhas = lista.filter((s) => s.tipo === "recolha");
	const conferidas = lista.filter((s) => conferidos[s.id]).length;
	const filtradas = (0, import_react.useMemo)(() => {
		if (filtro === "entregas") return entregas;
		if (filtro === "recolhas") return recolhas;
		if (filtro === "por_conferir") return lista.filter((s) => !conferidos[s.id]);
		return lista;
	}, [
		filtro,
		lista,
		entregas,
		recolhas,
		conferidos
	]);
	const p = perfil.data?.perfil;
	const estadoRota = rota.data?.estado;
	const podeAcrescentar = !!rota.data && (estadoRota === "planeada" && !!p?.pode_criar_carga || estadoRota === "em_curso" && !!p?.pode_inserir_em_rota_iniciada);
	const podeCriarRota = !rota.data && !!p?.pode_criar_carga;
	async function criarRota() {
		if (!user) return;
		setACriar(true);
		const { error } = await supabase.from("delivery_routes").insert({
			nome: `Carga ${p?.nome ?? "estafeta"} · ${(/* @__PURE__ */ new Date()).toLocaleDateString("pt-PT")}`,
			data: hoje,
			estafeta_id: user.id,
			estado: "planeada",
			origem: "estafeta",
			criada_por: user.id,
			valor_por_parada: 0
		});
		setACriar(false);
		if (error) {
			toast.error("Não foi possível criar a carga de hoje. Verifique a rede e a autorização.");
			return;
		}
		toast.success("Carga de hoje criada. Acrescente as paradas.");
		qc.invalidateQueries({ queryKey: ["minha-rota"] });
	}
	async function iniciarRota() {
		if (!rota.data) return;
		setAIniciar(true);
		const r = await guardarRota(rota.data.id, {
			estado: "em_curso",
			iniciada_em: (/* @__PURE__ */ new Date()).toISOString()
		});
		setAIniciar(false);
		setIniciarAberto(false);
		toast[r.sincronizado ? "success" : "info"](r.sincronizado ? "Rota iniciada. Boa viagem!" : "Início guardado no telemóvel; será enviado com rede.");
		qc.invalidateQueries({ queryKey: ["minha-rota"] });
	}
	const estadoBadge = estadoRota ? ROUTE_ESTADOS[estadoRota] : void 0;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(MobileShell, {
		titulo: "Carga do dia",
		children: [
			rota.isLoading ? null : !rota.data ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(EmptyState, {
				titulo: "Sem rota para hoje",
				descricao: podeCriarRota ? "Está autorizado a criar a sua própria carga do dia: crie a rota e acrescente as paradas lidas das etiquetas." : "Assim que a coordenação atribuir a rota, a carga aparece aqui para conferência.",
				acao: podeCriarRota ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
					onClick: () => void criarRota(),
					disabled: aCriar,
					className: "touch-target",
					children: [aCriar ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, { className: "animate-spin" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Plus, {}), " Criar carga de hoje"]
				}) : void 0
			}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "mb-3 flex items-center justify-between gap-3",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "min-w-0",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "truncate text-sm font-semibold",
							children: rota.data.nome
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "text-xs text-muted-foreground",
							children: [
								conferidas,
								"/",
								lista.length,
								" paradas conferidas"
							]
						})]
					}), estadoBadge ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(StatusBadge, {
						label: estadoBadge.label,
						tone: estadoBadge.tone
					}) : null]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(KpiStrip, {
					compacto: true,
					ariaLabel: "Resumo da carga",
					itens: [
						{
							label: "Objetos",
							valor: totalObjetos
						},
						{
							label: "Entregas",
							valor: entregas.length
						},
						{
							label: "Recolhas",
							valor: recolhas.length
						}
					]
				}),
				lista.length > 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "mt-3",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "h-2 overflow-hidden rounded-full bg-muted",
						role: "progressbar",
						"aria-valuemin": 0,
						"aria-valuemax": lista.length,
						"aria-valuenow": conferidas,
						"aria-label": "Conferência da carga",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "h-full rounded-full bg-success transition-[width] duration-300",
							style: { width: `${lista.length ? conferidas / lista.length * 100 : 0}%` }
						})
					})
				}) : null,
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "mt-4 flex flex-wrap items-center gap-2",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SegmentedTabs, {
						ariaLabel: "Filtrar paradas",
						tamanho: "sm",
						valor: filtro,
						onChange: setFiltro,
						className: "flex-1",
						opcoes: [
							{
								valor: "todas",
								label: `Todas (${lista.length})`
							},
							{
								valor: "por_conferir",
								label: `Por conferir (${lista.length - conferidas})`
							},
							{
								valor: "entregas",
								label: "Entregas"
							},
							{
								valor: "recolhas",
								label: "Recolhas"
							}
						]
					})
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "mt-3 flex gap-2",
					children: [podeAcrescentar ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
						variant: "outline",
						className: "touch-target flex-1",
						onClick: () => setNovoAberto(true),
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Plus, {}), " Acrescentar parada"]
					}) : null, estadoRota === "planeada" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
						className: "touch-target flex-1",
						onClick: () => setIniciarAberto(true),
						disabled: lista.length === 0,
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Play, {}), " Iniciar rota"]
					}) : estadoRota === "em_curso" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						asChild: true,
						className: "touch-target flex-1",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
							to: "/app",
							children: ["Ir para a rota ", /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChevronRight, {})]
						})
					}) : null]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "mt-3 overflow-hidden rounded-lg border border-border bg-card",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PagedList, {
						itens: filtradas,
						chave: (s) => s.id,
						aCarregar: paradas.isLoading,
						tamanhoInicial: 25,
						vazio: {
							titulo: filtro === "por_conferir" && lista.length ? "Tudo conferido" : "Sem paradas nesta rota",
							descricao: filtro === "por_conferir" && lista.length ? "A carga está completa. Pode iniciar a rota." : podeAcrescentar ? "Acrescente paradas lendo a etiqueta CTT ou escrevendo a morada." : "A coordenação ainda não carregou paradas."
						},
						render: (s) => {
							const ok = !!conferidos[s.id];
							const e = STOP_ESTADOS[s.estado];
							return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-center gap-3 px-3 py-2.5",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										type: "button",
										onClick: () => alternarConferido(s.id),
										"aria-pressed": ok,
										"aria-label": ok ? `Desmarcar parada ${s.ordem}` : `Conferir parada ${s.ordem}`,
										className: cn("touch-target flex size-11 shrink-0 items-center justify-center rounded-md border transition-colors focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none", ok ? "border-success bg-success text-success-foreground" : "border-input bg-background hover:border-success"),
										children: ok ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Check, {
											className: "size-5",
											strokeWidth: 3
										}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "numeric-data text-sm",
											children: s.ordem
										})
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
										to: "/app/parada/$id",
										params: { id: s.id },
										className: "min-w-0 flex-1",
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
												className: "flex items-center gap-2",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
													className: cn("truncate text-sm font-semibold", ok && "text-muted-foreground line-through decoration-success/60"),
													children: s.cliente
												}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
													className: "eyebrow shrink-0 text-muted-foreground",
													children: s.tipo === "recolha" ? "Recolha" : "Entrega"
												})]
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
												className: "block truncate text-xs text-muted-foreground",
												children: [s.morada, s.codigo_postal ? ` · ${s.codigo_postal}` : ""]
											}),
											s.codigo_barras ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "block truncate font-mono text-[11px] text-muted-foreground",
												children: s.codigo_barras
											}) : null
										]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
										className: "flex shrink-0 flex-col items-end gap-1",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
											className: "inline-flex items-center gap-1 text-xs numeric-data",
											children: [
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Package, { className: "size-3.5 text-muted-foreground" }),
												" ",
												s.objetos
											]
										}), s.estado !== "pendente" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(StatusBadge, {
											label: e?.label ?? s.estado,
											tone: e?.tone ?? "muted"
										}) : null]
									})
								]
							});
						}
					})
				})
			] }),
			rota.data && user ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(NovaParadaModal, {
				aberto: novoAberto,
				onAbertoChange: setNovoAberto,
				routeId: rota.data.id,
				proximaOrdem: (lista.reduce((m, s) => Math.max(m, s.ordem), 0) || 0) + 1,
				userId: user.id,
				onGuardado: () => void qc.invalidateQueries({ queryKey: ["minhas-paradas"] })
			}) : null,
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ConfirmDialog, {
				aberto: iniciarAberto,
				onAbertoChange: setIniciarAberto,
				titulo: "Iniciar a rota de hoje?",
				descricao: conferidas < lista.length ? `Ainda tem ${lista.length - conferidas} parada(s) por conferir. Pode iniciar na mesma e a rota passa a "Em curso".` : "Carga conferida. A rota passa a \"Em curso\" e a coordenação acompanha a sua posição.",
				textoConfirmar: "Iniciar rota",
				aProcessar: aIniciar,
				onConfirmar: iniciarRota
			})
		]
	});
}
function NovaParadaModal({ aberto, onAbertoChange, routeId, proximaOrdem, userId, onGuardado }) {
	const [tipo, setTipo] = (0, import_react.useState)("entrega");
	const [cliente, setCliente] = (0, import_react.useState)("");
	const [telefone, setTelefone] = (0, import_react.useState)("");
	const [morada, setMorada] = (0, import_react.useState)("");
	const [cp, setCp] = (0, import_react.useState)("");
	const [objetos, setObjetos] = (0, import_react.useState)("1");
	const [codigo, setCodigo] = (0, import_react.useState)("");
	const [notas, setNotas] = (0, import_react.useState)("");
	const [erro, setErro] = (0, import_react.useState)(null);
	const [aGuardar, setAGuardar] = (0, import_react.useState)(false);
	const [leitorAberto, setLeitorAberto] = (0, import_react.useState)(false);
	const [guardada, setGuardada] = (0, import_react.useState)(false);
	const leitor = suportaLeitor();
	function limpar() {
		setTipo("entrega");
		setCliente("");
		setTelefone("");
		setMorada("");
		setCp("");
		setObjetos("1");
		setCodigo("");
		setNotas("");
		setErro(null);
		setGuardada(false);
	}
	const aoLer = (0, import_react.useCallback)((c) => setCodigo(c), []);
	async function guardar(maisUma) {
		if (cliente.trim().length < 2) return setErro("Indique o nome do cliente.");
		if (morada.trim().length < 5) return setErro("Indique a morada completa.");
		if (cp && !/^\d{4}-\d{3}$/.test(cp.trim())) return setErro("Código postal no formato 0000-000.");
		const n = Number(objetos);
		if (!Number.isInteger(n) || n < 1 || n > 999) return setErro("Número de objetos inválido.");
		setErro(null);
		setAGuardar(true);
		const coords = navigator.onLine ? await geocodificar(`${morada.trim()} ${cp.trim()}`.trim()) : null;
		const r = await inserirParada({
			route_id: routeId,
			ordem: proximaOrdem,
			tipo,
			cliente: cliente.trim(),
			telefone: telefone.trim() || null,
			morada: morada.trim(),
			codigo_postal: cp.trim() || null,
			objetos: n,
			lat: coords?.lat ?? null,
			lng: coords?.lng ?? null,
			codigo_barras: codigo.trim() || null,
			notas: notas.trim() || null,
			origem: "estafeta",
			criada_por: userId
		});
		setAGuardar(false);
		toast[r.sincronizado ? "success" : "info"](r.sincronizado ? coords ? "Parada acrescentada e localizada no mapa." : "Parada acrescentada (morada sem localização automática)." : "Parada guardada no telemóvel; será enviada com rede.");
		onGuardado();
		if (maisUma) {
			setGuardada(true);
			window.setTimeout(() => setGuardada(false), 900);
			setCliente("");
			setTelefone("");
			setMorada("");
			setCp("");
			setObjetos("1");
			setCodigo("");
			setNotas("");
		} else {
			limpar();
			onAbertoChange(false);
		}
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Modal, {
		aberto,
		onAbertoChange: (v) => {
			if (!v) limpar();
			onAbertoChange(v);
		},
		titulo: "Acrescentar parada",
		descricao: `Entra como parada #${proximaOrdem} da rota de hoje.`,
		largura: "md",
		variante: "painel",
		rodape: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
				variant: "ghost",
				onClick: () => onAbertoChange(false),
				disabled: aGuardar,
				children: "Cancelar"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
				variant: "outline",
				onClick: () => void guardar(true),
				disabled: aGuardar,
				children: "Guardar e nova"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
				onClick: () => void guardar(false),
				disabled: aGuardar,
				children: [aGuardar ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, { className: "animate-spin" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PackageCheck, {}), "Guardar"]
			})
		] }),
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "space-y-4",
			children: [
				guardada ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-center gap-3 rounded-md bg-success/10 px-3 py-2 text-sm text-success",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SuccessCheck, { tamanho: 28 }), " Parada guardada. Pode ler a etiqueta seguinte."]
				}) : null,
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SegmentedTabs, {
					ariaLabel: "Tipo de parada",
					valor: tipo,
					onChange: setTipo,
					opcoes: [{
						valor: "entrega",
						label: "Entrega",
						icone: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PackageOpen, { className: "size-4" })
					}, {
						valor: "recolha",
						label: "Recolha",
						icone: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Package, { className: "size-4" })
					}]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(FormField, {
					id: "np-codigo",
					label: "Código da etiqueta",
					ajuda: leitor ? "Leia com a câmara ou escreva." : "Escreva o código impresso na etiqueta.",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex gap-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
							id: "np-codigo",
							value: codigo,
							onChange: (e) => setCodigo(e.target.value),
							placeholder: "ex.: RR123456789PT",
							className: "font-mono"
						}), leitor ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							type: "button",
							variant: "outline",
							className: "shrink-0",
							onClick: () => setLeitorAberto(true),
							"aria-label": "Ler código com a câmara",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ScanBarcode, {})
						}) : null]
					})
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "grid grid-cols-2 gap-3",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(FormField, {
						id: "np-cliente",
						label: "Cliente",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
							id: "np-cliente",
							value: cliente,
							onChange: (e) => setCliente(e.target.value),
							autoComplete: "off"
						})
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(FormField, {
						id: "np-telefone",
						label: "Telefone (opcional)",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
							id: "np-telefone",
							type: "tel",
							inputMode: "tel",
							value: telefone,
							onChange: (e) => setTelefone(e.target.value)
						})
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(FormField, {
					id: "np-morada",
					label: "Morada",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
						id: "np-morada",
						value: morada,
						onChange: (e) => setMorada(e.target.value),
						placeholder: "Rua, número, andar, localidade"
					})
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "grid grid-cols-2 gap-3",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(FormField, {
						id: "np-cp",
						label: "Código postal",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
							id: "np-cp",
							inputMode: "numeric",
							value: cp,
							onChange: (e) => setCp(e.target.value),
							placeholder: "0000-000"
						})
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(FormField, {
						id: "np-objetos",
						label: "Objetos",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
							id: "np-objetos",
							type: "number",
							inputMode: "numeric",
							min: 1,
							value: objetos,
							onChange: (e) => setObjetos(e.target.value)
						})
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(FormField, {
					id: "np-notas",
					label: "Notas (opcional)",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Textarea, {
						id: "np-notas",
						rows: 2,
						value: notas,
						onChange: (e) => setNotas(e.target.value.slice(0, 300)),
						placeholder: "Frágil, horário preferido, instruções de acesso…"
					})
				}),
				erro ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-sm text-destructive",
					children: erro
				}) : null
			]
		})
	}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LeitorCodigo, {
		aberto: leitorAberto,
		onAbertoChange: setLeitorAberto,
		onLido: aoLer
	})] });
}
//#endregion
export { CargaDoDia as component };
