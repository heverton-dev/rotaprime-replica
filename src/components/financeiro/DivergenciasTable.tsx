import { useState, useMemo } from "react";
import { type DivergenciaItem } from "@/lib/financeiro/conciliador";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import {
  StatusBadge,
  usePaginacao,
  Paginacao,
  SearchInput,
  FilterBar,
  FiltroSelect,
  type FiltroAtivo,
} from "@/shared";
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
  const [pesquisa, setPesquisa] = useState("");
  const [tipoFiltro, setTipoFiltro] = useState("todos");

  const filtrados = useMemo(() => {
    return divergencias.filter((item) => {
      if (tipoFiltro !== "todos" && item.tipo !== tipoFiltro) return false;
      if (pesquisa.trim()) {
        const termo = pesquisa.trim().toLowerCase();
        return (
          item.codigo.toLowerCase().includes(termo) ||
          (item.motivo && item.motivo.toLowerCase().includes(termo))
        );
      }
      return true;
    });
  }, [divergencias, pesquisa, tipoFiltro]);

  const paginacao = usePaginacao(filtrados);

  const filtrosAtivos: FiltroAtivo[] = [];
  if (tipoFiltro !== "todos") {
    filtrosAtivos.push({
      id: "tipo",
      label: `Tipo: ${tipoFiltro === "nao_faturado" ? "Glosado" : tipoFiltro === "penalidade_aplicada" ? "Penalidade" : "Tarifa"}`,
      onRemover: () => setTipoFiltro("todos"),
    });
  }

  if (divergencias.length === 0) {
    return (
      <div className="py-12 text-center text-sm text-muted-foreground">
        Nenhuma divergência de faturamento detectada. Todas as entregas constam pagas corretamente!
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {/* Barra de Filtros e Busca */}
      <FilterBar
        ativos={filtrosAtivos}
        onLimpar={() => {
          setPesquisa("");
          setTipoFiltro("todos");
        }}
      >
        <SearchInput
          valor={pesquisa}
          onChange={setPesquisa}
          placeholder="Pesquisar por código ou motivo..."
          className="w-64"
        />
        <FiltroSelect
          label="Tipo"
          valor={tipoFiltro}
          onChange={setTipoFiltro}
          opcoes={[
            { valor: "todos", label: "Todos os tipos" },
            { valor: "nao_faturado", label: "Não faturado (Glosado)" },
            { valor: "penalidade_aplicada", label: "Penalidade / Débito" },
            { valor: "tarifa_divergente", label: "Tarifa divergente" },
          ]}
        />
      </FilterBar>

      <div className="border border-border rounded-lg overflow-hidden bg-card">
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
            {paginacao.visiveis.length === 0 ? (
              <TableRow>
                <TableCell colSpan={7} className="py-8 text-center text-xs text-muted-foreground">
                  Nenhuma divergência encontrada para os filtros aplicados.
                </TableCell>
              </TableRow>
            ) : (
              paginacao.visiveis.map((item, idx) => {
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
              })
            )}
          </TableBody>
        </Table>
        <div className="p-3 border-t">
          <Paginacao estado={paginacao} />
        </div>
      </div>
    </div>
  );
}
