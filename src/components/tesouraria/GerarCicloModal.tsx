import { useState, useId } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Modal, CampoData, isoLocal } from "@/shared";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { toast } from "sonner";
import { CalendarRange, Sparkles } from "lucide-react";

interface GerarCicloModalProps {
  aberto: boolean;
  onAbertoChange: (aberto: boolean) => void;
}

type TipoPeriodicidade = "diario" | "semanal" | "quinzenal" | "mensal" | "personalizado";

export function GerarCicloModal({ aberto, onAbertoChange }: GerarCicloModalProps) {
  const qc = useQueryClient();
  const selectId = useId();

  // Estados do formulário
  const [periodicidade, setPeriodicidade] = useState<TipoPeriodicidade>("semanal");
  const [estafetaId, setEstafetaId] = useState<string>("todos");

  // Calcular datas padrão
  const hoje = new Date();
  const [dataInicio, setDataInicio] = useState<string>(() => {
    const d = new Date();
    d.setDate(d.getDate() - 7);
    return isoLocal(d);
  });
  const [dataFim, setDataFim] = useState<string>(() => isoLocal(hoje));

  // Ajustar datas ao alterar periodicidade
  const mudarPeriodicidade = (tipo: TipoPeriodicidade) => {
    setPeriodicidade(tipo);
    const agora = new Date();
    const fimIso = isoLocal(agora);
    setDataFim(fimIso);

    const inicio = new Date();
    if (tipo === "diario") {
      setDataInicio(fimIso);
    } else if (tipo === "semanal") {
      inicio.setDate(agora.getDate() - 7);
      setDataInicio(isoLocal(inicio));
    } else if (tipo === "quinzenal") {
      inicio.setDate(agora.getDate() - 15);
      setDataInicio(isoLocal(inicio));
    } else if (tipo === "mensal") {
      inicio.setDate(agora.getDate() - 30);
      setDataInicio(isoLocal(inicio));
    }
  };

  // Buscar lista de estafetas ativos
  const estafetasQuery = useQuery({
    queryKey: ["perfis-estafetas-tesouraria"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("profiles")
        .select("id, nome, valor_entrega, valor_recolha, periodicidade_pagamento")
        .eq("ativo", true)
        .order("nome");
      if (error) throw error;
      return data ?? [];
    },
    enabled: aberto,
  });

  // Mutação para gerar ciclo
  const gerarMutacao = useMutation({
    mutationFn: async () => {
      if (!dataInicio || !dataFim) {
        throw new Error("Selecione a data de início e de fim do ciclo.");
      }
      if (dataInicio > dataFim) {
        throw new Error("A data de início não pode ser posterior à data de fim.");
      }

      const listaPerfis = estafetasQuery.data ?? [];
      const alvos = estafetaId === "todos"
        ? listaPerfis
        : listaPerfis.filter((p) => p.id === estafetaId);

      if (alvos.length === 0) {
        throw new Error("Nenhum estafeta selecionado ou ativo.");
      }

      let criados = 0;

      for (const estafeta of alvos) {
        // 1. Buscar rotas do estafeta no período
        const { data: rotas, error: rotasErr } = await supabase
          .from("delivery_routes")
          .select("id, valor_por_parada")
          .eq("estafeta_id", estafeta.id)
          .gte("data", dataInicio)
          .lte("data", dataFim);

        if (rotasErr) console.warn("Erro ao buscar rotas:", rotasErr.message);

        let totalParadas = 0;
        let valorParadas = 0;

        if (rotas && rotas.length > 0) {
          const rotaIds = rotas.map((r) => r.id);
          const { data: paradas, error: paradasErr } = await supabase
            .from("stops")
            .select("id, tipo, estado, valor_pago, route_id")
            .in("route_id", rotaIds)
            .in("estado", ["concluida", "entregue", "finalizada"]);

          if (paradasErr) console.warn("Erro ao buscar paradas:", paradasErr.message);

          if (paradas && paradas.length > 0) {
            totalParadas = paradas.length;
            const tarifaPadrao = estafeta.valor_entrega || 1.25;
            valorParadas = paradas.reduce((acc, p) => {
              const tarifaParada = p.valor_pago || tarifaPadrao;
              return acc + Number(tarifaParada);
            }, 0);
          }
        }

        // 2. Buscar despesas reembolsáveis aprovadas/pendentes não liquidadas
        const { data: despesas, error: despErr } = await supabase
          .from("expenses")
          .select("id, valor")
          .eq("user_id", estafeta.id)
          .eq("reembolsavel", true)
          .gte("data", dataInicio)
          .lte("data", dataFim)
          .is("payment_id", null);

        if (despErr) console.warn("Erro ao buscar despesas:", despErr.message);

        const valorReembolsos = (despesas || []).reduce((acc, d) => acc + Number(d.valor || 0), 0);
        const valorTotal = valorParadas + valorReembolsos;

        // 3. Criar o registo em courier_payments
        const { data: novoPagamento, error: insErr } = await supabase
          .from("courier_payments")
          .insert({
            user_id: estafeta.id,
            periodicidade: periodicidade,
            periodo_inicio: dataInicio,
            periodo_fim: dataFim,
            paradas_pagas: totalParadas,
            valor_paradas: Number(valorParadas.toFixed(2)),
            valor_reembolsos: Number(valorReembolsos.toFixed(2)),
            valor_total: Number(valorTotal.toFixed(2)),
            notas: `Ciclo ${periodicidade} (${dataInicio} a ${dataFim})`,
          })
          .select("id")
          .single();

        if (insErr) {
          console.error("Erro ao criar pagamento:", insErr.message);
          continue;
        }

        // 4. Vincular despesas ao pagamento recém-gerado
        if (despesas && despesas.length > 0 && novoPagamento?.id) {
          const idsDesp = despesas.map((d) => d.id);
          await supabase
            .from("expenses")
            .update({ payment_id: novoPagamento.id, estado: "aprovada" })
            .in("id", idsDesp);
        }

        criados++;
      }

      return criados;
    },
    onSuccess: (qtd) => {
      toast.success(`${qtd} extrato(s) de pagamento gerado(s) com sucesso.`);
      void qc.invalidateQueries({ queryKey: ["pagamentos-tesouraria"] });
      onAbertoChange(false);
    },
    onError: (e: Error) => {
      toast.error(e.message || "Falha ao gerar ciclo de faturação.");
    },
  });

  return (
    <Modal
      aberto={aberto}
      onAbertoChange={onAbertoChange}
      titulo={
        <div className="flex items-center gap-2">
          <CalendarRange className="h-5 w-5 text-primary" />
          <span>Gerar Ciclo de Faturação</span>
        </div>
      }
      descricao="Calcule automaticamente as paradas executadas e reembolsos de despesas por período e estafeta."
      largura="md"
      rodape={
        <div className="flex w-full items-center justify-end gap-2">
          <Button variant="outline" onClick={() => onAbertoChange(false)}>
            Cancelar
          </Button>
          <Button
            onClick={() => gerarMutacao.mutate()}
            disabled={gerarMutacao.isPending}
            className="gap-1.5"
          >
            <Sparkles className="h-4 w-4" />
            {gerarMutacao.isPending ? "A processar…" : "Gerar Extratos"}
          </Button>
        </div>
      }
    >
      <div className="space-y-4 py-2">
        {/* Periodicidade */}
        <div className="space-y-1.5">
          <Label htmlFor={`${selectId}-periodo`}>Periodicidade do Ciclo</Label>
          <Select
            value={periodicidade}
            onValueChange={(v) => mudarPeriodicidade(v as TipoPeriodicidade)}
          >
            <SelectTrigger id={`${selectId}-periodo`}>
              <SelectValue placeholder="Selecione a periodicidade" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="diario">Diário (Dia de hoje)</SelectItem>
              <SelectItem value="semanal">Semanal (Últimos 7 dias)</SelectItem>
              <SelectItem value="quinzenal">Quinzenal (Últimos 15 dias)</SelectItem>
              <SelectItem value="mensal">Mensal (Últimos 30 dias)</SelectItem>
              <SelectItem value="personalizado">Período Personalizado</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {/* Seleção de Datas com CampoData padronizado */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div className="space-y-1.5">
            <Label>Data de Início</Label>
            <CampoData
              valor={dataInicio}
              onChange={setDataInicio}
              desativado={periodicidade === "diario"}
              placeholder="Início do ciclo"
            />
          </div>
          <div className="space-y-1.5">
            <Label>Data de Fim</Label>
            <CampoData
              valor={dataFim}
              onChange={setDataFim}
              placeholder="Fim do ciclo"
            />
          </div>
        </div>

        {/* Seleção de Estafeta */}
        <div className="space-y-1.5">
          <Label htmlFor={`${selectId}-estafeta`}>Colaborador / Estafeta</Label>
          <Select value={estafetaId} onValueChange={setEstafetaId}>
            <SelectTrigger id={`${selectId}-estafeta`}>
              <SelectValue placeholder="Todos os estafetas" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="todos">Todos os estafetas ativos</SelectItem>
              {(estafetasQuery.data ?? []).map((e) => (
                <SelectItem key={e.id} value={e.id}>
                  {e.nome} {e.periodicidade_pagamento ? `(${e.periodicidade_pagamento})` : ""}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="rounded-lg border bg-muted/40 p-3 text-xs text-muted-foreground space-y-1">
          <p className="font-semibold text-foreground">Regra de Fechamento DSP:</p>
          <p>
            • Paradas concluídas no intervalo são multiplicadas pela tarifa do estafeta.
          </p>
          <p>
            • Despesas reembolsáveis aprovadas sem vínculo anterior são integradas no extrato.
          </p>
        </div>
      </div>
    </Modal>
  );
}
