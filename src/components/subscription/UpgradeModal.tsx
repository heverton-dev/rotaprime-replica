import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Check, Sparkles, AlertCircle } from "lucide-react";
import { PLANOS_CONFIG, type TipoPlano } from "@/lib/subscription";

interface UpgradeModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  motivo?: string;
  onSelecionarPlano?: (plano: TipoPlano) => void;
}

export function UpgradeModal({
  open,
  onOpenChange,
  motivo = "Atingiu o limite de capacidade do seu plano atual.",
  onSelecionarPlano,
}: UpgradeModalProps) {
  const planos: TipoPlano[] = ["starter", "pro", "enterprise"];

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-3xl">
        <DialogHeader>
          <div className="flex items-center gap-2 text-amber-500 font-semibold text-sm">
            <AlertCircle className="w-4 h-4" />
            <span>Capacidade ou Recurso Restrito</span>
          </div>
          <DialogTitle className="text-xl font-bold">
            Evolua a sua Operação com o Prime Router
          </DialogTitle>
          <DialogDescription className="text-muted-foreground">
            {motivo} Escolha o plano ideal para continuar a expandir a sua frota sem interrupções.
          </DialogDescription>
        </DialogHeader>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-3">
          {planos.map((key) => {
            const p = PLANOS_CONFIG[key];
            const isPro = key === "pro";

            return (
              <div
                key={key}
                className={`relative flex flex-col justify-between p-5 rounded-xl border transition-all ${
                  isPro
                    ? "border-primary bg-primary/5 shadow-md ring-1 ring-primary/20"
                    : "border-border bg-card hover:border-muted-foreground/30"
                }`}
              >
                {isPro && (
                  <Badge className="absolute -top-3 left-1/2 -translate-x-1/2 bg-primary text-primary-foreground text-xs gap-1">
                    <Sparkles className="w-3 h-3" /> Mais Escolhido
                  </Badge>
                )}

                <div>
                  <h3 className="font-bold text-base text-foreground">{p.nome}</h3>
                  <p className="text-xs text-muted-foreground mt-1 min-h-[32px]">
                    {p.descricao}
                  </p>

                  <div className="mt-4 mb-4">
                    <span className="text-2xl font-black text-foreground">
                      €{p.valorBase}
                    </span>
                    <span className="text-xs text-muted-foreground"> /mês</span>
                    <div className="text-[11px] text-muted-foreground mt-0.5">
                      + €{p.valorPorEstafeta}/estafeta ativo
                    </div>
                  </div>

                  <ul className="space-y-2 text-xs text-muted-foreground pt-2 border-t border-border">
                    <li className="flex items-center gap-2 text-foreground">
                      <Check className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
                      <span>Até <strong>{p.maxEstafetasPadrao}</strong> estafetas</span>
                    </li>
                    <li className="flex items-center gap-2">
                      <Check
                        className={`w-3.5 h-3.5 shrink-0 ${
                          p.podeLiveDispatch ? "text-emerald-500" : "text-muted-foreground/40"
                        }`}
                      />
                      <span className={p.podeLiveDispatch ? "text-foreground" : "line-through opacity-60"}>
                        Live Dispatch & Transfer
                      </span>
                    </li>
                    <li className="flex items-center gap-2">
                      <Check
                        className={`w-3.5 h-3.5 shrink-0 ${
                          p.podeFechoFinanceiro ? "text-emerald-500" : "text-muted-foreground/40"
                        }`}
                      />
                      <span className={p.podeFechoFinanceiro ? "text-foreground" : "line-through opacity-60"}>
                        Fecho Financeiro & Repasse
                      </span>
                    </li>
                    <li className="flex items-center gap-2">
                      <Check
                        className={`w-3.5 h-3.5 shrink-0 ${
                          p.podeExportarPdf ? "text-emerald-500" : "text-muted-foreground/40"
                        }`}
                      />
                      <span className={p.podeExportarPdf ? "text-foreground" : "line-through opacity-60"}>
                        Comprovativos em PDF
                      </span>
                    </li>
                  </ul>
                </div>

                <Button
                  className="w-full mt-5 text-xs font-semibold"
                  variant={isPro ? "default" : "outline"}
                  onClick={() => {
                    if (onSelecionarPlano) {
                      onSelecionarPlano(key);
                    }
                    onOpenChange(false);
                  }}
                >
                  {isPro ? "Mudar para Pro" : `Selecionar ${p.nome}`}
                </Button>
              </div>
            );
          })}
        </div>
      </DialogContent>
    </Dialog>
  );
}
