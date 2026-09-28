import { useState } from "react";
import { Copy, Check, FileCheck, Send } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Modal } from "@/shared";
import { toast } from "sonner";
import { type DivergenciaItem } from "@/lib/financeiro/conciliador";
import { euro } from "@/lib/domain";

export function GeradorDisputaModal({
  aberto,
  onAbertoChange,
  item,
}: {
  aberto: boolean;
  onAbertoChange: (v: boolean) => void;
  item: DivergenciaItem | null;
}) {
  const [copiado, setCopiado] = useState(false);

  if (!item) return null;

  const textoMinuta = `Exmos. Senhores do Departamento de Controlo Financeiro e Faturação,

Vimos por este meio apresentar a nossa formal DISPUTA DE FATURAÇÃO relativamente ao seguinte envio realizado pela nossa equipa operacional:

- Código do Objeto: ${item.codigo}
- Tipo de Divergência: ${item.tipo.toUpperCase()}
- Valor Contratual Esperado: ${euro(item.valorEsperado)}
- Valor Liquidado em Extrato: ${euro(item.valorFaturado)}
- Prejuízo / Montante a Regularizar: ${euro(item.diferenca)}

Motivo da Contestação:
${item.motivo || "O objeto em referência foi devidamente bipado e entregue com sucesso em conformidade com as regras operacionais acordadas, existindo registo telemático no nosso sistema. Solicitamos a retificação e respetiva emissão de nota de crédito / acerto no próximo ciclo de faturação."}

Com os melhores cumprimentos,
Departamento de Operações & Frota Prime Router`;

  async function copiarTexto() {
    try {
      await navigator.clipboard.writeText(textoMinuta);
      setCopiado(true);
      toast.success("Carta de contestação copiada para a área de transferência!");
      setTimeout(() => setCopiado(false), 2000);
    } catch {
      toast.error("Não foi possível copiar.");
    }
  }

  return (
    <Modal
      aberto={aberto}
      onAbertoChange={onAbertoChange}
      titulo="Gerador de Contestação / Disputa Formal"
      descricao={`Elaboração de requerimento de regularização do objeto ${item.codigo}.`}
      largura="md"
      rodape={
        <div className="flex w-full justify-between items-center">
          <Button variant="outline" onClick={() => onAbertoChange(false)}>
            Fechar
          </Button>
          <Button onClick={copiarTexto} className="gap-1.5">
            {copiado ? <Check className="size-4" /> : <Copy className="size-4" />}
            {copiado ? "Copiado!" : "Copiar Carta de Disputa"}
          </Button>
        </div>
      }
    >
      <div className="space-y-3 py-2">
        <p className="text-xs text-muted-foreground">
          Minuta pronta para envio por email ao suporte da operadora contratante (CTT / DPD / Paack):
        </p>
        <Textarea
          value={textoMinuta}
          readOnly
          rows={10}
          className="font-mono text-xs bg-muted/30 resize-none"
        />
      </div>
    </Modal>
  );
}
