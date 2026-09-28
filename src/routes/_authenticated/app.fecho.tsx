import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { MobileShell } from "@/components/MobileShell";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { toast } from "sonner";
import { CheckCircle2 } from "lucide-react";
import { useAuth } from "@/lib/auth";
import { useGeolocalizacao } from "@/lib/useGeolocalizacao";
import { guardarEventoAuditoria } from "@/lib/offline";
import { gerarDeviceFingerprint, verificarDesvioRelogio } from "@/lib/seguranca";

export const Route = createFileRoute("/_authenticated/app/fecho")({
  head: () => ({
    meta: [{ title: "Fecho Cego — Prime Router" }],
  }),
  component: FechoCego,
});

function FechoCego() {
  const { user, isGod } = useAuth();
  const nav = useNavigate();
  const { posicao, telemetria } = useGeolocalizacao();
  const [declarado, setDeclarado] = useState("");
  const [passo, setPasso] = useState<"form" | "sucesso">("form");

  // Busca a rota do dia (em andamento) do estafeta e quantas paradas entregou.
  const rotaAtual = useQuery({
    queryKey: ["app-rota-fecho", user?.id],
    enabled: !!user?.id,
    queryFn: async () => {
      const hoje = new Date().toISOString().slice(0, 10);
      const { data: route, error } = await supabase
        .from("delivery_routes")
        .select("id, nome")
        .eq("estafeta_id", user!.id)
        .eq("data", hoje)
        .in("estado", ["planeada", "em_distribuicao", "concluida"])
        .maybeSingle();

      if (error) throw error;
      if (!route) return null;

      // Conta quantas foram sucesso
      const { count, error: cErr } = await supabase
        .from("stops")
        .select("*", { count: "exact", head: true })
        .eq("route_id", route.id)
        .eq("estado", "entregue");

      if (cErr) throw cErr;
      return { id: route.id, entregues: count ?? 0 };
    },
  });

  function validar() {
    if (rotaAtual.isPending) return;
    if (!rotaAtual.data) {
      toast.error("Nenhuma rota ativa para fecho de caixa hoje.");
      return;
    }
    
    const real = rotaAtual.data.entregues;
    const digitado = parseInt(declarado, 10);

    if (isNaN(digitado)) {
      toast.error("Digite um número válido.");
      return;
    }

    const agora = new Date().toISOString();
    const divergencia = digitado !== real;

    if (user) {
      void guardarEventoAuditoria({
        user_id: user.id,
        tipo_evento: "fecho_caixa",
        route_id: rotaAtual.data.id,
        timestamp_dispositivo: agora,
        lat: telemetria?.lat ?? posicao?.lat ?? null,
        lng: telemetria?.lng ?? posicao?.lng ?? null,
        precisao_m: telemetria?.precisao ?? posicao?.precisao ?? null,
        velocidade_kmh: telemetria?.velocidadeKmh ?? null,
        is_mock_location: telemetria?.isMocked ?? false,
        flag_anomalia: {
          divergencia_caixa: divergencia,
          ...(telemetria?.anomalias ?? {}),
          tempo_divergente: verificarDesvioRelogio(agora),
        },
        is_god_bypass: isGod && !!telemetria?.isGodBypass,
        dispositivo_hash: gerarDeviceFingerprint(),
        metadados: {
          declarado: digitado,
          sistema_real: real,
          conferido: !divergencia,
        },
      });
    }

    if (!divergencia) {
      toast.success("Fecho validado com sucesso! Os valores conferem.");
      setPasso("sucesso");
    } else {
      toast.error(`Inconsistência! Declarou ${digitado}, mas o sistema registou ${real}. Verifique os volumes e comprovativos.`);
    }
  }

  return (
    <MobileShell>
      <div className="p-4 space-y-4">
        {passo === "form" && (
          <Card>
            <CardHeader>
              <CardTitle>Fecho Operacional</CardTitle>
              <CardDescription>
                Declare o total de objetos entregues com sucesso hoje.
                Esta validação cega garante que os registos do sistema batem perfeitamente.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="entregas">Total de Entregas Realizadas</Label>
                <Input
                  id="entregas"
                  type="number"
                  inputMode="numeric"
                  value={declarado}
                  onChange={(e) => setDeclarado(e.target.value)}
                  placeholder="Ex: 42"
                  className="text-lg py-6"
                />
              </div>
              <Button size="lg" className="w-full" onClick={validar} disabled={!declarado || rotaAtual.isPending}>
                Validar Fecho
              </Button>
            </CardContent>
          </Card>
        )}

        {passo === "sucesso" && (
          <Card className="border-success bg-success/5">
            <CardContent className="flex flex-col items-center py-10 text-center space-y-4">
              <CheckCircle2 className="size-16 text-success" />
              <div className="space-y-1">
                <h3 className="font-semibold text-lg text-success">Fecho Validado!</h3>
                <p className="text-sm text-muted-foreground">O seu registo operacional coincide com o sistema.</p>
              </div>
              <Button 
                className="mt-4 w-full"
                onClick={async () => {
                  if (!user) return;
                  const { data: perfil } = await supabase
                    .from("profiles")
                    .select("base_tipo, autorizado_levar_veiculo, residencia_lat, residencia_lng")
                    .eq("id", user.id)
                    .single();
                  
                  let lat = 38.7223; // Coordenada base empresa default
                  let lng = -9.1393;
                  
                  if (perfil?.base_tipo === 'residencia' && perfil?.autorizado_levar_veiculo && perfil.residencia_lat && perfil.residencia_lng) {
                    lat = perfil.residencia_lat;
                    lng = perfil.residencia_lng;
                    toast.info("Rota definida para a sua Residência autorizada.");
                  } else {
                    toast.info("Rota definida para o Pátio da Empresa.");
                  }

                  // Abrir GPS
                  window.open(`https://www.google.com/maps/dir/?api=1&destination=${lat},${lng}`, "_blank");
                  nav({ to: "/app" });
                }}
              >
                Concluir Dia e Retornar à Base
              </Button>
            </CardContent>
          </Card>
        )}
      </div>
    </MobileShell>
  );
}
