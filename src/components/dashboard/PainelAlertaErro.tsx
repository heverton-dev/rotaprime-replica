import { AlertCircle, RefreshCw } from "lucide-react";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

interface PainelAlertaErroProps {
  temErro: boolean;
  erroMsg?: string | undefined;
  onRecarregar: () => void;
}

export function PainelAlertaErro({ temErro, erroMsg, onRecarregar }: PainelAlertaErroProps) {
  if (!temErro) return null;

  return (
    <Card className="mb-4 border-destructive/30 bg-destructive/5">
      <CardHeader className="py-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 text-destructive">
            <AlertCircle className="size-4 shrink-0" />
            <span className="font-semibold text-sm">
              Falha na sincronização dos dados do painel
            </span>
          </div>
          <Button
            variant="outline"
            size="sm"
            onClick={onRecarregar}
            className="h-8 gap-1.5 text-xs"
          >
            <RefreshCw className="size-3.5" />
            Recarregar
          </Button>
        </div>
      </CardHeader>
      <CardContent className="py-2 text-xs text-muted-foreground">
        {erroMsg ?? "Não foi possível carregar as informações mais recentes do servidor."}
      </CardContent>
    </Card>
  );
}
