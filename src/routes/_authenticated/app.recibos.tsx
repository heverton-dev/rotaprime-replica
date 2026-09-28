import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { MobileShell } from "@/components/MobileShell";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { StatusBadge, BotaoExportarPdf, exportarRelatorioPdf } from "@/shared";
import { euro, dataCurta } from "@/lib/domain";
import { useAuth } from "@/lib/auth";
import { ReceiptText, CheckCircle2 } from "lucide-react";
import { useState } from "react";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/_authenticated/app/recibos")({
  head: () => ({
    meta: [{ title: "Meus Recibos — Prime Router" }],
  }),
  component: RecibosEstafeta,
});

function RecibosEstafeta() {
  const { user } = useAuth();
  const [exportando, setExportando] = useState(false);

  const recibos = useQuery({
    queryKey: ["meus-recibos", user?.id],
    enabled: !!user?.id,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("courier_payments")
        .select("*")
        .eq("user_id", user!.id)
        .order("created_at", { ascending: false });
      if (error) throw error;
      return data;
    },
  });

  const exportarExtrato = async () => {
    if (!recibos.data?.length) return;
    setExportando(true);
    try {
      const totalGeral = recibos.data.reduce((acc, r) => acc + Number(r.valor_total || 0), 0);
      const totalPago = recibos.data
        .filter((r) => !!r.data_pagamento)
        .reduce((acc, r) => acc + Number(r.valor_total || 0), 0);
      const totalPendente = totalGeral - totalPago;

      await exportarRelatorioPdf({
        titulo: "Extrato de Recibos e Proventos",
        subtitulo: `Colaborador: ${user?.email ?? "Estafeta"} · Prime Router`,
        departamento: "Financeiro & Contabilidade",
        emissor: "Prime Router Staff PWA",
        kpis: [
          { label: "Total Faturado", valor: euro(totalGeral) },
          { label: "Total Liquidado", valor: euro(totalPago) },
          { label: "Em Processamento", valor: euro(totalPendente) },
          { label: "Recibos Emitidos", valor: recibos.data.length },
        ],
        colunas: ["Ciclo / Período", "Entregas", "Reembolsos", "Ajustes", "Total", "Estado"],
        linhas: recibos.data.map((r) => [
          `${dataCurta(r.periodo_inicio)} a ${dataCurta(r.periodo_fim)}`,
          euro(Number(r.valor_paradas)),
          euro(Number(r.valor_reembolsos)),
          euro(Number(r.ajustes)),
          euro(Number(r.valor_total)),
          r.data_pagamento ? `Pago (${dataCurta(r.data_pagamento)})` : "Em processamento",
        ]),
        nomeArquivo: `recibos-extrato-${user?.id?.substring(0, 6) ?? "staff"}`,
      });
    } finally {
      setExportando(false);
    }
  };

  return (
    <MobileShell
      titulo="Meus Recibos"
      acoes={
        <BotaoExportarPdf
          iconOnly
          onExportar={exportarExtrato}
          carregando={exportando}
          disabled={!recibos.data?.length}
          rotulo="Exportar extrato PDF"
        />
      }
    >
      <p className="text-xs text-muted-foreground mb-4">
        Acompanhe os seus ganhos e o estado dos pagamentos.
      </p>
      
      {recibos.isPending && <p className="text-sm text-muted-foreground">A sincronizar com a base de dados...</p>}
      {recibos.data?.length === 0 && (
        <Card>
           <CardContent className="py-12 text-center text-muted-foreground flex flex-col items-center gap-2">
              <ReceiptText className="size-10 opacity-25" />
              <p className="text-sm">Nenhum recibo faturado.</p>
           </CardContent>
        </Card>
      )}
      
      <div className="space-y-4">
           {recibos.data?.map(r => (
             <Card key={r.id} className="overflow-hidden">
                <div
                  className={cn("h-1 w-full", r.data_pagamento ? "bg-success" : "bg-warning")}
                  role="presentation"
                  aria-hidden="true"
                />
                <CardHeader className="pb-2">
                   <div className="flex justify-between items-start gap-2">
                     <div className="min-w-0">
                       <CardTitle className="text-base font-semibold">Ciclo de Faturação</CardTitle>
                       <CardDescription>{dataCurta(r.periodo_inicio)} a {dataCurta(r.periodo_fim)}</CardDescription>
                     </div>
                     <div className="flex flex-col items-end gap-1 shrink-0">
                       <span className="text-lg font-bold text-primary numeric-data">{euro(Number(r.valor_total))}</span>
                       <StatusBadge label={r.data_pagamento ? "Pago" : "Em processamento"} tone={r.data_pagamento ? "success" : "warning"} />
                     </div>
                   </div>
                </CardHeader>
                <CardContent className="space-y-3">
                   <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground">Valor pelas entregas</span>
                      <span className="numeric-data">{euro(Number(r.valor_paradas))}</span>
                   </div>
                   <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground">Reembolsos (Combustível/Portagem)</span>
                      <span className="numeric-data">{euro(Number(r.valor_reembolsos))}</span>
                   </div>
                   <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground">Ajustes / Bónus</span>
                      <span className="numeric-data">{euro(Number(r.ajustes))}</span>
                   </div>
                   
                   {r.data_pagamento ? (
                      <div className="pt-3 border-t flex items-center gap-2 text-success text-sm font-semibold">
                         <CheckCircle2 className="size-4 shrink-0" />
                         <span>Pago a {dataCurta(r.data_pagamento)}</span>
                      </div>
                   ) : null}
                </CardContent>
             </Card>
           ))}
        </div>
    </MobileShell>
  );
}
