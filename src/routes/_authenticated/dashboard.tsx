import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { AlertTriangle, CheckCircle2, Download, Gauge, MapPin, Printer, Route as RouteIcon, Truck } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/lib/auth";
import { AdminShell } from "@/components/AdminShell";
import { FleetMap, type MapPonto } from "@/components/FleetMap";
import { StatusBadge } from "@/components/StatusBadge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import {
  euro,
  minutosEntre,
  ROUTE_ESTADOS,
  SLA_PARADA_MIN,
  STOP_ESTADOS,
} from "@/lib/domain";

export const Route = createFileRoute("/_authenticated/dashboard")({
  head: () => ({
    meta: [
      { title: "Painel de controlo — Prime Router" },
      {
        name: "description",
        content: "Indicadores operacionais, frota no mapa e alertas de SLA do dia.",
      },
      { property: "og:title", content: "Painel de controlo — Prime Router" },
      { property: "og:description", content: "Indicadores operacionais e alertas de SLA do dia." },
    ],
  }),
  component: Dashboard,
});

const CORES: Record<string, string> = {
  pendente: "#94a3b8",
  em_curso: "#1f6feb",
  concluida: "#15803d",
  insucesso: "#e30613",
  reversa: "#ea8c0c",
};

function Dashboard() {
  const { isGestor, roles } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (roles.length > 0 && !isGestor) void navigate({ to: "/app", replace: true });
  }, [roles, isGestor, navigate]);

  const hoje = new Date().toISOString().slice(0, 10);
  const [inicio, setInicio] = useState(hoje);
  const [fim, setFim] = useState(hoje);
  const [estado, setEstado] = useState("todos");
  const [rotaId, setRotaId] = useState("todas");
  const [aExportar, setAExportar] = useState(false);

  const rotas = useQuery({
    queryKey: ["rotas-painel", inicio, fim],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("delivery_routes")
        .select("id, nome, data, estado, valor_por_parada, estafeta_id, vehicle_id")
        .gte("data", inicio)
        .lte("data", fim)
        .order("nome");
      if (error) throw error;
      return data;
    },
  });

  const paradas = useQuery({
    queryKey: ["paradas-hoje", rotas.data?.map((r) => r.id).join(",")],
    enabled: !!rotas.data,
    queryFn: async () => {
      const ids = (rotas.data ?? []).map((r) => r.id);
      if (ids.length === 0) return [];
      const { data, error } = await supabase
        .from("stops")
        .select(
          "id, route_id, ordem, cliente, morada, estado, lat, lng, iniciada_em, concluida_em, tipo",
        )
        .in("route_id", ids)
        .order("ordem");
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

  const custos = useQuery({
    queryKey: ["custos-painel", inicio, fim],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("expenses")
        .select("valor")
        .gte("data", inicio)
        .lte("data", fim);
      if (error) throw error;
      return data;
    },
  });

  const rotasFiltradas = useMemo(
    () => (rotas.data ?? []).filter((r) => (rotaId === "todas" || r.id === rotaId) && (estado === "todos" || r.estado === estado)),
    [rotas.data, rotaId, estado],
  );
  const idsFiltrados = new Set(rotasFiltradas.map((r) => r.id));
  const lista = (paradas.data ?? []).filter((s) => idsFiltrados.has(s.route_id));
  const concluidas = lista.filter((s) => s.estado === "concluida").length;
  const insucessos = lista.filter((s) => s.estado === "insucesso" || s.estado === "reversa").length;
  const emAtraso = lista.filter(
    (s) =>
      s.estado === "em_curso" && (minutosEntre(s.iniciada_em, s.concluida_em) ?? 0) > SLA_PARADA_MIN,
  );
  const totalCustos = (custos.data ?? []).reduce((t, c) => t + Number(c.valor), 0);
  const proventos = rotasFiltradas.reduce((t, r) => {
    const n = lista.filter((s) => s.route_id === r.id && s.estado === "concluida").length;
    return t + n * Number(r.valor_por_parada);
  }, 0);
  const pendentes = lista.filter((s) => s.estado === "pendente").length;
  const taxaConclusao = lista.length ? Math.round((concluidas / lista.length) * 100) : 0;
  const permanencias = lista.map((s) => minutosEntre(s.iniciada_em, s.concluida_em)).filter((m): m is number => m != null && m > 0);
  const permanenciaMedia = permanencias.length ? Math.round(permanencias.reduce((total, minutos) => total + minutos, 0) / permanencias.length) : 0;
  const slaCumprido = permanencias.length ? Math.round((permanencias.filter((m) => m <= SLA_PARADA_MIN).length / permanencias.length) * 100) : 100;

  const selecionarPeriodo = (periodo: string) => {
    const final = new Date();
    const inicial = new Date();
    if (periodo === "7dias") inicial.setDate(final.getDate() - 6);
    if (periodo === "30dias") inicial.setDate(final.getDate() - 29);
    if (periodo === "mes") inicial.setDate(1);
    setInicio(inicial.toISOString().slice(0, 10));
    setFim(final.toISOString().slice(0, 10));
  };

  const imprimir = () => window.print();

  const descarregarPdf = async () => {
    setAExportar(true);
    try {
      const [{ jsPDF }, { default: autoTable }] = await Promise.all([import("jspdf"), import("jspdf-autotable")]);
      const doc = new jsPDF();
      doc.setFontSize(18);
      doc.text("Prime Router — Relatório operacional", 14, 18);
      doc.setFontSize(10);
      doc.text(`Período: ${inicio} a ${fim}`, 14, 26);
      doc.text(`Gerado em: ${new Date().toLocaleString("pt-PT")}`, 14, 32);
      autoTable(doc, {
        startY: 39,
        head: [["Indicador", "Valor"]],
        body: [
          ["Rotas", String(rotasFiltradas.length)], ["Paradas", String(lista.length)],
          ["Concluídas", String(concluidas)], ["Pendentes", String(pendentes)],
          ["Taxa de conclusão", `${taxaConclusao}%`], ["Insucessos / reversa", String(insucessos)],
          ["SLA cumprido", `${slaCumprido}%`], ["Permanência média", `${permanenciaMedia} min`],
          ["Proventos", euro(proventos)], ["Custos", euro(totalCustos)], ["Resultado", euro(proventos - totalCustos)],
        ],
        styles: { fontSize: 9 },
        headStyles: { fillColor: [218, 30, 40] },
      });
      autoTable(doc, {
        startY: (doc.lastAutoTable?.finalY ?? 100) + 8,
        head: [["Rota", "Data", "Estado", "Concluídas", "Total"]],
        body: rotasFiltradas.map((r) => {
          const paradasRota = lista.filter((s) => s.route_id === r.id);
          return [r.nome, r.data, ROUTE_ESTADOS[r.estado as keyof typeof ROUTE_ESTADOS]?.label ?? r.estado, String(paradasRota.filter((s) => s.estado === "concluida").length), String(paradasRota.length)];
        }),
        styles: { fontSize: 8 },
        headStyles: { fillColor: [21, 53, 87] },
      });
      doc.save(`prime-router-relatorio-${inicio}-${fim}.pdf`);
    } finally {
      setAExportar(false);
    }
  };

  const pontos: MapPonto[] = lista
    .filter((s) => s.lat != null && s.lng != null)
    .map((s) => ({
      id: s.id,
      lat: s.lat as number,
      lng: s.lng as number,
      titulo: `#${s.ordem} ${s.cliente}`,
      subtitulo: s.morada,
      cor: CORES[s.estado] ?? "#94a3b8",
    }));

  return (
    <AdminShell
      titulo="Painel de controlo"
      descricao="Indicadores operacionais, financeiros e de serviço por período."
    >
      <div className="mb-4 grid gap-3 rounded-md border border-border bg-card p-4 print:hidden lg:grid-cols-[1fr_1fr_1fr_1fr_auto]">
        <div className="space-y-1.5"><Label htmlFor="inicio">Data inicial</Label><Input id="inicio" type="date" value={inicio} max={fim} onChange={(e) => setInicio(e.target.value)} /></div>
        <div className="space-y-1.5"><Label htmlFor="fim">Data final</Label><Input id="fim" type="date" value={fim} min={inicio} onChange={(e) => setFim(e.target.value)} /></div>
        <div className="space-y-1.5"><Label>Estado da rota</Label><Select value={estado} onValueChange={setEstado}><SelectTrigger><SelectValue /></SelectTrigger><SelectContent><SelectItem value="todos">Todos os estados</SelectItem>{Object.entries(ROUTE_ESTADOS).map(([valor, item]) => <SelectItem key={valor} value={valor}>{item.label}</SelectItem>)}</SelectContent></Select></div>
        <div className="space-y-1.5"><Label>Rota</Label><Select value={rotaId} onValueChange={setRotaId}><SelectTrigger><SelectValue /></SelectTrigger><SelectContent><SelectItem value="todas">Todas as rotas</SelectItem>{(rotas.data ?? []).map((r) => <SelectItem key={r.id} value={r.id}>{r.nome}</SelectItem>)}</SelectContent></Select></div>
        <div className="flex items-end gap-2">
          <Button type="button" variant="outline" size="icon" onClick={imprimir} title="Imprimir relatório" aria-label="Imprimir relatório"><Printer /></Button>
          <Button type="button" size="icon" disabled={aExportar} onClick={() => void descarregarPdf()} title="Descarregar PDF" aria-label="Descarregar relatório em PDF"><Download /></Button>
        </div>
        <div className="flex flex-wrap gap-2 lg:col-span-5">
          <Button type="button" size="sm" variant="outline" onClick={() => selecionarPeriodo("hoje")}>Hoje</Button>
          <Button type="button" size="sm" variant="outline" onClick={() => selecionarPeriodo("7dias")}>7 dias</Button>
          <Button type="button" size="sm" variant="outline" onClick={() => selecionarPeriodo("30dias")}>30 dias</Button>
          <Button type="button" size="sm" variant="outline" onClick={() => selecionarPeriodo("mes")}>Este mês</Button>
        </div>
      </div>

      <div id="relatorio-painel">
      <div className="mb-4 hidden print:block">
        <h2 className="text-xl font-bold">Prime Router — Relatório operacional</h2>
        <p className="text-sm text-muted-foreground">Período de {inicio} a {fim}</p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-6">
        <Kpi icon={RouteIcon} label="Rotas" valor={String(rotasFiltradas.length)} />
        <Kpi icon={MapPin} label="Paradas" valor={String(lista.length)} />
        <Kpi icon={CheckCircle2} label="Concluídas" valor={String(concluidas)} tone="success" />
        <Kpi icon={Gauge} label="Taxa de conclusão" valor={`${taxaConclusao}%`} tone="success" />
        <Kpi
          icon={AlertTriangle}
          label="Insucessos / reversa"
          valor={String(insucessos)}
          tone="destructive"
        />
        <Kpi
          icon={Truck}
          label="Carrinhas ativas"
          valor={String((veiculos.data ?? []).filter((v) => v.estado === "ativa").length)}
        />
      </div>

      <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Kpi icon={MapPin} label="Pendentes" valor={String(pendentes)} />
        <Kpi icon={Gauge} label="SLA cumprido" valor={`${slaCumprido}%`} tone={slaCumprido >= 90 ? "success" : "destructive"} />
        <Kpi icon={ClockIcon} label="Permanência média" valor={`${permanenciaMedia} min`} />
        <Kpi icon={AlertTriangle} label="Alertas SLA" valor={String(emAtraso.length)} tone={emAtraso.length ? "destructive" : "success"} />
      </div>

      <div className="mt-4 grid gap-4 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle className="text-base">Monitorização em tempo real</CardTitle>
          </CardHeader>
          <CardContent>
            {pontos.length ? (
              <FleetMap pontos={pontos} altura={380} />
            ) : (
              <p className="py-10 text-center text-sm text-muted-foreground">
                Sem paradas com coordenadas para hoje.
              </p>
            )}
          </CardContent>
        </Card>

        <div className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Financeiro do período</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3 text-sm">
              <Linha label="Proventos por parada atendida" valor={euro(proventos)} />
              <Linha label="Custos operacionais do mês" valor={euro(totalCustos)} />
              <Linha
                label="Resultado"
                valor={euro(proventos - totalCustos)}
                destaque={proventos - totalCustos >= 0 ? "success" : "destructive"}
              />
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-base">Alertas de SLA</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              {emAtraso.length === 0 ? (
                <p className="text-sm text-muted-foreground">
                  Nenhuma parada acima de {SLA_PARADA_MIN} minutos de permanência.
                </p>
              ) : (
                emAtraso.map((s) => (
                  <div key={s.id} className="flex items-center justify-between gap-2 text-sm">
                    <span className="truncate">
                      #{s.ordem} {s.cliente}
                    </span>
                    <StatusBadge
                      tone="warning"
                      label={`${minutosEntre(s.iniciada_em, s.concluida_em)} min`}
                    />
                  </div>
                ))
              )}
            </CardContent>
          </Card>
        </div>
      </div>

      <Card className="mt-4">
        <CardHeader>
          <CardTitle className="text-base">Rotas de hoje</CardTitle>
        </CardHeader>
        <CardContent className="space-y-2">
          {rotasFiltradas.length === 0 ? (
            <p className="text-sm text-muted-foreground">
              Ainda não há rotas para hoje.{" "}
              <Link to="/rotas" className="font-semibold text-primary">
                Criar rota
              </Link>
            </p>
          ) : (
            rotasFiltradas.map((r) => {
              const total = lista.filter((s) => s.route_id === r.id).length;
              const feitas = lista.filter(
                (s) => s.route_id === r.id && s.estado === "concluida",
              ).length;
              const e = ROUTE_ESTADOS[r.estado as keyof typeof ROUTE_ESTADOS];
              return (
                <Link
                  key={r.id}
                  to="/rotas/$id"
                  params={{ id: r.id }}
                  className="flex items-center justify-between gap-3 rounded-md border border-border px-3 py-3 transition-colors hover:bg-accent"
                >
                  <span className="min-w-0 truncate text-sm font-semibold">{r.nome}</span>
                  <span className="flex shrink-0 items-center gap-3 text-sm">
                    <span className="numeric-data">
                      {feitas}/{total}
                    </span>
                    <StatusBadge label={e?.label ?? r.estado} tone={e?.tone ?? "muted"} />
                  </span>
                </Link>
              );
            })
          )}
        </CardContent>
      </Card>

      <p className="mt-4 text-xs text-muted-foreground">
        Estados das paradas: {Object.values(STOP_ESTADOS).map((s) => s.label).join(" · ")}
      </p>
      </div>
    </AdminShell>
  );
}

