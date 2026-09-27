import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { MobileShell } from "@/components/MobileShell";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { StatusBadge } from "@/shared";
import { euro, dataCurta } from "@/lib/domain";
import { useAuth } from "@/lib/auth";
import { ReceiptText, CheckCircle2 } from "lucide-react";

export const Route = createFileRoute("/_authenticated/app/recibos")({
  head: () => ({
    meta: [{ title: "Meus Recibos — Prime Router" }],
  }),
  component: RecibosEstafeta,
});

function RecibosEstafeta() {
  const { user } = useAuth();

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

  return (
    <MobileShell>
      <div className="p-4 space-y-4">
        <h1 className="text-xl font-bold">Meus Recibos</h1>
        <p className="text-sm text-muted-foreground mb-4">Acompanhe os seus ganhos, reembolsos e o estado dos pagamentos.</p>
        
        {recibos.isPending && <p className="text-sm text-muted-foreground">A sincronizar com a base de dados...</p>}
        {recibos.data?.length === 0 && (
          <Card>
             <CardContent className="py-10 text-center text-muted-foreground flex flex-col items-center">
                <ReceiptText className="size-10 text-muted/30 mb-2" />
                <p>Nenhum recibo faturado.</p>
             </CardContent>
          </Card>
        )}
        
        <div className="space-y-4">
           {recibos.data?.map(r => (
             <Card key={r.id} className="overflow-hidden">
                <div className={`h-1.5 w-full ${r.data_pagamento ? 'bg-success' : 'bg-warning'}`}></div>
                <CardHeader className="pb-2">
                   <div className="flex justify-between items-start">
                     <div>
                       <CardTitle className="text-base font-semibold">Ciclo de Faturação</CardTitle>
                       <CardDescription>{dataCurta(r.periodo_inicio)} a {dataCurta(r.periodo_fim)}</CardDescription>
                     </div>
                     <span className="text-lg font-bold text-primary">{euro(Number(r.valor_total))}</span>
                   </div>
                </CardHeader>
                <CardContent className="space-y-3">
                   <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground">Valor pelas entregas</span>
                      <span>{euro(Number(r.valor_paradas))}</span>
                   </div>
                   <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground">Reembolsos (Combustível/Portagem)</span>
                      <span>{euro(Number(r.valor_reembolsos))}</span>
                   </div>
                   <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground">Ajustes / Bónus</span>
                      <span>{euro(Number(r.ajustes))}</span>
                   </div>
                   
                   <div className="pt-3 border-t flex justify-between items-center mt-2">
                      <span className="text-sm font-medium">Estado</span>
                      {r.data_pagamento ? (
                         <div className="flex items-center text-success text-sm font-semibold">
                            <CheckCircle2 className="size-4 mr-1" /> Pago a {dataCurta(r.data_pagamento)}
                         </div>
                      ) : (
                         <StatusBadge label="Em processamento" tone="warning" />
                      )}
                   </div>
                </CardContent>
             </Card>
           ))}
        </div>
      </div>
    </MobileShell>
  );
}
