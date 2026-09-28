import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Clock, MapPin } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { MobileShell } from "@/components/MobileShell";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { TIME_TIPOS, hora, minutosEntre } from "@/lib/domain";
import { useAuth } from "@/lib/auth";
import { useMeuPerfil } from "@/lib/useMeuPerfil";
import { useGeolocalizacao } from "@/lib/useGeolocalizacao";
import { guardarPonto } from "@/lib/offline";
import {
  BotaoExportarPdf,
  FilterBar,
  FiltroSelect,
  KpiStrip,
  PagedList,
  PeriodoFiltro,
  StatusBadge,
  exportarRelatorioPdf,
  periodoRapido,
  type Periodo,
} from "@/shared";
import { gerarDeviceFingerprint, verificarDesvioRelogio } from "@/lib/seguranca";
import { RadarArmazem } from "@/components/estafeta/RadarArmazem";

const METADADOS_PONTO: Record<
  string,
  { label: string; tone: "success" | "warning" | "info" | "primary" | "muted" }
> = {
  checkin: { label: "Início de dia", tone: "success" },
  pausa_inicio: { label: "Início da pausa", tone: "warning" },
  pausa_fim: { label: "Fim da pausa", tone: "info" },
  checkout: { label: "Fim de expediente", tone: "primary" },
};

export const Route = createFileRoute("/_authenticated/app/ponto")({
  head: () => ({
    meta: [
      { title: "Registo de ponto — Prime Router" },
      {
        name: "description",
        content: "Início de dia, pausas e fim de expediente com registo de localização.",
      },
      { property: "og:title", content: "Registo de ponto — Prime Router" },
      {
        property: "og:description",
        content: "Início de dia, pausas e fim de expediente com localização.",
      },
    ],
  }),
  component: Ponto,
});

