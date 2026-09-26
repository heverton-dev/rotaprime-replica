import type { ReactNode } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { cn } from "@/lib/utils";

/** Secção em cartão com título e ação opcional. */
export function Section({
  titulo,
  acao,
  id,
  className,
  children,
}: {
  titulo: string;
  acao?: ReactNode;
  id?: string;
  className?: string;
  children: ReactNode;
}) {
  return (
    <Card id={id} className={className}>
      <CardHeader className="flex flex-row items-center justify-between gap-3 space-y-0 pb-2">
        <CardTitle className="text-base">{titulo}</CardTitle>
        {acao}
      </CardHeader>
      <CardContent className={cn("space-y-2 text-sm")}>{children}</CardContent>
    </Card>
  );
}

/** Estado vazio consistente para listas e tabelas. */
export function EmptyState({
  titulo,
  descricao,
  acao,
}: {
  titulo: string;
  descricao?: string | undefined;
  acao?: ReactNode;
}) {
  return (
    <div className="rounded-lg border border-dashed px-6 py-10 text-center">
      <p className="font-medium">{titulo}</p>
      {descricao ? <p className="mt-1 text-sm text-muted-foreground">{descricao}</p> : null}
      {acao ? <div className="mt-4">{acao}</div> : null}
    </div>
  );
}
