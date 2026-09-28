import { createFileRoute, Link } from "@tanstack/react-router";
import { useState, useMemo } from "react";
import { useAuth } from "@/lib/auth";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { ArrowLeft, Sparkles, ChevronUp, ChevronDown, Lock, FileDown } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { registrarAuditoria } from "@/lib/audit";
import { RotaManifestoScanModal, type ItemParadaScan } from "@/components/RotaManifestoScanModal";
import { RotasMargemLiquidaCard } from "@/components/RotasMargemLiquidaCard";
import { ParadaDetalheSheet } from "@/components/rotas/ParadaDetalheSheet";
import { analisarUnitEconomicsRota } from "@/lib/routing/unit-economics";
import {
  alteracoesOrdem,
  descreverOrigem,
  escolherOrigem,
  paradaFechada,
  podeMoverParada,
  reotimizarRota,
  type PosicaoEstafeta,
} from "@/lib/routing/reotimizacao";
import { geocodificar } from "@/lib/geocode";
import { AdminShell } from "@/components/AdminShell";
import { FleetMap, type MapPonto } from "@/components/FleetMap";
import { corDoEstado } from "@/shared/tones";
import { StatusBadge, Modal, BotaoExportarPdf, exportarRelatorioPdf, AcoesCabecalho } from "@/shared";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  ROUTE_ESTADOS,
  SLA_PARADA_MIN,
  STOP_ESTADOS,
  dataCurta,
  distanciaM,
  euro,
  hora,
  minutosEntre,
} from "@/lib/domain";

export const Route = createFileRoute("/_authenticated/rotas/$id")({
  head: () => ({
    meta: [
      { title: "Auditoria de rota" },
      {
        name: "description",
        content: "Detalhe da rota: paradas, tempos de permanência, insucessos e comprovativos.",
      },
      { property: "og:title", content: "Auditoria de rota" },
      {
        property: "og:description",
        content: "Paradas, tempos de permanência, insucessos e comprovativos.",
      },
    ],
  }),
  component: DetalheRota,
});

