import { createFileRoute, Link } from "@tanstack/react-router";
import {
  DataField,
  KpiStrip,
  Modal,
  Paginacao,
  StatusBadge,
  usePaginacao,
  FilterBar,
  FiltroSelect,
  SearchInput,
  BotaoExportarPdf,
  exportarRelatorioPdf,
  type FiltroAtivo,
} from "@/shared";
import { useEffect, useMemo, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import {
  CheckCircle2,
  Clock,
  Coffee,
  Play,
  Plus,
  RefreshCw,
  Route as RouteIcon,
  Siren,
  Truck,
} from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { AdminShell } from "@/components/AdminShell";
import { FleetMap, type MapPonto } from "@/components/FleetMap";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { STOP_ESTADOS } from "@/lib/domain";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/_authenticated/mapa")({
  head: () => ({
    meta: [
      { title: "Mapa ao vivo — Prime Router" },
      {
        name: "description",
        content: "Localização em tempo real dos estafetas e estado das entregas do dia.",
      },
      { property: "og:title", content: "Mapa ao vivo — Prime Router" },
      { property: "og:description", content: "Acompanhe estafetas e entregas em tempo real." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: MapaAoVivo,
});

import { MAP_COLORS, corDoEstado } from "@/shared/tones";

const COR_ESTAFETA = MAP_COLORS.estafeta;

function MapaAoVivo() {
  const qc = useQueryClient();
  const [estafetaSelecionado, setEstafetaSelecionado] = useState<string | null>(null);
  const [alertaAviso, setAlertaAviso] = useState<string | null>(null);
  const [filtroEstadoFrota, setFiltroEstadoFrota] = useState("todos");
  const [buscaEstafeta, setBuscaEstafeta] = useState("");
  const hoje = new Date().toISOString().slice(0, 10);

  const dados = useQuery({
    queryKey: ["mapa-vivo", hoje],
    refetchInterval: 60000,
    queryFn: async () => {
      const [rotas, locs, perfis, alertas, veiculos, timeEntries] = await Promise.all([
        supabase
          .from("delivery_routes")
          .select("id, nome, estafeta_id, estado, iniciada_em, concluida_em, vehicle_id")
          .eq("data", hoje),
        supabase.from("courier_locations").select("*"),
        supabase
          .from("profiles")
          .select("id, nome, telefone, carta_conducao, base, ativo, avatar_url"),
        supabase
          .from("courier_alerts")
          .select("*")
          .eq("estado", "aberto")
          .order("created_at", { ascending: false }),
        supabase.from("vehicles").select("id, matricula, marca, modelo"),
        supabase
          .from("time_entries")
          .select("id, user_id, tipo, created_at")
          .gte("created_at", `${hoje}T00:00:00.000Z`)
          .order("created_at", { ascending: true }),
      ]);
      if (rotas.error) throw rotas.error;
      const ids = (rotas.data ?? []).map((r) => r.id);
      const stops = ids.length
        ? await supabase
            .from("stops")
            .select(
              "id, route_id, ordem, cliente, morada, estado, lat, lng, iniciada_em, concluida_em, motivo_insucesso",
            )
            .in("route_id", ids)
        : { data: [], error: null };
      if (stops.error) throw stops.error;
      return {
        rotas: rotas.data ?? [],
        locs: locs.data ?? [],
        perfis: perfis.data ?? [],
        stops: stops.data ?? [],
        alertas: alertas.data ?? [],
        veiculos: veiculos.data ?? [],
        timeEntries: timeEntries.data ?? [],
      };
    },
  });

  useEffect(() => {
    const canal = supabase
      .channel("mapa-vivo")
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "courier_locations" },
        () => void qc.invalidateQueries({ queryKey: ["mapa-vivo"] }),
      )
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "stops" },
        () => void qc.invalidateQueries({ queryKey: ["mapa-vivo"] }),
      )
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "time_entries" },
        () => void qc.invalidateQueries({ queryKey: ["mapa-vivo"] }),
      )
      .on(
        "postgres_changes",
        { event: "INSERT", schema: "public", table: "courier_alerts" },
        (payload) => {
          setAlertaAviso((payload.new as { id: string }).id);
          void qc.invalidateQueries({ queryKey: ["mapa-vivo"] });
        },
      )
      .on(
        "postgres_changes",
        { event: "UPDATE", schema: "public", table: "courier_alerts" },
        () => void qc.invalidateQueries({ queryKey: ["mapa-vivo"] }),
      )
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "delivery_routes" },
        () => void qc.invalidateQueries({ queryKey: ["mapa-vivo"] }),
      )
      .subscribe();
    return () => {
      void supabase.removeChannel(canal);
    };
  }, [qc]);

  const d = dados.data;
  const nomeDe = (id: string | null) => d?.perfis.find((p) => p.id === id)?.nome || "Estafeta";
  const iniciaisDe = (nome: string) =>
    nome
      .split(/\s+/)
      .slice(0, 2)
      .map((parte) => parte[0])
      .join("")
      .toUpperCase();

  const emAlerta = new Set((d?.alertas ?? []).map((a) => a.user_id));
  const alertaAtual = (d?.alertas ?? []).find((a) => a.id === alertaAviso);
  const alertaAberto = alertaAviso ? alertaAtual : undefined;
  const [aResolver, setAResolver] = useState(false);
  async function resolverAlerta(id: string) {
    setAResolver(true);
    const { data: u } = await supabase.auth.getUser();
    await supabase
      .from("courier_alerts")
      .update({
        estado: "resolvido",
        resolvido_em: new Date().toISOString(),
        resolvido_por: u.user?.id ?? null,
      })
      .eq("id", id);
    setAResolver(false);
    setAlertaAviso(null);
    void qc.invalidateQueries({ queryKey: ["mapa-vivo"] });
  }
  const locsComAlerta = [...(d?.locs ?? [])];
  for (const a of d?.alertas ?? []) {
    if (!locsComAlerta.some((l) => l.user_id === a.user_id) && a.lat != null && a.lng != null) {
      locsComAlerta.push({
        user_id: a.user_id,
        lat: a.lat,
        lng: a.lng,
        precisao: null,
        updated_at: a.created_at,
      });
    }
  }

  // Deduplicação dos estafetas únicos com rota hoje
  const estafetasUnicos = useMemo(() => {
    if (!d) return [];
    const mapa = new Map<
      string,
      {
        estafeta_id: string;
        nomeEstafeta: string;
        perfil: (typeof d.perfis)[0] | undefined;
        rotas: typeof d.rotas;
        rotaPrincipal: (typeof d.rotas)[0];
        stops: typeof d.stops;
        concluidas: number;
        minutos: number | null;
      }
    >();

    for (const r of d.rotas) {
      if (!r.estafeta_id) continue;
      const stopsDaRota = d.stops.filter((s) => s.route_id === r.id);
      const existente = mapa.get(r.estafeta_id);
      if (!existente) {
        const loc = d.locs.find((l) => l.user_id === r.estafeta_id);
        const minutos = loc
          ? Math.round((Date.now() - new Date(loc.updated_at).getTime()) / 60000)
          : null;
        const perfil = d.perfis.find((p) => p.id === r.estafeta_id);
        const concluidas = stopsDaRota.filter(
          (x) => x.estado === "concluida" || x.estado === "entregue",
        ).length;

        mapa.set(r.estafeta_id, {
          estafeta_id: r.estafeta_id,
          nomeEstafeta: nomeDe(r.estafeta_id),
          perfil,
          rotas: [r],
          rotaPrincipal: r,
          stops: [...stopsDaRota],
          concluidas,
          minutos,
        });
      } else {
        existente.rotas.push(r);
        existente.stops.push(...stopsDaRota);
        existente.concluidas += stopsDaRota.filter(
          (x) => x.estado === "concluida" || x.estado === "entregue",
        ).length;
        if (stopsDaRota.length > existente.stops.length - stopsDaRota.length) {
          existente.rotaPrincipal = r;
        }
      }
    }

    return Array.from(mapa.values());
  }, [d]);

  const estafetasUnicosFiltrados = useMemo(() => {
    return estafetasUnicos.filter((e) => {
      if (filtroEstadoFrota === "alerta" && !emAlerta.has(e.estafeta_id)) return false;
      if (filtroEstadoFrota === "ativo" && e.minutos != null && e.minutos > 15) return false;
      if (buscaEstafeta.trim()) {
        const termo = buscaEstafeta.trim().toLowerCase();
        return (
          e.nomeEstafeta.toLowerCase().includes(termo) ||
          (e.rotaPrincipal?.nome && e.rotaPrincipal.nome.toLowerCase().includes(termo))
        );
      }
      return true;
    });
  }, [estafetasUnicos, filtroEstadoFrota, buscaEstafeta, emAlerta]);

  const paginacaoEstafetas = usePaginacao(estafetasUnicosFiltrados, 10);

  // Informações do estafeta ativo
  const estafetaAtivo = useMemo(() => {
    if (!estafetaSelecionado) return null;
    const unico = estafetasUnicos.find((e) => e.estafeta_id === estafetaSelecionado);
    const perfil = unico?.perfil ?? d?.perfis.find((p) => p.id === estafetaSelecionado);
    const loc = d?.locs.find((l) => l.user_id === estafetaSelecionado);
    const rotaPrincipal =
      unico?.rotaPrincipal ?? d?.rotas.find((r) => r.estafeta_id === estafetaSelecionado);
    const stops = unico
      ? unico.stops.slice().sort((a, b) => a.ordem - b.ordem)
      : (d?.stops ?? [])
          .filter((s) => s.route_id === rotaPrincipal?.id)
          .sort((a, b) => a.ordem - b.ordem);
    const concluidas = stops.filter(
      (s) => s.estado === "concluida" || s.estado === "entregue",
    ).length;
    const insucessos = stops.filter((s) => s.estado === "insucesso").length;
    const aConcluir = Math.max(0, stops.length - concluidas - insucessos);
    const progresso = stops.length ? Math.round((concluidas / stops.length) * 100) : 0;
    const minutos = loc
      ? Math.round((Date.now() - new Date(loc.updated_at).getTime()) / 60000)
      : null;

    return {
      estafeta_id: estafetaSelecionado,
      nome: perfil?.nome || nomeDe(estafetaSelecionado),
      perfil,
      loc,
      minutos,
      rota: rotaPrincipal,
      stops,
      concluidas,
      insucessos,
      aConcluir,
      progresso,
    };
  }, [estafetaSelecionado, estafetasUnicos, d]);

  const paginacaoParadasAtivas = usePaginacao(estafetaAtivo?.stops ?? [], 10);

  // Alerta aberto específico do estafeta ativo
  const alertaDoEstafeta = useMemo(() => {
    if (!estafetaSelecionado) return null;
    return (d?.alertas ?? []).find(
      (a) => a.user_id === estafetaSelecionado && a.estado === "aberto",
    );
  }, [estafetaSelecionado, d]);

  // Mapa principal: exclusivamente os estafetas em tempo real (visão macro da frota)
  const pontosMapaPrincipal: MapPonto[] = useMemo(() => {
    return locsComAlerta.map((l) => ({
      id: `loc-${l.user_id}`,
      lat: l.lat,
      lng: l.lng,
      titulo: nomeDe(l.user_id),
      subtitulo: `Atualizado às ${new Date(l.updated_at).toLocaleTimeString("pt-PT")}`,
      cor: COR_ESTAFETA,
      tipo: "estafeta" as const,
      fotoUrl: d?.perfis.find((p) => p.id === l.user_id)?.avatar_url,
      iniciais: iniciaisDe(nomeDe(l.user_id)),
      alerta: emAlerta.has(l.user_id),
      onClick: () => setEstafetaSelecionado(l.user_id),
    }));
  }, [locsComAlerta, d, emAlerta]);

  // Mini mapa da rota: pins das paradas e traçado viário do estafeta ativo (visão micro)
  const pontosMiniMapa: MapPonto[] = useMemo(() => {
    if (!estafetaAtivo) return [];
    const pts: MapPonto[] = [];

    // Pin do estafeta no mini mapa (posição ao vivo com ícone compacto de carrinha)
    if (estafetaAtivo.loc?.lat != null && estafetaAtivo.loc?.lng != null) {
      pts.push({
        id: `mini-loc-${estafetaAtivo.estafeta_id}`,
        lat: estafetaAtivo.loc.lat,
        lng: estafetaAtivo.loc.lng,
        titulo: `${estafetaAtivo.nome} (Posição ao vivo)`,
        subtitulo:
          estafetaAtivo.minutos == null ? "Sem sinal" : `Sinal há ${estafetaAtivo.minutos}m`,
        cor: "#2563eb",
        tipo: "carrinha" as const,
      });
    }

    // Pins numerados e coloridos das paradas da rota
    for (const st of estafetaAtivo.stops) {
      if (st.lat != null && st.lng != null && !isNaN(st.lat) && !isNaN(st.lng)) {
        pts.push({
          id: `mini-stop-${st.id}`,
          lat: st.lat,
          lng: st.lng,
          titulo: `#${st.ordem} — ${st.cliente}`,
          subtitulo: `${st.morada} (${st.estado})`,
          cor: corDoEstado(st.estado),
          tipo: "parada" as const,
          ordem: st.ordem,
        });
      }
    }

    return pts;
  }, [estafetaAtivo]);

  // Informações consolidadas do Ponto do Dia e jornada
  const pontoDoDia = useMemo(() => {
    if (!estafetaAtivo) return null;
    const { rota, stops, loc, estafeta_id } = estafetaAtivo;

    const entries = (d?.timeEntries ?? []).filter((t) => t.user_id === estafeta_id);
    const checkin = entries.find((e) => e.tipo === "checkin");
    const checkout = entries.find((e) => e.tipo === "checkout");

    // 1. Início do turno
    let horaInicio = "--:--";
    let statusInicio = "Não iniciado";
    if (checkin?.created_at) {
      horaInicio = new Date(checkin.created_at).toLocaleTimeString("pt-PT", {
        hour: "2-digit",
        minute: "2-digit",
      });
      statusInicio = "Registo de ponto";
    } else if (rota?.iniciada_em) {
      horaInicio = new Date(rota.iniciada_em).toLocaleTimeString("pt-PT", {
        hour: "2-digit",
        minute: "2-digit",
      });
      statusInicio = "Início da rota";
    } else {
      const comInicio = stops.find((s) => s.iniciada_em || s.concluida_em);
      if (comInicio?.iniciada_em || comInicio?.concluida_em) {
        const horaIso = comInicio.iniciada_em || comInicio.concluida_em;
        horaInicio = new Date(horaIso!).toLocaleTimeString("pt-PT", {
          hour: "2-digit",
          minute: "2-digit",
        });
        statusInicio = "Primeira entrega";
      }
    }

    // 2. Pausa do turno
    let minutosPausaTotal = 0;
    let pausaAberta: string | null = null;
    let qtdPausas = 0;

    for (const e of entries) {
      if (e.tipo === "pausa_inicio") {
        pausaAberta = e.created_at;
        qtdPausas++;
      } else if (e.tipo === "pausa_fim" && pausaAberta) {
        const duracaoMin = Math.round(
          (new Date(e.created_at).getTime() - new Date(pausaAberta).getTime()) / 60000,
        );
        minutosPausaTotal += Math.max(0, duracaoMin);
        pausaAberta = null;
      }
    }

    let tempoPausa = "0 min";
    let statusPausa = "Sem pausas";
    if (pausaAberta) {
      const minDesdeInicioPausa = Math.max(
        0,
        Math.round((Date.now() - new Date(pausaAberta).getTime()) / 60000),
      );
      tempoPausa = `${minDesdeInicioPausa} min`;
      statusPausa = "Em pausa agora";
    } else if (minutosPausaTotal > 0) {
      const h = Math.floor(minutosPausaTotal / 60);
      const m = minutosPausaTotal % 60;
      tempoPausa = h > 0 ? `${h}h ${m}m` : `${m} min`;
      statusPausa = `${qtdPausas} pausa${qtdPausas > 1 ? "s" : ""} registada${qtdPausas > 1 ? "s" : ""}`;
    }

    // 3. Fim do turno
    let horaFim = "--:--";
    let statusFim = horaInicio !== "--:--" ? "Turno em curso" : "A aguardar início";
    if (checkout?.created_at) {
      horaFim = new Date(checkout.created_at).toLocaleTimeString("pt-PT", {
        hour: "2-digit",
        minute: "2-digit",
      });
      statusFim = "Turno encerrado";
    } else if (rota?.concluida_em) {
      horaFim = new Date(rota.concluida_em).toLocaleTimeString("pt-PT", {
        hour: "2-digit",
        minute: "2-digit",
      });
      statusFim = "Rota finalizada";
    }

    // Última parada realizada
    const paradasRealizadas = stops.filter(
      (s) => s.estado === "concluida" || s.estado === "entregue" || s.estado === "insucesso",
    );
    const ultima = paradasRealizadas[paradasRealizadas.length - 1];
    const ultimaParadaNumero = ultima ? `#${ultima.ordem}` : "--";
    let ultimaParadaTexto = "Nenhuma parada";
    if (ultima) {
      if (ultima.concluida_em) {
        const hora = new Date(ultima.concluida_em).toLocaleTimeString("pt-PT", {
          hour: "2-digit",
          minute: "2-digit",
        });
        const minAtras = Math.round((Date.now() - new Date(ultima.concluida_em).getTime()) / 60000);
        ultimaParadaTexto = `${hora} (${minAtras <= 1 ? "agora" : `há ${minAtras}m`})`;
      } else {
        ultimaParadaTexto = `Parada #${ultima.ordem} (${ultima.estado})`;
      }
    }

    // Tempo em atividade / trânsito decorrido
    let tempoEmTransito = "--";
    if (rota?.iniciada_em) {
      const minTotais = Math.max(
        0,
        Math.round((Date.now() - new Date(rota.iniciada_em).getTime()) / 60000),
      );
      const horas = Math.floor(minTotais / 60);
      const mins = minTotais % 60;
      tempoEmTransito = `${horas}h ${mins}m`;
    } else if (loc) {
      tempoEmTransito = "Em rota ativa";
    }

    // Veículo atribuído
    const veiculo = d?.veiculos?.find((v) => v.id === rota?.vehicle_id);
    const veiculoDesc = veiculo
      ? `${veiculo.matricula} (${veiculo.marca} ${veiculo.modelo})`
      : "Carrinha não atribuída";

    return {
      horaInicio,
      statusInicio,
      tempoPausa,
      statusPausa,
      horaFim,
      statusFim,
      ultimaParadaTexto,
      ultimaParadaNumero,
      tempoEmTransito,
      veiculoDesc,
      totalParadas: stops.length,
      concluidas: estafetaAtivo.concluidas,
    };
  }, [estafetaAtivo, d]);

  const filtrosAtivos: FiltroAtivo[] = [];
  if (filtroEstadoFrota !== "todos") {
    filtrosAtivos.push({
      id: "estadoFrota",
      label: `Estado: ${filtroEstadoFrota === "alerta" ? "Com Alerta" : "Ativos Recentes"}`,
      onRemover: () => setFiltroEstadoFrota("todos"),
    });
  }
  if (buscaEstafeta.trim()) {
    filtrosAtivos.push({
      id: "buscaEstafeta",
      label: `Busca: ${buscaEstafeta}`,
      onRemover: () => setBuscaEstafeta(""),
    });
  }

  async function exportarSnapshotFrotaPdf() {
    await exportarRelatorioPdf({
      titulo: `Relatório de Posição da Frota — ${hoje}`,
      subtitulo: "Snapshot em tempo real dos estafetas e veículos em operação",
      kpis: [
        { label: "Estafetas na Frota", valor: String(estafetasUnicos.length) },
        { label: "Estafetas Filtrados", valor: String(estafetasUnicosFiltrados.length) },
        { label: "Alertas Ativos", valor: String(d?.alertas?.length ?? 0) },
      ],
      tabelas: [
        {
          titulo: "Estafetas em Campo",
          colunas: ["Estafeta", "Rota", "Entregas", "Sinal GPS", "Status"],
          linhas: estafetasUnicosFiltrados.map((e) => [
            e.nomeEstafeta,
            e.rotaPrincipal?.nome ?? "Sem rota",
            `${e.concluidas}/${e.stops.length}`,
            e.minutos == null ? "Sem sinal" : `Há ${e.minutos}m`,
            emAlerta.has(e.estafeta_id) ? "ALERTA" : "Normal",
          ]),
        },
      ],
    });
  }

  return (
    <AdminShell
      titulo="Mapa ao vivo"
      descricao="Posição dos estafetas e estado das entregas de hoje, atualizado em tempo real."
      acoes={
        <div className="flex items-center gap-2">
          <BotaoExportarPdf onExportar={exportarSnapshotFrotaPdf} />
          <Button
            variant="outline"
            size="sm"
            onClick={() => void qc.invalidateQueries({ queryKey: ["mapa-tempo-real"] })}
          >
            <RefreshCw className="mr-1.5 size-4" /> Atualizar
          </Button>
          <Button asChild size="sm">
            <Link to="/rotas">
              <Plus className="mr-1.5 size-4" /> Nova rota
            </Link>
          </Button>
        </div>
      }
    >
      {/* Barra de Filtros Padronizada */}
      <FilterBar
        ativos={filtrosAtivos}
        onLimpar={() => {
          setFiltroEstadoFrota("todos");
          setBuscaEstafeta("");
        }}
        className="mb-4"
      >
        <SearchInput
          valor={buscaEstafeta}
          onChange={setBuscaEstafeta}
          placeholder="Pesquisar por estafeta ou rota..."
          className="w-64"
        />
        <FiltroSelect
          label="Estado da Frota"
          valor={filtroEstadoFrota}
          onChange={setFiltroEstadoFrota}
          opcoes={[
            { valor: "todos", label: "Toda a Frota" },
            { valor: "ativo", label: "Com Sinal Recente (<= 15m)" },
            { valor: "alerta", label: "Em Alerta / SOS" },
          ]}
        />
      </FilterBar>
      {(d?.alertas?.length ?? 0) > 0 ? (
        <div role="alert" className="mb-4 space-y-2">
          {(d?.alertas ?? []).map((a) => (
            <div
              key={a.id}
              className="flex flex-wrap items-center gap-3 rounded-lg border border-destructive bg-destructive/10 p-3 text-sm"
            >
              <Siren className="size-5 text-destructive" />
              <span className="flex-1 font-semibold">
                {nomeDe(a.user_id)} emitiu um alerta às{" "}
                {new Date(a.created_at).toLocaleTimeString("pt-PT")}
              </span>
              <Button size="sm" variant="outline" onClick={() => setEstafetaSelecionado(a.user_id)}>
                Ver estafeta
              </Button>
              <Button
                size="sm"
                variant="destructive"
                disabled={aResolver}
                onClick={() => void resolverAlerta(a.id)}
              >
                Marcar como resolvido
              </Button>
            </div>
          ))}
        </div>
      ) : null}
      <Modal
        aberto={Boolean(alertaAberto)}
        onAbertoChange={(o) => !o && setAlertaAviso(null)}
        variante="centro"
        className="border-destructive"
        icone={
          <span className="flex size-9 items-center justify-center rounded-full bg-destructive/12 text-destructive">
            <Siren className="size-5" />
          </span>
        }
        titulo={<span className="text-destructive">Alerta de estafeta</span>}
        descricao={
          alertaAberto
            ? `${nomeDe(alertaAberto.user_id)} acionou um alerta às ${new Date(alertaAberto.created_at).toLocaleTimeString("pt-PT")}.`
            : undefined
        }
        rodape={
          alertaAberto ? (
            <>
              <Button
                variant="outline"
                onClick={() => {
                  setEstafetaSelecionado(alertaAberto.user_id);
                  setAlertaAviso(null);
                }}
              >
                Ver estafeta
              </Button>
              <Button
                variant="destructive"
                disabled={aResolver}
                onClick={() => void resolverAlerta(alertaAberto.id)}
              >
                Marcar como resolvido
              </Button>
            </>
          ) : undefined
        }
      >
        {alertaAberto ? (
          <p className="text-sm">
            {alertaAberto.lat != null && alertaAberto.lng != null
              ? `Localização: ${alertaAberto.lat.toFixed(5)}, ${alertaAberto.lng.toFixed(5)}`
              : "Sem localização disponível no momento do alerta."}
          </p>
        ) : null}
      </Modal>

      <div className="grid gap-6 lg:grid-cols-[1fr_360px]">
        <FleetMap pontos={pontosMapaPrincipal} altura={620} ligar={false} />
        <Card className="flex h-[620px] max-h-[calc(100vh-140px)] flex-col overflow-hidden">
          <CardHeader className="shrink-0 border-b border-border px-4 py-3">
            <CardTitle className="flex items-center justify-between text-sm font-semibold">
              <span>Estafetas em rota</span>
              <span className="text-xs font-normal text-muted-foreground">
                {estafetasUnicos.length} estafeta{estafetasUnicos.length === 1 ? "" : "s"}
              </span>
            </CardTitle>
          </CardHeader>
          <CardContent className="flex-1 space-y-3 overflow-y-auto p-4">
            {estafetasUnicos.length === 0 ? (
              <p className="py-6 text-center text-sm text-muted-foreground">
                Sem rotas ativas para hoje.
              </p>
            ) : (
              paginacaoEstafetas.visiveis.map((item) => (
                <div
                  key={item.estafeta_id}
                  onClick={() => setEstafetaSelecionado(item.estafeta_id)}
                  className={cn(
                    "flex cursor-pointer items-center gap-3 rounded-lg border border-border p-3 transition-colors hover:bg-muted/50",
                    estafetaSelecionado === item.estafeta_id && "border-primary/50 bg-primary/5",
                  )}
                >
                  <Avatar className="h-10 w-10 shrink-0 border border-border">
                    <AvatarImage
                      src={item.perfil?.avatar_url ?? undefined}
                      alt={item.nomeEstafeta}
                    />
                    <AvatarFallback>{iniciaisDe(item.nomeEstafeta)}</AvatarFallback>
                  </Avatar>
                  <div className="min-w-0 flex-1 space-y-1">
                    <div className="flex items-center justify-between">
                      <p className="truncate text-sm font-semibold hover:underline">
                        {item.nomeEstafeta}
                      </p>
                      {item.minutos == null ? (
                        <StatusBadge label="Sem sinal" tone="muted" />
                      ) : item.minutos <= 5 ? (
                        <StatusBadge label="Ao vivo" tone="success" />
                      ) : (
                        <StatusBadge label={`Há ${item.minutos}m`} tone="warning" />
                      )}
                    </div>
                    <p className="truncate text-xs text-muted-foreground">
                      {item.rotaPrincipal.nome}
                    </p>
                    <div className="flex items-center justify-between pt-1">
                      <span className="text-xs text-muted-foreground">
                        {item.concluidas}/{item.stops.length} paradas
                      </span>
                      <span className="text-xs font-medium text-foreground">
                        {item.stops.length
                          ? Math.round((item.concluidas / item.stops.length) * 100)
                          : 0}
                        %
                      </span>
                    </div>
                  </div>
                </div>
              ))
            )}
          </CardContent>
          {paginacaoEstafetas.total > 10 && (
            <div className="shrink-0 border-t border-border bg-background p-2">
              <Paginacao estado={paginacaoEstafetas} />
            </div>
          )}
        </Card>
      </div>

      <Modal
        aberto={Boolean(estafetaSelecionado)}
        onAbertoChange={(aberto) => !aberto && setEstafetaSelecionado(null)}
        variante="painel"
        largura="lg"
        icone={
          <Avatar className="h-10 w-10 border border-border">
            <AvatarImage
              src={estafetaAtivo?.perfil?.avatar_url ?? undefined}
              alt={estafetaAtivo?.nome ?? "Estafeta"}
            />
            <AvatarFallback>{iniciaisDe(estafetaAtivo?.nome || "Estafeta")}</AvatarFallback>
          </Avatar>
        }
        titulo={
          <span className="block truncate">{estafetaAtivo?.nome || "Ficha do estafeta"}</span>
        }
        descricao={
          <span className="flex items-center gap-2">
            {estafetaAtivo?.minutos == null ? (
              <StatusBadge label="Sem sinal" tone="muted" />
            ) : estafetaAtivo.minutos <= 5 ? (
              <StatusBadge label="Ao vivo" tone="success" />
            ) : (
              <StatusBadge label={`Há ${estafetaAtivo.minutos} min`} tone="warning" />
            )}
            {estafetaAtivo?.perfil?.telefone && (
              <span className="text-xs text-muted-foreground">
                • {estafetaAtivo.perfil.telefone}
              </span>
            )}
          </span>
        }
        rodape={
          <Button variant="outline" size="sm" onClick={() => setEstafetaSelecionado(null)}>
            Fechar
          </Button>
        }
      >
        <div className="space-y-5">
          {/* Alerta SOS em Curso do Estafeta (se houver - Prioridade Máxima) */}
          {alertaDoEstafeta && (
            <div className="space-y-3 rounded-lg border-2 border-destructive bg-destructive/10 p-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 text-sm font-bold text-destructive">
                  <Siren className="size-5 shrink-0 animate-bounce" />
                  <span>Alerta SOS em Curso</span>
                </div>
                <span className="text-xs font-mono text-muted-foreground">
                  {new Date(alertaDoEstafeta.created_at).toLocaleTimeString("pt-PT")}
                </span>
              </div>

              <div className="space-y-1.5 text-xs">
                <p className="font-semibold text-foreground">
                  Motivo da paragem:{" "}
                  <span className="font-bold uppercase tracking-wide text-destructive">
                    {alertaDoEstafeta.motivo || "Emergência"}
                  </span>
                </p>
                {alertaDoEstafeta.mensagem ? (
                  <div className="rounded-md border border-destructive/20 bg-background/90 p-2.5 shadow-sm">
                    <span className="mb-0.5 block text-[11px] font-semibold text-muted-foreground">
                      Mensagem do estafeta:
                    </span>
                    <p className="italic text-foreground">"{alertaDoEstafeta.mensagem}"</p>
                  </div>
                ) : null}
              </div>

              <Button
                size="sm"
                variant="destructive"
                className="w-full"
                disabled={aResolver}
                onClick={() => void resolverAlerta(alertaDoEstafeta.id)}
              >
                Marcar como resolvido
              </Button>
            </div>
          )}

          {/* Bloco 1: Balanço Operacional da Rota do Dia (Ação Principal) */}
          {estafetaAtivo?.rota ? (
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <RouteIcon className="size-4 text-primary shrink-0" />
                  <span className="text-sm font-semibold text-foreground">
                    {estafetaAtivo.rota.nome}
                  </span>
                </div>
                <span className="text-xs text-muted-foreground">
                  {estafetaAtivo.concluidas} de {estafetaAtivo.stops.length} paradas
                </span>
              </div>

              <KpiStrip
                compacto
                ariaLabel="Balanço de entregas do estafeta"
                itens={[
                  {
                    label: "Concluídas",
                    valor: String(estafetaAtivo.concluidas),
                    contexto: `${estafetaAtivo.progresso}% do total`,
                    tone: estafetaAtivo.concluidas > 0 ? "success" : "muted",
                  },
                  {
                    label: "A concluir",
                    valor: String(estafetaAtivo.aConcluir),
                    contexto: `${Math.round(
                      (estafetaAtivo.aConcluir / (estafetaAtivo.stops.length || 1)) * 100,
                    )}% restante`,
                    tone: estafetaAtivo.aConcluir > 0 ? "primary" : "muted",
                  },
                  {
                    label: "Insucessos",
                    valor: String(estafetaAtivo.insucessos),
                    contexto: estafetaAtivo.insucessos > 0 ? "Reversa / Alerta" : "Zero falhas",
                    tone: estafetaAtivo.insucessos > 0 ? "destructive" : "muted",
                  },
                  {
                    label: "Última parada",
                    valor: pontoDoDia?.ultimaParadaNumero || "--",
                    contexto: "Recente",
                  },
                ]}
              />

              <div className="space-y-1">
                <Progress value={estafetaAtivo.progresso} aria-label="Progresso da rota" />
                <div className="flex items-center justify-between text-[11px] text-muted-foreground">
                  <span>Progresso da rota</span>
                  <span className="font-semibold text-foreground">{estafetaAtivo.progresso}%</span>
                </div>
              </div>
            </div>
          ) : (
            <p className="rounded-lg border border-dashed border-border py-6 text-center text-sm text-muted-foreground">
              Este estafeta não tem rota atribuída para hoje.
            </p>
          )}

          {/* Bloco 2: Ponto do Dia & Jornada de Trabalho */}
          {pontoDoDia && (
            <Card>
              <CardHeader className="p-4 pb-3">
                <div className="flex items-center gap-1.5">
                  <Clock className="size-3.5 text-primary shrink-0" />
                  <CardTitle className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                    Ponto do Dia — Jornada de Trabalho
                  </CardTitle>
                </div>
              </CardHeader>
              <CardContent className="space-y-3 p-4 pt-0">
                <KpiStrip
                  compacto
                  ariaLabel="Turno de trabalho"
                  itens={[
                    {
                      label: "Início do Turno",
                      valor: pontoDoDia.horaInicio,
                      contexto: pontoDoDia.statusInicio,
                      tone: pontoDoDia.horaInicio !== "--:--" ? "primary" : "muted",
                    },
                    {
                      label: "Pausa do Turno",
                      valor: pontoDoDia.tempoPausa,
                      contexto: pontoDoDia.statusPausa,
                      tone: pontoDoDia.statusPausa === "Em pausa agora" ? "warning" : "muted",
                    },
                    {
                      label: "Fim do Turno",
                      valor: pontoDoDia.horaFim,
                      contexto: pontoDoDia.statusFim,
                      tone:
                        pontoDoDia.statusFim === "Turno encerrado" ||
                        pontoDoDia.statusFim === "Rota finalizada"
                          ? "success"
                          : "muted",
                    },
                  ]}
                />
                <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border/60 pt-2.5 text-xs text-muted-foreground">
                  <span>
                    Veículo: <strong className="text-foreground">{pontoDoDia.veiculoDesc}</strong>
                  </span>
                  <span>
                    Tempo em trânsito:{" "}
                    <strong className="text-foreground">{pontoDoDia.tempoEmTransito}</strong>
                  </span>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Bloco 3: Traçado Viário & Sequência de Paradas */}
          {estafetaAtivo?.rota && (
            <div className="space-y-3">
              {pontosMiniMapa.length > 0 && (
                <div className="space-y-2">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold uppercase tracking-wider text-muted-foreground">
                      Traçado da Rota
                    </span>
                    <span className="text-muted-foreground">
                      {pontosMiniMapa.filter((p) => p.tipo === "parada").length} paradas no mapa
                    </span>
                  </div>
                  <div className="overflow-hidden rounded-lg border border-border shadow-sm">
                    <FleetMap
                      pontos={pontosMiniMapa}
                      altura={220}
                      ligar={pontosMiniMapa.filter((p) => p.tipo === "parada").length > 1}
                    />
                  </div>
                </div>
              )}

              {/* Lista Paginada de Paradas */}
              <div className="space-y-3 pt-1">
                <div className="flex items-center justify-between">
                  <h4 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                    Sequência de Paradas ({estafetaAtivo.stops.length})
                  </h4>
                  {paginacaoParadasAtivas.totalPaginas > 1 && (
                    <span className="text-xs text-muted-foreground">
                      Pág. {paginacaoParadasAtivas.pagina}/{paginacaoParadasAtivas.totalPaginas}
                    </span>
                  )}
                </div>

                {paginacaoParadasAtivas.visiveis.length === 0 ? (
                  <p className="py-6 text-center text-xs text-muted-foreground">
                    Nenhuma parada nesta rota.
                  </p>
                ) : (
                  <div className="space-y-2">
                    {paginacaoParadasAtivas.visiveis.map((parada) => {
                      const horaBaixa = parada.concluida_em
                        ? new Date(parada.concluida_em).toLocaleTimeString("pt-PT", {
                            hour: "2-digit",
                            minute: "2-digit",
                          })
                        : null;
                      return (
                        <div
                          key={parada.id}
                          className="flex items-start gap-3 rounded-md border border-border p-3 text-xs"
                        >
                          <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-secondary text-xs font-bold text-secondary-foreground numeric-data">
                            {parada.ordem}
                          </span>
                          <div className="min-w-0 flex-1">
                            <div className="flex items-center gap-2">
                              <p className="truncate text-sm font-medium text-foreground">
                                {parada.cliente}
                              </p>
                              {horaBaixa && (
                                <span className="text-[11px] text-muted-foreground font-mono">
                                  ({horaBaixa})
                                </span>
                              )}
                            </div>
                            <p className="truncate text-xs text-muted-foreground">
                              {parada.morada}
                            </p>
                            {parada.motivo_insucesso && (
                              <p className="mt-0.5 truncate text-[11px] text-destructive">
                                Motivo: {parada.motivo_insucesso}
                              </p>
                            )}
                          </div>
                          <StatusBadge
                            label={
                              STOP_ESTADOS[parada.estado as keyof typeof STOP_ESTADOS]?.label ??
                              parada.estado
                            }
                            tone={
                              parada.estado === "concluida" || parada.estado === "entregue"
                                ? "success"
                                : parada.estado === "insucesso"
                                  ? "destructive"
                                  : parada.estado === "em_curso"
                                    ? "info"
                                    : "muted"
                            }
                          />
                        </div>
                      );
                    })}
                  </div>
                )}

                {paginacaoParadasAtivas.total > 10 && (
                  <div className="pt-2">
                    <Paginacao estado={paginacaoParadasAtivas} />
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Bloco 4: Dados Cadastrais do Colaborador (Ficha de Apoio) */}
          <Card>
            <CardHeader className="p-4 pb-2">
              <CardTitle className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                Dados do Colaborador & Frota
              </CardTitle>
            </CardHeader>
            <CardContent className="p-4 pt-1">
              <div className="grid gap-x-6 gap-y-3 sm:grid-cols-2">
                <DataField
                  label="Telefone"
                  valor={estafetaAtivo?.perfil?.telefone || "Não indicado"}
                />
                <DataField
                  label="Carta de condução"
                  valor={estafetaAtivo?.perfil?.carta_conducao || "Não indicada"}
                />
                <DataField
                  label="Base operacional"
                  valor={estafetaAtivo?.perfil?.base || "Não indicada"}
                />
                <DataField
                  label="Estado do cadastro"
                  valor={estafetaAtivo?.perfil?.ativo ? "Ativo" : "Inativo"}
                />
              </div>
            </CardContent>
          </Card>
        </div>
      </Modal>
    </AdminShell>
  );
}
