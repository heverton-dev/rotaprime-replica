import React from "react";
import { Link } from "@tanstack/react-router";
import { StatusBadge } from "@/shared";
import { Card, CardContent } from "@/components/ui/card";
import { euro, ROUTE_ESTADOS } from "@/lib/domain";
import type { RotaPainel, ParadaPainel } from "@/lib/painel";

interface PainelListaRotasProps {
  rotasVisiveis: RotaPainel[];
  totalFiltradas: number;
  rotuloRotas: string;
  rotuloSemRotas: string;
  paradasPorRota: Map<string, ParadaPainel[]>;
  children?: React.ReactNode;
}

export function PainelListaRotas({
  rotasVisiveis,
  totalFiltradas,
  rotuloRotas,
  rotuloSemRotas,
  paradasPorRota,
  children,
}: PainelListaRotasProps) {
  return (
    <div className="mt-6 space-y-3">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-base font-semibold text-foreground">{rotuloRotas}</h3>
          <p className="text-xs text-muted-foreground">
            A exibir {rotasVisiveis.length} de {totalFiltradas} rotas filtradas
          </p>
        </div>
        <Link to="/rotas" className="text-xs font-medium text-primary hover:underline">
          Gestão de rotas →
        </Link>
      </div>

      <Card className="overflow-hidden">
        <CardContent className="divide-y divide-border p-0">
          {totalFiltradas === 0 ? (
            <div className="p-8 text-center text-sm text-muted-foreground">
              <p>{rotuloSemRotas}</p>
              <Link to="/rotas" className="mt-2 inline-block font-semibold text-primary underline">
                Criar rota
              </Link>
            </div>
          ) : (
            rotasVisiveis.map((r) => {
              const paradasDaRota = paradasPorRota.get(r.id) ?? [];
              const total = paradasDaRota.length;
              const feitas = paradasDaRota.filter((s) => s.estado === "concluida").length;
              const e = ROUTE_ESTADOS[r.estado as keyof typeof ROUTE_ESTADOS];
              const pct = total ? Math.round((feitas / total) * 100) : 0;
              return (
                <Link
                  key={r.id}
                  to="/rotas/$id"
                  params={{ id: r.id }}
                  className="flex flex-wrap items-center justify-between gap-3 px-4 py-3.5 transition-colors hover:bg-accent/60"
                >
                  <div className="min-w-0">
                    <span className="truncate text-sm font-semibold text-foreground">{r.nome}</span>
                    <p className="mt-0.5 text-xs text-muted-foreground">
                      {r.data} · {euro(Number(r.valor_por_parada))} por parada
                    </p>
                  </div>
                  <div className="flex items-center gap-4 text-sm">
                    <div className="text-right">
                      <span className="numeric-data font-medium">
                        {feitas}/{total}
                      </span>
                      <span className="ml-1 text-xs text-muted-foreground">({pct}%)</span>
                    </div>
                    <StatusBadge label={e?.label ?? r.estado} tone={e?.tone ?? "muted"} />
                  </div>
                </Link>
              );
            })
          )}
        </CardContent>
      </Card>

      {children}
    </div>
  );
}
