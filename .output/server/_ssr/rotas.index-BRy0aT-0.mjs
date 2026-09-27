import { i as __toESM } from "../_runtime.mjs";
import { t as supabase } from "./client-D_6z5-_k.mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { m as require_jsx_runtime } from "../_libs/@radix-ui/react-avatar+[...].mjs";
import { f as euro, o as ROUTE_ESTADOS, u as dataCurta } from "./domain-BgAOnWux.mjs";
import { n as CardContent, t as Card } from "./card-B8z9sJKX.mjs";
import { t as Button } from "./button-BLZ6ednA.mjs";
import { y as ScanBarcode } from "../_libs/lucide-react.mjs";
import { a as SelectValue, i as SelectTrigger, n as SelectContent, r as SelectItem, t as Select } from "./select-Dg1urBTx.mjs";
import { t as StatusBadge } from "./StatusBadge-DWsCmft0.mjs";
import { t as Input } from "./input-B8Q2ztVi.mjs";
import { t as Label } from "./label-Cb_EBg5p.mjs";
import { n as Modal } from "./Modal-BG3trTQC.mjs";
import { t as SegmentedTabs } from "./SegmentedTabs-BLk81-sW.mjs";
import { t as Textarea } from "./textarea-kko37XEX.mjs";
import { g as Link } from "../_libs/@tanstack/react-router+[...].mjs";
import { i as useQueryClient, n as useQuery, t as useMutation } from "../_libs/tanstack__react-query.mjs";
import { n as toast } from "../_libs/sonner.mjs";
import { n as geocodificar, t as LeitorCodigo } from "./geocode-BeSVM9Vt.mjs";
import { n as CampoData } from "./CampoData-BHpj5GwD.mjs";
import { t as AdminShell } from "./AdminShell-DEU_nQPk.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/rotas.index-BRy0aT-0.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
function Rotas() {
	const qc = useQueryClient();
	const [aberto, setAberto] = (0, import_react.useState)(false);
	const [nome, setNome] = (0, import_react.useState)("");
	const [data, setData] = (0, import_react.useState)((/* @__PURE__ */ new Date()).toISOString().slice(0, 10));
	const [valor, setValor] = (0, import_react.useState)("0.85");
	const [zonaId, setZonaId] = (0, import_react.useState)("nenhum");
	const [estafeta, setEstafeta] = (0, import_react.useState)("nenhum");
	const [veiculo, setVeiculo] = (0, import_react.useState)("nenhum");
	const [moradas, setMoradas] = (0, import_react.useState)("");
	const [modoInput, setModoInput] = (0, import_react.useState)("texto");
	const [leitorAberto, setLeitorAberto] = (0, import_react.useState)(false);
	const rotas = useQuery({
		queryKey: ["rotas-todas"],
		queryFn: async () => {
			const { data: d, error } = await supabase.from("delivery_routes").select("id, nome, data, estado, valor_por_parada, estafeta_id, vehicle_id").order("data", { ascending: false });
			if (error) throw error;
			return d;
		}
	});
	const contagens = useQuery({
		queryKey: ["contagem-paradas"],
		queryFn: async () => {
			const { data: d, error } = await supabase.from("stops").select("route_id, estado");
			if (error) throw error;
			return d;
		}
	});
	const perfis = useQuery({
		queryKey: ["perfis"],
		queryFn: async () => {
			const { data: d, error } = await supabase.from("profiles").select("id, nome, valor_entrega").order("nome");
			if (error) throw error;
			return d;
		}
	});
	const veiculos = useQuery({
		queryKey: ["veiculos"],
		queryFn: async () => {
			const { data: d, error } = await supabase.from("vehicles").select("id, matricula, estado");
			if (error) throw error;
			return d;
		}
	});
	const zonas = useQuery({
		queryKey: ["zonas-todas"],
		queryFn: async () => {
			const { data, error } = await supabase.from("zones").select("id, nome, estafeta_id, vehicle_id").order("nome");
			if (error) throw error;
			return data;
		}
	});
	const criar = useMutation({
		mutationFn: async () => {
			let finalValor = Number(valor) || 0;
			if (estafeta !== "nenhum") {
				const p = perfis.data?.find((x) => x.id === estafeta);
				if (p && p.valor_entrega != null) finalValor = Number(p.valor_entrega);
			}
			const { data: rota, error } = await supabase.from("delivery_routes").insert({
				nome,
				data,
				valor_por_parada: finalValor,
				estafeta_id: estafeta === "nenhum" ? null : estafeta,
				vehicle_id: veiculo === "nenhum" ? null : veiculo
			}).select("id").single();
			if (error) throw error;
			const linhas = moradas.split("\n").map((l) => l.trim()).filter(Boolean);
			let ordem = 1;
			for (const linha of linhas) {
				const [cliente = "", morada = "", codigo_postal = ""] = linha.split("|").map((p) => p.trim());
				const coords = morada ? await geocodificar(`${morada} ${codigo_postal} Portugal`) : null;
				const { error: err2 } = await supabase.from("stops").insert({
					route_id: rota.id,
					ordem: ordem++,
					cliente: cliente || "Destinatário",
					morada: morada || cliente,
					codigo_postal: codigo_postal || null,
					lat: coords?.lat ?? null,
					lng: coords?.lng ?? null
				});
				if (err2) throw err2;
			}
			return rota.id;
		},
		onSuccess: () => {
			toast.success("Rota criada.");
			setAberto(false);
			setNome("");
			setMoradas("");
			qc.invalidateQueries({ queryKey: ["rotas-todas"] });
			qc.invalidateQueries({ queryKey: ["contagem-paradas"] });
		},
		onError: (e) => toast.error(e.message)
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AdminShell, {
		titulo: "Rotas",
		descricao: "Criação da rota do dia, atribuição de estafeta e carrinha, e acompanhamento.",
		acoes: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
				onClick: () => setAberto(true),
				children: "Nova rota"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Modal, {
				aberto,
				onAbertoChange: setAberto,
				variante: "painel",
				largura: "lg",
				titulo: "Criar rota",
				descricao: "As moradas são localizadas automaticamente no mapa a partir do código postal.",
				rodape: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
					variant: "outline",
					onClick: () => setAberto(false),
					disabled: criar.isPending,
					children: "Cancelar"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
					disabled: !nome || criar.isPending,
					onClick: () => criar.mutate(),
					children: criar.isPending ? "A criar e localizar moradas…" : "Criar rota"
				})] }),
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "space-y-3",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "grid gap-3 sm:grid-cols-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "space-y-1.5",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
									htmlFor: "nome",
									children: "Nome da rota"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
									id: "nome",
									value: nome,
									onChange: (e) => setNome(e.target.value),
									placeholder: "Lisboa Centro - Manhã"
								})]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "space-y-1.5",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, { children: "Zona Geográfica" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Select, {
									value: zonaId,
									onValueChange: (z) => {
										setZonaId(z);
										if (z !== "nenhum") {
											const zona = zonas.data?.find((x) => x.id === z);
											if (zona) {
												if (zona.estafeta_id) setEstafeta(zona.estafeta_id);
												if (zona.vehicle_id) setVeiculo(zona.vehicle_id);
											}
										}
									},
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectTrigger, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectValue, {}) }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(SelectContent, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectItem, {
										value: "nenhum",
										children: "Nenhuma (Manual)"
									}), (zonas.data ?? []).map((z) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectItem, {
										value: z.id,
										children: z.nome
									}, z.id))] })]
								})]
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "grid gap-3 sm:grid-cols-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "space-y-1.5",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
									htmlFor: "data",
									children: "Data"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CampoData, {
									id: "data",
									valor: data,
									onChange: setData
								})]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "space-y-1.5",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
									htmlFor: "valor",
									children: "Valor por parada (€)"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
									id: "valor",
									type: "number",
									step: "0.05",
									value: valor,
									onChange: (e) => setValor(e.target.value)
								})]
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "grid gap-3 sm:grid-cols-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "space-y-1.5",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, { children: "Estafeta" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Select, {
									value: estafeta,
									onValueChange: setEstafeta,
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectTrigger, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectValue, {}) }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(SelectContent, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectItem, {
										value: "nenhum",
										children: "Sem atribuição"
									}), (perfis.data ?? []).map((p) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectItem, {
										value: p.id,
										children: p.nome || "Sem nome"
									}, p.id))] })]
								})]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "space-y-1.5",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, { children: "Carrinha" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Select, {
									value: veiculo,
									onValueChange: setVeiculo,
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectTrigger, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectValue, {}) }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(SelectContent, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectItem, {
										value: "nenhum",
										children: "Sem atribuição"
									}), (veiculos.data ?? []).map((v) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectItem, {
										value: v.id,
										children: v.matricula
									}, v.id))] })]
								})]
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "space-y-4 pt-2",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SegmentedTabs, {
									valor: modoInput,
									onChange: setModoInput,
									opcoes: [
										{
											valor: "texto",
											label: "Texto / Lote"
										},
										{
											valor: "csv",
											label: "Importar CSV"
										},
										{
											valor: "form",
											label: "Scan Etiqueta"
										}
									]
								}),
								modoInput === "texto" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "space-y-1.5 animate-in fade-in zoom-in-95 duration-200",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
											htmlFor: "moradas",
											children: "Paradas (uma por linha)"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Textarea, {
											id: "moradas",
											rows: 6,
											value: moradas,
											onChange: (e) => setMoradas(e.target.value),
											placeholder: "Ana Marques | Rua Augusta 24, Lisboa | 1100-048"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "text-xs text-muted-foreground",
											children: "Formato: nome do cliente | morada | código postal"
										})
									]
								}),
								modoInput === "csv" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "space-y-1.5 animate-in fade-in zoom-in-95 duration-200",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
										htmlFor: "arquivoCsv",
										children: "Ficheiro CSV"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
										id: "arquivoCsv",
										type: "file",
										accept: ".csv",
										onChange: (e) => {
											const file = e.target.files?.[0];
											if (file) {
												const reader = new FileReader();
												reader.onload = (ev) => {
													const text = ev.target?.result;
													if (text) {
														const linhas = text.split("\n").slice(1).map((l) => {
															const parts = l.split(",");
															if (parts.length >= 3) return `${parts[0]} | ${parts[1]} | ${parts[2]}`;
															return "";
														}).filter(Boolean);
														setMoradas((m) => m ? m + "\n" + linhas.join("\n") : linhas.join("\n"));
														setModoInput("texto");
														toast.success(`${linhas.length} registos extraídos do CSV.`);
													}
												};
												reader.readAsText(file);
											}
										}
									})]
								}),
								modoInput === "form" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "space-y-2 rounded-lg border border-border p-4 bg-muted/30 animate-in fade-in zoom-in-95 duration-200",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "text-sm font-medium",
											children: "Adição rápida com Leitor CTT"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "text-xs text-muted-foreground pb-2",
											children: "Use a câmara para digitalizar uma etiqueta e o destinatário é acrescentado à lista."
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
											variant: "outline",
											className: "w-full bg-background",
											onClick: () => setLeitorAberto(true),
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ScanBarcode, { className: "mr-2 size-4" }), " Ler Código de Barras"]
										})
									]
								})
							]
						})
					]
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(LeitorCodigo, {
				aberto: leitorAberto,
				onAbertoChange: setLeitorAberto,
				onLido: (c) => {
					setMoradas((m) => m ? m + `\nDestinatário Desconhecido | Etiqueta CTT: ${c} | Sem CEP` : `Destinatário Desconhecido | Etiqueta CTT: ${c} | Sem CEP`);
					setLeitorAberto(false);
					toast.success("Etiqueta lida e inserida.");
				}
			})
		] }),
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Card, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardContent, {
			className: "divide-y divide-border p-0",
			children: (rotas.data ?? []).length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "p-6 text-sm text-muted-foreground",
				children: "Ainda não há rotas registadas."
			}) : (rotas.data ?? []).map((r) => {
				const paradas = (contagens.data ?? []).filter((s) => s.route_id === r.id);
				const feitas = paradas.filter((s) => s.estado === "concluida").length;
				const e = ROUTE_ESTADOS[r.estado];
				return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
					to: "/rotas/$id",
					params: { id: r.id },
					className: "flex flex-wrap items-center justify-between gap-3 px-4 py-4 transition-colors hover:bg-accent",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "min-w-0",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "truncate text-sm font-semibold",
							children: r.nome
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "text-xs text-muted-foreground",
							children: [
								dataCurta(r.data),
								" · ",
								euro(Number(r.valor_por_parada)),
								" por parada"
							]
						})]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center gap-3 text-sm",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
							className: "numeric-data",
							children: [
								feitas,
								"/",
								paradas.length
							]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(StatusBadge, {
							label: e?.label ?? r.estado,
							tone: e?.tone ?? "muted"
						})]
					})]
				}, r.id);
			})
		}) })
	});
}
//#endregion
export { Rotas as component };
