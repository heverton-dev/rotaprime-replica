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
  AcoesCabecalho,
  type FiltroAtivo,
} from "@/shared";
import { useEffect, useMemo, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import {
  CheckCircle2,
  Clock,
  Coffee,
  Play,
  RefreshCw,
  Route as RouteIcon,
  Siren,
  Truck,
  FileDown,
} from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { AdminShell } from "@/components/AdminShell";
import { FleetMap, type MapPonto } from "@/components/FleetMap";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { STOP_ESTADOS } from "@/lib/domain";
import { ARMAZEM_PADRAO } from "@/lib/ponto/geofence";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/_authenticated/mapa")({
  head: () => ({
    meta: [
      { title: "Mapa ao vivo" },
      {
        name: "description",
        content: "Localização em tempo real dos estafetas e estado das entregas do dia.",
      },
      { property: "og:title", content: "Mapa ao vivo" },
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
  const [filtroBase, setFiltroBase] = useState("todas");
  const [filtroCarga, setFiltroCarga] = useState("todas");
  const [buscaEstafeta, setBuscaEstafeta] = useState("");
  const hoje = new Date().toISOString().slice(0, 10);

  const dados = useQuery({
    queryKey: ["mapa-vivo", hoje],
    refetchInterval: 60000,
    queryFn: async () => {
      const [rotas, locs, perfis, alertas, veiculos, timeEntries, userRoles] = await Promise.all([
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
        supabase.from("user_roles").select("user_id, role"),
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
        userRoles: userRoles.data ?? [],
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

  // Identificação e consolidação de TODOS os estafetas da empresa
  const estafetasUnicos = useMemo(() => {
    if (!d) return [];

    // 1. Mapear papéis de utilizadores
    const papeisPorUser = new Map<string, string[]>();
    for (const r of d.userRoles ?? []) {
      const arr = papeisPorUser.get(r.user_id) ?? [];
      arr.push(r.role);
      papeisPorUser.set(r.user_id, arr);
    }

    // 2. Coletar IDs de todos os estafetas da empresa
    const estafetasIds = new Set<string>();

    // 2.1 Papéis explícitos de estafeta
    for (const r of d.userRoles ?? []) {
      if (r.role === "estafeta") {
        estafetasIds.add(r.user_id);
      }
    }

    // 2.2 Quem tem rota de entrega (hoje ou no perfil)
    for (const r of d.rotas) {
      if (r.estafeta_id) {
        estafetasIds.add(r.estafeta_id);
      }
    }

    // 2.3 Perfis que não sejam administradores exclusivos ou cujo nome contenha 'estafeta'
    for (const p of d.perfis) {
      const roles = papeisPorUser.get(p.id) ?? [];
      const isAdminExclusivo =
        roles.some((role) => role === "god" || role === "super_admin" || role === "admin") &&
        !roles.includes("estafeta");

      if (!isAdminExclusivo) {
        if (
          roles.includes("estafeta") ||
          (p.nome && p.nome.toLowerCase().includes("estafeta")) ||
          estafetasIds.has(p.id) ||
          roles.length === 0
        ) {
          estafetasIds.add(p.id);
        }
      }
    }

    // Fallback: se nenhum estafeta tiver role explicito, assume os perfis da empresa
    if (estafetasIds.size === 0 && d.perfis.length > 0) {
      for (const p of d.perfis) {
        estafetasIds.add(p.id);
      }
    }

    // Coordenadas base padrão (Lisboa - Cabo Ruivo / Prior Velho) para dispersão discreta
    const baseLat = ARMAZEM_PADRAO.coords.lat;
    const baseLng = ARMAZEM_PADRAO.coords.lng;
    let idxSemGps = 0;

    return Array.from(estafetasIds).map((estafeta_id) => {
      const perfil = d.perfis.find((p) => p.id === estafeta_id);
      const nomeEstafeta = perfil?.nome || nomeDe(estafeta_id);
      const rotasDoEstafeta = d.rotas.filter((r) => r.estafeta_id === estafeta_id);
      const rotaPrincipal = rotasDoEstafeta[0];
      const stopsDoEstafeta = d.stops.filter((s) =>
        rotasDoEstafeta.some((r) => r.id === s.route_id),
      );
      const concluidas = stopsDoEstafeta.filter(
        (x) => x.estado === "concluida" || x.estado === "entregue",
      ).length;

      // Telemetria e localização mais recente
      const loc = locsComAlerta.find((l) => l.user_id === estafeta_id);
      const minutos = loc
        ? Math.round((Date.now() - new Date(loc.updated_at).getTime()) / 60000)
        : null;

      // Turno hoje através das time_entries
      const entriesHoje = (d.timeEntries ?? []).filter((t) => t.user_id === estafeta_id);
      const temCheckin = entriesHoje.some((e) => e.tipo === "checkin" || e.tipo === "inicio_dia");
      const ultimoEntry = entriesHoje[entriesHoje.length - 1];
      const emTurno = temCheckin && ultimoEntry?.tipo !== "checkout";

      // Rota hoje (em curso ou com paradas ativas)
      const emRota = rotasDoEstafeta.some(
        (r) => r.estado === "em_curso" || (r.estado === "planeada" && stopsDoEstafeta.length > 0),
      );

      const estaEmTurnoOuRota = emTurno || emRota;

      // Estado de sinal e turno:
      // 1. Fora de turno ou sem rota: ícone esmaecido e borda cinza
      // 2. Sem sinal: em turno/rota mas sem telemetria ou >15m sem sinal (ícone esmaecido, wifi cortado e borda amarela)
      // 3. Com sinal: em turno/rota com sinal recente (ícone colorido e borda verde)
      let estadoSinal: "ativo" | "sem_sinal" | "fora_turno";
      if (!estaEmTurnoOuRota) {
        estadoSinal = "fora_turno";
      } else if (minutos == null || minutos > 15) {
        estadoSinal = "sem_sinal";
      } else {
        estadoSinal = "ativo";
      }

      // Coordenadas para posicionamento no mapa
      let lat: number;
      let lng: number;

      if (loc && loc.lat != null && loc.lng != null && !isNaN(loc.lat) && !isNaN(loc.lng)) {
        lat = loc.lat;
        lng = loc.lng;
      } else {
        const primeiraParada = stopsDoEstafeta.find(
          (s) => s.lat != null && s.lng != null && !isNaN(s.lat) && !isNaN(s.lng),
        );
        if (primeiraParada) {
          lat = primeiraParada.lat;
          lng = primeiraParada.lng;
        } else {
          // Jitter circular determinístico na base para permitir clique individual de cada estafeta
          const angulo = (idxSemGps * 2 * Math.PI) / 8;
          const raioGraus = 0.0006; // ~50 metros
          lat = Number((baseLat + Math.cos(angulo) * raioGraus).toFixed(6));
          lng = Number((baseLng + Math.sin(angulo) * raioGraus).toFixed(6));
          idxSemGps++;
        }
      }

      return {
        estafeta_id,
        nomeEstafeta,
        perfil,
        rotas: rotasDoEstafeta,
        rotaPrincipal,
        stops: stopsDoEstafeta,
        concluidas,
        loc,
        lat,
        lng,
        minutos,
        emTurno,
        emRota,
        estadoSinal,
      };
    });
  }, [d, locsComAlerta]);

  // Lista dinâmica de bases operacionais cadastradas na frota
  const basesDisponiveis = useMemo(() => {
    if (!d) return [];
    const setBases = new Set<string>();
    d.perfis.forEach((p) => {
      if (p.base && p.base.trim()) setBases.add(p.base.trim());
    });
    return Array.from(setBases).sort();
  }, [d]);

  const estafetasUnicosFiltrados = useMemo(() => {
    return estafetasUnicos.filter((e) => {
      // 1. Filtro de Estado de Conexão e Turno
      if (filtroEstadoFrota === "alerta" && !emAlerta.has(e.estafeta_id)) return false;
      if (filtroEstadoFrota === "ativo" && e.estadoSinal !== "ativo") return false;
      if (filtroEstadoFrota === "sem_sinal" && e.estadoSinal !== "sem_sinal") return false;
      if (filtroEstadoFrota === "fora_turno" && e.estadoSinal !== "fora_turno") return false;

      // 2. Filtro de Base Operacional
      if (filtroBase !== "todas" && e.perfil?.base !== filtroBase) return false;

      // 3. Filtro de Carga / Entregas do Dia
      if (filtroCarga === "sem_rota" && e.stops.length > 0) return false;
      if (
        filtroCarga === "pendente" &&
        (e.stops.length === 0 || e.concluidas >= e.stops.length)
      ) {
        return false;
      }
      if (
        filtroCarga === "concluida" &&
        (e.stops.length === 0 || e.concluidas < e.stops.length)
      ) {
        return false;
      }

      // 4. Busca textual (Nome, Rota ou Base)
      if (buscaEstafeta.trim()) {
        const termo = buscaEstafeta.trim().toLowerCase();
        return (
          e.nomeEstafeta.toLowerCase().includes(termo) ||
          (e.rotaPrincipal?.nome && e.rotaPrincipal.nome.toLowerCase().includes(termo)) ||
          (e.perfil?.base && e.perfil.base.toLowerCase().includes(termo))
        );
      }
      return true;
    });
  }, [estafetasUnicos, filtroEstadoFrota, filtroBase, filtroCarga, buscaEstafeta, emAlerta]);

  const paginacaoEstafetas = usePaginacao(estafetasUnicosFiltrados, 10);

  // Informações do estafeta ativo
  const estafetaAtivo = useMemo(() => {
    if (!estafetaSelecionado) return null;
    const unico = estafetasUnicos.find((e) => e.estafeta_id === estafetaSelecionado);
    const perfil = unico?.perfil ?? d?.perfis.find((p) => p.id === estafetaSelecionado);
    const loc = unico?.loc ?? d?.locs.find((l) => l.user_id === estafetaSelecionado);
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
    const minutos = unico?.minutos ?? (loc
      ? Math.round((Date.now() - new Date(loc.updated_at).getTime()) / 60000)
      : null);

    return {
      estafeta_id: estafetaSelecionado,
      nome: perfil?.nome || nomeDe(estafetaSelecionado),
      perfil,
      loc,
      lat: unico?.lat,
      lng: unico?.lng,
      minutos,
      rota: rotaPrincipal,
      stops,
      concluidas,
      insucessos,
      aConcluir,
      progresso,
      estadoSinal: unico?.estadoSinal ?? "ativo",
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

  // Mapa principal: TODOS os estafetas da empresa com borda e ícone segundo conexão e turno
  const pontosMapaPrincipal: MapPonto[] = useMemo(() => {
    return estafetasUnicosFiltrados.map((e) => {
      let subtitulo = "";
      if (e.estadoSinal === "ativo") {
        subtitulo =
          e.minutos === 0
            ? "Sinal em tempo real (GPS ativo)"
            : `Sinal GPS ativo (há ${e.minutos}m)`;
      } else if (e.estadoSinal === "sem_sinal") {
        subtitulo =
          e.minutos != null
            ? `Sem sinal GPS (última posição há ${e.minutos}m)`
            : "Sem sinal GPS no momento";
      } else {
        subtitulo = "Fora de turno / Sem rota ativa";
      }

      return {
        id: `loc-${e.estafeta_id}`,
        lat: e.lat,
        lng: e.lng,
        titulo: e.nomeEstafeta,
        subtitulo,
        cor:
          e.estadoSinal === "ativo"
            ? "#22c55e"
            : e.estadoSinal === "sem_sinal"
              ? "#eab308"
              : "#94a3b8",
        tipo: "estafeta" as const,
        fotoUrl: e.perfil?.avatar_url,
        iniciais: iniciaisDe(e.nomeEstafeta),
        alerta: emAlerta.has(e.estafeta_id),
        estadoSinal: e.estadoSinal,
        onClick: () => setEstafetaSelecionado(e.estafeta_id),
      };
    });
  }, [estafetasUnicosFiltrados, emAlerta]);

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
    let rotulo = "Filtrado";
    if (filtroEstadoFrota === "alerta") rotulo = "Em Alerta / SOS";
    else if (filtroEstadoFrota === "ativo") rotulo = "Com Sinal GPS (Verde)";
    else if (filtroEstadoFrota === "sem_sinal") rotulo = "Sem Sinal GPS (Amarelo)";
    else if (filtroEstadoFrota === "fora_turno") rotulo = "Fora de Turno (Cinza)";

    filtrosAtivos.push({
      id: "estadoFrota",
      label: `Estado: ${rotulo}`,
      onRemover: () => setFiltroEstadoFrota("todos"),
    });
  }
  if (filtroBase !== "todas") {
    filtrosAtivos.push({
      id: "base",
      label: `Base: ${filtroBase}`,
      onRemover: () => setFiltroBase("todas"),
    });
  }
  if (filtroCarga !== "todas") {
    const rotulosCarga: Record<string, string> = {
      pendente: "Com entregas pendentes",
      concluida: "100% Concluídas",
      sem_rota: "Sem rota hoje",
    };
    filtrosAtivos.push({
      id: "carga",
      label: `Carga: ${rotulosCarga[filtroCarga] ?? filtroCarga}`,
      onRemover: () => setFiltroCarga("todas"),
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
        { label: "Estafetas na Empresa", valor: String(estafetasUnicos.length) },
        { label: "Estafetas Filtrados", valor: String(estafetasUnicosFiltrados.length) },
        {
          label: "Com Sinal Ativo",
          valor: String(estafetasUnicos.filter((e) => e.estadoSinal === "ativo").length),
        },
        {
          label: "Sem Sinal",
          valor: String(estafetasUnicos.filter((e) => e.estadoSinal === "sem_sinal").length),
        },
        { label: "Alertas Ativos", valor: String(d?.alertas?.length ?? 0) },
      ],
      tabelas: [
        {
          titulo: "Estafetas da Empresa",
          colunas: ["Estafeta", "Rota", "Entregas", "Sinal GPS", "Status"],
          linhas: estafetasUnicosFiltrados.map((e) => [
            e.nomeEstafeta,
            e.rotaPrincipal?.nome ?? "Sem rota",
            `${e.concluidas}/${e.stops.length}`,
            e.estadoSinal === "ativo"
              ? `Com sinal (há ${e.minutos ?? 0}m)`
              : e.estadoSinal === "sem_sinal"
                ? `Sem sinal${e.minutos != null ? ` (há ${e.minutos}m)` : ""}`
                : "Fora de turno",
            emAlerta.has(e.estafeta_id)
              ? "ALERTA SOS"
              : e.estadoSinal === "ativo"
                ? "Ativo (Verde)"
                : e.estadoSinal === "sem_sinal"
                  ? "Sem Sinal (Amarelo)"
                  : "Fora Turno (Cinza)",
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
        <AcoesCabecalho
          principal={{
            label: "Atualizar",
            icone: <RefreshCw className="size-4" />,
            onClick: () => void qc.invalidateQueries({ queryKey: ["mapa-tempo-real"] }),
          }}
          secundarias={[
            {
              label: "Exportar PDF",
              icone: <FileDown className="size-4 text-primary" />,
              onClick: () => void exportarSnapshotFrotaPdf(),
            },
          ]}
        />
      }
    >
      {/* Barra de Filtros Padronizada e Distribuída Responsivamente */}
      <FilterBar
        ativos={filtrosAtivos}
        onLimpar={() => {
          setFiltroEstadoFrota("todos");
          setFiltroBase("todas");
          setFiltroCarga("todas");
          setBuscaEstafeta("");
        }}
        className="mb-4"
      >
        <SearchInput
          valor={buscaEstafeta}
          onChange={setBuscaEstafeta}
          placeholder="Pesquisar por estafeta, rota ou base..."
          className="w-full sm:flex-1 sm:min-w-[220px] sm:max-w-none"
        />
        <FiltroSelect
          label="Estado da Frota"
          valor={filtroEstadoFrota}
          onChange={setFiltroEstadoFrota}
          className="w-full sm:w-auto sm:flex-1 sm:min-w-[185px]"
          opcoes={[
            { valor: "todos", label: "Toda a Frota" },
            { valor: "ativo", label: "Com Sinal (Verde)" },
            { valor: "sem_sinal", label: "Sem Sinal (Amarelo)" },
            { valor: "fora_turno", label: "Fora de Turno (Cinza)" },
            { valor: "alerta", label: "Em Alerta / SOS" },
          ]}
        />
        {basesDisponiveis.length > 0 && (
          <FiltroSelect
            label="Base"
            valor={filtroBase}
            onChange={setFiltroBase}
            className="w-full sm:w-auto sm:flex-1 sm:min-w-[170px]"
            opcoes={[
              { valor: "todas", label: "Todas as Bases" },
              ...basesDisponiveis.map((b) => ({ valor: b, label: b })),
            ]}
          />
        )}
        <FiltroSelect
          label="Carga"
          valor={filtroCarga}
          onChange={setFiltroCarga}
          className="w-full sm:w-auto sm:flex-1 sm:min-w-[170px]"
          opcoes={[
            { valor: "todas", label: "Todas as Cargas" },
            { valor: "pendente", label: "Entregas Pendentes" },
            { valor: "concluida", label: "100% Concluídas" },
            { valor: "sem_rota", label: "Sem Rota Hoje" },
          ]}
        />
      </FilterBar>

      {/* Legenda visual de estados dos estafetas no mapa */}
      <div className="mb-4 flex flex-wrap items-center gap-3 rounded-lg border border-border bg-card p-3 text-xs shadow-xs">
        <span className="font-semibold text-foreground">Estado dos Estafetas:</span>
        <div className="flex items-center gap-1.5">
          <span className="inline-block size-3 rounded-full border-2 border-[#22c55e] bg-[#22c55e]/25" />
          <span className="text-muted-foreground">Com sinal (Borda verde)</span>
        </div>
        <div className="flex items-center gap-1.5">
          <span className="inline-block size-3 rounded-full border-2 border-[#eab308] bg-[#eab308]/25" />
          <span className="text-muted-foreground">Sem sinal (Wifi cortado / Borda amarela)</span>
        </div>
        <div className="flex items-center gap-1.5">
          <span className="inline-block size-3 rounded-full border-2 border-[#94a3b8] bg-[#94a3b8]/25" />
          <span className="text-muted-foreground">Fora de turno / Sem rota (Borda cinza)</span>
        </div>
        {(d?.alertas?.length ?? 0) > 0 ? (
          <div className="flex items-center gap-1.5 font-medium text-destructive">
            <span className="inline-block size-3 animate-ping rounded-full border-2 border-destructive bg-destructive" />
            <span>Alerta de emergência ativo</span>
          </div>
        ) : null}
      </div>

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
              <span>Estafetas da empresa</span>
              <span className="text-xs font-normal text-muted-foreground">
                {estafetasUnicosFiltrados.length} de {estafetasUnicos.length} estafeta
                {estafetasUnicos.length === 1 ? "" : "s"}
              </span>
            </CardTitle>
          </CardHeader>
          <CardContent className="flex-1 space-y-3 overflow-y-auto p-4">
            {estafetasUnicosFiltrados.length === 0 ? (
              <p className="py-6 text-center text-sm text-muted-foreground">
                Nenhum estafeta encontrado para os filtros selecionados.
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
                      {item.estadoSinal === "ativo" ? (
                        <StatusBadge
                          label={item.minutos === 0 ? "Ao vivo" : `Há ${item.minutos}m`}
                          tone="success"
                        />
                      ) : item.estadoSinal === "sem_sinal" ? (
                        <StatusBadge
                          label={item.minutos != null ? `Sem sinal (${item.minutos}m)` : "Sem sinal"}
                          tone="warning"
                        />
                      ) : (
                        <StatusBadge label="Fora de turno" tone="muted" />
                      )}
                    </div>
                    <p className="truncate text-xs text-muted-foreground">
                      {item.rotaPrincipal?.nome ?? "Sem rota ativa hoje"}
                    </p>
                    <div className="flex items-center justify-between pt-1">
                      <span className="text-xs text-muted-foreground">
                        {item.stops.length > 0
                          ? `${item.concluidas}/${item.stops.length} paradas`
                          : "Sem paradas hoje"}
                      </span>
                      {item.stops.length > 0 ? (
                        <span className="text-xs font-medium text-foreground">
                          {Math.round((item.concluidas / item.stops.length) * 100)}%
                        </span>
                      ) : null}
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
