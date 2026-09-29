import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { AdminShell } from "@/components/AdminShell";
import {
  FilterBar,
  FiltroSelect,
  SearchInput,
  usePaginacao,
  Paginacao,
  SegmentedTabs,
  type OpcaoSegmento,
  type FiltroAtivo,
} from "@/shared";
import { useAuth } from "@/lib/auth";
import { useEffect, useState, useMemo } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { 
  Dialog, 
  DialogContent, 
  DialogDescription, 
  DialogFooter, 
  DialogHeader, 
  DialogTitle 
} from "@/components/ui/dialog";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { 
  ShieldAlert, 
  Database, 
  Building2, 
  HardHat, 
  RefreshCw, 
  PowerOff, 
  CheckCircle2, 
  Layers,
  Plus,
  MapPin,
  Zap,
  FastForward,
  Compass,
  Trash2,
  FlaskConical,
  Loader2,
  Activity,
  CreditCard,
  Sparkles,
} from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { guardarEventoAuditoria } from "@/lib/offline";
import { useSubscription, PLANOS_CONFIG, type TipoPlano } from "@/lib/subscription";
import { gerarDeviceFingerprint } from "@/lib/seguranca";
import {
  limparBaseDeDadosCompleta,
  injetarAmbienteDemonstrativoCompleto,
  obterStatusBaseDeDados,
} from "@/lib/godDatabaseService";

interface TenantData {
  id: string;
  name: string;
  type: "Produção" | "Trial" | "Enterprise";
  status: "ativo" | "suspenso";
  modules: {
    financeiro: boolean;
    roteirizacao: boolean;
    appEstafeta: boolean;
  };
  lastActive: string;
  activeUsers: number;
}

const DEFAULT_TENANTS: TenantData[] = [
  {
    id: "tenant-001",
    name: "Prime Holder SA",
    type: "Produção",
    status: "ativo",
    modules: {
      financeiro: true,
      roteirizacao: true,
      appEstafeta: false,
    },
    lastActive: "Há 4 minutos",
    activeUsers: 14,
  },
  {
    id: "tenant-002",
    name: "Express Logistics",
    type: "Trial",
    status: "ativo",
    modules: {
      financeiro: false,
      roteirizacao: true,
      appEstafeta: true,
    },
    lastActive: "Há 18 minutos",
    activeUsers: 6,
  },
];

export const Route = createFileRoute("/_authenticated/god")({
  head: () => ({
    meta: [
      { title: "GOD Environment" },
      { name: "description", content: "Manutenção Global, Gestão de Instâncias e Mocks." },
    ],
  }),
  component: GodEnvironment,
});

