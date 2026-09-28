import { createFileRoute, Link } from "@tanstack/react-router";
import { useState, useMemo } from "react";
import { useAuth } from "@/lib/auth";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { ArrowLeft, Sparkles } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { registrarAuditoria } from "@/lib/audit";
import { RotaManifestoScanModal, type ItemParadaScan } from "@/components/RotaManifestoScanModal";
import { RotasMargemLiquidaCard } from "@/components/RotasMargemLiquidaCard";
import { analisarUnitEconomicsRota } from "@/lib/routing/unit-economics";
import { geocodificar } from "@/lib/geocode";
import { AdminShell } from "@/components/AdminShell";
import { FleetMap, type MapPonto } from "@/components/FleetMap";
import { corDoEstado } from "@/shared/tones";
import { StatusBadge, Modal } from "@/shared";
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
      { title: "Auditoria de rota — Prime Router" },
      {
        name: "description",
        content: "Detalhe da rota: paradas, tempos de permanência, insucessos e comprovativos.",
      },
      { property: "og:title", content: "Auditoria de rota — Prime Router" },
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
      const lista = (paradas.data ?? []).filter((s) => s.lat != null && s.lng != null);
      if (lista.length < 3)
        throw new Error("A rota precisa de pelo menos três paradas localizadas.");
      const restantes = [...lista];
      const ordenadas = [restantes.shift()!];
      while (restantes.length) {
        const atual = ordenadas[ordenadas.length - 1]!;
        let melhor = 0;
        let melhorDist = Infinity;
        restantes.forEach((cand, i) => {
          const d = distanciaM(
            { lat: atual.lat as number, lng: atual.lng as number },
            { lat: cand.lat as number, lng: cand.lng as number },
          );
          if (d < melhorDist) {
            melhorDist = d;
            melhor = i;
          }
        });
        ordenadas.push(restantes.splice(melhor, 1)[0]!);
      }
      const semCoords = (paradas.data ?? []).filter((s) => s.lat == null || s.lng == null);
      const finais = [...ordenadas, ...semCoords];
      for (let i = 0; i < finais.length; i++) {
        const { error } = await supabase
          .from("stops")
          .update({ ordem: i + 1 })
          .eq("id", finais[i]!.id);
        if (error) throw error;
      }
    },
    onSuccess: () => {
      toast.success("Ordem otimizada por proximidade.");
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
        .select("id, nome, veiculo_fixo_id")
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
      if (de === para) return;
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

  return (
    <AdminShell
      titulo={rota.data?.nome ?? "Rota"}
      descricao={
        rota.data
          ? `${dataCurta(rota.data.data)} · ${euro(Number(rota.data.valor_por_parada))} por parada · ${concluidas}/${lista.length} concluídas`
          : "A carregar…"
      }
      acoes={
        <>
          <Button variant="outline" asChild>
            <Link to="/rotas">
              <ArrowLeft className="mr-2 size-4" /> Voltar
            </Link>
          </Button>
          <Button variant="outline" onClick={() => setModalScanAberto(true)}>
            <Sparkles className="mr-2 size-4 text-primary" /> Scan / OCR Paradas
          </Button>
          <Button onClick={() => otimizar.mutate()} disabled={otimizar.isPending}>
            Otimizar Distâncias
          </Button>
        </>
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
              </div>
              <div className="space-y-1.5">
                <Label>Carrinha</Label>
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
              </div>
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
                return (
                  <div
                    key={s.id}
                    draggable={!reordenarManual.isPending && !otimizar.isPending}
                    onDragStart={(ev) => {
                      ev.dataTransfer.setData("text/plain", index.toString());
                      ev.dataTransfer.effectAllowed = "move";
                    }}
                    onDragOver={(ev) => { ev.preventDefault(); ev.dataTransfer.dropEffect = "move"; }}
                    onDrop={(ev) => {
                      ev.preventDefault();
                      const fromIdx = parseInt(ev.dataTransfer.getData("text/plain"), 10);
                      if (!isNaN(fromIdx) && fromIdx !== index) {
                         reordenarManual.mutate({ de: fromIdx, para: index });
                      }
                    }}
                    className="flex items-start gap-3 px-4 py-4 cursor-move hover:bg-accent/30 active:cursor-grabbing transition-colors"
                  >
                    <div className="pt-1">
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
                          {s.foto_url && <a href={s.foto_url} target="_blank" rel="noreferrer"><img src={s.foto_url} alt="Comprovativo" className="h-16 w-16 rounded border border-border object-cover" /></a>}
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
               // Pre-seleciona a carrinha do estafeta, se houver
               const e = estafetasDisponiveis.data?.find(x => x.id === v);
               if (e?.veiculo_fixo_id) setCarrinhaDestino(e.veiculo_fixo_id);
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

      <RotaManifestoScanModal
        aberto={modalScanAberto}
        onAbertoChange={setModalScanAberto}
        onConcluido={onParadasScanAdicionadas}
      />
    </AdminShell>
  );
}
