import { i as __toESM } from "../_runtime.mjs";
import { t as supabase } from "./client-D_6z5-_k.mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { m as require_jsx_runtime } from "../_libs/@radix-ui/react-avatar+[...].mjs";
import { n as useAuth } from "./auth-BAl5ZbN2.mjs";
import { t as ALERTA_MOTIVOS } from "./domain-BgAOnWux.mjs";
import { t as cn } from "./utils-C_uf36nf.mjs";
import { t as Button } from "./button-BLZ6ednA.mjs";
import { A as PackageOpen, D as Phone, G as Euro, I as MapPin, K as Download, L as LogOut, N as Moon, R as LoaderCircle, S as ReceiptText, Y as Clock, d as Sun, g as Share, m as Siren, n as WifiOff, ot as ChartColumn, z as LayoutDashboard } from "../_libs/lucide-react.mjs";
import { t as Label } from "./label-Cb_EBg5p.mjs";
import { n as Modal, t as ConfirmDialog } from "./Modal-BrTej_6K.mjs";
import { t as Logo } from "./Logo-C5wqdUQt.mjs";
import { n as useTema } from "./tema-gYg_wY2C.mjs";
import { t as Textarea } from "./textarea-kko37XEX.mjs";
import { _ as useNavigate, g as Link, l as useRouterState } from "../_libs/@tanstack/react-router+[...].mjs";
import { i as useQueryClient, n as useQuery } from "../_libs/tanstack__react-query.mjs";
import { n as toast } from "../_libs/sonner.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/MobileShell-CEyeQ088.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
/** Leitura da posição por satélite, com atualização contínua (telemetria). */
function useGeolocalizacao(ativo = true) {
	const [posicao, setPosicao] = (0, import_react.useState)(null);
	const [erro, setErro] = (0, import_react.useState)(null);
	(0, import_react.useEffect)(() => {
		if (!ativo || typeof navigator === "undefined" || !navigator.geolocation) return;
		const id = navigator.geolocation.watchPosition((p) => setPosicao({
			lat: p.coords.latitude,
			lng: p.coords.longitude,
			precisao: Math.round(p.coords.accuracy)
		}), () => setErro("Sem acesso à localização do dispositivo."), {
			enableHighAccuracy: true,
			maximumAge: 1e4,
			timeout: 15e3
		});
		return () => navigator.geolocation.clearWatch(id);
	}, [ativo]);
	return {
		posicao,
		erro,
		pedir: (0, import_react.useCallback)(() => {
			if (typeof navigator === "undefined" || !navigator.geolocation) return;
			navigator.geolocation.getCurrentPosition((p) => setPosicao({
				lat: p.coords.latitude,
				lng: p.coords.longitude,
				precisao: Math.round(p.coords.accuracy)
			}), () => setErro("Sem acesso à localização do dispositivo."), { enableHighAccuracy: true });
		}, [])
	};
}
var CHAVE = "ctt.fila-sincronizacao";
function ler() {
	if (typeof window === "undefined") return [];
	try {
		return JSON.parse(window.localStorage.getItem(CHAVE) ?? "[]");
	} catch {
		return [];
	}
}
function escrever(fila) {
	if (typeof window === "undefined") return;
	window.localStorage.setItem(CHAVE, JSON.stringify(fila));
	window.dispatchEvent(new Event("ctt-fila"));
}
function tamanhoFila() {
	return ler().length;
}
function enfileirar(item) {
	escrever([...ler(), item]);
}
async function enviar(item) {
	switch (item.kind) {
		case "stop": {
			const { error } = await supabase.from("stops").update(item.campos).eq("id", item.id);
			if (error) throw error;
			return;
		}
		case "time": {
			const { error } = await supabase.from("time_entries").insert(item.payload);
			if (error) throw error;
			return;
		}
		case "expense": {
			const { error } = await supabase.from("expenses").insert(item.payload);
			if (error) throw error;
			return;
		}
		case "alert": {
			const { error } = await supabase.from("courier_alerts").insert(item.payload);
			if (error) throw error;
			return;
		}
		case "stop-insert": {
			const { error } = await supabase.from("stops").insert(item.payload);
			if (error) throw error;
			return;
		}
		case "route": {
			const { error } = await supabase.from("delivery_routes").update(item.campos).eq("id", item.id);
			if (error) throw error;
			return;
		}
	}
}
/** Tenta enviar já; sem rede ou em falha, guarda na fila local. */
async function tentar(item) {
	if (typeof navigator !== "undefined" && !navigator.onLine) {
		enfileirar(item);
		return { sincronizado: false };
	}
	try {
		await enviar(item);
		return { sincronizado: true };
	} catch {
		enfileirar(item);
		return { sincronizado: false };
	}
}
/** Custo em rota (combustível, portagem…) com comprovativo opcional. */
function guardarCusto(payload) {
	return tentar({
		kind: "expense",
		payload
	});
}
/** Alerta de emergência com motivo e nota; sem rede fica em fila. */
function enviarAlerta(payload) {
	return tentar({
		kind: "alert",
		payload
	});
}
/** Nova parada acrescentada pelo estafeta (carga do dia). */
function inserirParada(payload) {
	return tentar({
		kind: "stop-insert",
		payload
	});
}
/** Alteração da rota do estafeta (iniciar/concluir). */
function guardarRota(id, campos) {
	return tentar({
		kind: "route",
		id,
		campos
	});
}
/** Tenta enviar já; em falha ou sem rede, guarda para sincronizar mais tarde. */
async function guardarParada(id, campos) {
	const item = {
		kind: "stop",
		id,
		campos
	};
	if (typeof navigator !== "undefined" && !navigator.onLine) {
		enfileirar(item);
		return { sincronizado: false };
	}
	try {
		await enviar(item);
		return { sincronizado: true };
	} catch {
		enfileirar(item);
		return { sincronizado: false };
	}
}
async function guardarPonto(payload) {
	const item = {
		kind: "time",
		payload
	};
	if (typeof navigator !== "undefined" && !navigator.onLine) {
		enfileirar(item);
		return { sincronizado: false };
	}
	try {
		await enviar(item);
		return { sincronizado: true };
	} catch {
		enfileirar(item);
		return { sincronizado: false };
	}
}
/** Envia a fila por ordem de entrada. Devolve quantos itens foram enviados. */
async function sincronizarFila() {
	const fila = ler();
	let enviados = 0;
	for (const item of fila) try {
		await enviar(item);
		enviados++;
	} catch {
		break;
	}
	if (enviados) escrever(fila.slice(enviados));
	return enviados;
}
/** Telemetria de posição do estafeta: envio direto; sem rede, descarta (a próxima leitura substitui). */
async function enviarPosicao(lat, lng, precisao) {
	if (typeof navigator !== "undefined" && !navigator.onLine) return false;
	const { data } = await supabase.auth.getUser();
	if (!data.user) return false;
	const { error } = await supabase.from("courier_locations").upsert({
		user_id: data.user.id,
		lat,
		lng,
		precisao,
		updated_at: (/* @__PURE__ */ new Date()).toISOString()
	});
	return !error;
}
/** Perfil do utilizador autenticado com permissões e política de custos efetiva. */
function useMeuPerfil() {
	const { user } = useAuth();
	return useQuery({
		queryKey: ["meu-perfil", user?.id],
		enabled: !!user,
		staleTime: 6e4,
		queryFn: async () => {
			const [{ data: p, error }, { data: s }] = await Promise.all([supabase.from("profiles").select("id, nome, telefone, base, avatar_url, valor_entrega, valor_recolha, pode_otimizar, pode_criar_carga, pode_inserir_em_rota_iniciada, custos_reembolsaveis, periodicidade_pagamento, iban, nif").eq("id", user.id).maybeSingle(), supabase.from("company_settings").select("nome_empresa, telefone, email, valor_entrega, valor_recolha, custos_reembolsaveis, periodicidade_pagamento").eq("id", 1).maybeSingle()]);
			if (error) throw error;
			return {
				perfil: p,
				empresa: s,
				politica: {
					...s?.custos_reembolsaveis ?? {},
					...p?.custos_reembolsaveis ?? {}
				},
				valorEntrega: Number(p?.valor_entrega ?? s?.valor_entrega ?? 0),
				valorRecolha: Number(p?.valor_recolha ?? s?.valor_recolha ?? 0),
				periodicidade: p?.periodicidade_pagamento ?? s?.periodicidade_pagamento ?? "mensal"
			};
		}
	});
}
var eventoGuardado = null;
if (typeof window !== "undefined") {
	window.addEventListener("beforeinstallprompt", (e) => {
		e.preventDefault();
		eventoGuardado = e;
		window.dispatchEvent(new Event("pr-pwa-disponivel"));
	});
	window.addEventListener("appinstalled", () => {
		eventoGuardado = null;
		window.dispatchEvent(new Event("pr-pwa-instalada"));
	});
}
/** Estado de instalação da app (PWA) e ação para instalar. */
function useInstalarPWA() {
	const [disponivel, setDisponivel] = (0, import_react.useState)(false);
	const [instalada, setInstalada] = (0, import_react.useState)(false);
	const [ios, setIos] = (0, import_react.useState)(false);
	(0, import_react.useEffect)(() => {
		const standalone = window.matchMedia("(display-mode: standalone)").matches || navigator.standalone === true;
		setInstalada(standalone);
		setDisponivel(!!eventoGuardado);
		setIos(/iphone|ipad|ipod/i.test(navigator.userAgent) && !("MSStream" in window));
		const on = () => setDisponivel(!!eventoGuardado);
		const done = () => {
			setInstalada(true);
			setDisponivel(false);
		};
		window.addEventListener("pr-pwa-disponivel", on);
		window.addEventListener("pr-pwa-instalada", done);
		return () => {
			window.removeEventListener("pr-pwa-disponivel", on);
			window.removeEventListener("pr-pwa-instalada", done);
		};
	}, []);
	async function instalar() {
		if (!eventoGuardado) return "indisponivel";
		await eventoGuardado.prompt();
		const { outcome } = await eventoGuardado.userChoice;
		if (outcome === "accepted") eventoGuardado = null;
		setDisponivel(!!eventoGuardado);
		return outcome === "accepted" ? "aceite" : "recusada";
	}
	return {
		disponivel,
		instalada,
		ios,
		instalar
	};
}
/**
* Modal próprio para o alerta de emergência do estafeta:
* escolha do motivo, nota opcional e contacto direto da empresa.
*/
function AlertaModal({ aberto, onAbertoChange, userId, posicao, telefoneEmpresa }) {
	const [motivo, setMotivo] = (0, import_react.useState)(null);
	const [nota, setNota] = (0, import_react.useState)("");
	const [aEnviar, setAEnviar] = (0, import_react.useState)(false);
	function fechar(v) {
		if (!v) {
			setMotivo(null);
			setNota("");
		}
		onAbertoChange(v);
	}
	async function enviar() {
		if (!motivo) {
			toast.error("Escolha o motivo do alerta.");
			return;
		}
		setAEnviar(true);
		try {
			const r = await enviarAlerta({
				user_id: userId,
				lat: posicao?.lat ?? null,
				lng: posicao?.lng ?? null,
				motivo,
				mensagem: nota.trim() || null
			});
			if (posicao) enviarPosicao(posicao.lat, posicao.lng, posicao.precisao);
			if (r.sincronizado) toast.success("Alerta enviado. A empresa foi avisada.");
			else toast.warning("Sem rede: o alerta será enviado assim que houver ligação. Se for urgente, ligue à empresa.");
			fechar(false);
		} finally {
			setAEnviar(false);
		}
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Modal, {
		aberto,
		onAbertoChange: fechar,
		titulo: "Enviar alerta à empresa",
		descricao: "A sua posição atual segue com o alerta. A coordenação é avisada de imediato.",
		largura: "sm",
		icone: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
			className: "flex size-9 items-center justify-center rounded-full bg-destructive/12 text-destructive",
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Siren, { className: "size-5" })
		}),
		rodape: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
			telefoneEmpresa ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
				asChild: true,
				variant: "outline",
				className: "sm:mr-auto",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("a", {
					href: `tel:${telefoneEmpresa.replace(/\s+/g, "")}`,
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Phone, {}), " Ligar à empresa"]
				})
			}) : null,
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
				variant: "ghost",
				onClick: () => fechar(false),
				disabled: aEnviar,
				children: "Cancelar"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
				variant: "destructive",
				onClick: () => void enviar(),
				disabled: aEnviar || !motivo,
				children: [aEnviar ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, { className: "animate-spin" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Siren, {}), "Enviar alerta"]
			})
		] }),
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "space-y-4",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
					className: "mb-2 block",
					children: "Motivo"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "grid grid-cols-2 gap-2",
					role: "radiogroup",
					"aria-label": "Motivo do alerta",
					children: Object.keys(ALERTA_MOTIVOS).map((k) => {
						const m = ALERTA_MOTIVOS[k];
						const ativo = motivo === k;
						return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							role: "radio",
							"aria-checked": ativo,
							onClick: () => setMotivo(k),
							className: cn("touch-target rounded-md border px-3 py-2.5 text-left transition-colors focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none", ativo ? "border-destructive bg-destructive/10 text-foreground" : "border-border bg-card hover:border-destructive/50 hover:bg-accent/50"),
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "block text-sm font-semibold",
								children: m.label
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "block text-xs text-muted-foreground",
								children: m.descricao
							})]
						}, k);
					})
				})] }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "space-y-1.5",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
							htmlFor: "alerta-nota",
							children: "Nota (opcional)"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Textarea, {
							id: "alerta-nota",
							value: nota,
							onChange: (e) => setNota(e.target.value.slice(0, 500)),
							placeholder: "O que está a acontecer e do que precisa.",
							rows: 3
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "text-right text-xs text-muted-foreground numeric-data",
							children: [nota.length, "/500"]
						})
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-xs text-muted-foreground",
					children: posicao ? `Localização pronta (±${posicao.precisao} m).` : "Ainda sem localização — o alerta segue na mesma."
				})
			]
		})
	});
}
var tabs = [
	{
		to: "/app/ponto",
		label: "Ponto",
		icon: Clock,
		exact: false
	},
	{
		to: "/app/carga",
		label: "Carga",
		icon: PackageOpen,
		exact: false
	},
	{
		to: "/app",
		label: "Rota",
		icon: MapPin,
		exact: true
	},
	{
		to: "/app/resumo",
		label: "Resumo",
		icon: ChartColumn,
		exact: false
	},
	{
		to: "/app/recibos",
		label: "Recibos",
		icon: ReceiptText,
		exact: false
	}
];
function BotaoCabecalho({ label, onClick, children, tom, ativo }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
		type: "button",
		onClick,
		"aria-label": label,
		title: label,
		className: cn("flex size-11 items-center justify-center rounded-md transition-colors focus-visible:ring-2 focus-visible:ring-sidebar-ring focus-visible:outline-none", tom === "perigo" ? "bg-destructive text-destructive-foreground shadow-elev-1 hover:bg-destructive/90" : "text-sidebar-foreground/85 hover:bg-sidebar-accent hover:text-sidebar-foreground", ativo && "bg-sidebar-accent text-sidebar-foreground"),
		children
	});
}
/** Cabeçalho e rodapé da app do estafeta (ícones no topo, cinco separadores em baixo). */
function MobileShell({ titulo, children, acoes }) {
	const pathname = useRouterState({ select: (s) => s.location.pathname });
	const { user, isGestor } = useAuth();
	const perfil = useMeuPerfil();
	const navigate = useNavigate();
	const queryClient = useQueryClient();
	const { posicao } = useGeolocalizacao();
	const ultimoEnvio = (0, import_react.useRef)(0);
	const pwa = useInstalarPWA();
	const tema = useTema();
	const [alertaAberto, setAlertaAberto] = (0, import_react.useState)(false);
	const [sairAberto, setSairAberto] = (0, import_react.useState)(false);
	const [aSair, setASair] = (0, import_react.useState)(false);
	const [instrucoesIos, setInstrucoesIos] = (0, import_react.useState)(false);
	const [online, setOnline] = (0, import_react.useState)(true);
	const [pendentes, setPendentes] = (0, import_react.useState)(0);
	(0, import_react.useEffect)(() => {
		if (!posicao || Date.now() - ultimoEnvio.current < 5e3) return;
		ultimoEnvio.current = Date.now();
		enviarPosicao(posicao.lat, posicao.lng, posicao.precisao);
	}, [posicao]);
	(0, import_react.useEffect)(() => {
		const ler = () => {
			setOnline(navigator.onLine);
			setPendentes(tamanhoFila());
		};
		ler();
		const aoVoltar = async () => {
			ler();
			const n = await sincronizarFila();
			if (n) {
				toast.success(`${n} registo(s) sincronizado(s).`);
				queryClient.invalidateQueries();
			}
			ler();
		};
		window.addEventListener("online", aoVoltar);
		window.addEventListener("offline", ler);
		window.addEventListener("ctt-fila", ler);
		return () => {
			window.removeEventListener("online", aoVoltar);
			window.removeEventListener("offline", ler);
			window.removeEventListener("ctt-fila", ler);
		};
	}, [queryClient]);
	async function sair() {
		setASair(true);
		await queryClient.cancelQueries();
		queryClient.clear();
		await supabase.auth.signOut();
		navigate({
			to: "/auth",
			replace: true
		});
	}
	async function instalar() {
		if (pwa.disponivel) {
			if (await pwa.instalar() === "aceite") toast.success("Prime Router instalado no ecrã inicial.");
			return;
		}
		setInstrucoesIos(true);
	}
	const mostrarInstalar = !pwa.instalada;
	const telefoneEmpresa = perfil.data?.empresa?.telefone ?? null;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "flex min-h-screen flex-col bg-background",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("header", {
				className: "header-floating bg-sidebar text-sidebar-foreground border-b border-sidebar-border",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "mx-auto flex w-full max-w-2xl items-center justify-between gap-1 px-2 py-1.5",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
						to: "/app",
						"aria-label": "Prime Router — Rota do dia",
						className: "flex size-11 shrink-0 items-center justify-center",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Logo, {
							size: "sm",
							iconOnly: true,
							variant: "inverso"
						})
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("nav", {
						className: "flex items-center gap-0.5",
						"aria-label": "Ações rápidas",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(BotaoCabecalho, {
								label: "Enviar alerta à empresa",
								onClick: () => setAlertaAberto(true),
								tom: "perigo",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Siren, { className: "size-5" })
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
								to: "/app/custos",
								"aria-label": "Custos em rota",
								title: "Custos em rota",
								className: cn("flex size-11 items-center justify-center rounded-md text-sidebar-foreground/85 transition-colors hover:bg-sidebar-accent hover:text-sidebar-foreground focus-visible:ring-2 focus-visible:ring-sidebar-ring focus-visible:outline-none", pathname.startsWith("/app/custos") && "bg-sidebar-accent text-sidebar-foreground"),
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Euro, { className: "size-5" })
							}),
							mostrarInstalar ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(BotaoCabecalho, {
								label: "Instalar a app no telemóvel",
								onClick: () => void instalar(),
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Download, { className: "size-5" })
							}) : null,
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(BotaoCabecalho, {
								label: tema.efetivo === "escuro" ? "Mudar para modo claro" : "Mudar para modo escuro",
								onClick: tema.alternar,
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
									className: "t-icon-swap",
									"data-state": tema.efetivo === "escuro" ? "b" : "a",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Moon, {
										className: "t-icon size-5",
										"data-icon": "a"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Sun, {
										className: "t-icon size-5",
										"data-icon": "b"
									})]
								})
							}),
							isGestor ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
								to: "/dashboard",
								"aria-label": "Painel de gestão",
								title: "Painel de gestão",
								className: "flex size-11 items-center justify-center rounded-md text-sidebar-foreground/85 transition-colors hover:bg-sidebar-accent hover:text-sidebar-foreground focus-visible:ring-2 focus-visible:ring-sidebar-ring focus-visible:outline-none",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LayoutDashboard, { className: "size-5" })
							}) : null,
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(BotaoCabecalho, {
								label: "Terminar sessão",
								onClick: () => setSairAberto(true),
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LogOut, { className: "size-5" })
							})
						]
					})]
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("main", {
				className: "mx-auto w-full max-w-2xl flex-1 px-4 pt-3 pb-28",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "mb-3 flex items-end justify-between gap-3",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "min-w-0",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
							className: "truncate text-xl leading-tight",
							children: titulo
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "mt-0.5 flex items-center gap-1 text-xs text-muted-foreground",
							children: !online ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(WifiOff, { className: "size-3.5 text-warning-foreground dark:text-warning" }), " Sem rede — os registos ficam guardados no telemóvel"] }) : pendentes > 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "size-2 rounded-full bg-warning",
									"aria-hidden": "true"
								}),
								" ",
								pendentes,
								" ",
								"registo(s) por sincronizar"
							] }) : perfil.data?.perfil?.nome ?? "Estafeta"
						})]
					}), acoes ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "flex shrink-0 items-center gap-2",
						children: acoes
					}) : null]
				}), children]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("nav", {
				className: "fixed right-0 bottom-0 left-0 z-30 border-t border-border bg-card/95 backdrop-blur-md print:hidden",
				"aria-label": "Navegação da app",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "pb-safe mx-auto flex w-full max-w-2xl",
					children: tabs.map((t) => {
						const ativo = t.exact ? pathname === t.to : pathname.startsWith(t.to);
						const central = t.to === "/app";
						return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
							to: t.to,
							"aria-current": ativo ? "page" : void 0,
							className: cn("touch-target relative flex flex-1 flex-col items-center justify-center gap-1 py-2 text-[11px] font-semibold transition-colors focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none", ativo ? "text-primary-text" : "text-muted-foreground hover:text-foreground"),
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: cn("absolute top-0 h-0.5 w-8 rounded-b-full bg-primary transition-transform duration-200", ativo ? "scale-x-100" : "scale-x-0"),
									"aria-hidden": "true"
								}),
								central ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: cn("flex size-9 items-center justify-center rounded-full transition-colors", ativo ? "bg-primary text-primary-foreground shadow-elev-1" : "bg-muted text-foreground"),
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(t.icon, { className: "size-5" })
								}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(t.icon, { className: "size-5" }),
								t.label
							]
						}, t.to);
					})
				})
			}),
			user ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AlertaModal, {
				aberto: alertaAberto,
				onAbertoChange: setAlertaAberto,
				userId: user.id,
				posicao,
				telefoneEmpresa
			}) : null,
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ConfirmDialog, {
				aberto: sairAberto,
				onAbertoChange: setSairAberto,
				titulo: "Terminar sessão?",
				descricao: pendentes > 0 ? `Tem ${pendentes} registo(s) por sincronizar. Ficam guardados neste telemóvel e são enviados quando voltar a entrar com rede.` : "Vai precisar do e-mail e da palavra-passe para voltar a entrar.",
				textoConfirmar: "Terminar sessão",
				aProcessar: aSair,
				onConfirmar: sair
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Modal, {
				aberto: instrucoesIos,
				onAbertoChange: setInstrucoesIos,
				titulo: "Instalar no ecrã inicial",
				descricao: "A app fica com ícone próprio, abre em ecrã inteiro e funciona sem rede.",
				largura: "sm",
				rodape: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
					onClick: () => setInstrucoesIos(false),
					children: "Percebi"
				}),
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("ol", {
					className: "space-y-3 text-sm",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
							className: "flex gap-3",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "numeric-data flex size-6 shrink-0 items-center justify-center rounded-full bg-muted text-xs",
								children: "1"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: pwa.ios ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
								"Toque em ",
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Share, { className: "mx-0.5 inline size-4 align-text-bottom" }),
								" ",
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "Partilhar" }),
								" na barra do Safari."
							] }) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
								"Abra o menu do navegador (",
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "⋮" }),
								") no canto superior direito."
							] }) })]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
							className: "flex gap-3",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "numeric-data flex size-6 shrink-0 items-center justify-center rounded-full bg-muted text-xs",
								children: "2"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
								"Escolha",
								" ",
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: pwa.ios ? "Adicionar ao ecrã principal" : "Instalar aplicação" }),
								"."
							] })]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
							className: "flex gap-3",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "numeric-data flex size-6 shrink-0 items-center justify-center rounded-full bg-muted text-xs",
								children: "3"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
								"Confirme com ",
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "Adicionar" }),
								". O ícone Prime Router aparece junto às outras apps."
							] })]
						})
					]
				})
			})
		]
	});
}
//#endregion
export { guardarRota as a, tamanhoFila as c, guardarPonto as i, useGeolocalizacao as l, guardarCusto as n, inserirParada as o, guardarParada as r, sincronizarFila as s, MobileShell as t, useMeuPerfil as u };