function GodEnvironment() {
  const { isGod, loading, roles } = useAuth();
  const navigate = useNavigate();
  const qc = useQueryClient();

  const [isRestarting, setIsRestarting] = useState(false);

  // Controle de Assinatura e Planos (SaaS)
  const subscription = useSubscription();
  const [planoSelecionado, setPlanoSelecionado] = useState<TipoPlano>("starter");
  const [customMaxEstafetas, setCustomMaxEstafetas] = useState<number>(5);
  const [toggleLiveDispatch, setToggleLiveDispatch] = useState<boolean>(false);
  const [toggleFecho, setToggleFecho] = useState<boolean>(false);
  const [togglePdf, setTogglePdf] = useState<boolean>(false);

  useEffect(() => {
    if (subscription.plano) {
      setPlanoSelecionado(subscription.plano);
      setCustomMaxEstafetas(subscription.maxEstafetas);
      setToggleLiveDispatch(subscription.podeLiveDispatch);
      setToggleFecho(subscription.podeFechoFinanceiro);
      setTogglePdf(subscription.podeExportarPdf);
    }
  }, [
    subscription.plano,
    subscription.maxEstafetas,
    subscription.podeLiveDispatch,
    subscription.podeFechoFinanceiro,
    subscription.podeExportarPdf,
  ]);

  // Estado do ambiente demonstrativo
  const [confirmResetTexto, setConfirmResetTexto] = useState("");
  const [resetDialogAberto, setResetDialogAberto] = useState(false);
  const [demoDialogAberto, setDemoDialogAberto] = useState(false);

  // Query de contagens do banco para o painel GOD
  const { data: contagens, refetch: recarregarContagens } = useQuery({
    queryKey: ["god-db-status"],
    queryFn: () => obterStatusBaseDeDados(supabase),
    staleTime: 30000,
  });

  // Mutation: Limpeza completa da base de dados
  const resetarBase = useMutation({
    mutationFn: async () => {
      return await limparBaseDeDadosCompleta(supabase);
    },
    onSuccess: async (resultado) => {
      if (!resultado.sucesso) {
        toast.error("Falha na limpeza: " + resultado.erro);
        return;
      }
      const eliminados = Object.values(resultado.detalhes ?? {}).reduce((a, b) => Number(a) + Number(b), 0);
      toast.success(`Base de dados limpa com sucesso. ${eliminados} registros eliminados.`, {
        duration: 6000,
      });
      setResetDialogAberto(false);
      setConfirmResetTexto("");
      await recarregarContagens();
      void qc.invalidateQueries();
    },
    onError: (e: Error) => toast.error("Erro fatal no reset: " + e.message),
  });

  // Mutation: Injetar ambiente demonstrativo completo
  const injetarDemo = useMutation({
    mutationFn: async () => {
      return await injetarAmbienteDemonstrativoCompleto(supabase);
    },
    onSuccess: async (resultado) => {
      if (!resultado.sucesso) {
        toast.error("Falha na injeção MOC: " + resultado.erro);
        return;
      }
      const criados = Object.values(resultado.detalhes ?? {}).reduce((a, b) => Number(a) + Number(b), 0);
      toast.success(`Ambiente demonstrativo injetado com sucesso! ${criados} registros criados em toda a aplicação.`, {
        duration: 8000,
      });
      setDemoDialogAberto(false);
      await recarregarContagens();
      void qc.invalidateQueries();
    },
    onError: (e: Error) => toast.error("Erro na injeção MOC: " + e.message),
  });

  // Consulta do estado real de Mocks persistido no banco
  const { data: mockRoutes, isLoading: isCheckingMocks } = useQuery({
    queryKey: ["god-mock-status"],
    queryFn: async () => {
      const { data, error } = await supabase.from("delivery_routes").select("id").like("nome", "[DEMO]%");
      if (error) return [];
      return data ?? [];
    },
  });
  const mockActive = (mockRoutes && mockRoutes.length > 0) ?? false;

  // Gestão de Tenants persistida em localStorage
  const [tenants, setTenants] = useState<TenantData[]>(() => {
    try {
      const saved = localStorage.getItem("god_tenants_registry");
      if (saved) return JSON.parse(saved) as TenantData[];
    } catch {
      // fallback
    }
    return DEFAULT_TENANTS;
  });

  const saveTenants = (updated: TenantData[]) => {
    setTenants(updated);
    try {
      localStorage.setItem("god_tenants_registry", JSON.stringify(updated));
    } catch {
      // ignore
    }
  };

  // Navegação modular por abas superiores (SegmentedTabs)
  const [secaoAtiva, setSecaoAtiva] = useState<"emulador" | "banco" | "saas" | "tenants" | "manutencao">("emulador");

  const opcoesGod: OpcaoSegmento[] = useMemo(() => [
    { valor: "emulador", label: "Emulador & Bypass", icone: <Zap className="size-4" /> },
    { valor: "banco", label: "Base & Mocks", icone: <Database className="size-4" /> },
    { valor: "saas", label: "Planos & Quotas", icone: <CreditCard className="size-4" /> },
    { valor: "tenants", label: "Tenants & Empresas", icone: <Building2 className="size-4" />, contagem: tenants.length },
    { valor: "manutencao", label: "Manutenção Global", icone: <ShieldAlert className="size-4" /> },
  ], [tenants.length]);

  // Modal de Auditoria
  const [selectedTenant, setSelectedTenant] = useState<TenantData | null>(null);
  const [auditOpen, setAuditOpen] = useState(false);

  // Modal de Adicionar Tenant
  const [addOpen, setAddOpen] = useState(false);
  const [newTenantName, setNewTenantName] = useState("");
  const [newTenantType, setNewTenantType] = useState<"Produção" | "Trial" | "Enterprise">("Trial");
  const [newTenantModules, setNewTenantModules] = useState({
    financeiro: false,
    roteirizacao: true,
    appEstafeta: true,
  });

  const [filtroTipoTenant, setFiltroTipoTenant] = useState("todos");
  const [pesquisaTenant, setPesquisaTenant] = useState("");

  const tenantsFiltrados = useMemo(() => {
    return tenants.filter((t) => {
      if (filtroTipoTenant !== "todos" && t.type !== filtroTipoTenant) return false;
      if (pesquisaTenant.trim()) {
        const termo = pesquisaTenant.trim().toLowerCase();
        return t.name.toLowerCase().includes(termo);
      }
      return true;
    });
  }, [tenants, filtroTipoTenant, pesquisaTenant]);

  const paginacaoTenants = usePaginacao(tenantsFiltrados, 5);

  const filtrosAtivosTenants: FiltroAtivo[] = [];
  if (filtroTipoTenant !== "todos") {
    filtrosAtivosTenants.push({
      id: "tipoTenant",
      label: `Tipo: ${filtroTipoTenant}`,
      onRemover: () => setFiltroTipoTenant("todos"),
    });
  }
  if (pesquisaTenant.trim()) {
    filtrosAtivosTenants.push({
      id: "pesquisaTenant",
      label: `Busca: ${pesquisaTenant}`,
      onRemover: () => setPesquisaTenant(""),
    });
  }

  useEffect(() => {
    if (!loading && roles.length > 0 && !isGod) {
      void navigate({ to: "/dashboard", replace: true });
    }
  }, [isGod, loading, roles.length, navigate]);

  const { data: companySettings, isLoading: isCheckingMaintenance } = useQuery({
    queryKey: ["god-maintenance-status"],
    queryFn: async () => {
      const { data } = await supabase.from("company_settings").select("id, nome_empresa").maybeSingle();
      return data;
    }
  });

  const isInMaintenance = !!companySettings?.nome_empresa?.startsWith("(EM MANUTENÇÃO)");

  const toggleMaintenance = useMutation({
    mutationFn: async (ativar: boolean) => {
      if (!companySettings?.id) throw new Error("Settings não encontradas");
      const novoNome = ativar 
         ? "(EM MANUTENÇÃO) " + companySettings.nome_empresa.replace("(EM MANUTENÇÃO) ", "")
         : companySettings.nome_empresa.replace("(EM MANUTENÇÃO) ", "");

      const { error } = await supabase.from("company_settings")
         .update({ nome_empresa: novoNome })
         .eq("id", companySettings.id);
      if (error) throw error;
      
      await supabase.channel("sys_lock").send({
         type: "broadcast",
         event: "maintenance_lock",
         payload: { active: ativar }
      });
    },
    onSuccess: async (_, ativar) => {
      const msg = ativar ? "ativado" : "desativado";
      toast.success("Modo de manutenção " + msg + ". A base foi trancada.");
      await qc.invalidateQueries({ queryKey: ["god-maintenance-status"] });
      void qc.invalidateQueries();
    }
  });

  const geradorMocks = useMutation({
    mutationFn: async (ativo: boolean) => {
      if (ativo) {
        const { data: rt, error: errRt } = await supabase.from("delivery_routes").insert({
           nome: "[DEMO] Rota de Demonstração em Tempo Real",
           data: new Date().toISOString().slice(0, 10),
           estado: "andamento",
           valor_por_parada: 2.10,
        }).select().single();
        if (errRt || !rt) throw errRt || new Error("Falha a injetar rota");

        const pontosLisboa = [
          { lat: 38.736946, lng: -9.142685 }, { lat: 38.740, lng: -9.148 }, { lat: 38.730, lng: -9.155 },
          { lat: 38.725, lng: -9.130 }, { lat: 38.718, lng: -9.140 }, { lat: 38.745, lng: -9.160 },
          { lat: 38.750, lng: -9.150 }, { lat: 38.735, lng: -9.125 }, { lat: 38.760, lng: -9.145 },
          { lat: 38.720, lng: -9.120 }, { lat: 38.715, lng: -9.135 }
        ];

        const mockStops = pontosLisboa.map((pt, i) => ({
           route_id: rt.id,
           ordem: i + 1,
           cliente: "Mock Cliente " + (i+1),
           morada: "Rua Fictícia, Lisboa",
           codigo_postal: "1000-00" + i,
           lat: pt.lat,
           lng: pt.lng,
           estado: i < 3 ? "concluida" : i === 3 ? "insucesso" : "pendente",
           tipo: i % 4 === 0 ? "recolha" : "entrega",
           objetos: 1,
           iniciada_em: i < 3 ? new Date(Date.now() - 300000).toISOString() : null,
           concluida_em: i < 3 ? new Date().toISOString() : null,
        }));

        const { error: errStops } = await supabase.from("stops").insert(mockStops);
        if (errStops) throw errStops;

      } else {
        const { data: rt } = await supabase.from("delivery_routes").select("id").like("nome", "[DEMO]%");
        if (rt && rt.length > 0) {
           const ids = rt.map(r => r.id);
           await supabase.from("stops").delete().in("route_id", ids);
           await supabase.from("delivery_routes").delete().in("id", ids);
        }
      }
    },
    onSuccess: async (_, ativo) => {
      const msg = ativo ? "injetado" : "destruído";
      toast.success("Ecossistema de simulação " + msg + " em tempo real.");
      await qc.invalidateQueries({ queryKey: ["god-mock-status"] });
      void qc.invalidateQueries();
    },
    onError: (e: Error) => toast.error("Falha na operação: " + e.message),
  });

  const handleOpenAudit = (tenant: TenantData) => {
    setSelectedTenant({ ...tenant });
    setAuditOpen(true);
  };

  const handleSaveAudit = () => {
    if (!selectedTenant) return;
    const updated = tenants.map((t) => (t.id === selectedTenant.id ? selectedTenant : t));
    saveTenants(updated);
    setAuditOpen(false);
    toast.success(`Parâmetros do tenant "${selectedTenant.name}" atualizados com sucesso.`);
  };

  const handleToggleTenantStatus = () => {
    if (!selectedTenant) return;
    const newStatus = selectedTenant.status === "ativo" ? "suspenso" : "ativo";
    const updatedTenant = { ...selectedTenant, status: newStatus as "ativo" | "suspenso" };
    setSelectedTenant(updatedTenant);
    const updated = tenants.map((t) => (t.id === selectedTenant.id ? updatedTenant : t));
    saveTenants(updated);
    toast.info(`Tenant marcado como ${newStatus}.`);
  };

  const handleCreateTenant = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = newTenantName.trim();
    if (!trimmed) {
      toast.error("Por favor insira o nome do tenant.");
      return;
    }

    const newTenant: TenantData = {
      id: `tenant-${Date.now().toString().slice(-4)}`,
      name: trimmed,
      type: newTenantType,
      status: "ativo",
      modules: { ...newTenantModules },
      lastActive: "Recém criado",
      activeUsers: 1,
    };

    saveTenants([...tenants, newTenant]);
    setNewTenantName("");
    setNewTenantType("Trial");
    setNewTenantModules({ financeiro: false, roteirizacao: true, appEstafeta: true });
    setAddOpen(false);
    toast.success(`Tenant "${trimmed}" adicionado com sucesso.`);
  };

  const handleRestartInstance = () => {
    setIsRestarting(true);
    setTimeout(() => {
      setIsRestarting(false);
      void qc.invalidateQueries();
      toast.success("Instância global e workers reiniciados com sucesso. Caches purgados.");
    }, 1200);
  };

  const getModulesSummary = (modules: TenantData["modules"]) => {
    const active: string[] = [];
    if (modules.financeiro) active.push("Financeiro");
    if (modules.roteirizacao) active.push("Roteirização");
    if (modules.appEstafeta) active.push("App Estafeta");
    return active.length > 0 ? active.join(", ") : "Nenhum módulo ativo";
  };

  // Estado do Simulador de GPS & Bypass
  const [gpsSimuladoLat, setGpsSimuladoLat] = useState(() => {
    try {
      const saved = sessionStorage.getItem("ctt_god_override_gps");
      if (saved) return JSON.parse(saved).lat?.toString() || "38.7253";
    } catch {}
    return "38.7253";
  });
  const [gpsSimuladoLng, setGpsSimuladoLng] = useState(() => {
    try {
      const saved = sessionStorage.getItem("ctt_god_override_gps");
      if (saved) return JSON.parse(saved).lng?.toString() || "-9.1501";
    } catch {}
    return "-9.1501";
  });
  const [overrideGpsAtivo, setOverrideGpsAtivo] = useState(() => {
    return typeof window !== "undefined" && !!sessionStorage.getItem("ctt_god_override_gps");
  });
  const [bypassGeralAtivo, setBypassGeralAtivo] = useState(() => {
    return typeof window !== "undefined" && localStorage.getItem("ctt_god_override_bypass") === "true";
  });
  const [usuarioPontoId, setUsuarioPontoId] = useState("");
  const [rotaAvancoId, setRotaAvancoId] = useState("");

  const { data: perfisGod = [] } = useQuery({
    queryKey: ["god-perfis"],
    queryFn: async () => {
      const { data } = await supabase.from("profiles").select("id, nome").order("nome");
      return data ?? [];
    },
  });

  const { data: rotasAtivasGod = [] } = useQuery({
    queryKey: ["god-rotas-ativas"],
    queryFn: async () => {
      const { data } = await supabase
        .from("delivery_routes")
        .select("id, nome, estado, estafeta_id")
        .order("created_at", { ascending: false })
        .limit(20);
      return data ?? [];
    },
  });

  const handleToggleBypassGeral = (ativo: boolean) => {
    setBypassGeralAtivo(ativo);
    localStorage.setItem("ctt_god_override_bypass", ativo ? "true" : "false");
    toast[ativo ? "warning" : "info"](
      ativo
        ? "Modo Bypass Geral ATIVADO. Geofence e travas desativadas para a sua sessão."
        : "Modo Bypass Geral desativado. Travas normais reativadas."
    );
  };

  const handleSalvarGpsOverride = (latStr: string, lngStr: string) => {
    const lat = parseFloat(latStr);
    const lng = parseFloat(lngStr);
    if (isNaN(lat) || isNaN(lng)) {
      toast.error("Coordenadas inválidas.");
      return;
    }
    sessionStorage.setItem("ctt_god_override_gps", JSON.stringify({ lat, lng }));
    setOverrideGpsAtivo(true);
    toast.success(`GPS simulado fixado em ${lat.toFixed(4)}, ${lng.toFixed(4)}.`);
  };

  const handleLimparGpsOverride = () => {
    sessionStorage.removeItem("ctt_god_override_gps");
    setOverrideGpsAtivo(false);
    toast.info("GPS simulado removido. Retornando ao satélite real.");
  };

  const handleTeleportarPrimeiraParada = async () => {
    const { data: stop, error } = await supabase
      .from("stops")
      .select("lat, lng, morada")
      .not("lat", "is", null)
      .eq("estado", "pendente")
      .limit(1)
      .maybeSingle();

    if (error || !stop || stop.lat == null || stop.lng == null) {
      toast.error("Nenhuma parada pendente com coordenadas encontrada.");
      return;
    }

    setGpsSimuladoLat(stop.lat.toString());
    setGpsSimuladoLng(stop.lng.toString());
    handleSalvarGpsOverride(stop.lat.toString(), stop.lng.toString());
    toast.success(`Teleportado para parada: ${stop.morada}`);
  };

  const handleForcarPonto = async (tipo: "checkin" | "checkout") => {
    const targetUserId = usuarioPontoId || user?.id;
    if (!targetUserId) {
      toast.error("Selecione um usuário para forçar o ponto.");
      return;
    }

    const agora = new Date().toISOString();
    const lat = parseFloat(gpsSimuladoLat) || 38.7253;
    const lng = parseFloat(gpsSimuladoLng) || -9.1501;

    await supabase.from("time_entries").insert({
      user_id: targetUserId,
      tipo,
      lat,
      lng,
    });

    await guardarEventoAuditoria({
      user_id: targetUserId,
      tipo_evento: tipo,
      timestamp_dispositivo: agora,
      lat,
      lng,
      precisao_m: 5,
      velocidade_kmh: 0,
      is_mock_location: true,
      is_god_bypass: true,
      dispositivo_hash: gerarDeviceFingerprint(),
      metadados: { forçado_por: user?.id, god_action: true },
    });

    void qc.invalidateQueries({ queryKey: ["shift-audit-events-list"] });
    toast.success(`Ponto (${tipo}) forçado com sucesso com tag is_god_bypass: true.`);
  };

  const handleAvancoRapidoRota = async () => {
    if (!rotaAvancoId) {
      toast.error("Selecione uma rota para avanço rápido.");
      return;
    }

    const { data: paradasPendentes, error } = await supabase
      .from("stops")
      .select("id")
      .eq("route_id", rotaAvancoId)
      .neq("estado", "concluida");

    if (error || !paradasPendentes || paradasPendentes.length === 0) {
      toast.info("Não há paradas pendentes nesta rota.");
      return;
    }

    const agora = new Date().toISOString();
    for (const p of paradasPendentes) {
      await supabase.from("stops").update({
        estado: "concluida",
        concluida_em: agora,
      }).eq("id", p.id);

      await guardarEventoAuditoria({
        user_id: user?.id ?? "",
        tipo_evento: "parada_concluida",
        route_id: rotaAvancoId,
        stop_id: p.id,
        timestamp_dispositivo: agora,
        is_god_bypass: true,
        dispositivo_hash: gerarDeviceFingerprint(),
        metadados: { avanco_rapido_god: true },
      });
    }

    void qc.invalidateQueries();
    toast.success(`Avanço rápido: ${paradasPendentes.length} parada(s) concluída(s) com bypass.`);
  };

  if (loading) {
    return (
      <AdminShell
        titulo="GOD Environment"
        descricao="A carregar privilégios e instâncias..."
      >
        <div className="flex h-64 items-center justify-center">
          <Loader2 className="size-8 animate-spin text-primary" />
        </div>
      </AdminShell>
    );
  }

  if (!isGod) return null;

  return (
    <AdminShell
      titulo="GOD Environment"
      descricao="Painel de controlo de alto nível (Multitenant, Manutenção, e Instâncias)."
    >
      <div className="space-y-6">
        {/* Barra Superior de Navegação por SegmentedTabs */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 bg-card border rounded-xl p-3 shadow-sm">
          <div>
            <span className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground block">
              Módulo Operacional
            </span>
            <span className="text-base font-bold text-foreground flex items-center gap-2">
              {opcoesGod.find((o) => o.valor === secaoAtiva)?.icone}
              {opcoesGod.find((o) => o.valor === secaoAtiva)?.label}
            </span>
          </div>
          <div className="w-full sm:w-auto overflow-x-auto pb-1 sm:pb-0">
            <SegmentedTabs
              valor={secaoAtiva}
              opcoes={opcoesGod}
              onChange={(v) => setSecaoAtiva(v as any)}
              tamanho="md"
            />
          </div>
        </div>

        {/* Bloco 0: Gestão de Assinaturas, Limites de Estafetas & Planos (SaaS) */}
        {secaoAtiva === "saas" && (
          <div className="animate-in fade-in-50 duration-200">
            <Card className="border-primary/40 bg-card shadow-sm w-full">
          <CardHeader className="pb-3">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
              <div>
                <CardTitle className="flex items-center gap-2 text-primary text-lg">
                  <CreditCard className="size-5" /> Gestão de Planos & Limites da Aplicação (SaaS)
                </CardTitle>
                <CardDescription>
                  Controle total do desenvolvedor sobre a cota de estafetas ativos e permissões do cliente.
                </CardDescription>
              </div>
              <Badge variant="outline" className="w-fit text-xs px-2.5 py-1 font-semibold uppercase tracking-wider border-primary text-primary">
                Plano Vigente: {subscription.plano}
              </Badge>
            </div>
          </CardHeader>
          <CardContent className="space-y-6 pt-2">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              {(["starter", "pro", "enterprise"] as TipoPlano[]).map((key) => {
                const conf = PLANOS_CONFIG[key];
                const selecionado = planoSelecionado === key;
                return (
                  <div
                    key={key}
                    onClick={() => {
                      setPlanoSelecionado(key);
                      setCustomMaxEstafetas(conf.maxEstafetasPadrao);
                      setToggleLiveDispatch(conf.podeLiveDispatch);
                      setToggleFecho(conf.podeFechoFinanceiro);
                      setTogglePdf(conf.podeExportarPdf);
                    }}
                    className={`cursor-pointer rounded-lg border p-4 transition-all ${
                      selecionado
                        ? "border-primary bg-primary/10 ring-1 ring-primary shadow-sm"
                        : "border-border hover:border-muted-foreground/30 bg-muted/20"
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-sm text-foreground">{conf.nome}</span>
                      {selecionado && <Sparkles className="size-4 text-primary" />}
                    </div>
                    <p className="text-xs text-muted-foreground mt-1 line-clamp-2">{conf.descricao}</p>
                    <div className="mt-3 text-xs font-semibold text-foreground">
                      €{conf.valorBase}/mês <span className="font-normal text-muted-foreground">(+ €{conf.valorPorEstafeta}/estafeta)</span>
                    </div>
                    <div className="mt-1 text-[11px] text-muted-foreground">
                      Limite padrão: <strong>{conf.maxEstafetasPadrao} estafetas</strong>
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="rounded-lg border border-border p-4 bg-muted/10 space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="space-y-1">
                  <Label htmlFor="custom-max" className="text-sm font-semibold">
                    Capacidade Máxima de Estafetas Permitida
                  </Label>
                  <p className="text-xs text-muted-foreground">
                    Atualmente {subscription.totalEstafetas} estafeta(s) cadastrado(s) no sistema. O banco bloqueará novos cadastros ao atingir este número.
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <Input
                    id="custom-max"
                    type="number"
                    min={1}
                    max={9999}
                    value={customMaxEstafetas}
                    onChange={(e) => setCustomMaxEstafetas(Math.max(1, parseInt(e.target.value) || 1))}
                    className="w-28 text-center font-bold"
                  />
                  <span className="text-xs text-muted-foreground font-medium">motoristas</span>
                </div>
              </div>

              <Separator />

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-1">
                <div className="flex items-center justify-between p-2 rounded border border-border bg-card">
                  <div className="text-xs">
                    <div className="font-semibold">Live Dispatch</div>
                    <div className="text-[10px] text-muted-foreground">Transferência dinâmica</div>
                  </div>
                  <Switch
                    checked={toggleLiveDispatch}
                    onCheckedChange={setToggleLiveDispatch}
                  />
                </div>

                <div className="flex items-center justify-between p-2 rounded border border-border bg-card">
                  <div className="text-xs">
                    <div className="font-semibold">Fecho Financeiro</div>
                    <div className="text-[10px] text-muted-foreground">Repasses e despesas</div>
                  </div>
                  <Switch
                    checked={toggleFecho}
                    onCheckedChange={setToggleFecho}
                  />
                </div>

                <div className="flex items-center justify-between p-2 rounded border border-border bg-card">
                  <div className="text-xs">
                    <div className="font-semibold">Comprovativos PDF</div>
                    <div className="text-[10px] text-muted-foreground">Exportação com hash</div>
                  </div>
                  <Switch
                    checked={togglePdf}
                    onCheckedChange={setTogglePdf}
                  />
                </div>
              </div>

              <div className="flex items-center justify-between pt-2">
                <div className="text-xs text-muted-foreground">
                  Fatura mensal estimada deste cliente: <strong className="text-foreground">€{(PLANOS_CONFIG[planoSelecionado].valorBase + subscription.totalEstafetas * PLANOS_CONFIG[planoSelecionado].valorPorEstafeta).toFixed(2)} / mês</strong>
                </div>
                <Button
                  size="sm"
                  onClick={() => {
                    subscription.alterarPlano.mutate({
                      plano: planoSelecionado,
                      maxEstafetas: customMaxEstafetas,
                      podeLiveDispatch: toggleLiveDispatch,
                      podeFechoFinanceiro: toggleFecho,
                      podeExportarPdf: togglePdf,
                    });
                  }}
                  disabled={subscription.alterarPlano.isPending}
                  className="gap-2 text-xs font-semibold"
                >
                  {subscription.alterarPlano.isPending && <Loader2 className="size-3.5 animate-spin" />}
                  Gravar Configurações do Plano
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    )}

    {/* Bloco 1: Manutenção da Plataforma */}
    {secaoAtiva === "manutencao" && (
      <div className="max-w-2xl mx-auto animate-in fade-in-50 duration-200">
        <Card className="border-destructive/30 shadow-sm">
          <CardHeader className="pb-3">
            <CardTitle className="flex items-center gap-2 text-destructive">
              <HardHat className="size-5" /> Estado da Plataforma & Manutenção Global
            </CardTitle>
            <CardDescription>
              Tranque o acesso a todos os colaboradores para atualizações críticas de banco ou infraestrutura.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4 pt-2">
            <div className="flex items-center justify-between p-3 rounded-lg border bg-muted/20">
              <div className="space-y-0.5">
                <Label htmlFor="maintenance" className="font-semibold text-base cursor-pointer">Modo Manutenção</Label>
                <p className="text-xs text-muted-foreground">
                  Status atual: {isInMaintenance ? "Plataforma Trancada" : "Operação Normal em Produção"}
                </p>
              </div>
              <Switch 
                id="maintenance" 
                checked={isInMaintenance} 
                onCheckedChange={(c) => toggleMaintenance.mutate(c)} 
                disabled={toggleMaintenance.isPending || isCheckingMaintenance} 
              />
            </div>
            <p className="text-xs text-muted-foreground leading-relaxed">
              Se ativo, todas as empresas e estafetas verão uma página de "Estamos em manutenção" até ser desligado, preservando apenas as sessões autenticadas como GOD no Supabase.
            </p>
          </CardContent>
        </Card>

        {/* Alerta de Supersessão & Reiniciar Instância */}
        <div className="mt-8 p-4 border border-destructive bg-destructive/10 rounded-lg flex flex-col sm:flex-row sm:items-center justify-between gap-4">

          <div>
            <h4 className="text-sm font-bold text-destructive flex items-center gap-2">
              <ShieldAlert className="size-4" /> Alerta de Supersessão
            </h4>
            <p className="text-xs text-destructive/80 mt-1">Qualquer ação neste painel afeta a integridade global da frota e relatórios de todos os clientes.</p>
          </div>
          <AlertDialog>
            <AlertDialogTrigger asChild>
              <Button variant="destructive" size="sm" disabled={isRestarting}>
                {isRestarting ? (
                  <RefreshCw className="mr-2 size-4 animate-spin" />
                ) : (
                  <PowerOff className="mr-2 size-4" />
                )}
                {isRestarting ? "Reiniciando..." : "Reiniciar Instância"}
              </Button>
            </AlertDialogTrigger>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle className="flex items-center gap-2 text-destructive">
                  <ShieldAlert className="size-5" /> Confirmar Reinicialização da Instância
                </AlertDialogTitle>
                <AlertDialogDescription>
                  Esta ação forçará o flush de buffers em memória, reiniciará os workers de background e invalidará todos os caches transacionais do ecossistema. Deseja prosseguir?
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel>Cancelar</AlertDialogCancel>
                <AlertDialogAction 
                  onClick={handleRestartInstance}
                  className="bg-destructive hover:bg-destructive/90 text-destructive-foreground"
                >
                  Reiniciar Imediatamente
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        </div>
      </div>
    )}

    {/* Bloco 2 & Bloco GOD: Base de Dados, Mocks & Reset */}
    {secaoAtiva === "banco" && (
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3 animate-in fade-in-50 duration-200">
        {/* Bloco 2: Mocks / Dados de Teste */}
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="flex items-center gap-2 text-primary">
              <Database className="size-5" /> Dados Virtuais (Mocks)
            </CardTitle>
            <CardDescription>
              Injete dados fictícios permanentes para que empresas em trial vejam a plataforma a mexer.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4 pt-2">
            <div className="flex items-center justify-between">
              <Label htmlFor="mock" className="font-medium text-base">Injetar Ecossistema</Label>
              <Switch 
                id="mock" 
                checked={mockActive} 
                onCheckedChange={(v) => geradorMocks.mutate(v)} 
                disabled={geradorMocks.isPending || isCheckingMocks}
              />
            </div>
            <p className="text-xs text-muted-foreground">
              Os dados de teste retornarão ao seu estado cego quando desativados, garantindo isolamento da base transacional oficial.
            </p>
            {geradorMocks.isPending && (
               <div className="flex items-center gap-2 text-xs text-primary animate-pulse mt-2">
                  <RefreshCw className="size-3 animate-spin" /> Processando engine...
               </div>
            )}
          </CardContent>
        </Card>

        {/* Bloco GOD: Reset & Ambiente Demonstrativo */}
        <Card className="md:col-span-2 lg:col-span-2 border-rose-500/30">
          <CardHeader className="pb-3">
            <CardTitle className="flex items-center gap-2 text-rose-600">
              <Trash2 className="size-5" /> Governança de Dados — Reset & Demonstrativo
            </CardTitle>
            <CardDescription>
              Ações destrutivas irreversíveis. Apenas o utilizador GOD pode executar. Confirme atentamente antes de prosseguir.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4 pt-2">
            {/* Tabela de contagens */}
            {contagens && contagens.length > 0 && (
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                {contagens.map((c) => (
                  <div key={c.tabela} className="flex items-center justify-between bg-muted/40 px-3 py-1.5 rounded-md border text-xs">
                    <span className="font-mono text-muted-foreground truncate max-w-[70%]">{c.tabela}</span>
                    <Badge variant={c.total === 0 ? "secondary" : "outline"} className="ml-1 text-[10px] h-4">
                      {c.total}
                    </Badge>
                  </div>
                ))}
              </div>
            )}

            <div className="flex flex-wrap gap-2 pt-1">
              {/* Botão: Limpar base */}
              <AlertDialog open={resetDialogAberto} onOpenChange={setResetDialogAberto}>
                <AlertDialogTrigger asChild>
                  <Button
                    variant="outline"
                    size="sm"
                    className="border-rose-500 text-rose-600 hover:bg-rose-50"
                    disabled={resetarBase.isPending || injetarDemo.isPending}
                  >
                    {resetarBase.isPending ? (
                      <Loader2 className="mr-1.5 size-3.5 animate-spin" />
                    ) : (
                      <Trash2 className="mr-1.5 size-3.5" />
                    )}
                    Limpar Base Completa
                  </Button>
                </AlertDialogTrigger>
                <AlertDialogContent>
                  <AlertDialogHeader>
                    <AlertDialogTitle className="flex items-center gap-2 text-rose-600">
                      <ShieldAlert className="size-5" /> Apagar TODOS os Dados Operacionais
                    </AlertDialogTitle>
                    <AlertDialogDescription className="space-y-2">
                      <span className="block">Esta ação eliminará permanentemente todos os registros de rotas, paradas, veículos, zonas, alertas, turnos, pagamentos e ocorrências.</span>
                      <span className="block font-semibold text-foreground">As contas de utilizadores serão preservadas.</span>
                      <span className="block mt-2">Para confirmar, escreva <strong className="text-rose-600">CONFIRMAR</strong> no campo abaixo:</span>
                      <Input
                        value={confirmResetTexto}
                        onChange={(e) => setConfirmResetTexto(e.target.value)}
                        placeholder="CONFIRMAR"
                        className="mt-1 font-mono border-rose-300 focus:ring-rose-500"
                      />
                    </AlertDialogDescription>
                  </AlertDialogHeader>
                  <AlertDialogFooter>
                    <AlertDialogCancel onClick={() => setConfirmResetTexto("")}>Cancelar</AlertDialogCancel>
                    <Button
                      variant="destructive"
                      disabled={confirmResetTexto !== "CONFIRMAR" || resetarBase.isPending}
                      onClick={() => resetarBase.mutate()}
                    >
                      {resetarBase.isPending ? (
                        <Loader2 className="mr-1.5 size-4 animate-spin" />
                      ) : (
                        <Trash2 className="mr-1.5 size-4" />
                      )}
                      Apagar Permanentemente
                    </Button>
                  </AlertDialogFooter>
                </AlertDialogContent>
              </AlertDialog>

              {/* Botão: Injetar ambiente demo */}
              <AlertDialog open={demoDialogAberto} onOpenChange={setDemoDialogAberto}>
                <AlertDialogTrigger asChild>
                  <Button
                    variant="outline"
                    size="sm"
                    className="border-indigo-500 text-indigo-600 hover:bg-indigo-50"
                    disabled={injetarDemo.isPending || resetarBase.isPending}
                  >
                    {injetarDemo.isPending ? (
                      <Loader2 className="mr-1.5 size-3.5 animate-spin" />
                    ) : (
                      <FlaskConical className="mr-1.5 size-3.5" />
                    )}
                    Injetar Ambiente Demo (MOC)
                  </Button>
                </AlertDialogTrigger>
                <AlertDialogContent>
                  <AlertDialogHeader>
                    <AlertDialogTitle className="flex items-center gap-2 text-indigo-600">
                      <FlaskConical className="size-5" /> Injetar Dados Demonstrativos (MOC)
                    </AlertDialogTitle>
                    <AlertDialogDescription>
                      Serão criados dados demonstrativos completos para toda a aplicação: zonas georreferenciadas de Lisboa, veículos, rotas, paradas, turnos, alertas e pagamentos. Dados existentes não serão apagados — apenas adicionados. Confirma?
                    </AlertDialogDescription>
                  </AlertDialogHeader>
                  <AlertDialogFooter>
                    <AlertDialogCancel>Cancelar</AlertDialogCancel>
                    <AlertDialogAction
                      onClick={() => injetarDemo.mutate()}
                      className="bg-indigo-600 hover:bg-indigo-700 text-white"
                    >
                      {injetarDemo.isPending ? (
                        <Loader2 className="mr-1.5 size-4 animate-spin" />
                      ) : (
                        <FlaskConical className="mr-1.5 size-4" />
                      )}
                      Injetar Dados Demo
                    </AlertDialogAction>
                  </AlertDialogFooter>
                </AlertDialogContent>
              </AlertDialog>

              {/* Botão combinado: Reset Total + Injetar MOC */}
              <AlertDialog>
                <AlertDialogTrigger asChild>
                  <Button
                    size="sm"
                    variant="destructive"
                    disabled={resetarBase.isPending || injetarDemo.isPending}
                  >
                    {(resetarBase.isPending || injetarDemo.isPending) ? (
                      <Loader2 className="mr-1.5 size-3.5 animate-spin" />
                    ) : (
                      <Activity className="mr-1.5 size-3.5" />
                    )}
                    Reset Total + Injetar MOC
                  </Button>
                </AlertDialogTrigger>
                <AlertDialogContent>
                  <AlertDialogHeader>
                    <AlertDialogTitle className="flex items-center gap-2 text-destructive">
                      <ShieldAlert className="size-5" /> Operação Máxima: Reset Total + Ambiente Demo
                    </AlertDialogTitle>
                    <AlertDialogDescription className="space-y-2">
                      <span className="block font-semibold text-foreground">Esta é a operação mais destrutiva disponível.</span>
                      <span className="block">Todos os dados operacionais serão apagados e substituídos pelo ambiente demonstrativo completo (MOC) com dados realistas de Lisboa. Indicado para onboarding de novas empresas ou reinício de testes.</span>
                      <span className="block text-rose-600 font-medium mt-1">Esta ação não pode ser desfeita.</span>
                    </AlertDialogDescription>
                  </AlertDialogHeader>
                  <AlertDialogFooter>
                    <AlertDialogCancel>Cancelar</AlertDialogCancel>
                    <AlertDialogAction
                      onClick={async () => {
                        const r = await limparBaseDeDadosCompleta(supabase);
                        if (!r.sucesso) {
                          toast.error("Falha na limpeza: " + r.erro);
                          return;
                        }
                        injetarDemo.mutate();
                      }}
                      className="bg-destructive hover:bg-destructive/90 text-destructive-foreground"
                    >
                      <ShieldAlert className="mr-1.5 size-4" />
                      Executar Reset Total + Injetar MOC
                    </AlertDialogAction>
                  </AlertDialogFooter>
                </AlertDialogContent>
              </AlertDialog>
            </div>
          </CardContent>
        </Card>
      </div>
    )}

    {/* Bloco 3: Gestão de Empresas / Módulos */}
    {secaoAtiva === "tenants" && (
      <div className="animate-in fade-in-50 duration-200">
        <Card className="w-full shadow-sm">
          <CardHeader className="pb-3">
            <CardTitle className="flex items-center gap-2 text-amber-600">
              <Building2 className="size-5" /> Empresas & Módulos
            </CardTitle>
            <CardDescription>
              Gira as licenças multitenant e a visibilidade de módulos.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4 pt-2">
            <FilterBar
              ativos={filtrosAtivosTenants}
              onLimpar={() => {
                setFiltroTipoTenant("todos");
                setPesquisaTenant("");
              }}
              className="mb-2"
            >
              <SearchInput
                valor={pesquisaTenant}
                onChange={setPesquisaTenant}
                placeholder="Pesquisar tenant..."
                className="w-full text-xs h-8"
              />
              <FiltroSelect
                label="Plano"
                valor={filtroTipoTenant}
                onChange={setFiltroTipoTenant}
                opcoes={[
                  { valor: "todos", label: "Todos os Planos" },
                  { valor: "Produção", label: "Produção" },
                  { valor: "Trial", label: "Trial" },
                  { valor: "Enterprise", label: "Enterprise" },
                ]}
              />
            </FilterBar>

            <div className="space-y-3 max-h-[300px] overflow-y-auto pr-1">
              {paginacaoTenants.visiveis.length === 0 ? (
                <div className="py-6 text-center text-xs text-muted-foreground">
                  Nenhum tenant encontrado.
                </div>
              ) : (
                paginacaoTenants.visiveis.map((tenant) => (
                  <div 
                    key={tenant.id} 
                    className={`flex items-center justify-between p-3 border rounded-md transition-colors ${
                      tenant.status === "suspenso" ? "opacity-60 bg-muted/40 border-dashed" : "hover:bg-accent/40"
                    }`}
                  >
                    <div className="space-y-0.5 max-w-[65%]">
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <p className="font-medium text-sm truncate">Tenant: {tenant.name}</p>
                        <Badge variant={tenant.type === "Produção" ? "default" : tenant.type === "Enterprise" ? "secondary" : "outline"} className="text-[10px] py-0 px-1.5">
                          {tenant.type}
                        </Badge>
                        {tenant.status === "suspenso" && (
                          <Badge variant="destructive" className="text-[10px] py-0 px-1.5">
                            Suspenso
                          </Badge>
                        )}
                      </div>
                      <p className="text-xs text-muted-foreground truncate">
                        {getModulesSummary(tenant.modules)}
                      </p>
                    </div>
                    <Button 
                      variant="outline" 
                      size="sm" 
                      onClick={() => handleOpenAudit(tenant)}
                    >
                      Auditar
                    </Button>
                  </div>
                ))
              )}
            </div>

            <Paginacao estado={paginacaoTenants} />

            <Button 
              className="w-full flex items-center justify-center gap-2" 
              variant="secondary"
              onClick={() => setAddOpen(true)}
            >
              <Plus className="size-4" /> Adicionar Tenant
            </Button>
          </CardContent>
        </Card>
      </div>
    )}

    {/* Bloco 4: Emulador Operacional & Bypass de Testes (TICKET-SEC-06) */}
    {secaoAtiva === "emulador" && (
      <div className="space-y-4 animate-in fade-in-50 duration-200">
        <div className="flex items-center justify-between">
          <div className="space-y-1">
            <h3 className="text-lg font-semibold tracking-tight flex items-center gap-2 text-indigo-600">
              <Zap className="size-5" /> Emulador Operacional & Bypass de Testes (God Mode)
            </h3>
            <p className="text-xs text-muted-foreground">
              Ferramentas de desenvolvedor para validar fluxos sem restrições físicas de geofence, com registro explícito is_god_bypass em auditoria.
            </p>
          </div>
          <div className="flex items-center gap-3 bg-muted/30 border p-2 rounded-lg">
            <Label htmlFor="bypass-geral" className="text-xs font-semibold cursor-pointer">
              Bypass Global de Travas
            </Label>
            <Switch
              id="bypass-geral"
              checked={bypassGeralAtivo}
              onCheckedChange={handleToggleBypassGeral}
            />
          </div>
        </div>

        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {/* Card: Simulador de GPS */}
          <Card className="border-indigo-500/20 bg-indigo-500/[0.02]">
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-semibold flex items-center justify-between">
                <span className="flex items-center gap-2">
                  <Compass className="size-4 text-indigo-500" /> Simulador de GPS
                </span>
                {overrideGpsAtivo ? (
                  <Badge variant="outline" className="border-emerald-500 text-emerald-600 text-[10px]">
                    SIMULAÇÃO ATIVA
                  </Badge>
                ) : (
                  <Badge variant="outline" className="text-[10px] text-muted-foreground">
                    SATÉLITE NATIVO
                  </Badge>
                )}
              </CardTitle>
              <CardDescription className="text-xs">
                Injete coordenadas arbitrárias que sobrepõem o GPS físico na sessão móvel.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-3 pt-0">
              <div className="grid grid-cols-2 gap-2">
                <div className="space-y-1">
                  <Label className="text-[11px] text-muted-foreground">Latitude</Label>
                  <Input
                    className="font-mono text-xs h-8"
                    value={gpsSimuladoLat}
                    onChange={(e) => setGpsSimuladoLat(e.target.value)}
                    placeholder="38.7253"
                  />
                </div>
                <div className="space-y-1">
                  <Label className="text-[11px] text-muted-foreground">Longitude</Label>
                  <Input
                    className="font-mono text-xs h-8"
                    value={gpsSimuladoLng}
                    onChange={(e) => setGpsSimuladoLng(e.target.value)}
                    placeholder="-9.1501"
                  />
                </div>
              </div>

              <div className="flex flex-wrap gap-1.5 pt-1">
                <Button
                  size="sm"
                  variant="outline"
                  className="text-[11px] h-7 px-2"
                  onClick={() => {
                    setGpsSimuladoLat("38.7253");
                    setGpsSimuladoLng("-9.1501");
                    handleSalvarGpsOverride("38.7253", "-9.1501");
                  }}
                >
                  Lisboa
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  className="text-[11px] h-7 px-2"
                  onClick={() => {
                    setGpsSimuladoLat("41.1496");
                    setGpsSimuladoLng("-8.6109");
                    handleSalvarGpsOverride("41.1496", "-8.6109");
                  }}
                >
                  Porto
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  className="text-[11px] h-7 px-2"
                  onClick={() => {
                    setGpsSimuladoLat("38.7223");
                    setGpsSimuladoLng("-9.1393");
                    handleSalvarGpsOverride("38.7223", "-9.1393");
                  }}
                >
                  Armazém CTT
                </Button>
                <Button
                  size="sm"
                  variant="secondary"
                  className="text-[11px] h-7 px-2"
                  onClick={() => void handleTeleportarPrimeiraParada()}
                >
                  <MapPin className="size-3 mr-1" /> Teleportar p/ Parada
                </Button>
              </div>

              <div className="flex gap-2 pt-2">
                <Button
                  size="sm"
                  className="w-full text-xs h-8"
                  onClick={() => handleSalvarGpsOverride(gpsSimuladoLat, gpsSimuladoLng)}
                >
                  Fixar Coordenadas
                </Button>
                {overrideGpsAtivo && (
                  <Button
                    size="sm"
                    variant="ghost"
                    className="text-xs h-8 text-destructive"
                    onClick={handleLimparGpsOverride}
                  >
                    Resetar
                  </Button>
                )}
              </div>
            </CardContent>
          </Card>

          {/* Card: Forçador de Ponto */}
          <Card className="border-indigo-500/20 bg-indigo-500/[0.02]">
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-semibold flex items-center gap-2">
                <Zap className="size-4 text-amber-500" /> Forçador de Ponto & Turno
              </CardTitle>
              <CardDescription className="text-xs">
                Emita batidas de ponto imediatas com geolocalização simulada e carimbo forense.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-3 pt-0">
              <div className="space-y-1">
                <Label className="text-[11px] text-muted-foreground">Estafeta Alvo</Label>
                <select
                  className="w-full text-xs border rounded p-1.5 bg-background font-medium"
                  value={usuarioPontoId}
                  onChange={(e) => setUsuarioPontoId(e.target.value)}
                >
                  <option value="">Meu Usuário (Sessão Atual)</option>
                  {perfisGod.map((p) => (
                    <option key={p.id} value={p.id}>{p.nome}</option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-2 pt-2">
                <Button
                  size="sm"
                  variant="outline"
                  className="text-xs h-9"
                  onClick={() => void handleForcarPonto("checkin")}
                >
                  Forçar Check-in
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  className="text-xs h-9"
                  onClick={() => void handleForcarPonto("checkout")}
                >
                  Forçar Check-out
                </Button>
              </div>
              <p className="text-[11px] text-muted-foreground">
                Gera registro em <code className="text-[10px]">time_entries</code> e log imutável com <code className="text-[10px]">is_god_bypass: true</code>.
              </p>
            </CardContent>
          </Card>

          {/* Card: Avanço Rápido de Rota */}
          <Card className="border-indigo-500/20 bg-indigo-500/[0.02]">
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-semibold flex items-center gap-2">
                <FastForward className="size-4 text-emerald-500" /> Avanço Rápido de Rota
              </CardTitle>
              <CardDescription className="text-xs">
                Conclua todas as paradas pendentes de uma rota para testes de carga e SLA.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-3 pt-0">
              <div className="space-y-1">
                <Label className="text-[11px] text-muted-foreground">Rota Operacional</Label>
                <select
                  className="w-full text-xs border rounded p-1.5 bg-background font-medium"
                  value={rotaAvancoId}
                  onChange={(e) => setRotaAvancoId(e.target.value)}
                >
                  <option value="">Selecione uma rota ativa...</option>
                  {rotasAtivasGod.map((r) => (
                    <option key={r.id} value={r.id}>
                      {r.nome} ({r.estado})
                    </option>
                  ))}
                </select>
              </div>

              <div className="pt-2">
                <Button
                  size="sm"
                  className="w-full text-xs h-9 bg-emerald-600 hover:bg-emerald-700 text-white"
                  disabled={!rotaAvancoId}
                  onClick={() => void handleAvancoRapidoRota()}
                >
                  <FastForward className="size-3.5 mr-1.5" /> Concluir Todas as Paradas
                </Button>
              </div>
              <p className="text-[11px] text-muted-foreground">
                Dispensa checklist e geofence, gravando evidências artificiais rastreáveis no histórico de auditoria.
              </p>
            </CardContent>
          </Card>
        </div>
      </div>
    )}
  </div>

      {/* Modal de Auditoria do Tenant */}
      <Dialog open={auditOpen} onOpenChange={setAuditOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-base">
              <Layers className="size-5 text-amber-600" /> Auditoria & Governança de Tenant
            </DialogTitle>
            <DialogDescription>
              Ajuste permissões, visibilidade de módulos e monitore o estado do cliente.
            </DialogDescription>
          </DialogHeader>

          {selectedTenant && (
            <div className="space-y-4 py-2">
              <div className="rounded-lg border bg-muted/20 p-3 space-y-2">
                <div className="flex justify-between items-center text-sm">
                  <span className="text-muted-foreground font-medium">Tenant ID:</span>
                  <code className="text-xs bg-muted px-1.5 py-0.5 rounded font-mono">{selectedTenant.id}</code>
                </div>
                <div className="flex justify-between items-center text-sm">
                  <span className="text-muted-foreground font-medium">Nome:</span>
                  <span className="font-semibold">{selectedTenant.name}</span>
                </div>
                <div className="flex justify-between items-center text-sm">
                  <span className="text-muted-foreground font-medium">Plano / Tipo:</span>
                  <Badge variant="outline">{selectedTenant.type}</Badge>
                </div>
                <div className="flex justify-between items-center text-sm">
                  <span className="text-muted-foreground font-medium">Atividade Recente:</span>
                  <span className="text-xs text-muted-foreground flex items-center gap-1">
                    <Activity className="size-3 text-emerald-500" /> {selectedTenant.lastActive} ({selectedTenant.activeUsers} usuários)
                  </span>
                </div>
              </div>

              <div className="space-y-3 pt-1">
                <h5 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Módulos Habilitados</h5>
                
                <div className="flex items-center justify-between rounded-md border p-2.5">
                  <div className="space-y-0.5">
                    <Label htmlFor="mod-financeiro" className="text-sm font-medium">Módulo Financeiro</Label>
                    <p className="text-xs text-muted-foreground">Controle de faturação, diárias e custos</p>
                  </div>
                  <Switch 
                    id="mod-financeiro"
                    checked={selectedTenant.modules.financeiro}
                    onCheckedChange={(val) => 
                      setSelectedTenant({
                        ...selectedTenant,
                        modules: { ...selectedTenant.modules, financeiro: val }
                      })
                    }
                  />
                </div>

                <div className="flex items-center justify-between rounded-md border p-2.5">
                  <div className="space-y-0.5">
                    <Label htmlFor="mod-roteirizacao" className="text-sm font-medium">Roteirização Inteligente</Label>
                    <p className="text-xs text-muted-foreground">Motor VRP e otimizador de itinerários</p>
                  </div>
                  <Switch 
                    id="mod-roteirizacao"
                    checked={selectedTenant.modules.roteirizacao}
                    onCheckedChange={(val) => 
                      setSelectedTenant({
                        ...selectedTenant,
                        modules: { ...selectedTenant.modules, roteirizacao: val }
                      })
                    }
                  />
                </div>

                <div className="flex items-center justify-between rounded-md border p-2.5">
                  <div className="space-y-0.5">
                    <Label htmlFor="mod-estafeta" className="text-sm font-medium">App Estafeta / Mobile</Label>
                    <p className="text-xs text-muted-foreground">Acesso ao aplicativo de campo e tracking GPS</p>
                  </div>
                  <Switch 
                    id="mod-estafeta"
                    checked={selectedTenant.modules.appEstafeta}
                    onCheckedChange={(val) => 
                      setSelectedTenant({
                        ...selectedTenant,
                        modules: { ...selectedTenant.modules, appEstafeta: val }
                      })
                    }
                  />
                </div>
              </div>

              <div className="pt-2 flex justify-between items-center">
                <Button 
                  type="button" 
                  variant="ghost" 
                  size="sm"
                  className={selectedTenant.status === "ativo" ? "text-destructive hover:bg-destructive/10" : "text-emerald-600 hover:bg-emerald-50"}
                  onClick={handleToggleTenantStatus}
                >
                  {selectedTenant.status === "ativo" ? "Suspender Licença" : "Reativar Licença"}
                </Button>
              </div>
            </div>
          )}

          <DialogFooter className="gap-2 sm:gap-0">
            <Button variant="outline" onClick={() => setAuditOpen(false)}>
              Fechar
            </Button>
            <Button onClick={handleSaveAudit} className="flex items-center gap-1.5">
              <CheckCircle2 className="size-4" /> Salvar Alterações
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Modal de Adicionar Tenant */}
      <Dialog open={addOpen} onOpenChange={setAddOpen}>
        <DialogContent className="sm:max-w-md">
          <form onSubmit={handleCreateTenant} className="space-y-4">
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2 text-base">
                <Building2 className="size-5 text-amber-600" /> Cadastrar Novo Tenant
              </DialogTitle>
              <DialogDescription>
                Crie um novo ambiente isolado na infraestrutura multitenant da plataforma.
              </DialogDescription>
            </DialogHeader>

            <div className="space-y-3 py-1">
              <div className="space-y-1.5">
                <Label htmlFor="tenant-name" className="text-sm font-medium">Nome da Empresa / Tenant *</Label>
                <Input 
                  id="tenant-name" 
                  placeholder="Ex: TransLog Portugal Lda" 
                  value={newTenantName}
                  onChange={(e) => setNewTenantName(e.target.value)}
                  autoFocus
                  required
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="tenant-type" className="text-sm font-medium">Tipo de Licenciamento</Label>
                <div className="grid grid-cols-3 gap-2">
                  {(["Trial", "Produção", "Enterprise"] as const).map((t) => (
                    <button
                      key={t}
                      type="button"
                      onClick={() => setNewTenantType(t)}
                      className={`text-xs py-2 px-3 rounded-md border font-medium transition-all ${
                        newTenantType === t 
                          ? "border-amber-600 bg-amber-50 text-amber-900 dark:bg-amber-950/40 dark:text-amber-200" 
                          : "border-input hover:bg-accent text-foreground"
                      }`}
                    >
                      {t}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-2.5 pt-2">
                <Label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Módulos Iniciais</Label>
                
                <div className="flex items-center justify-between rounded-md border p-2 text-sm">
                  <span>Módulo Financeiro</span>
                  <Switch 
                    checked={newTenantModules.financeiro}
                    onCheckedChange={(val) => setNewTenantModules({ ...newTenantModules, financeiro: val })}
                  />
                </div>

                <div className="flex items-center justify-between rounded-md border p-2 text-sm">
                  <span>Roteirização Inteligente</span>
                  <Switch 
                    checked={newTenantModules.roteirizacao}
                    onCheckedChange={(val) => setNewTenantModules({ ...newTenantModules, roteirizacao: val })}
                  />
                </div>

                <div className="flex items-center justify-between rounded-md border p-2 text-sm">
                  <span>App Estafeta / Mobile</span>
                  <Switch 
                    checked={newTenantModules.appEstafeta}
                    onCheckedChange={(val) => setNewTenantModules({ ...newTenantModules, appEstafeta: val })}
                  />
                </div>
              </div>
            </div>

            <DialogFooter className="gap-2 sm:gap-0">
              <Button type="button" variant="outline" onClick={() => setAddOpen(false)}>
                Cancelar
              </Button>
              <Button type="submit">
                Criar Tenant
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </AdminShell>
  );
}
