import { createFileRoute, useNavigate, Link } from "@tanstack/react-router";
import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { MobileShell } from "@/components/MobileShell";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { toast } from "sonner";
import { CheckCircle2, ArrowLeft } from "lucide-react";
import { useAuth } from "@/lib/auth";
import { useGeolocalizacao } from "@/lib/useGeolocalizacao";
import { guardarEventoAuditoria } from "@/lib/offline";
import { gerarDeviceFingerprint, verificarDesvioRelogio } from "@/lib/seguranca";
import { buscarRotaDoDiaComFallback } from "@/lib/estafetaRota";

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
  const [dinheiroDeclarado, setDinheiroDeclarado] = useState("");
  const [passo, setPasso] = useState<"form" | "sucesso">("form");
  const [qrCodeUrl, setQrCodeUrl] = useState<string | null>(null);
  const [hashFecho, setHashFecho] = useState("");

  // Busca a rota do dia (em andamento) do estafeta e quantas paradas entregou.
  const rotaAtual = useQuery({
    queryKey: ["app-rota-fecho", user?.id],
    enabled: !!user?.id,
    queryFn: async () => {
      const route = await buscarRotaDoDiaComFallback(supabase, user?.id);
      if (!route) return null;

      // Conta quantas foram sucesso
      const { count, error: cErr } = await supabase
        .from("stops")
        .select("*", { count: "exact", head: true })
        .eq("route_id", route.id)
        .in("estado", ["entregue", "concluida"]);

      if (cErr) throw cErr;
      return { id: route.id, entregues: count ?? 0 };
    },
  });

  async function validar() {
    if (rotaAtual.isPending) return;
    if (!rotaAtual.data) {
      toast.error("Nenhuma rota ativa para fecho de caixa hoje.");
      return;
    }
    
    const real = rotaAtual.data.entregues;
    const digitado = parseInt(declarado, 10);
    const numerario = parseFloat(dinheiroDeclarado || "0");

    if (isNaN(digitado)) {
      toast.error("Digite um número válido de entregas.");
      return;
    }

    const agora = new Date().toISOString();
    const divergencia = digitado !== real;

    const hashGerado = `PRIME-FECHO-${rotaAtual.data.id.substring(0, 8)}-${digitado}P-${Date.now().toString(16).toUpperCase()}`;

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
          dinheiro_declarado: numerario,
          sistema_real: real,
          conferido: !divergencia,
          hash_autenticacao: hashGerado,
        },
      });
    }

    if (!divergencia) {
      try {
        const QRCode = (await import("qrcode")).default;
        const payloadQr = JSON.stringify({
          app: "prime-router",
          tipo: "fecho_caixa",
          rota_id: rotaAtual.data.id,
          entregas: digitado,
          numerario: numerario,
          data: agora,
          hash: hashGerado,
        });
        const qr = await QRCode.toDataURL(payloadQr, { width: 200, margin: 1 });
        setQrCodeUrl(qr);
      } catch {
        // Fallback silencioso
      }
      setHashFecho(hashGerado);
      toast.success("Fecho validado com sucesso! Os valores conferem.");
      setPasso("sucesso");
    } else {
      toast.error(`Inconsistência! Declarou ${digitado}, mas o sistema registou ${real}. Verifique os volumes e comprovativos.`);
    }
  }

  return (
    <MobileShell
      titulo="Fecho Operacional"
      acoes={
        <Button
          variant="outline"
          size="icon"
          className="size-9 touch-target"
          asChild
          title="Voltar à rota do dia"
          aria-label="Voltar à rota do dia"
        >
          <Link to="/app">
            <ArrowLeft className="size-4" />
          </Link>
        </Button>
      }
    >
      <div className="space-y-4">
        {passo === "form" && (
          <Card>
            <CardHeader>
              <CardTitle>Fecho Operacional</CardTitle>
              <CardDescription>
                Declare o total de objetos entregues com sucesso e o numerário físico (Contra-Reembolso) cobrado hoje.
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
                  className="text-lg py-5 touch-target"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="dinheiro">Numerário Físico Cobrado (Contra-Reembolso / €)</Label>
                <Input
                  id="dinheiro"
                  type="number"
                  step="0.01"
                  inputMode="decimal"
                  value={dinheiroDeclarado}
                  onChange={(e) => setDinheiroDeclarado(e.target.value)}
                  placeholder="Ex: 150.00"
                  className="text-lg py-5 touch-target"
                />
              </div>

              <Button size="lg" className="w-full touch-target" onClick={validar} disabled={!declarado || rotaAtual.isPending}>
                Validar Fecho
              </Button>
            </CardContent>
          </Card>
        )}

        {passo === "sucesso" && (
          <Card className="border-success bg-success/5">
            <CardContent className="flex flex-col items-center py-6 text-center space-y-4">
              <CheckCircle2 className="size-12 text-success" />
              <div className="space-y-1">
                <h3 className="font-semibold text-lg text-success">Fecho Validado com Sucesso!</h3>
                <p className="text-xs text-muted-foreground">O seu registo operacional coincide com o sistema.</p>
              </div>

              {qrCodeUrl ? (
                <div className="flex flex-col items-center p-3 rounded-lg bg-background border shadow-xs space-y-2">
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                    QR Code para o Conferente do Armazém
                  </p>
                  <img src={qrCodeUrl} alt="QR Code de Fecho" className="size-44" />
                  <p className="font-mono text-[10px] text-muted-foreground break-all">{hashFecho}</p>
                </div>
              ) : null}

              <Button 
                className="mt-2 w-full touch-target"
                onClick={async () => {
                  if (!user) return;
                  const { data: perfil } = await supabase
                    .from("profiles")
                    .select("base_tipo, autorizado_levar_veiculo, residencia_lat, residencia_lng")
                    .eq("id", user.id)
                    .single();
                  
                  let lat = 38.7223;
                  let lng = -9.1393;
                  
                  if (perfil?.base_tipo === 'residencia' && perfil?.autorizado_levar_veiculo && perfil.residencia_lat && perfil.residencia_lng) {
                    lat = perfil.residencia_lat;
                    lng = perfil.residencia_lng;
                    toast.info("Rota definida para a sua Residência autorizada.");
                  } else {
                    toast.info("Rota definida para o Pátio da Empresa.");
                  }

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