function Kpi({
  icon: Icon,
  label,
  valor,
  tone,
}: {
  icon: React.ComponentType<{ className?: string }>;
  label: string;
  valor: string;
  tone?: "success" | "destructive";
}) {
  return (
    <Card>
      <CardContent className="flex items-center gap-3 py-5">
        <span
          className={
            tone === "success"
              ? "flex size-10 items-center justify-center rounded-md bg-success/12 text-success"
              : tone === "destructive"
                ? "flex size-10 items-center justify-center rounded-md bg-destructive/12 text-destructive"
                : "flex size-10 items-center justify-center rounded-md bg-accent text-accent-foreground"
          }
        >
          <Icon className="size-5" />
        </span>
        <span>
          <span className="block text-2xl numeric-data">{valor}</span>
          <span className="block text-xs text-muted-foreground">{label}</span>
        </span>
      </CardContent>
    </Card>
  );
}

function Linha({
  label,
  valor,
  destaque,
}: {
  label: string;
  valor: string;
  destaque?: "success" | "destructive";
}) {
  return (
    <div className="flex items-center justify-between gap-3">
      <span className="text-muted-foreground">{label}</span>
      <span
        className={
          destaque === "success"
            ? "numeric-data text-success"
            : destaque === "destructive"
              ? "numeric-data text-destructive"
              : "numeric-data"
        }
      >
        {valor}
      </span>
    </div>
  );
}
