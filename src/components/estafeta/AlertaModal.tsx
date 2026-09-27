import { useState } from "react";
import { Loader2, Phone, Siren } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Modal } from "@/shared";
import { ALERTA_MOTIVOS } from "@/lib/domain";
import { enviarAlerta, enviarPosicao } from "@/lib/offline";
import { cn } from "@/lib/utils";
import type { Coordenada } from "@/lib/useGeolocalizacao";

type Motivo = keyof typeof ALERTA_MOTIVOS;

/**
 * Modal próprio para o alerta de emergência do estafeta:
 * escolha do motivo, nota opcional e contacto direto da empresa.
 */
export function AlertaModal({
  aberto,
  onAbertoChange,
  userId,
  posicao,
  telefoneEmpresa,
}: {
  aberto: boolean;
  onAbertoChange: (v: boolean) => void;
  userId: string;
  posicao: Coordenada | null;
  telefoneEmpresa?: string | null | undefined;
}) {
  const [motivo, setMotivo] = useState<Motivo | null>(null);
  const [nota, setNota] = useState("");
  const [aEnviar, setAEnviar] = useState(false);

  function fechar(v: boolean) {
    if (!v) {
      setMotivo(null);
      setNota("");
    }
    onAbertoChange(v);
  }

  async function enviar() {
    if (!motivo) {
      toast.error("Escolha o motivo do alerta.");
      return;
    }
    setAEnviar(true);
    try {
      const r = await enviarAlerta({
        user_id: userId,
        lat: posicao?.lat ?? null,
        lng: posicao?.lng ?? null,
        motivo,
        mensagem: nota.trim() || null,
      });
      if (posicao) void enviarPosicao(posicao.lat, posicao.lng, posicao.precisao);
      if (r.sincronizado) toast.success("Alerta enviado. A empresa foi avisada.");
      else
        toast.warning(
          "Sem rede: o alerta será enviado assim que houver ligação. Se for urgente, ligue à empresa.",
        );
      fechar(false);
    } finally {
      setAEnviar(false);
    }
  }

  return (
    <Modal
      aberto={aberto}
      onAbertoChange={fechar}
      titulo="Enviar alerta à empresa"
      descricao="A sua posição atual segue com o alerta. A coordenação é avisada de imediato."
      largura="sm"
      icone={
        <span className="flex size-9 items-center justify-center rounded-full bg-destructive/12 text-destructive">
          <Siren className="size-5" />
        </span>
      }
      rodape={
        <>
          {telefoneEmpresa ? (
            <Button asChild variant="outline" className="sm:mr-auto">
              <a href={`tel:${telefoneEmpresa.replace(/\s+/g, "")}`}>
                <Phone /> Ligar à empresa
              </a>
            </Button>
          ) : null}
          <Button variant="ghost" onClick={() => fechar(false)} disabled={aEnviar}>
            Cancelar
          </Button>
          <Button variant="destructive" onClick={() => void enviar()} disabled={aEnviar || !motivo}>
            {aEnviar ? <Loader2 className="animate-spin" /> : <Siren />}
            Enviar alerta
          </Button>
        </>
      }
    >
      <div className="space-y-4">
        <div>
          <Label className="mb-2 block">Motivo</Label>
          <div className="grid grid-cols-2 gap-2" role="radiogroup" aria-label="Motivo do alerta">
            {(Object.keys(ALERTA_MOTIVOS) as Motivo[]).map((k) => {
              const m = ALERTA_MOTIVOS[k];
              const ativo = motivo === k;
              return (
                <button
                  key={k}
                  type="button"
                  role="radio"
                  aria-checked={ativo}
                  onClick={() => setMotivo(k)}
                  className={cn(
                    "touch-target rounded-md border px-3 py-2.5 text-left transition-colors focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none",
                    ativo
                      ? "border-destructive bg-destructive/10 text-foreground"
                      : "border-border bg-card hover:border-destructive/50 hover:bg-accent/50",
                  )}
                >
                  <span className="block text-sm font-semibold">{m.label}</span>
                  <span className="block text-xs text-muted-foreground">{m.descricao}</span>
                </button>
              );
            })}
          </div>
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="alerta-nota">Nota (opcional)</Label>
          <Textarea
            id="alerta-nota"
            value={nota}
            onChange={(e) => setNota(e.target.value.slice(0, 500))}
            placeholder="O que está a acontecer e do que precisa."
            rows={3}
          />
          <p className="text-right text-xs text-muted-foreground numeric-data">{nota.length}/500</p>
        </div>
        <p className="text-xs text-muted-foreground">
          {posicao
            ? `Localização pronta (±${posicao.precisao} m).`
            : "Ainda sem localização — o alerta segue na mesma."}
        </p>
      </div>
    </Modal>
  );
}
