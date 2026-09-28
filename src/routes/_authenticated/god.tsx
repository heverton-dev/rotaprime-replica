import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { AdminShell } from "@/components/AdminShell";
import { useAuth } from "@/lib/auth";
import { useEffect, useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { ShieldAlert, Database, Building2, HardHat, RefreshCw, PowerOff } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

export const Route = createFileRoute("/_authenticated/god")({
  head: () => ({
    meta: [
      { title: "GOD Environment — Prime Router" },
      { name: "description", content: "Manutenção Global, Gestão de Instâncias e Mocks." },
    ],
  }),
  component: GodEnvironment,
});

function GodEnvironment() {
  const { isGod } = useAuth();
  const navigate = useNavigate();
  const qc = useQueryClient();

  const [mockActive, setMockActive] = useState(false);

  useEffect(() => {
    if (!isGod) {
      void navigate({ to: "/dashboard", replace: true });
    }
  }, [isGod, navigate]);

  const { data: companySettings } = useQuery({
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
    onSuccess: (_, ativar) => {
      const msg = ativar ? "ativado" : "desativado";
      toast.success("Modo de manutenção " + msg + ". A base foi trancada.");
      void qc.invalidateQueries();
    }
  });

  const geradorMocks = useMutation({
    mutationFn: async (ativo: boolean) => {
      if (ativo) {
        const { data: rt, error: errRt } = await supabase.from("delivery_routes").insert({
           nome: "[DEMO] Rota de Demonstração em Tempo Real",
           data: new Date().toISOString().split("T")[0],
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
    onSuccess: (_, ativo) => {
      setMockActive(ativo);
      const msg = ativo ? "injetado" : "destruído";
      toast.success("Ecossistema de simulação " + msg + " em tempo real.");
      void qc.invalidateQueries();
    },
    onError: (e: Error) => toast.error("Falha na operação: " + e.message),
  });

  if (!isGod) return null;

  return (
    <AdminShell
      titulo="GOD Environment"
      descricao="Painel de controlo de alto nível (Multitenant, Manutenção, e Instâncias)."
    >
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {/* Bloco 1: Manutenção da Plataforma */}
        <Card className="border-destructive/30">
          <CardHeader className="pb-3">
            <CardTitle className="flex items-center gap-2 text-destructive">
              <HardHat className="size-5" /> Estado da Plataforma
            </CardTitle>
            <CardDescription>
              Tranque o acesso a todos os colaboradores para atualizações críticas.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4 pt-2">
            <div className="flex items-center justify-between">
              <Label htmlFor="maintenance" className="font-medium text-base">Modo Manutenção</Label>
              <Switch 
                id="maintenance" 
                checked={isInMaintenance} 
                onCheckedChange={(c) => toggleMaintenance.mutate(c)} 
                disabled={toggleMaintenance.isPending} 
              />
            </div>
            <p className="text-xs text-muted-foreground">
              Se ativo, todas as empresas e estafetas verão uma página de "Estamos em manutenção" até ser desligado, preservando apenas as sessões GOD.
            </p>
          </CardContent>
        </Card>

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
                 disabled={geradorMocks.isPending}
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

        {/* Bloco 3: Gestão de Empresas / Módulos */}
        <Card className="md:col-span-2 lg:col-span-1">
          <CardHeader className="pb-3">
            <CardTitle className="flex items-center gap-2 text-amber-600">
              <Building2 className="size-5" /> Empresas & Módulos
            </CardTitle>
            <CardDescription>
              Gira as licenças multitenant e a visibilidade de módulos.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4 pt-2">
            <div className="space-y-3">
               <div className="flex items-center justify-between p-3 border rounded-md">
                 <div>
                    <p className="font-medium text-sm">Tenant: Prime Holder SA</p>
                    <p className="text-xs text-muted-foreground">Módulo Financeiro Ativo</p>
                 </div>
                 <Button variant="outline" size="sm">Auditar</Button>
               </div>
               <div className="flex items-center justify-between p-3 border rounded-md bg-muted/30">
                 <div>
                    <p className="font-medium text-sm">Tenant: Express Logistics (Trial)</p>
                    <p className="text-xs text-muted-foreground">App Estafeta, Roteirização</p>
                 </div>
                 <Button variant="outline" size="sm">Auditar</Button>
               </div>
            </div>
            <Button className="w-full" variant="secondary">Adicionar Tenant</Button>
          </CardContent>
        </Card>
      </div>
      
      <div className="mt-8 p-4 border border-destructive bg-destructive/10 rounded-lg flex items-center justify-between">
         <div>
            <h4 className="text-sm font-bold text-destructive flex items-center gap-2">
               <ShieldAlert className="size-4" /> Alerta de Supersessão
            </h4>
            <p className="text-xs text-destructive/80 mt-1">Qualquer ação neste painel afeta a integridade global da frota e relatórios de todos os clientes.</p>
         </div>
         <Button variant="destructive" size="sm">
            <PowerOff className="mr-2 size-4" /> Reiniciar Instância
         </Button>
      </div>
    </AdminShell>
  );
}
