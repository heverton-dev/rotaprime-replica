import { AdminShell } from "@/components/AdminShell";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { StatSkeleton, ListSkeleton } from "@/shared";
import { AlertCircle, RefreshCw } from "lucide-react";

export function DashboardPending() {
  return (
    <AdminShell
      titulo="Painel de controlo"
      descricao="Indicadores operacionais, financeiros e de serviço por período."
    >
      <div className="space-y-4">
        <StatSkeleton quantidade={6} />
        <StatSkeleton quantidade={4} />
        <ListSkeleton linhas={5} />
      </div>
    </AdminShell>
  );
}

export function DashboardError({ error, reset }: { error: unknown; reset?: () => void }) {
  return (
    <AdminShell
      titulo="Painel de controlo"
      descricao="Indicadores operacionais, financeiros e de serviço por período."
    >
      <Card className="border-destructive/30 bg-destructive/5">
        <CardHeader>
          <div className="flex items-center gap-2 text-destructive">
            <AlertCircle className="size-5" />
            <CardTitle className="text-base">Erro ao carregar o painel</CardTitle>
          </div>
        </CardHeader>
        <CardContent className="space-y-3 text-sm">
          <p className="text-muted-foreground">
            Ocorreu uma falha na obtenção dos indicadores operacionais:{" "}
            {error instanceof Error ? error.message : String(error)}
          </p>
          <Button
            variant="outline"
            size="sm"
            onClick={() => (reset ? reset() : window.location.reload())}
          >
            <RefreshCw className="mr-1.5 size-4" />
            Tentar novamente
          </Button>
        </CardContent>
      </Card>
    </AdminShell>
  );
}
