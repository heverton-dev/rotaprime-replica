import { i as __toESM } from "../_runtime.mjs";
import { t as supabase } from "./client-D_6z5-_k.mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { m as require_jsx_runtime } from "../_libs/@radix-ui/react-avatar+[...].mjs";
import { n as useAuth } from "./auth-BAl5ZbN2.mjs";
import { a as ROLE_LABELS, c as TIME_TIPOS, p as hora } from "./domain-BgAOnWux.mjs";
import { t as cn } from "./utils-C_uf36nf.mjs";
import { t as Button } from "./button-BLZ6ednA.mjs";
import { R as LoaderCircle, U as Eye, ct as Camera, x as RefreshCw } from "../_libs/lucide-react.mjs";
import { t as StatusBadge } from "./StatusBadge-DWsCmft0.mjs";
import { t as Label } from "./label-Cb_EBg5p.mjs";
import { n as InlineEditField } from "./FormField-C2_kT4CA.mjs";
import { a as SheetTitle, i as SheetHeader, n as SheetContent, r as SheetDescription, t as Sheet } from "./sheet-DQiUqonz.mjs";
import { i as useQueryClient, n as useQuery, t as useMutation } from "../_libs/tanstack__react-query.mjs";
import { n as toast } from "../_libs/sonner.mjs";
import { t as AdminShell } from "./AdminShell-DEU_nQPk.mjs";
import { t as Switch } from "./switch-Cn1w-cIH.mjs";
import { n as AvatarFallback, r as AvatarImage, t as Avatar } from "./avatar-gunzrkKA.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/estafetas-Cw7scyIe.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var Table = import_react.forwardRef(({ className, ...props }, ref) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
	className: "relative w-full overflow-auto",
	children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("table", {
		ref,
		className: cn("w-full caption-bottom text-sm", className),
		...props
	})
}));
Table.displayName = "Table";
var TableHeader = import_react.forwardRef(({ className, ...props }, ref) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("thead", {
	ref,
	className: cn("[&_tr]:border-b", className),
	...props
}));
TableHeader.displayName = "TableHeader";
var TableBody = import_react.forwardRef(({ className, ...props }, ref) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("tbody", {
	ref,
	className: cn("[&_tr:last-child]:border-0", className),
	...props
}));
TableBody.displayName = "TableBody";
var TableFooter = import_react.forwardRef(({ className, ...props }, ref) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("tfoot", {
	ref,
	className: cn("border-t bg-muted/50 font-medium [&>tr]:last:border-b-0", className),
	...props
}));
TableFooter.displayName = "TableFooter";
var TableRow = import_react.forwardRef(({ className, ...props }, ref) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("tr", {
	ref,
	className: cn("border-b transition-colors hover:bg-muted/50 data-[state=selected]:bg-muted", className),
	...props
}));
TableRow.displayName = "TableRow";
var TableHead = import_react.forwardRef(({ className, ...props }, ref) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
	ref,
	className: cn("h-10 px-2 text-left align-middle font-medium text-muted-foreground [&:has([role=checkbox])]:pr-0 [&>[role=checkbox]]:translate-y-[2px]", className),
	...props
}));
TableHead.displayName = "TableHead";
var TableCell = import_react.forwardRef(({ className, ...props }, ref) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
	ref,
	className: cn("p-2 align-middle [&:has([role=checkbox])]:pr-0 [&>[role=checkbox]]:translate-y-[2px]", className),
	...props
}));
TableCell.displayName = "TableCell";
var TableCaption = import_react.forwardRef(({ className, ...props }, ref) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("caption", {
	ref,
	className: cn("mt-4 text-sm text-muted-foreground", className),
	...props
}));
TableCaption.displayName = "TableCaption";
function Estafetas() {
	const qc = useQueryClient();
	const { isGod } = useAuth();
	const [selecionadoId, setSelecionadoId] = (0, import_react.useState)(null);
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
	const selecionado = perfis.data?.find((p) => p.id === selecionadoId);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(AdminShell, {
		titulo: "Estafetas",
		descricao: "Cadastro, base operacional, níveis de acesso e ponto do dia.",
		acoes: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
			variant: "outline",
			size: "sm",
			onClick: () => void perfis.refetch(),
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(RefreshCw, { className: "mr-1.5 size-4" }), " Atualizar lista"]
		}),
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "rounded-md border bg-card",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Table, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHeader, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TableRow, { children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, {
						className: "w-16",
						children: "Foto"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, { children: "Estafeta e Permissões" }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, { children: "Base / Contacto" }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, { children: "Ponto Atual" }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, { children: "Estado" }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, {
						className: "text-right",
						children: "Ação"
					})
				] }) }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TableBody, { children: [(perfis.data ?? []).map((p) => {
					const roles = (papeis.data ?? []).filter((r) => r.user_id === p.id);
					const registos = (pontos.data ?? []).filter((t) => t.user_id === p.id);
					const ultimo = registos[registos.length - 1];
					const iniciais = (p.nome || "E").split(/\s+/).slice(0, 2).map((parte) => parte[0]).join("").toUpperCase();
					return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TableRow, {
						className: "hover:bg-accent/50 cursor-pointer",
						onClick: () => setSelecionadoId(p.id),
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Avatar, {
								className: "h-10 w-10 border border-border",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AvatarImage, { src: p.avatar_url ?? void 0 }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AvatarFallback, { children: iniciais })]
							}) }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TableCell, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "font-semibold",
								children: p.nome || "Sem nome"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-xs text-muted-foreground mt-1",
								children: roles.map((r) => ROLE_LABELS[r.role]).join(", ") || "Sem nível atribuído"
							})] }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TableCell, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-sm",
								children: p.base || "Base não definida"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-xs text-muted-foreground",
								children: p.telefone || "Sem telefone"
							})] }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "text-sm text-muted-foreground",
								children: ultimo ? `${TIME_TIPOS[ultimo.tipo] ?? ultimo.tipo} às ${hora(ultimo.created_at)}` : "Sem registo"
							}) }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(StatusBadge, {
								label: p.ativo ? "Ativo" : "Inativo",
								tone: p.ativo ? "success" : "muted"
							}) }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, {
								className: "text-right",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
									variant: "ghost",
									size: "icon",
									onClick: (e) => {
										e.stopPropagation();
										setSelecionadoId(p.id);
									},
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Eye, { className: "size-4 text-muted-foreground" })
								})
							})
						]
					}, p.id);
				}), (perfis.data ?? []).length === 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableRow, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, {
					colSpan: 6,
					className: "text-center h-24 text-muted-foreground",
					children: "Nenhum estafeta registado."
				}) })] })] })
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Sheet, {
				open: !!selecionadoId,
				onOpenChange: (v) => !v && setSelecionadoId(null),
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(SheetContent, {
					className: "w-full sm:max-w-md overflow-y-auto",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(SheetHeader, {
						className: "mb-6",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SheetTitle, { children: "Ficha do Estafeta" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SheetDescription, { children: "Gerencie dados, permissões e faturação deste condutor." })]
					}), selecionado && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "space-y-3 pb-8",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(FotografiaPerfil, {
								id: selecionado.id,
								nome: selecionado.nome || "Estafeta",
								foto: selecionado.avatar_url,
								onGuardar: (foto) => guardar.mutate({
									id: selecionado.id,
									campos: { avatar_url: foto }
								})
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(InlineEditField, {
								label: "Telefone",
								valor: selecionado.telefone ?? "",
								onGuardar: (v) => guardar.mutate({
									id: selecionado.id,
									campos: { telefone: v }
								})
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(InlineEditField, {
								label: "Carta de condução",
								valor: selecionado.carta_conducao ?? "",
								onGuardar: (v) => guardar.mutate({
									id: selecionado.id,
									campos: { carta_conducao: v }
								})
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(InlineEditField, {
								label: "Base operacional",
								valor: selecionado.base ?? "",
								onGuardar: (v) => guardar.mutate({
									id: selecionado.id,
									campos: { base: v }
								})
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(InlineEditField, {
								label: "IBAN",
								valor: selecionado.iban ?? "",
								onGuardar: (v) => guardar.mutate({
									id: selecionado.id,
									campos: { iban: v }
								})
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(InlineEditField, {
								label: "Periodicidade (Pagamento)",
								valor: selecionado.periodicidade_pagamento ?? "",
								onGuardar: (v) => guardar.mutate({
									id: selecionado.id,
									campos: { periodicidade_pagamento: v }
								})
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(InlineEditField, {
								label: "Taxa Entrega (€)",
								valor: selecionado.valor_entrega?.toString() ?? "",
								onGuardar: (v) => guardar.mutate({
									id: selecionado.id,
									campos: { valor_entrega: Number(v.replace(",", ".")) || null }
								})
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(InlineEditField, {
								label: "Taxa Recolha (€)",
								valor: selecionado.valor_recolha?.toString() ?? "",
								onGuardar: (v) => guardar.mutate({
									id: selecionado.id,
									campos: { valor_recolha: Number(v.replace(",", ".")) || null }
								})
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-center justify-between gap-3 mt-4 pt-4 border-t",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
									htmlFor: `pode-otim-${selecionado.id}`,
									children: "Pode otimizar rota na app"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Switch, {
									id: `pode-otim-${selecionado.id}`,
									checked: selecionado.pode_otimizar ?? false,
									onCheckedChange: (v) => guardar.mutate({
										id: selecionado.id,
										campos: { pode_otimizar: v }
									})
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-center justify-between gap-3",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
									htmlFor: `pode-inserir-${selecionado.id}`,
									children: "Aceita coletas em rota iniciada"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Switch, {
									id: `pode-inserir-${selecionado.id}`,
									checked: selecionado.pode_inserir_em_rota_iniciada ?? false,
									onCheckedChange: (v) => guardar.mutate({
										id: selecionado.id,
										campos: { pode_inserir_em_rota_iniciada: v }
									})
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-center justify-between gap-3",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
									htmlFor: `ativo-${selecionado.id}`,
									children: "Cadastro ativo"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Switch, {
									id: `ativo-${selecionado.id}`,
									checked: selecionado.ativo,
									onCheckedChange: (v) => guardar.mutate({
										id: selecionado.id,
										campos: { ativo: v }
									})
								})]
							})
						]
					})]
				})
			}),
			isGod ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-4 text-xs text-muted-foreground",
				children: "Sessão com nível GOD: restrições de geofencing e rastreamento podem ser inativadas no ambiente."
			}) : null
		]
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
