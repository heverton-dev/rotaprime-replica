import { TrendingUp, AlertTriangle, Coins, Fuel, Clock } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { euro } from "@/lib/domain";
import { StatusBadge } from "@/shared";
import { type ResumoMargemRota } from "@/lib/routing/unit-economics";

export function RotasMargemLiquidaCard({ resumo }: { resumo: ResumoMargemRota }) {
  const ehPositivo = resumo.lucroLiquidoTotal >= 0;

  return (
    <Card className="border-border">
      <CardHeader className="pb-3 flex flex-row items-center justify-between">
        <div className="flex items-center gap-2">
          <Coins className="size-4 text-primary" />
          <CardTitle className="text-sm font-semibold">Rentabilidade Líquida da Rota</CardTitle>
        </div>
        <StatusBadge
          label={`${resumo.margemLiquidaMediaPercentual}% margem`}
          tone={resumo.margemLiquidaMediaPercentual >= 30 ? "success" : resumo.margemLiquidaMediaPercentual >= 10 ? "info" : "danger"}
        />
      </CardHeader>
      <CardContent className="space-y-3 pt-0">
        <div className="grid grid-cols-3 gap-2 text-center">
          <div className="rounded-lg bg-muted/40 p-2">
            <p className="text-[10px] text-muted-foreground uppercase font-semibold">Receita</p>
            <p className="text-sm font-bold text-foreground font-mono">{euro(resumo.receitaTotal)}</p>
          </div>
          <div className="rounded-lg bg-muted/40 p-2">
            <p className="text-[10px] text-muted-foreground uppercase font-semibold">Custo Total</p>
            <p className="text-sm font-bold text-muted-foreground font-mono">{euro(resumo.custoTotalOperacional)}</p>
          </div>
          <div className="rounded-lg bg-muted/40 p-2">
            <p className="text-[10px] text-muted-foreground uppercase font-semibold">Lucro Líquido</p>
            <p className={`text-sm font-bold font-mono ${ehPositivo ? "text-success" : "text-destructive"}`}>
              {euro(resumo.lucroLiquidoTotal)}
            </p>
          </div>
        </div>

        {resumo.paradasComPrejuizo > 0 && (
          <div className="flex items-center gap-2 rounded-md bg-destructive/10 px-2.5 py-1.5 text-xs text-destructive">
            <AlertTriangle className="size-4 shrink-0" />
            <span>
              <strong>Atenção:</strong> {resumo.paradasComPrejuizo} parada(s) estão deficitárias (custo maior que receita).
            </span>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