function Ponto() {
  const { user, isGod } = useAuth();
  const meuPerfil = useMeuPerfil();
  const qc = useQueryClient();
  const { posicao, telemetria, erro } = useGeolocalizacao();

  const [periodo, setPeriodo] = useState<Periodo>(() => periodoRapido("mes"));
  const [tipoFiltro, setTipoFiltro] = useState<string>("todos");

  const registos = useQuery({
    queryKey: ["meu-ponto", user?.id],
    enabled: !!user,
    queryFn: async () => {
      const inicio = new Date();
      inicio.setHours(0, 0, 0, 0);
      const { data, error } = await supabase
        .from("time_entries")
        .select("id, tipo, created_at")
        .eq("user_id", user!.id)
        .gte("created_at", inicio.toISOString())
        .order("created_at");
      if (error) throw error;
      return data;
    },
  });

  const historicoQuery = useQuery({
    queryKey: ["meu-historico-ponto", user?.id, periodo.inicio, periodo.fim],
    enabled: !!user,
    queryFn: async () => {
      const inicioIso = new Date(`${periodo.inicio}T00:00:00`).toISOString();
      const fimIso = new Date(`${periodo.fim}T23:59:59.999`).toISOString();
      const { data, error } = await supabase
        .from("time_entries")
        .select("id, tipo, created_at, lat, lng")
        .eq("user_id", user!.id)
        .gte("created_at", inicioIso)
        .lte("created_at", fimIso)
        .order("created_at", { ascending: false });
      if (error) throw error;
      return data;
    },
  });

  const historicoFiltrado = useMemo(() => {
    const dados = historicoQuery.data ?? [];
    if (tipoFiltro === "todos") return dados;
    return dados.filter((p) => p.tipo === tipoFiltro);
  }, [historicoQuery.data, tipoFiltro]);

  const lista = registos.data ?? [];
  const ultimo = lista[lista.length - 1];
  const checkin = lista.find((r) => r.tipo === "checkin");
  const checkout = lista.find((r) => r.tipo === "checkout");
  const pausaInicio = lista.find((r) => r.tipo === "pausa_inicio");
  const pausaFim = lista.find((r) => r.tipo === "pausa_fim");
  const emPausa = ultimo?.tipo === "pausa_inicio";
  const decorrido = checkin ? minutosEntre(checkin.created_at, checkout?.created_at) : null;

  async function marcar(tipo: keyof typeof TIME_TIPOS) {
    const timestampDispositivo = new Date().toISOString();
    const flagsAnomalia: Record<string, boolean> = {
      ...(telemetria?.anomalias ?? {}),
      tempo_divergente: verificarDesvioRelogio(timestampDispositivo),
    };

    const payloadAuditoria = {
      user_id: user!.id,
      tipo_evento: tipo,
      timestamp_dispositivo: timestampDispositivo,
      lat: telemetria?.lat ?? posicao?.lat ?? null,
      lng: telemetria?.lng ?? posicao?.lng ?? null,
      precisao_m: telemetria?.precisao ?? posicao?.precisao ?? null,
      velocidade_kmh: telemetria?.velocidadeKmh ?? null,
      is_mock_location: telemetria?.isMocked ?? false,
      flag_anomalia: flagsAnomalia,
      is_god_bypass: isGod && !!telemetria?.isGodBypass,
      dispositivo_hash: gerarDeviceFingerprint(),
    };

    const r = await guardarPonto(
      {
        user_id: user!.id,
        tipo,
        lat: posicao?.lat ?? null,
        lng: posicao?.lng ?? null,
      },
      payloadAuditoria
    );

    toast[r.sincronizado ? "success" : "info"](
      r.sincronizado
        ? `${TIME_TIPOS[tipo]} registado.`
        : `${TIME_TIPOS[tipo]} guardado no dispositivo até haver rede.`,
    );
    void qc.invalidateQueries({ queryKey: ["meu-ponto", user?.id] });
    void qc.invalidateQueries({ queryKey: ["meu-historico-ponto", user?.id] });
  }

  const exportarPdf = async () => {
    const nomeColaborador = meuPerfil.data?.perfil?.nome ?? user?.email ?? "Estafeta";
    const totalEntradas = historicoFiltrado.filter((p) => p.tipo === "checkin").length;
    const totalPausas = historicoFiltrado.filter((p) => p.tipo === "pausa_inicio").length;
    const totalSaidas = historicoFiltrado.filter((p) => p.tipo === "checkout").length;

    await exportarRelatorioPdf({
      titulo: `Folha de Ponto Individual — ${nomeColaborador}`,
      subtitulo: `Período: ${periodo.inicio} a ${periodo.fim} · Filtro: ${tipoFiltro === "todos" ? "Todos os eventos" : (METADADOS_PONTO[tipoFiltro]?.label ?? tipoFiltro)}`,
      departamento: "Operações & Recursos Humanos (ACT)",
      emissor: nomeColaborador,
      kpis: [
        { label: "Total de Registos", valor: historicoFiltrado.length },
        { label: "Dias c/ Entrada", valor: totalEntradas },
        { label: "Pausas Registadas", valor: totalPausas },
        { label: "Dias c/ Fecho", valor: totalSaidas },
      ],
      colunas: ["Data", "Hora", "Evento / Marcação", "Coordenadas GPS"],
      linhas: historicoFiltrado.map((p) => {
        const dataFormatada = new Date(p.created_at).toLocaleDateString("pt-PT");
        const horaFormatada = hora(p.created_at);
        const eventoFormatado =
          METADADOS_PONTO[p.tipo]?.label ?? TIME_TIPOS[p.tipo as keyof typeof TIME_TIPOS] ?? p.tipo;
        const gps =
          p.lat != null && p.lng != null
            ? `${Number(p.lat).toFixed(4)}, ${Number(p.lng).toFixed(4)}`
            : "—";
        return [dataFormatada, horaFormatada, eventoFormatado, gps];
      }),
      nomeArquivo: `folha-ponto-${periodo.inicio}-a-${periodo.fim}`,
    });
  };

  return (
    <MobileShell
      titulo="Registo de ponto"
      acoes={
        <BotaoExportarPdf
          iconOnly
          onExportar={exportarPdf}
          disabled={historicoFiltrado.length === 0}
          rotulo="Exportar relatório ACT em PDF"
        />
      }
    >
      <div className="mb-4 space-y-2">
        <h2 className="text-sm font-semibold tracking-tight text-foreground px-1">Expediente de hoje</h2>
        <KpiStrip
          compacto
          ariaLabel="Expediente de hoje"
          itens={[
            {
              label: "Expediente",
              valor: decorrido != null ? `${Math.floor(decorrido / 60)}h${String(decorrido % 60).padStart(2, "0")}` : "0h00",
              contexto: checkout ? "Terminado" : emPausa ? "Em pausa" : checkin ? "Em curso" : "Não iniciado",
              tone: checkout ? "muted" : emPausa ? "warning" : checkin ? "success" : "neutral",
            },
            {
              label: "Início",
              valor: checkin ? hora(checkin.created_at) : "--:--",
              contexto: checkin ? "Entrada" : "Aguardando",
              tone: checkin ? "success" : "muted",
            },
            {
              label: "Fim",
              valor: checkout ? hora(checkout.created_at) : "--:--",
              contexto: checkout ? "Saída" : checkin ? "Em curso" : "Aguardando",
              tone: checkout ? "success" : "muted",
            },
          ]}
        />
      </div>

      <div className="mb-4">
        <RadarArmazem
          motoristaLat={posicao?.lat}
          motoristaLng={posicao?.lng}
          minutosTrabalhadosHoje={decorrido}
        />
      </div>

      <Card>
        <CardContent className="space-y-3 py-5">
          <p className="text-xs text-muted-foreground">
            {posicao
              ? `Localização confirmada (±${posicao.precisao} m)`
              : (erro ?? "A obter localização…")}
          </p>
          <div className="grid grid-cols-3 gap-2">
            <Button
              className="touch-target px-2 text-xs sm:text-sm font-semibold"
              disabled={!!checkin}
              onClick={() => void marcar("checkin")}
            >
              INICIAR
            </Button>
            <Button
              className="touch-target px-2 text-xs sm:text-sm font-semibold"
              variant="outline"
              disabled={!checkin || !!checkout}
              onClick={() => void marcar(emPausa ? "pausa_fim" : "pausa_inicio")}
            >
              {emPausa ? "RETOMAR" : "PAUSAR"}
            </Button>
            <Button
              className="touch-target px-2 text-xs sm:text-sm font-semibold"
              variant="secondary"
              disabled={!checkin || !!checkout}
              onClick={() => void marcar("checkout")}
            >
              TERMINAR
            </Button>
          </div>
        </CardContent>
      </Card>

      <div className="mt-4 space-y-2">
        <h2 className="text-sm font-semibold tracking-tight text-foreground px-1">Registos de hoje</h2>
        <KpiStrip
          compacto
          ariaLabel="Registos de hoje"
          itens={[
            {
              label: "Início",
              valor: checkin ? hora(checkin.created_at) : "--:--",
              contexto: checkin ? "Registado" : "Pendente",
              tone: checkin ? "success" : "muted",
            },
            {
              label: "Pausa",
              valor: pausaInicio ? hora(pausaInicio.created_at) : "--:--",
              contexto: pausaFim
                ? `Fim ${hora(pausaFim.created_at)}`
                : emPausa
                  ? "Em curso"
                  : pausaInicio
                    ? "Iniciada"
                    : "Sem pausa",
              tone: emPausa ? "warning" : pausaInicio ? "neutral" : "muted",
            },
            {
              label: "Fim",
              valor: checkout ? hora(checkout.created_at) : "--:--",
              contexto: checkout ? "Concluído" : checkin ? "Pendente" : "Pendente",
              tone: checkout ? "success" : "muted",
            },
          ]}
        />
      </div>

      <div className="mt-6 space-y-3">
        <div className="px-1">
          <h2 className="text-sm font-semibold tracking-tight text-foreground">Histórico de Marcações</h2>
          <p className="text-xs text-muted-foreground">Consulte todos os pontos batidos e o registo diário</p>
        </div>

        <FilterBar
          className="mb-3"
          ativos={
            tipoFiltro !== "todos"
              ? [
                  {
                    id: "tipo",
                    label: `Evento: ${METADADOS_PONTO[tipoFiltro]?.label ?? tipoFiltro}`,
                    onRemover: () => setTipoFiltro("todos"),
                  },
                ]
              : undefined
          }
        >
          <PeriodoFiltro valor={periodo} onChange={setPeriodo} />
          <FiltroSelect
            rotulo="Evento"
            valor={tipoFiltro}
            onChange={setTipoFiltro}
            opcoes={[
              { valor: "todos", label: "Todos os eventos" },
              { valor: "checkin", label: "Início de dia" },
              { valor: "pausa_inicio", label: "Início da pausa" },
              { valor: "pausa_fim", label: "Fim da pausa" },
              { valor: "checkout", label: "Fim de expediente" },
            ]}
          />
        </FilterBar>

        <div className="overflow-hidden rounded-lg border border-border bg-card shadow-elev-1">
          <PagedList
            itens={historicoFiltrado}
            chave={(p) => p.id}
            aCarregar={historicoQuery.isLoading}
            tamanhoInicial={10}
            vazio={{
              titulo: "Sem registos neste período",
              descricao: "Não foram encontradas marcações de ponto com os filtros atuais.",
            }}
            render={(p) => {
              const meta = METADADOS_PONTO[p.tipo] ?? { label: p.tipo, tone: "muted" as const };
              const dataTexto = new Date(p.created_at).toLocaleDateString("pt-PT", {
                weekday: "short",
                day: "2-digit",
                month: "short",
                year: "numeric",
              });
              return (
                <div className="flex items-center justify-between gap-2.5 px-3 py-2.5 text-sm transition-colors hover:bg-accent/40">
                  <div className="flex min-w-0 items-center gap-2.5">
                    <div className="flex size-8 shrink-0 items-center justify-center rounded-md bg-muted text-foreground">
                      <Clock className="size-4 text-muted-foreground" />
                    </div>
                    <div className="min-w-0">
                      <p className="truncate font-semibold text-foreground text-sm">
                        {meta.label}
                      </p>
                      <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-muted-foreground mt-0.5">
                        <span className="capitalize">{dataTexto}</span>
                        {p.lat != null && p.lng != null ? (
                          <span className="flex items-center gap-0.5 font-mono text-[11px]">
                            <MapPin className="size-3 text-muted-foreground" />
                            {Number(p.lat).toFixed(4)}, {Number(p.lng).toFixed(4)}
                          </span>
                        ) : null}
                      </div>
                    </div>
                  </div>
                  <span className="numeric-data font-semibold text-sm sm:text-base text-foreground shrink-0">
                    {hora(p.created_at)}
                  </span>
                </div>
              );
            }}
          />
        </div>
      </div>
    </MobileShell>
  );
}
