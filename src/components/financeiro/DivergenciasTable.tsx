import { type DivergenciaItem } from "@/lib/financeiro/conciliador";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { StatusBadge } from "@/shared";
import { euro } from "@/lib/domain";
import { Button } from "@/components/ui/button";
import { FileText, AlertTriangle } from "lucide-react";

export function DivergenciasTable({
  divergencias,
  onDisputar,
}: {
  divergencias: DivergenciaItem[];
  onDisputar: (item: DivergenciaItem) => void;
}) {
  if (divergencias.length === 0) {
    return (
      <div className="py-12 text-center text-sm text-muted-foreground">
        Nenhuma divergência de faturamento detectada. Todas as entregas constam pagas corretamente!
      </div>
    );
  }

  return (
    <div className="border border-border rounded-lg overflow-hidden">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Código do Objeto</TableHead>
            <TableHead>Tipo de Divergência</TableHead>
            <TableHead className="text-right">Valor Esperado</TableHead>
            <TableHead className="text-right">Valor Faturado</TableHead>
            <TableHead className="text-right">Diferença / Prejuízo</TableHead>
            <TableHead>Motivo / Observação</TableHead>
            <TableHead className="text-right">Ação</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {divergencias.map((item, idx) => {
            const ehNaoFaturado = item.tipo === "nao_faturado";
            const ehPenalidade = item.tipo === "penalidade_aplicada";

            return (
              <TableRow key={idx}>
                <TableCell className="font-mono font-semibold text-xs text-foreground">
                  {item.codigo}
                </TableCell>
                <TableCell>
                  {ehNaoFaturado ? (
                    <StatusBadge label="Não Faturado (Glosado)" tone="danger" />
                  ) : ehPenalidade ? (
                    <StatusBadge label="Penalidade / Débito" tone="warning" />
                  ) : (
                    <StatusBadge label="Tarifa Divergente" tone="muted" />
                  )}
                </TableCell>
                <TableCell className="text-right font-mono text-xs">
                  {euro(item.valorEsperado)}
                </TableCell>
                <TableCell className="text-right font-mono text-xs">
                  {euro(item.valorFaturado)}
                </TableCell>
                <TableCell className="text-right font-mono text-xs font-bold text-destructive">
                  +{euro(item.diferenca)}
                </TableCell>
                <TableCell className="text-xs text-muted-foreground max-w-xs truncate">
                  {item.motivo || "—"}
                </TableCell>
                <TableCell className="text-right">
                  <Button
                    size="sm"
                    variant="outline"
                    className="h-7 text-xs"
                    onClick={() => onDisputar(item)}
                  >
                    <FileText className="mr-1 size-3 text-primary" /> Disputar
                  </Button>
                </TableCell>
              </TableRow>
            );
          })}
        </TableBody>
      </Table>
    </div>
  );
}
