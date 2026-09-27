import { i as __toESM } from "../_runtime.mjs";
import { t as supabase } from "./client-eCxTYpAP.mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { m as require_jsx_runtime } from "../_libs/@radix-ui/react-avatar+[...].mjs";
import { n as useAuth } from "./auth-DpdnW6qQ.mjs";
import { d as distanciaM, p as hora, s as STOP_ESTADOS } from "./domain-BgAOnWux.mjs";
import { t as cn } from "./utils-C_uf36nf.mjs";
import { a as CardTitle, i as CardHeader, n as CardContent, t as Card } from "./card-B8z9sJKX.mjs";
import { t as Button } from "./button-BLZ6ednA.mjs";
import { at as Camera, ct as ArrowLeft, j as Navigation, nt as Check } from "../_libs/lucide-react.mjs";
import { n as CheckboxIndicator, t as Checkbox$1 } from "../_libs/@radix-ui/react-checkbox+[...].mjs";
import { t as StatusBadge } from "./StatusBadge-DWsCmft0.mjs";
import { t as Input } from "./input-B8Q2ztVi.mjs";
import { t as Label } from "./label-Cb_EBg5p.mjs";
import { t as Textarea } from "./textarea-kko37XEX.mjs";
import { _ as useNavigate, g as Link } from "../_libs/@tanstack/react-router+[...].mjs";
import { i as useQueryClient, n as useQuery } from "../_libs/tanstack__react-query.mjs";
import { n as toast } from "../_libs/sonner.mjs";
import { l as useGeolocalizacao, r as guardarParada, t as MobileShell } from "./MobileShell-BM9UwUno.mjs";
import { t as Route } from "./app.parada._id-Dm5oPWrR.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/app.parada._id-kPt3b4fn.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var Checkbox = import_react.forwardRef(({ className, ...props }, ref) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Checkbox$1, {
	ref,
	className: cn("grid place-content-center peer h-4 w-4 shrink-0 rounded-sm border border-primary shadow cursor-pointer focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50 data-[state=checked]:bg-primary data-[state=checked]:text-primary-foreground", className),
	...props,
	children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CheckboxIndicator, {
		className: cn("grid place-content-center text-current"),
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Check, { className: "h-4 w-4" })
	})
}));
Checkbox.displayName = Checkbox$1.displayName;
/** Área de assinatura por toque/rato; devolve PNG em base64 (ou null ao limpar). */
function SignaturePad({ onChange }) {
	const ref = (0, import_react.useRef)(null);
	const desenhando = (0, import_react.useRef)(false);
	const vazio = (0, import_react.useRef)(true);
	(0, import_react.useEffect)(() => {
		const c = ref.current;
		const r = c.getBoundingClientRect();
		c.width = r.width * 2;
		c.height = r.height * 2;
		const ctx = c.getContext("2d");
		ctx.scale(2, 2);
		ctx.lineWidth = 2.2;
		ctx.lineCap = "round";
		ctx.strokeStyle = getComputedStyle(c).color;
	}, []);
	function pos(e) {
		const r = e.currentTarget.getBoundingClientRect();
		return {
			x: e.clientX - r.left,
			y: e.clientY - r.top
		};
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "space-y-2",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("canvas", {
			ref,
			role: "img",
			"aria-label": "Área para captura de assinatura manuscrita do destinatário",
			tabIndex: 0,
			className: "h-36 w-full touch-none rounded-md border border-input bg-card text-foreground focus:outline-none focus:ring-2 focus:ring-ring",
			onPointerDown: (e) => {
				e.currentTarget.setPointerCapture(e.pointerId);
				desenhando.current = true;
				const ctx = e.currentTarget.getContext("2d");
				const p = pos(e);
				ctx.beginPath();
				ctx.moveTo(p.x, p.y);
			},
			onPointerMove: (e) => {
				if (!desenhando.current) return;
				const ctx = e.currentTarget.getContext("2d");
				const p = pos(e);
				ctx.lineTo(p.x, p.y);
				ctx.stroke();
				vazio.current = false;
			},
			onPointerUp: (e) => {
				desenhando.current = false;
				if (!vazio.current) onChange(e.currentTarget.toDataURL("image/png"));
			}
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
			type: "button",
			variant: "ghost",
			size: "sm",
			onClick: () => {
				const c = ref.current;
				c.getContext("2d").clearRect(0, 0, c.width, c.height);
				vazio.current = true;
				onChange(null);
			},
			children: "Limpar assinatura"
		})]
	});
}
var CHECKLIST = [
	"Objetos conferidos com a guia",
	"Embalagem íntegra",
	"Destinatário identificado"
];
function Parada() {
	const { id } = Route.useParams();
	const qc = useQueryClient();
	const navigate = useNavigate();
	const { isGod } = useAuth();
	const { posicao, erro } = useGeolocalizacao();
	const [itens, setItens] = (0, import_react.useState)({});
	const [assinatura, setAssinatura] = (0, import_react.useState)("");
	const [motivo, setMotivo] = (0, import_react.useState)("");
	const [foto, setFoto] = (0, import_react.useState)(null);
	const [assinaturaImg, setAssinaturaImg] = (0, import_react.useState)(null);
	const [aGuardar, setAGuardar] = (0, import_react.useState)(false);
	const parada = useQuery({
		queryKey: ["parada", id],
		queryFn: async () => {
			const { data, error } = await supabase.from("stops").select("*").eq("id", id).single();
			if (error) throw error;
			return data;
		}
	});
	(0, import_react.useEffect)(() => {
		const c = parada.data?.checklist;
		if (c && typeof c === "object") setItens(c);
		if (parada.data?.assinatura_nome) setAssinatura(parada.data.assinatura_nome);
	}, [parada.data]);
	const p = parada.data;
	const temCoords = p?.lat != null && p?.lng != null;
	const distancia = posicao && temCoords ? distanciaM(posicao, {
		lat: p.lat,
		lng: p.lng
	}) : null;
	const podeConcluir = isGod || distancia != null && distancia <= 120 || !temCoords;
	const checklistOk = CHECKLIST.every((c) => itens[c]);
	async function iniciar() {
		setAGuardar(true);
		const r = await guardarParada(id, {
			estado: "em_curso",
			iniciada_em: (/* @__PURE__ */ new Date()).toISOString()
		});
		setAGuardar(false);
		toast[r.sincronizado ? "success" : "info"](r.sincronizado ? "Parada iniciada." : "Início guardado no dispositivo.");
		qc.invalidateQueries({ queryKey: ["parada", id] });
	}
	async function concluir() {
		if (!podeConcluir) {
			toast.error(`Aproxime-se do local: está a ${distancia} m (tolerância 120 m).`);
			return;
		}
		if (!checklistOk) {
			toast.error("Complete o checklist antes de concluir.");
			return;
		}
		if (!assinatura.trim()) {
			toast.error("Indique quem recebeu para a prova de entrega.");
			return;
		}
		if (!assinaturaImg) {
			toast.error("Recolha a assinatura do destinatário.");
			return;
		}
		if (!foto) {
			toast.error("Anexe a fotografia do comprovativo.");
			return;
		}
		setAGuardar(true);
		const r = await guardarParada(id, {
			estado: "concluida",
			concluida_em: (/* @__PURE__ */ new Date()).toISOString(),
			checklist: itens,
			assinatura_nome: assinatura.trim(),
			assinatura_img: assinaturaImg,
			foto_url: foto,
			prova_em: (/* @__PURE__ */ new Date()).toISOString(),
			prova_lat: posicao?.lat ?? null,
			prova_lng: posicao?.lng ?? null,
			motivo_insucesso: null
		});
		setAGuardar(false);
		toast[r.sincronizado ? "success" : "info"](r.sincronizado ? "Parada concluída." : "Conclusão guardada no dispositivo.");
		qc.invalidateQueries();
		navigate({ to: "/app" });
	}
	async function insucesso(reversa) {
		if (!motivo.trim()) {
			toast.error("Descreva o motivo do insucesso.");
			return;
		}
		setAGuardar(true);
		const r = await guardarParada(id, {
			estado: reversa ? "reversa" : "insucesso",
			concluida_em: (/* @__PURE__ */ new Date()).toISOString(),
			motivo_insucesso: motivo.trim(),
			checklist: itens,
			foto_url: foto
		});
		setAGuardar(false);
		toast[r.sincronizado ? "success" : "info"](r.sincronizado ? "Ocorrência registada." : "Ocorrência guardada no dispositivo.");
		qc.invalidateQueries();
		navigate({ to: "/app" });
	}
	function lerFoto(file) {
		const img = new Image();
		const reader = new FileReader();
		reader.onload = () => {
			img.onload = () => {
				const escala = Math.min(1, 800 / Math.max(img.width, img.height));
				const canvas = document.createElement("canvas");
				canvas.width = Math.round(img.width * escala);
				canvas.height = Math.round(img.height * escala);
				canvas.getContext("2d")?.drawImage(img, 0, 0, canvas.width, canvas.height);
				setFoto(canvas.toDataURL("image/jpeg", .6));
				toast.success("Fotografia anexada.");
			};
			img.src = reader.result;
		};
		reader.readAsDataURL(file);
	}
	const estado = p ? STOP_ESTADOS[p.estado] : void 0;
	const destino = temCoords ? `${p.lat},${p.lng}` : encodeURIComponent(p?.morada ?? "");
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(MobileShell, {
		titulo: p ? `#${p.ordem} ${p.cliente}` : "Parada",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
				variant: "ghost",
				size: "sm",
				asChild: true,
				className: "mb-3 -ml-2",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
					to: "/app",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowLeft, { className: "size-4" }), " Rota do dia"]
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardHeader, {
				className: "flex-row items-start justify-between gap-3",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "min-w-0",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardTitle, {
						className: "text-base",
						children: p?.morada
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "text-xs text-muted-foreground",
						children: [
							p?.codigo_postal,
							" · ",
							p?.tipo === "recolha" ? "Recolha" : "Entrega",
							" · ",
							p?.objetos,
							" ",
							"objeto(s)"
						]
					})]
				}), estado ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(StatusBadge, {
					label: estado.label,
					tone: estado.tone
				}) : null]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardContent, {
				className: "space-y-3",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-xs text-muted-foreground",
						children: distancia != null ? `${distancia} m do local · tolerância 120 m` : erro ?? "A obter localização…"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "grid grid-cols-2 gap-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							variant: "outline",
							className: "touch-target",
							asChild: true,
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("a", {
								href: `https://waze.com/ul?ll=${destino}&navigate=yes`,
								target: "_blank",
								rel: "noreferrer",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Navigation, { className: "size-4" }), " Waze"]
							})
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							variant: "outline",
							className: "touch-target",
							asChild: true,
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("a", {
								href: `https://www.google.com/maps/dir/?api=1&destination=${destino}`,
								target: "_blank",
								rel: "noreferrer",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Navigation, { className: "size-4" }), " Maps"]
							})
						})]
					}),
					p?.estado === "pendente" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						className: "w-full touch-target",
						disabled: aGuardar,
						onClick: () => void iniciar(),
						children: "Iniciar parada"
					}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "text-xs text-muted-foreground",
						children: [
							"Iniciada às ",
							hora(p?.iniciada_em),
							p?.concluida_em ? ` · fechada às ${hora(p.concluida_em)}` : ""
						]
					})
				]
			})] }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, {
				className: "mt-4",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardHeader, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardTitle, {
					className: "text-base",
					children: "Checklist e prova de entrega"
				}) }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardContent, {
					className: "space-y-4",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "space-y-3",
							children: CHECKLIST.map((c) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
								className: "flex items-center gap-3 text-sm",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Checkbox, {
									checked: !!itens[c],
									onCheckedChange: (v) => setItens((s) => ({
										...s,
										[c]: v === true
									}))
								}), c]
							}, c))
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "space-y-1.5",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
								htmlFor: "assinatura",
								children: "Recebido por"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
								id: "assinatura",
								className: "touch-target",
								value: assinatura,
								onChange: (e) => setAssinatura(e.target.value),
								placeholder: "Nome de quem recebeu"
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "space-y-1.5",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, { children: "Assinatura do destinatário" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SignaturePad, { onChange: setAssinaturaImg })]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "text-xs text-muted-foreground",
							children: [
								"O comprovativo guarda a data, a hora e a localização",
								posicao ? ` (${posicao.lat.toFixed(5)}, ${posicao.lng.toFixed(5)})` : " atual",
								"."
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "space-y-1.5",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
									htmlFor: "foto",
									children: "Fotografia do comprovativo"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
									id: "foto",
									type: "file",
									accept: "image/*",
									capture: "environment",
									className: "touch-target",
									onChange: (e) => {
										const f = e.target.files?.[0];
										if (f) lerFoto(f);
									}
								}),
								foto ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
									className: "flex items-center gap-1.5 text-xs text-muted-foreground",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Camera, { className: "size-3.5" }), " Fotografia pronta a enviar"]
								}) : null
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							className: "w-full touch-target",
							disabled: aGuardar || p?.estado === "concluida",
							onClick: () => void concluir(),
							children: "Concluir parada"
						}),
						!podeConcluir ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-xs text-destructive",
							children: "Conclusão bloqueada fora do raio de tolerância do local."
						}) : null
					]
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, {
				className: "mt-4",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardHeader, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardTitle, {
					className: "text-base",
					children: "Ocorrência"
				}) }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardContent, {
					className: "space-y-3",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Textarea, {
						value: motivo,
						onChange: (e) => setMotivo(e.target.value),
						placeholder: "Ausente, morada não encontrada, recusa do destinatário…"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "grid grid-cols-2 gap-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							variant: "outline",
							className: "touch-target",
							disabled: aGuardar,
							onClick: () => void insucesso(false),
							children: "Insucesso"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							variant: "secondary",
							className: "touch-target",
							disabled: aGuardar,
							onClick: () => void insucesso(true),
							children: "Logística reversa"
						})]
					})]
				})]
			})
		]
	});
}
//#endregion
export { Parada as component };
