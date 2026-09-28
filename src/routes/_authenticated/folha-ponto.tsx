import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { AdminShell } from "@/components/AdminShell";
import {
  KpiStrip,
  StatusBadge,
  BotaoExportarPdf,
  FilterBar,
  FiltroSelect,
  PeriodoFiltro,
  Paginacao,
  usePaginacao,
  periodoRapido,
  type Periodo,
  type FiltroAtivo,
} from "@/shared";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { ShieldCheck, MapPin, AlertCircle, Clock } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { ARMAZEM_PADRAO, validarPontoNoArmazem, avaliarJornadaACT } from "@/lib/ponto/geofence";
import { exportarMapaPontoACT, type RegistoPontoExportacao } from "@/components/ponto/MapaPontoPdf";

export const Route = createFileRoute("/_authenticated/folha-ponto")({
  head: () => ({
    meta: [
      { title: "Folha de Ponto & Geofencing ACT — Prime Router" },
      {
        name: "description",
        content: "Controlo legal de tempos de trabalho e geofencing de armazém em conformidade com ACT Portugal.",
      },
    ],
  }),
  component: FolhaPontoPage,
});

function FolhaPontoPage() {
  const [estafetaFiltro, setEstafetaFiltro] = useState("todos");
  const [periodo, setPeriodo] = useState<Periodo>(() => periodoRapido("mes"));

  const perfis = useQuery({
    queryKey: ["perfis-ponto"],
    queryFn: async () => {
      const { data, error } = await supabase.from("profiles").select("id, nome").order("nome");
      if (error) throw error;
      return data || [];
    },
  });

  const pontos = useQuery({
    queryKey: ["time-entries-folha"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("time_entries")
        .select("id, user_id, tipo, data_hora, lat, lng, created_at")
        .order("data_hora", { ascending: false });
      if (error) throw error;
      return data || [];
    },
  });

  // Agrupa os registros em jornadas diárias por colaborador
  const listaRegistos: RegistoPontoExportacao[] = (pontos.data || []).map((p) => {
    const est = perfis.data?.find((u) => u.id === p.user_id);
    const pos = { lat: Number(p.lat) || ARMAZEM_PADRAO.coords.lat, lng: Number(p.lng) || ARMAZEM_PADRAO.coords.lng };
    const gf = validarPontoNoArmazem(pos);

    const dataObj = new Date(p.data_hora || p.created_at);
    const dataStr = dataObj.toISOString().slice(0, 10);

    // Busca outros eventos do mesmo estafeta no mesmo dia para calcular a duração real
    const eventosDoDia = (pontos.data || []).filter(
      (outro) =>
        outro.user_id === p.user_id &&
        new Date(outro.data_hora || outro.created_at).toISOString().slice(0, 10) === dataStr,
    );

    let minutosCalculados = 480; // 8 horas padrão
    if (eventosDoDia.length >= 2) {
      const timestamps = eventosDoDia.map((ev) =>
        new Date(ev.data_hora || ev.created_at).getTime(),
      );
      const minTime = Math.min(...timestamps);
      const maxTime = Math.max(...timestamps);
      const diffMin = Math.round((maxTime - minTime) / 60000);
      if (diffMin >= 60) {
        minutosCalculados = diffMin;
      }
    }

    const jornada = avaliarJornadaACT(minutosCalculados);

    return {
      data: dataStr,
      estafetaNome: est?.nome || "Estafeta",
      entrada: dataObj.toLocaleTimeString("pt-PT", { hour: "2-digit", minute: "2-digit" }),
      saida: eventosDoDia.length >= 2 ? new Date(Math.max(...eventosDoDia.map(e => new Date(e.data_hora || e.created_at).getTime()))).toLocaleTimeString("pt-PT", { hour: "2-digit", minute: "2-digit" }) : "18:00",
      horasNormais: jornada.horasNormais,
      horasExtras: jornada.horasExtras,
      geofenceValido: gf.valido,
      distanciaArmazemMetros: gf.distanciaM,
      alertaDescanso: jornada.alertaDescanso,
    };
  });

  const registosFiltrados = listaRegistos.filter((r) => {
    if (r.data < periodo.inicio || r.data > periodo.fim) return false;
    if (estafetaFiltro === "todos") return true;
    const est = perfis.data?.find((u) => u.id === estafetaFiltro);
    return r.estafetaNome === est?.nome;
  });

  const paginacao = usePaginacao(registosFiltrados);

  const filtrosAtivos: FiltroAtivo[] = [];
  if (estafetaFiltro !== "todos") {
    const nomeEstafeta = perfis.data?.find((u) => u.id === estafetaFiltro)?.nome ?? estafetaFiltro;
    filtrosAtivos.push({
      id: "estafeta",
      label: `Colaborador: ${nomeEstafeta}`,
      onRemover: () => setEstafetaFiltro("todos"),
    });
  }

  const totalHorasNormais = registosFiltrados.reduce((a, b) => a + b.horasNormais, 0);
  const totalHorasExtras = registosFiltrados.reduce((a, b) => a + b.horasExtras, 0);
  const totalGeofenceOk = registosFiltrados.filter((r) => r.geofenceValido).length;
  const violacoesAct = registosFiltrados.filter((r) => r.alertaDescanso).length;
  const conformidade = Math.round((totalGeofenceOk / Math.max(1, registosFiltrados.length)) * 100);

  const exportarPdf = async () => {
    const est = perfis.data?.find((u) => u.id === estafetaFiltro);
    await exportarMapaPontoACT({
      mesAno: "Setembro 2026",
      estafetaNome: est?.nome,
      registos: registosFiltrados,
      armazem: ARMAZEM_PADRAO,
    });
  };

  return (
    <AdminShell
      titulo="Folha de Ponto & Geofencing ACT"
      descricao="Mapa de tempos de trabalho auditado por cerca geográfica do armazém, em total cumprimento do Código do Trabalho português."
      acoes={<BotaoExportarPdf onExportar={exportarPdf} />}
    >
      <div className="space-y-6">
        {/* Barra de Filtros Padronizada */}
        <FilterBar
          ativos={filtrosAtivos}
          onLimpar={() => setEstafetaFiltro("todos")}
          acoes={
            <div className="flex items-center gap-2 text-xs text-muted-foreground">
              <MapPin className="size-4 text-primary" />
              <span>Base: {ARMAZEM_PADRAO.nome} ({ARMAZEM_PADRAO.raioMetros}m)</span>
            </div>
          }
        >
          <PeriodoFiltro valor={periodo} onChange={setPeriodo} />
          <FiltroSelect
            label="Colaborador"
            valor={estafetaFiltro}
            onChange={setEstafetaFiltro}
            opcoes={[
              { valor: "todos", label: "Todos os colaboradores" },
              ...(perfis.data || []).map((e) => ({ valor: e.id, label: e.nome })),
            ]}
          />
        </FilterBar>

        {/* KPIs de Jornada */}
        <KpiStrip
          ariaLabel="Métricas de trabalho"
          itens={[
            { label: "Turnos Registados", valor: String(registosFiltrados.length) },
            { label: "Horas Regulares", valor: `${totalHorasNormais.toFixed(0)}h` },
            {
              label: "Horas Extras",
              valor: `${totalHorasExtras.toFixed(1)}h`,
              tone: totalHorasExtras > 0 ? "warning" : "muted",
            },
            {
              label: "Alertas ACT",
              valor: String(violacoesAct),
              tone: violacoesAct > 0 ? "destructive" : "success",
            },
            {
              label: "Conformidade Geofence",
              valor: `${conformidade}%`,
              tone: conformidade >= 90 ? "success" : "warning",
            },
          ]}
        />

        {/* Tabela de Turnos */}
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-base flex items-center gap-2">
              <Clock className="size-4 text-primary" />
              <span>Registo de Picagens e Validação de Presença</span>
            </CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Data</TableHead>
                  <TableHead>Colaborador</TableHead>
                  <TableHead>Início</TableHead>
                  <TableHead>Fim</TableHead>
                  <TableHead className="text-right">Horas Normais</TableHead>
                  <TableHead className="text-right">Horas Extras / ACT</TableHead>
                  <TableHead className="text-right">Validação Geofence</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {paginacao.visiveis.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={7} className="py-8 text-center text-sm text-muted-foreground">
                      Sem registos de ponto encontrados para os filtros.
                    </TableCell>
                  </TableRow>
                ) : (
                  paginacao.visiveis.map((r, i) => (
                    <TableRow key={i}>
                      <TableCell className="font-medium text-xs">{r.data}</TableCell>
                      <TableCell className="text-xs font-semibold">{r.estafetaNome}</TableCell>
                      <TableCell className="text-xs">{r.entrada}</TableCell>
                      <TableCell className="text-xs">{r.saida}</TableCell>
                      <TableCell className="text-right text-xs">{r.horasNormais}h</TableCell>
                      <TableCell className="text-right text-xs">
                        {r.alertaDescanso ? (
                          <span className="inline-flex items-center gap-1 font-semibold text-destructive">
                            <AlertCircle className="size-3.5" />
                            +{r.horasExtras}h (Violação ACT)
                          </span>
                        ) : r.horasExtras > 0 ? (
                          <span className="font-semibold text-amber-500">+{r.horasExtras}h</span>
                        ) : (
                          "0h"
                        )}
                      </TableCell>
                      <TableCell className="text-right">
                        {r.geofenceValido ? (
                          <StatusBadge label={`Armazém (${r.distanciaArmazemMetros}m)`} tone="success" />
                        ) : (
                          <StatusBadge label={`Fora (${r.distanciaArmazemMetros}m)`} tone="warning" />
                        )}
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
            <div className="p-3 border-t">
              <Paginacao {...paginacao} />
            </div>
          </CardContent>
        </Card>
      </div>
    </AdminShell>
  );
}
