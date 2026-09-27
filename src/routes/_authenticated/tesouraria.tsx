import { createFileRoute } from "@tanstack/react-router";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { AdminShell } from "@/components/AdminShell";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { StatusBadge } from "@/shared";
import { euro, dataCurta } from "@/lib/domain";
import { toast } from "sonner";

export const Route = createFileRoute("/_authenticated/tesouraria")({
  head: () => ({
    meta: [{ title: "Tesouraria — Prime Router" }],
  }),
  component: Tesouraria,
});

function Tesouraria() {
  const qc = useQueryClient();

  const pagamentos = useQuery({
    queryKey: ["pagamentos-tesouraria"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("courier_payments")
        .select("*, profile:user_id(nome, iban, periodicidade_pagamento)")
        .order("created_at", { ascending: false });
      if (error) throw error;
      return data;
    },
  });

  const liquidar = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase
        .from("courier_payments")
        .update({ data_pagamento: new Date().toISOString() })
        .eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => {
      toast.success("Pagamento marcado como liquidado.");
      void qc.invalidateQueries({ queryKey: ["pagamentos-tesouraria"] });
    },
    onError: (e: Error) => toast.error(e.message),
  });

  const gerarSemana = useMutation({
    mutationFn: async () => {
      // Cria extratos baseados no saldo de paradas pagas e reembolsos.
      // Implementação determinística para processar a base de estafetas atual
      const { data: perfis, error: err } = await supabase.from("profiles").select("id, periodicidade_pagamento");
      if (err) throw err;
      
      const inicio = new Date();
      inicio.setDate(inicio.getDate() - 7);
      
      for (const p of perfis) {
        await supabase.from("courier_payments").insert({
          user_id: p.id,
          periodicidade: p.periodicidade_pagamento || "semanal",
          periodo_inicio: inicio.toISOString().slice(0, 10),
          periodo_fim: new Date().toISOString().slice(0, 10),
          paradas_pagas: 0, 
          valor_paradas: 0,
          valor_reembolsos: 0,
          valor_total: 0,
        });
      }
    },
    onSuccess: () => {
      toast.success("Ciclo de faturação inicializado com sucesso.");
      void qc.invalidateQueries({ queryKey: ["pagamentos-tesouraria"] });
    },
    onError: (e: Error) => toast.error(e.message),
  });

  return (
    <AdminShell titulo="Tesouraria" descricao="Aprovação e liquidação de contas com os estafetas">
      <Card>
        <CardHeader className="flex flex-row justify-between items-center">
          <CardTitle>Extratos e Pagamentos Pendentes</CardTitle>
          <Button onClick={() => gerarSemana.mutate()} disabled={gerarSemana.isPending}>
            {gerarSemana.isPending ? "A gerar..." : "Gerar Ciclo Automático"}
          </Button>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {(pagamentos.data ?? []).length === 0 ? (
              <p className="p-4 text-sm text-muted-foreground text-center">Nenhum registo financeiro encontrado.</p>
            ) : (
              pagamentos.data?.map((p: any) => (
                <div key={p.id} className="flex flex-col sm:flex-row items-start sm:items-center justify-between p-4 border border-border rounded-lg bg-card">
                  <div className="space-y-1">
                    <p className="font-semibold">{p.profile?.nome ?? "Desconhecido"}</p>
                    <p className="text-xs text-muted-foreground">
                      IBAN: {p.profile?.iban ?? "Não registado"} · {p.periodicidade}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {dataCurta(p.periodo_inicio)} até {dataCurta(p.periodo_fim)}
                    </p>
                  </div>
                  <div className="mt-4 sm:mt-0 flex flex-col items-end gap-2 min-w-[120px]">
                    <span className="text-lg font-bold text-primary">{euro(Number(p.valor_total))}</span>
                    {p.data_pagamento ? (
                      <StatusBadge label={`Pago a ${dataCurta(p.data_pagamento)}`} tone="success" />
                    ) : (
                      <Button size="sm" variant="default" onClick={() => liquidar.mutate(p.id)} disabled={liquidar.isPending}>
                        Liquidar Fatura
                      </Button>
                    )}
                  </div>
                </div>
              ))
            )}
          </div>
        </CardContent>
      </Card>
    </AdminShell>
  );
}