function DetalheRota() {
  const { id } = Route.useParams();
  const qc = useQueryClient();
  const { isGod } = useAuth();

  const rota = useQuery({
    queryKey: ["rota", id],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("delivery_routes")
        .select("id, nome, data, estado, valor_por_parada, estafeta_id, vehicle_id")
        .eq("id", id)
        .single();
      if (error) throw error;
      return data;
    },
  });

  const paradas = useQuery({
    queryKey: ["paradas", id],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("stops")
        .select("*")
        .eq("route_id", id)
        .order("ordem");
      if (error) throw error;
      return data;
    },
  });

  const perfis = useQuery({
    queryKey: ["perfis"],
    queryFn: async () => {
      const { data, error } = await supabase.from("profiles").select("id, nome").order("nome");
      if (error) throw error;
      return data;
    },
  });

  const veiculos = useQuery({
    queryKey: ["veiculos"],
    queryFn: async () => {
      const { data, error } = await supabase.from("vehicles").select("id, matricula, estado");
      if (error) throw error;
      return data;
    },
  });

  const atualizarRota = useMutation({
    mutationFn: async (campos: Record<string, unknown>) => {
      const { error } = await supabase
        .from("delivery_routes")
        .update(campos as never)
        .eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: ["rota", id] });
      void qc.invalidateQueries({ queryKey: ["rotas-todas"] });
    },
    onError: (e: Error) => toast.error(e.message),
  });

  const otimizar = useMutation({
    mutationFn: async () => {
      const atuais = paradas.data ?? [];
      if (atuais.filter((s) => !paradaFechada(s.estado) && s.lat != null && s.lng != null).length < 2)
        throw new Error("São precisas pelo menos duas paradas abertas localizadas para re-otimizar.");
      let posicao: PosicaoEstafeta | null = null;
      if (rota.data?.estafeta_id) {
        const { data } = await supabase
          .from("courier_locations")
          .select("lat, lng, updated_at")
          .eq("user_id", rota.data.estafeta_id)
          .maybeSingle();
        posicao = data ?? null;
      }
      const origem = escolherOrigem(atuais, posicao);
      const alteracoes = alteracoesOrdem(reotimizarRota(atuais, origem.ponto));
      for (const a of alteracoes) {
        const { error } = await supabase.from("stops").update({ ordem: a.ordem }).eq("id", a.id);
        if (error) throw error;
      }
      return origem;
    },
    onSuccess: (origem) => {
      toast.success(`Paradas em aberto re-otimizadas ${descreverOrigem(origem)}.`);
      void qc.invalidateQueries({ queryKey: ["paradas", id] });
    },
    onError: (e: Error) => toast.error(e.message),
  });

  const lista = paradas.data ?? [];
  const concluidas = lista.filter((s) => s.estado === "concluida").length;
  const pontos: MapPonto[] = lista
    .filter((s) => s.lat != null && s.lng != null)
    .map((s) => ({
      id: s.id,
      lat: s.lat as number,
      lng: s.lng as number,
      titulo: `#${s.ordem} ${s.cliente}`,
      subtitulo: s.morada,
      cor: corDoEstado(s.estado),
      ordem: s.ordem,
    }));

  const estadoRota = rota.data
    ? ROUTE_ESTADOS[rota.data.estado as keyof typeof ROUTE_ESTADOS]
    : undefined;

  const resumoRentabilidade = useMemo(() => {
    const valorBase = Number(rota.data?.valor_por_parada) || 2.0;
    const paradasMapeadas = lista.map((s, idx) => {
      let dist = 1.2; // km médio padrão
      if (idx > 0 && s.lat && s.lng && lista[idx - 1].lat && lista[idx - 1].lng) {
        dist = distanciaM(
          { lat: Number(lista[idx - 1].lat), lng: Number(lista[idx - 1].lng) },
          { lat: Number(s.lat), lng: Number(s.lng) }
        ) / 1000;
      }
      return {
        ordem: s.ordem,
        cliente: s.cliente,
        distanciaKm: Math.max(0.2, dist),
      };
    });
    return analisarUnitEconomicsRota(paradasMapeadas, valorBase);
  }, [lista, rota.data?.valor_por_parada]);

  const [selecionadas, setSelecionadas] = useState<string[]>([]);
  const [modalTransferir, setModalTransferir] = useState(false);
  const [modalScanAberto, setModalScanAberto] = useState(false);
  const [estafetaDestino, setEstafetaDestino] = useState("nenhum");
  const [carrinhaDestino, setCarrinhaDestino] = useState("nenhum");
  const [paradaAbertaId, setParadaAbertaId] = useState<string | null>(null);
  const paradaAberta = lista.find((s) => s.id === paradaAbertaId) ?? null;

  async function onParadasScanAdicionadas(itens: ItemParadaScan[]) {
    if (!itens.length) return;
    const baseOrdem = (paradas.data ?? []).length;
    let inseridas = 0;

    for (let i = 0; i < itens.length; i++) {
      const it = itens[i];
      const coords = it.morada
        ? await geocodificar(`${it.morada} ${it.codigo_postal || ""} Portugal`.trim())
        : null;

      const { data: nova, error } = await supabase
        .from("stops")
        .insert({
          route_id: id,
          ordem: baseOrdem + i + 1,
          cliente: it.cliente || `Parada ${baseOrdem + i + 1}`,
          morada: it.morada || "Morada pendente",
          codigo_postal: it.codigo_postal || null,
          codigo_barras: it.codigo_barras || null,
          lat: coords?.lat ?? null,
          lng: coords?.lng ?? null,
          origem: it.origem === "barcode" ? "codigo_barras" : "ocr",
        })
        .select("id")
        .single();

      if (!error && nova?.id) {
        inseridas++;
        void registrarAuditoria({
          tabela: "stops",
          registro_id: nova.id,
          acao: "INSERT",
          dados_novos: { route_id: id, cliente: it.cliente, codigo_barras: it.codigo_barras },
        });
      }
    }

    toast.success(`${inseridas} paradas adicionadas à rota!`);
    void qc.invalidateQueries({ queryKey: ["paradas", id] });
  }

  const estafetasDisponiveis = useQuery({
    queryKey: ["estafetas-transferencia"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("profiles")
        .select("id, nome")
        .eq("ativo", true);
      if (error) throw error;
      return data;
    }
  });

  const carrinhasDisponiveis = useQuery({
    queryKey: ["carrinhas-transferencia"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("vehicles")
        .select("id, matricula, marca, modelo");
      if (error) throw error;
      return data;
    }
  });

  const transferir = useMutation({
    mutationFn: async () => {
      if (estafetaDestino === "nenhum") throw new Error("Selecione o estafeta de destino.");
      if (carrinhaDestino === "nenhum") throw new Error("Selecione a viatura de destino.");
      
      // Procura se já existe uma rota aberta para o estafeta hoje
      let rotaId = "";
      const { data: rotasHoje, error: buscaErro } = await supabase
        .from("delivery_routes")
        .select("id")
        .eq("data", rota.data!.data)
        .eq("estafeta_id", estafetaDestino)
        .neq("estado", "concluida")
        .limit(1);

      if (buscaErro) throw buscaErro;

      if (rotasHoje && rotasHoje.length > 0) {
        rotaId = rotasHoje[0].id;
        // Atualiza a carrinha da rota existente, se necessário
        await supabase.from("delivery_routes").update({ vehicle_id: carrinhaDestino }).eq("id", rotaId);
      } else {
        const estafetaNome = estafetasDisponiveis.data?.find(e => e.id === estafetaDestino)?.nome || "Transferida";
        const novaRota = await supabase
          .from("delivery_routes")
          .insert({
            nome: `Rota Transferida - ${estafetaNome}`,
            data: rota.data!.data,
            estafeta_id: estafetaDestino,
            vehicle_id: carrinhaDestino,
            estado: "em_curso"
          })
          .select("id")
          .single();
        if (novaRota.error) throw novaRota.error;
        rotaId = novaRota.data.id;
      }

      // Transfere as paradas
      const { error } = await supabase
        .from("stops")
        .update({ 
            route_id: rotaId, 
            transferida_de: id,
            transferida_em: new Date().toISOString()
        })
        .in("id", selecionadas);
        
      if (error) throw error;

      // Auditoria Universal
      for (const paradaId of selecionadas) {
        void registrarAuditoria({
          tabela: "stops",
          registro_id: paradaId,
          acao: "UPDATE",
          dados_anteriores: { route_id: id },
          dados_novos: { route_id: rotaId, transferida_de: id, transferida_em: new Date().toISOString() },
        });
      }
    },
    onSuccess: () => {
      toast.success(`${selecionadas.length} paradas transferidas com sucesso.`);
      setSelecionadas([]);
      setModalTransferir(false);
      void qc.invalidateQueries({ queryKey: ["paradas", id] });
    },
    onError: (e: Error) => toast.error(e.message),
  });

  const reordenarManual = useMutation({
    mutationFn: async ({ de, para }: { de: number; para: number }) => {
      if (!podeMoverParada(lista, de, para))
        throw new Error("Paradas já executadas (concluídas ou com insucesso) não podem ser reordenadas.");
      const nova = Array.from(lista);
      const [removido] = nova.splice(de, 1);
      nova.splice(para, 0, removido!);
      for (let i = 0; i < nova.length; i++) {
        if (nova[i]!.ordem !== i + 1) {
          await supabase.from("stops").update({ ordem: i + 1 }).eq("id", nova[i]!.id);
        }
      }
    },
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: ["paradas", id] });
    },
    onError: (e: Error) => toast.error(e.message),
  });

  const exportarManifestoPdf = async () => {
    if (!rota.data || !lista.length) return;
    const estafetaObj = perfis.data?.find((p) => p.id === rota.data?.estafeta_id);
    const veiculoObj = veiculos.data?.find((v) => v.id === rota.data?.vehicle_id);
    const totalVolumes = lista.reduce((acc, s) => acc + (Number(s.objetos) || 1), 0);

    await exportarRelatorioPdf({
      titulo: `Manifesto de Carga e Transporte — ${rota.data.nome}`,
      subtitulo: `Data: ${dataCurta(rota.data.data)} · Estafeta: ${estafetaObj?.nome || "Sem atribuição"} · Viatura: ${veiculoObj?.matricula || "Pendente"}`,
      departamento: "Logística & Despacho Rodoviário",
      emissor: "Prime Router Operações",
      kpis: [
        { label: "Total de Paradas", valor: lista.length },
        { label: "Volumes Físicos", valor: totalVolumes },
        { label: "Concluídas", valor: `${concluidas}/${lista.length}` },
        { label: "Valor Previsto", valor: euro(lista.length * Number(rota.data.valor_por_parada || 0)) },
      ],
      colunas: ["#", "Destinatário", "Morada", "C. Postal", "Qtd", "Tipo", "Rubrica / Conferência"],
      linhas: lista.map((s) => [
        String(s.ordem),
        s.cliente,
        s.morada,
        s.codigo_postal || "—",
        String(s.objetos || 1),
        s.tipo === "recolha" ? "Recolha" : "Entrega",
        "__________________",
      ]),
      assinaturas: {
        declaracao:
          "Certifico para os devidos efeitos que os volumes discriminados neste manifesto foram conferidos e entregues ao motorista sob condições adequadas de transporte rodoviário.",
        titular1: {
          nome: "Operador de Carga / Hub",
          cargo: "Conferente de Despacho",
          documento: "Prime Router Hub",
        },
        titular2: {
          nome: estafetaObj?.nome || "Motorista Designado",
          cargo: "Estafeta de Distribuição",
          documento: veiculoObj?.matricula ? `Viatura: ${veiculoObj.matricula}` : "Assinatura do Motorista",
        },
      },
      nomeArquivo: `manifesto-carga-${rota.data.nome.toLowerCase().replace(/\s+/g, "-")}`,
    });
  };

  return (
    <AdminShell
      titulo={rota.data?.nome ?? "Rota"}
      descricao={
        rota.data
          ? `${dataCurta(rota.data.data)} · ${euro(Number(rota.data.valor_por_parada))} por parada · ${concluidas}/${lista.length} concluídas`
          : "A carregar…"
      }
      acoes={
        <AcoesCabecalho
          voltar={{ href: "/rotas", label: "Voltar" }}
          principal={{
            label: otimizar.isPending ? "A re-otimizar…" : "Re-otimizar Distâncias",
            onClick: () => otimizar.mutate(),
            disabled: otimizar.isPending,
          }}
          secundarias={[
            {
              label: "Scan / OCR Paradas",
              icone: <Sparkles className="size-4 text-primary" />,
              onClick: () => setModalScanAberto(true),
            },
            {
              label: "Manifesto (PDF)",
              icone: <FileDown className="size-4 text-primary" />,
              onClick: () => void exportarManifestoPdf(),
            },
          ]}
        />
      }
    >
      <div className="flex flex-col lg:flex-row gap-4 h-[calc(100vh-140px)]">
        {/* Lado Esquerdo - Detalhes e Lista */}
        <div className="flex-1 lg:w-[450px] lg:max-w-md flex flex-col gap-4 overflow-y-auto pr-1 pb-4">
          <Card className="shrink-0">
            <CardHeader className="flex-row items-center justify-between pb-3">
              <CardTitle className="text-base">Definições da rota</CardTitle>
              {estadoRota ? <StatusBadge label={estadoRota.label} tone={estadoRota.tone} /> : null}
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-1.5">
                <Label>Estafeta</Label>
                {rota.data?.estafeta_id ? (
                  <CampoBloqueado valor={perfis.data?.find((p) => p.id === rota.data?.estafeta_id)?.nome || "Sem nome"} />
                ) : (
                <Select
                  value={rota.data?.estafeta_id ?? "nenhum"}
                  onValueChange={(v) => atualizarRota.mutate({ estafeta_id: v === "nenhum" ? null : v })}
                >
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="nenhum">Sem atribuição</SelectItem>
                    {(perfis.data ?? []).map((p) => (
                      <SelectItem key={p.id} value={p.id}>{p.nome || "Sem nome"}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                )}
              </div>
              <div className="space-y-1.5">
                <Label>Carrinha</Label>
                {rota.data?.vehicle_id ? (
                  <CampoBloqueado valor={veiculos.data?.find((v) => v.id === rota.data?.vehicle_id)?.matricula || "—"} />
                ) : (
                <Select
                  value={rota.data?.vehicle_id ?? "nenhum"}
                  onValueChange={(v) => atualizarRota.mutate({ vehicle_id: v === "nenhum" ? null : v })}
                >
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="nenhum">Sem atribuição</SelectItem>
                    {(veiculos.data ?? []).map((v) => (
                      <SelectItem key={v.id} value={v.id}>{v.matricula}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                )}
              </div>
              {rota.data?.estafeta_id || rota.data?.vehicle_id ? (
                <p className="text-xs text-muted-foreground">
                  Estafeta e carrinha só mudam via transferência: selecione as paradas abaixo e use «Transferir».
                </p>
              ) : null}
              <div className="space-y-1.5">
                <Label>Estado</Label>
                <Select
                  value={rota.data?.estado ?? "planeada"}
                  onValueChange={(v) => atualizarRota.mutate({ estado: v })}
                >
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {Object.entries(ROUTE_ESTADOS).map(([k, val]) => (
                      <SelectItem key={k} value={k}>{val.label}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </CardContent>
          </Card>

          <RotasMargemLiquidaCard resumo={resumoRentabilidade} />

          <Card className="shrink-0">
            <CardHeader className="flex flex-row items-center justify-between sticky top-0 bg-card z-10 rounded-t-lg shadow-sm pb-3">
              <CardTitle className="text-base">Auditoria e Paradas</CardTitle>
              {selecionadas.length > 0 && isGod && (
                <Button variant="secondary" size="sm" onClick={() => setModalTransferir(true)}>
                  Transferir ({selecionadas.length})
                </Button>
              )}
            </CardHeader>
            <CardContent className="divide-y divide-border p-0">
              {lista.map((s, index) => {
                const e = STOP_ESTADOS[s.estado as keyof typeof STOP_ESTADOS];
                const permanencia = minutosEntre(s.iniciada_em, s.concluida_em);
                const excedeu = permanencia != null && permanencia > SLA_PARADA_MIN;
                const fechada = paradaFechada(s.estado);
                const ocupado = reordenarManual.isPending || otimizar.isPending;
                return (
                  <div
                    key={s.id}
                    draggable={!fechada && !ocupado}
                    onDragStart={(ev) => {
                      ev.dataTransfer.setData("text/plain", index.toString());
                      ev.dataTransfer.effectAllowed = "move";
                    }}
                    onDragOver={(ev) => {
                      if (fechada) return;
                      ev.preventDefault();
                      ev.dataTransfer.dropEffect = "move";
                    }}
                    onDrop={(ev) => {
                      ev.preventDefault();
                      const fromIdx = parseInt(ev.dataTransfer.getData("text/plain"), 10);
                      if (!isNaN(fromIdx) && podeMoverParada(lista, fromIdx, index)) {
                         reordenarManual.mutate({ de: fromIdx, para: index });
                      }
                    }}
                    onClick={() => setParadaAbertaId(s.id)}
                    className={cn(
                      "flex items-start gap-3 px-4 py-4 cursor-pointer hover:bg-accent/30 transition-colors",
                      !fechada && "active:cursor-grabbing",
                    )}
                  >
                    <div className="pt-1" onClick={(ev) => ev.stopPropagation()}>
                      <Checkbox 
                        disabled={s.estado === "concluida" || !isGod}
                        checked={selecionadas.includes(s.id)}
                        onCheckedChange={(c) => setSelecionadas(curr => c ? [...curr, s.id] : curr.filter(x => x !== s.id))}
                      />
                    </div>
                    <div className="min-w-0 flex-1 pointer-events-none">
                      <p className="text-sm font-semibold">
                        #{s.ordem} {s.cliente}{" "}
                        <span className="font-normal text-muted-foreground">
                          · {s.tipo === "recolha" ? "Recolha" : "Entrega"} · {s.objetos} obj.
                        </span>
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {s.morada} {s.codigo_postal ? `· ${s.codigo_postal}` : ""}
                      </p>
                      {s.motivo_insucesso ? (
                        <p className="mt-1 text-xs text-destructive">Insucesso: {s.motivo_insucesso}</p>
                      ) : null}
                      {s.assinatura_nome ? (
                        <p className="mt-1 text-xs text-muted-foreground">
                          Comprovativo assinado por {s.assinatura_nome}
                        </p>
                      ) : null}
                      {s.foto_url || s.assinatura_img ? (
                        <div className="mt-2 flex gap-2 pointer-events-auto">
                          {s.foto_url && <a href={s.foto_url} target="_blank" rel="noreferrer" onClick={(ev) => ev.stopPropagation()}><img src={s.foto_url} alt="Comprovativo" className="h-16 w-16 rounded border border-border object-cover" /></a>}
                          {s.assinatura_img && <img src={s.assinatura_img} alt="Assinatura" className="h-16 w-32 rounded border border-border bg-card object-contain" />}
                        </div>
                      ) : null}
                    </div>
                    <div className="flex flex-col items-end gap-1 shrink-0">
                      <StatusBadge label={e?.label ?? s.estado} tone={e?.tone ?? "muted"} />
                      {permanencia != null ? (
                        <span className="text-[10px] text-muted-foreground font-semibold">
                          {permanencia} min {excedeu && "(excedeu SLA)"}
                        </span>
                      ) : null}
                      {fechada ? (
                        <span className="mt-1 inline-flex items-center gap-1 text-[10px] text-muted-foreground" title="Parada executada: ordem fixa">
                          <Lock className="size-3" /> Ordem fixa
                        </span>
                      ) : (
                      <div className="flex items-center gap-0.5 mt-1">
                        <Button
                          variant="ghost"
                          size="icon"
                          className="size-6 text-muted-foreground hover:text-foreground"
                          disabled={!podeMoverParada(lista, index, index - 1) || ocupado}
                          onClick={(ev) => {
                            ev.stopPropagation();
                            reordenarManual.mutate({ de: index, para: index - 1 });
                          }}
                          title="Subir na ordem"
                        >
                          <ChevronUp className="size-3.5" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="size-6 text-muted-foreground hover:text-foreground"
                          disabled={!podeMoverParada(lista, index, index + 1) || ocupado}
                          onClick={(ev) => {
                            ev.stopPropagation();
                            reordenarManual.mutate({ de: index, para: index + 1 });
                          }}
                          title="Descer na ordem"
                        >
                          <ChevronDown className="size-3.5" />
                        </Button>
                      </div>
                      )}
                    </div>
                  </div>
                );
              })}
              {lista.length === 0 ? <p className="p-6 text-sm text-muted-foreground">Sem paradas.</p> : null}
            </CardContent>
          </Card>
        </div>

        {/* Lado Direito - Mapa */}
        <div className="flex-1 min-h-[400px] lg:h-full rounded-md border bg-card overflow-hidden">
           {pontos.length ? (
             <FleetMap pontos={pontos} ligar altura="100%" />
           ) : (
             <div className="flex h-full items-center justify-center text-sm text-muted-foreground">
               Nenhuma parada localizada no mapa.
             </div>
           )}
        </div>
      </div>

      <Modal
        aberto={modalTransferir}
        onAbertoChange={setModalTransferir}
        titulo={`Transferir ${selecionadas.length} parada(s)`}
        descricao="As paradas selecionadas serão movidas para a rota escolhida abaixo."
        rodape={
          <>
            <Button variant="outline" onClick={() => setModalTransferir(false)}>Cancelar</Button>
            <Button disabled={estafetaDestino === "nenhum" || carrinhaDestino === "nenhum" || transferir.isPending} onClick={() => transferir.mutate()}>
               {transferir.isPending ? "A transferir..." : "Confirmar Transferência"}
            </Button>
          </>
        }
      >
        <div className="space-y-4">
          <div className="space-y-1.5">
            <Label>Estafeta Destino</Label>
            <Select value={estafetaDestino} onValueChange={(v) => {
               setEstafetaDestino(v);
            }}>
              <SelectTrigger><SelectValue placeholder="Selecione o Estafeta que assumirá" /></SelectTrigger>
              <SelectContent>
                <SelectItem value="nenhum">Nenhum selecionado</SelectItem>
                {(estafetasDisponiveis.data ?? []).map((e) => (
                  <SelectItem key={e.id} value={e.id}>{e.nome}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          
          <div className="space-y-1.5">
            <Label>Viatura Destino (Carrinha)</Label>
            <Select value={carrinhaDestino} onValueChange={setCarrinhaDestino}>
              <SelectTrigger><SelectValue placeholder="Selecione a Viatura" /></SelectTrigger>
              <SelectContent>
                <SelectItem value="nenhum">Nenhuma selecionada</SelectItem>
                {(carrinhasDisponiveis.data ?? []).map((v) => (
                  <SelectItem key={v.id} value={v.id}>{v.matricula} - {v.marca} {v.modelo}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>
      </Modal>

      <ParadaDetalheSheet parada={paradaAberta} onFechar={() => setParadaAbertaId(null)} />

      <RotaManifestoScanModal
        aberto={modalScanAberto}
        onAbertoChange={setModalScanAberto}
        onConcluido={onParadasScanAdicionadas}
      />
    </AdminShell>
  );
}

function CampoBloqueado({ valor }: { valor: string }) {
  return (
    <div
      className="flex h-9 w-full items-center justify-between rounded-md border border-input bg-muted/50 px-3 text-sm"
      title="Alteração apenas via transferência"
    >
      <span className="truncate">{valor}</span>
      <Lock className="size-3.5 text-muted-foreground" />
    </div>
  );
}
