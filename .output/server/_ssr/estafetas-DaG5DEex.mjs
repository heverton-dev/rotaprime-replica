import { i as __toESM } from "../_runtime.mjs";
import { t as supabase } from "./client-D_6z5-_k.mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { m as require_jsx_runtime } from "../_libs/@radix-ui/react-avatar+[...].mjs";
import { n as useAuth } from "./auth-BAl5ZbN2.mjs";
import { a as ROLE_LABELS, c as TIME_TIPOS, p as hora } from "./domain-BgAOnWux.mjs";
import { a as CardTitle, i as CardHeader, n as CardContent, t as Card } from "./card-B8z9sJKX.mjs";
import { t as Button } from "./button-BLZ6ednA.mjs";
import { R as LoaderCircle, ct as Camera, x as RefreshCw } from "../_libs/lucide-react.mjs";
import { t as StatusBadge } from "./StatusBadge-DWsCmft0.mjs";
import { t as Label } from "./label-Cb_EBg5p.mjs";
import { n as InlineEditField } from "./FormField-C2_kT4CA.mjs";
import { i as useQueryClient, n as useQuery, t as useMutation } from "../_libs/tanstack__react-query.mjs";
import { n as toast } from "../_libs/sonner.mjs";
import { t as AdminShell } from "./AdminShell-DEU_nQPk.mjs";
import { t as Switch } from "./switch-Cn1w-cIH.mjs";
import { n as AvatarFallback, r as AvatarImage, t as Avatar } from "./avatar-gunzrkKA.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/estafetas-DaG5DEex.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
function Estafetas() {
	const qc = useQueryClient();
	const { isGod } = useAuth();
	const perfis = useQuery({
		queryKey: ["perfis-detalhe"],
		queryFn: async () => {
			const { data, error } = await supabase.from("profiles").select("id, nome, telefone, carta_conducao, base, ativo, avatar_url, pode_otimizar, pode_inserir_em_rota_iniciada, iban, periodicidade_pagamento, valor_entrega, valor_recolha").order("nome");
			if (error) throw error;
			return data;
		}
	});
	const papeis = useQuery({
		queryKey: ["papeis"],
		queryFn: async () => {
			const { data, error } = await supabase.from("user_roles").select("user_id, role");
			if (error) throw error;
			return data;
		}
	});
	const pontos = useQuery({
		queryKey: ["ponto-hoje"],
		queryFn: async () => {
			const inicio = /* @__PURE__ */ new Date();
			inicio.setHours(0, 0, 0, 0);
			const { data, error } = await supabase.from("time_entries").select("user_id, tipo, created_at").gte("created_at", inicio.toISOString()).order("created_at");
			if (error) throw error;
			return data;
		}
	});
	const guardar = useMutation({
		mutationFn: async (v) => {
			const { error } = await supabase.from("profiles").update(v.campos).eq("id", v.id);
			if (error) throw error;
		},
		onSuccess: () => {
			toast.success("Cadastro atualizado.");
			qc.invalidateQueries({ queryKey: ["perfis-detalhe"] });
		},
		onError: (e) => toast.error(e.message)
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(AdminShell, {
		titulo: "Estafetas",
		descricao: "Cadastro, base operacional, níveis de acesso e ponto do dia.",
		acoes: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
			variant: "outline",
			size: "sm",
			onClick: () => void perfis.refetch(),
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(RefreshCw, { className: "mr-1.5 size-4" }), " Atualizar lista"]
		}),
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "grid gap-4 md:grid-cols-2",
			children: (perfis.data ?? []).map((p) => {
				const roles = (papeis.data ?? []).filter((r) => r.user_id === p.id);
				const registos = (pontos.data ?? []).filter((t) => t.user_id === p.id);
				const ultimo = registos[registos.length - 1];
				return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardHeader, {
					className: "flex-row items-start justify-between gap-3",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "min-w-0",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardTitle, {
							className: "truncate text-base",
							children: p.nome || "Sem nome"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-xs text-muted-foreground",
							children: roles.map((r) => ROLE_LABELS[r.role]).join(", ") || "Sem nível atribuído"
						})]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(StatusBadge, {
						label: p.ativo ? "Ativo" : "Inativo",
						tone: p.ativo ? "success" : "muted"
					})]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardContent, {
					className: "space-y-3",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(FotografiaPerfil, {
							id: p.id,
							nome: p.nome || "Estafeta",
							foto: p.avatar_url,
							onGuardar: (foto) => guardar.mutate({
								id: p.id,
								campos: { avatar_url: foto }
							})
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(InlineEditField, {
							label: "Telefone",
							valor: p.telefone ?? "",
							onGuardar: (v) => guardar.mutate({
								id: p.id,
								campos: { telefone: v }
							})
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(InlineEditField, {
							label: "Carta de condução",
							valor: p.carta_conducao ?? "",
							onGuardar: (v) => guardar.mutate({
								id: p.id,
								campos: { carta_conducao: v }
							})
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(InlineEditField, {
							label: "Base operacional",
							valor: p.base ?? "",
							onGuardar: (v) => guardar.mutate({
								id: p.id,
								campos: { base: v }
							})
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(InlineEditField, {
							label: "IBAN",
							valor: p.iban ?? "",
							onGuardar: (v) => guardar.mutate({
								id: p.id,
								campos: { iban: v }
							})
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(InlineEditField, {
							label: "Periodicidade (Pagamento)",
							valor: p.periodicidade_pagamento ?? "",
							onGuardar: (v) => guardar.mutate({
								id: p.id,
								campos: { periodicidade_pagamento: v }
							})
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(InlineEditField, {
							label: "Taxa Entrega (€)",
							valor: p.valor_entrega?.toString() ?? "",
							onGuardar: (v) => guardar.mutate({
								id: p.id,
								campos: { valor_entrega: Number(v.replace(",", ".")) || null }
							})
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(InlineEditField, {
							label: "Taxa Recolha (€)",
							valor: p.valor_recolha?.toString() ?? "",
							onGuardar: (v) => guardar.mutate({
								id: p.id,
								campos: { valor_recolha: Number(v.replace(",", ".")) || null }
							})
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center justify-between gap-3",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
								htmlFor: `pode-otim-${p.id}`,
								children: "Pode otimizar rota na app"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Switch, {
								id: `pode-otim-${p.id}`,
								checked: p.pode_otimizar ?? false,
								onCheckedChange: (v) => guardar.mutate({
									id: p.id,
									campos: { pode_otimizar: v }
								})
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center justify-between gap-3",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
								htmlFor: `pode-inserir-${p.id}`,
								children: "Aceita coletas em rota iniciada"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Switch, {
								id: `pode-inserir-${p.id}`,
								checked: p.pode_inserir_em_rota_iniciada ?? false,
								onCheckedChange: (v) => guardar.mutate({
									id: p.id,
									campos: { pode_inserir_em_rota_iniciada: v }
								})
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center justify-between gap-3",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
								htmlFor: `ativo-${p.id}`,
								children: "Cadastro ativo"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Switch, {
								id: `ativo-${p.id}`,
								checked: p.ativo,
								onCheckedChange: (v) => guardar.mutate({
									id: p.id,
									campos: { ativo: v }
								})
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "border-t border-border pt-3 text-xs text-muted-foreground",
							children: [
								"Ponto de hoje:",
								" ",
								ultimo ? `${TIME_TIPOS[ultimo.tipo] ?? ultimo.tipo} às ${hora(ultimo.created_at)}` : "sem registos"
							]
						})
					]
				})] }, p.id);
			})
		}), isGod ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "mt-4 text-xs text-muted-foreground",
			children: "Sessão com nível GOD: restrições de geofencing e rastreamento podem ser inativadas no ambiente do estafeta para testes e auditorias técnicas."
		}) : null]
	});
}
function FotografiaPerfil({ id, nome, foto, onGuardar }) {
	const input = (0, import_react.useRef)(null);
	const [aProcessar, setAProcessar] = (0, import_react.useState)(false);
	const iniciais = nome.split(/\s+/).slice(0, 2).map((parte) => parte[0]).join("").toUpperCase();
	const escolher = async (ficheiro) => {
		if (!ficheiro) return;
		setAProcessar(true);
		try {
			onGuardar(await otimizarFotografia(ficheiro));
		} catch {
			toast.error("Não foi possível preparar a fotografia.");
		} finally {
			setAProcessar(false);
			if (input.current) input.current.value = "";
		}
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "flex items-center gap-3 border-b border-border pb-3",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Avatar, {
				className: "h-14 w-14 border border-border",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AvatarImage, {
					src: foto ?? void 0,
					alt: `Fotografia de ${nome}`
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AvatarFallback, { children: iniciais })]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "min-w-0 flex-1",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-sm font-medium",
					children: "Fotografia de perfil"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-xs text-muted-foreground",
					children: "Usada na identificação do mapa ao vivo."
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
				ref: input,
				id: `foto-${id}`,
				type: "file",
				accept: "image/jpeg,image/png,image/webp",
				className: "sr-only",
				onChange: (e) => void escolher(e.target.files?.[0])
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
				type: "button",
				size: "icon",
				variant: "outline",
				disabled: aProcessar,
				onClick: () => input.current?.click(),
				title: "Alterar fotografia",
				"aria-label": `Alterar fotografia de ${nome}`,
				children: aProcessar ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, { className: "animate-spin" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Camera, {})
			})
		]
	});
}
function otimizarFotografia(ficheiro) {
	return new Promise((resolve, reject) => {
		const leitor = new FileReader();
		leitor.onerror = () => reject(/* @__PURE__ */ new Error("Leitura inválida"));
		leitor.onload = () => {
			const imagem = new Image();
			imagem.onerror = () => reject(/* @__PURE__ */ new Error("Imagem inválida"));
			imagem.onload = () => {
				const tamanho = 256;
				const canvas = document.createElement("canvas");
				canvas.width = tamanho;
				canvas.height = tamanho;
				const contexto = canvas.getContext("2d");
				if (!contexto) return reject(/* @__PURE__ */ new Error("Imagem inválida"));
				const lado = Math.min(imagem.width, imagem.height);
				const origemX = (imagem.width - lado) / 2;
				const origemY = (imagem.height - lado) / 2;
				contexto.drawImage(imagem, origemX, origemY, lado, lado, 0, 0, tamanho, tamanho);
				resolve(canvas.toDataURL("image/jpeg", .78));
			};
			imagem.src = String(leitor.result);
		};
		leitor.readAsDataURL(ficheiro);
	});
}
//#endregion
export { Estafetas as component };
