import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useState, useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/lib/auth";
import { AdminShell } from "@/components/AdminShell";
import { 
  FilterBar, 
  KpiStrip, 
  usePaginacao, 
  Paginacao,
  StatusBadge, 
  exportarRelatorioPdf 
} from "@/shared";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { 
  ShieldAlert, 
  AlertTriangle, 
  Clock, 
  MapPin, 
  FileDown, 
  Sparkles,
  Search,
  CheckCircle2,
  Navigation
} from "lucide-react";
import type { Database } from "@/integrations/supabase/types";

type AuditRow = Database["public"]["Tables"]["shift_audit_events"]["Row"];

export const Route = createFileRoute("/_authenticated/auditoria")({
  head: () => ({
    meta: [
      { title: "Auditoria Operacional & Anti-Fraude — Prime Router" },
      {
        name: "description",
        content: "Observabilidade forense de turnos, telemetria bitemporal e detecção de falsificação de GPS.",
      },
    ],
  }),
  component: AuditoriaPage,
});

function formatarDataHora(iso: string) {
  try {
    const d = new Date(iso);
    return d.toLocaleString("pt-PT", {
      day: "2-digit",
      month: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
    });
  } catch {
    return iso;
  }
}

function AuditoriaPage() {
  const { user, isGestor, isGod } = useAuth();
  const navigate = useNavigate();

  const [busca, setBusca] = useState("");
  const [estafetaId, setEstafetaId] = useState("todos");
  const [tipoEvento, setTipoEvento] = useState("todos");
  const [apenasAnomalias, setApenasAnomalias] = useState(false);

  // Perfis de estafetas para filtro
  const { data: perfis = [] } = useQuery({
    queryKey: ["perfis-auditoria"],
    queryFn: async () => {
      const { data, error } = await supabase.from("profiles").select("id, nome").order("nome");
      if (error) throw error;
      return data ?? [];
    },
  });

  // Eventos de auditoria
  const { data: eventos = [], isLoading, refetch } = useQuery({
    queryKey: ["shift-audit-events-list"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("shift_audit_events")
        .select("*")
        .order("created_at", { ascending: false })
        .limit(300);

      if (error) throw error;
      return (data ?? []) as AuditRow[];
    },
  });

  // Filtragem dos eventos
  const eventosFiltrados = useMemo(() => {
    return eventos.filter((ev) => {
      if (estafetaId !== "todos" && ev.user_id !== estafetaId) return false;
      if (tipoEvento !== "todos" && ev.tipo_evento !== tipoEvento) return false;

      const flagObj = (ev.flag_anomalia && typeof ev.flag_anomalia === "object" ? ev.flag_anomalia : {}) as Record<string, boolean>;
      const temAnomalia = ev.is_mock_location || 
        flagObj.velocidadeImpossivel || 
        flagObj.saltoEspacial || 
        flagObj.tempo_divergente || 
        flagObj.divergencia_caixa ||
        (ev.divergencia_tempo_segundos != null && Math.abs(ev.divergencia_tempo_segundos) > 180);

      if (apenasAnomalias && !temAnomalia) return false;

      if (busca.trim()) {
        const termo = busca.toLowerCase();
        const estafeta = perfis.find((p) => p.id === ev.user_id)?.nome?.toLowerCase() ?? "";
        const match = 
          ev.tipo_evento.toLowerCase().includes(termo) ||
          estafeta.includes(termo) ||
          (ev.dispositivo_hash ?? "").toLowerCase().includes(termo);
        if (!match) return false;
      }

      return true;
    });
  }, [eventos, estafetaId, tipoEvento, apenasAnomalias, busca, perfis]);

  // Paginação canônica AIDD
  const paginacao = usePaginacao(eventosFiltrados, 15);

  // KPIs de auditoria
  const totalEventos = eventos.length;
  const totalAnomalias = eventos.filter((ev) => {
    const flagObj = (ev.flag_anomalia && typeof ev.flag_anomalia === "object" ? ev.flag_anomalia : {}) as Record<string, boolean>;
    return ev.is_mock_location || 
      flagObj.velocidadeImpossivel || 
      flagObj.saltoEspacial || 
      flagObj.tempo_divergente || 
      flagObj.divergencia_caixa ||
      (ev.divergencia_tempo_segundos != null && Math.abs(ev.divergencia_tempo_segundos) > 180);
  }).length;

  const totalBypass = eventos.filter((ev) => ev.is_god_bypass).length;

  async function exportarPdf() {
    await exportarRelatorioPdf({
      titulo: "Relatório de Auditoria Forense e Integridade de Turnos",
      subtitulo: `Extraído em ${new Date().toLocaleDateString("pt-PT")} · ${eventosFiltrados.length} registos auditados`,
      nomeFicheiro: `auditoria-forense-${new Date().toISOString().slice(0, 10)}.pdf`,
      colunas: ["Data/Hora Servidor", "Estafeta", "Tipo de Evento", "GPS / Precisão", "Velocidade", "Desvio Tempo", "Anomalia / Bypass"],
      linhas: paginacao.itensPaginados.map((ev) => {
        const est = perfis.find((p) => p.id === ev.user_id)?.nome ?? ev.user_id.slice(0, 8);
        const coords = ev.lat != null && ev.lng != null ? `${ev.lat.toFixed(4)}, ${ev.lng.toFixed(4)} (±${ev.precisao_m ?? 0}m)` : "Sem GPS";
        const desvio = ev.divergencia_tempo_segundos != null ? `${ev.divergencia_tempo_segundos}s` : "0s";
        const status = ev.is_god_bypass ? "GOD BYPASS" : ev.is_mock_location ? "MOCK DETECTADO" : "CONFORME";

        return [
          formatarDataHora(ev.created_at),
          est,
          ev.tipo_evento,
          coords,
          ev.velocidade_kmh ? `${ev.velocidade_kmh} km/h` : "-",
          desvio,
          status,
        ];
      }),
    });
  }

  return (
    <AdminShell
      titulo="Auditoria Operacional & Fraudes"
      descricao="Central forense de integridade de jornadas, validação bitemporal e detecção anti-fraude de telemetria."
      acoes={
        <Button variant="outline" size="sm" onClick={() => void exportarPdf()}>
          <FileDown className="size-4 mr-2" /> Exportar PDF Forense
        </Button>
      }
    >
      <div className="space-y-6">
        <KpiStrip
          itens={[
            {
              label: "Eventos Registados",
              valor: totalEventos,
              contexto: "Últimas amostras imutáveis",
              tone: "default",
            },
            {
              label: "Anomalias Detetadas",
              valor: totalAnomalias,
              contexto: totalAnomalias > 0 ? "Requer verificação da gestão" : "Nenhuma violação grave",
              tone: totalAnomalias > 0 ? "danger" : "success",
            },
            {
              label: "Ações God Mode",
              valor: totalBypass,
              contexto: "Testes e bypass de desenvolvimento",
              tone: totalBypass > 0 ? "warning" : "muted",
            },
            {
              label: "Taxa de Integridade",
              valor: totalEventos > 0 ? `${Math.round(((totalEventos - totalAnomalias) / totalEventos) * 100)}%` : "100%",
              contexto: "Jornadas em conformidade",
              tone: "success",
            },
          ]}
        />

        <FilterBar
          search={{
            value: busca,
            onChange: setBusca,
            placeholder: "Pesquisar por estafeta, evento ou hash...",
          }}
          filters={[
            {
              id: "estafeta",
              label: "Estafeta",
              value: estafetaId,
              onChange: setEstafetaId,
              options: [
                { value: "todos", label: "Todos os Estafetas" },
                ...perfis.map((p) => ({ value: p.id, label: p.nome })),
              ],
            },
            {
              id: "tipo",
              label: "Tipo de Evento",
              value: tipoEvento,
              onChange: setTipoEvento,
              options: [
                { value: "todos", label: "Todos os Tipos" },
                { value: "checkin", label: "Check-in" },
                { value: "pausa_inicio", label: "Início Pausa" },
                { value: "pausa_fim", label: "Fim Pausa" },
                { value: "parada_chegada", label: "Chegada Parada" },
                { value: "parada_concluida", label: "Entrega Concluída" },
                { value: "parada_insucesso", label: "Insucesso Parada" },
                { value: "fecho_caixa", label: "Fecho Cego" },
                { value: "checkout", label: "Check-out" },
              ],
            },
          ]}
        />

        <div className="flex items-center gap-2">
          <Button
            size="sm"
            variant={apenasAnomalias ? "destructive" : "outline"}
            onClick={() => setApenasAnomalias(!apenasAnomalias)}
            className="text-xs"
          >
            <ShieldAlert className="size-3.5 mr-1.5" />
            {apenasAnomalias ? "Exibindo apenas alertas críticos" : "Filtrar apenas anomalias e fraudes"}
          </Button>
          <span className="text-xs text-muted-foreground ml-auto">
            {eventosFiltrados.length} evento(s) encontrado(s)
          </span>
        </div>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-base flex items-center justify-between">
              <span>Trilha Forense Imutável</span>
              <Badge variant="outline" className="text-xs font-mono">
                shift_audit_events
              </Badge>
            </CardTitle>
            <CardDescription>
              Registos carimbados com carimbo bitemporal do Postgres (now()) e timestamp local assinado pelo dispositivo.
            </CardDescription>
          </CardHeader>
          <CardContent className="p-0">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Horário Servidor</TableHead>
                  <TableHead>Estafeta</TableHead>
                  <TableHead>Evento</TableHead>
                  <TableHead>Geolocalização</TableHead>
                  <TableHead>Desvio Relógio</TableHead>
                  <TableHead>Diagnóstico Forense</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {isLoading ? (
                  <TableRow>
                    <TableCell colSpan={6} className="text-center py-8 text-muted-foreground">
                      A carregar trilha de telemetria...
                    </TableCell>
                  </TableRow>
                ) : paginacao.itensPaginados.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={6} className="text-center py-8 text-muted-foreground">
                      Nenhum registo de auditoria encontrado para os filtros selecionados.
                    </TableCell>
                  </TableRow>
                ) : (
                  paginacao.itensPaginados.map((ev) => {
                    const estafeta = perfis.find((p) => p.id === ev.user_id)?.nome ?? "Estafeta";
                    const flags = (ev.flag_anomalia && typeof ev.flag_anomalia === "object" ? ev.flag_anomalia : {}) as Record<string, boolean>;
                    const desvioSegundos = ev.divergencia_tempo_segundos ?? 0;
                    const desvioGrave = Math.abs(desvioSegundos) > 180;

                    return (
                      <TableRow key={ev.id} className={ev.is_mock_location || flags.velocidadeImpossivel ? "bg-destructive/5" : ""}>
                        <TableCell className="font-mono text-xs whitespace-nowrap">
                          {formatarDataHora(ev.created_at)}
                        </TableCell>
                        <TableCell className="font-medium text-xs">
                          {estafeta}
                        </TableCell>
                        <TableCell>
                          <Badge variant="outline" className="text-[11px] font-mono capitalize">
                            {ev.tipo_evento.replace("_", " ")}
                          </Badge>
                        </TableCell>
                        <TableCell className="text-xs text-muted-foreground">
                          {ev.lat != null && ev.lng != null ? (
                            <div className="flex flex-col">
                              <span className="font-mono text-[11px]">{ev.lat.toFixed(5)}, {ev.lng.toFixed(5)}</span>
                              <span className="text-[10px]">Precisão: ±{ev.precisao_m ?? "?"} m {ev.velocidade_kmh ? `· ${ev.velocidade_kmh} km/h` : ""}</span>
                            </div>
                          ) : (
                            <span className="text-xs italic text-muted-foreground/60">Sem coordenadas</span>
                          )}
                        </TableCell>
                        <TableCell>
                          <span className={`font-mono text-xs ${desvioGrave ? "text-destructive font-semibold" : "text-muted-foreground"}`}>
                            {desvioSegundos > 0 ? `+${desvioSegundos}s` : `${desvioSegundos}s`}
                          </span>
                        </TableCell>
                        <TableCell>
                          <div className="flex flex-wrap items-center gap-1.5">
                            {ev.is_god_bypass ? (
                              <Badge variant="outline" className="border-indigo-500 text-indigo-600 bg-indigo-50/50 text-[10px]">
                                GOD BYPASS
                              </Badge>
                            ) : null}
                            {ev.is_mock_location ? (
                              <Badge variant="destructive" className="text-[10px]">
                                FAKE GPS
                              </Badge>
                            ) : null}
                            {flags.velocidadeImpossivel ? (
                              <Badge variant="destructive" className="text-[10px]">
                                TELETRANSPORTE &gt;140km/h
                              </Badge>
                            ) : null}
                            {flags.saltoEspacial ? (
                              <Badge variant="destructive" className="text-[10px]">
                                SALTO ESPACIAL
                              </Badge>
                            ) : null}
                            {desvioGrave || flags.tempo_divergente ? (
                              <Badge variant="outline" className="border-amber-500 text-amber-600 bg-amber-50/50 text-[10px]">
                                RELÓGIO ADULTERADO
                              </Badge>
                            ) : null}
                            {flags.divergencia_caixa ? (
                              <Badge variant="destructive" className="text-[10px]">
                                CAIXA DIVERGENTE
                              </Badge>
                            ) : null}
                            {!ev.is_mock_location && !flags.velocidadeImpossivel && !desvioGrave && !flags.divergencia_caixa && !ev.is_god_bypass ? (
                              <span className="flex items-center gap-1 text-[11px] text-emerald-600">
                                <CheckCircle2 className="size-3.5" /> Conforme
                              </span>
                            ) : null}
                          </div>
                        </TableCell>
                      </TableRow>
                    );
                  })
                )}
              </TableBody>
            </Table>
          </CardContent>
        </Card>

        <Paginacao estado={paginacao} />
      </div>
    </AdminShell>
  );
}
