import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { AdminShell } from "@/components/AdminShell";
import { Section, FormField } from "@/shared";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { EXPENSE_TIPOS, PERIODICIDADES } from "@/lib/domain";

export const Route = createFileRoute("/_authenticated/definicoes")({
  head: () => ({
    meta: [
      { title: "Definições da empresa — Prime Router" },
      {
        name: "description",
        content: "Valores por entrega e recolha, política de custos e periodicidade de pagamento.",
      },
      { property: "og:title", content: "Definições da empresa — Prime Router" },
      { property: "og:description", content: "Valores globais, política de custos e pagamentos." },
    ],
  }),
  component: Definicoes,
});

type Form = {
  nome_empresa: string;
  nif: string;
  morada: string;
  telefone: string;
  email: string;
  valor_entrega: string;
  valor_recolha: string;
  periodicidade_pagamento: string;
  otimizacao_por_estafeta: boolean;
  custos_reembolsaveis: Record<string, boolean>;
};

function Definicoes() {
  const qc = useQueryClient();
  const [f, setF] = useState<Form | null>(null);

  const q = useQuery({
    queryKey: ["company-settings"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("company_settings")
        .select("*")
        .eq("id", 1)
        .maybeSingle();
      if (error) throw error;
      return data;
    },
  });

  useEffect(() => {
    if (!q.data || f) return;
    const d = q.data;
    setF({
      nome_empresa: d.nome_empresa ?? "",
      nif: d.nif ?? "",
      morada: d.morada ?? "",
      telefone: d.telefone ?? "",
      email: d.email ?? "",
      valor_entrega: String(d.valor_entrega ?? 0),
      valor_recolha: String(d.valor_recolha ?? 0),
      periodicidade_pagamento: d.periodicidade_pagamento ?? "mensal",
      otimizacao_por_estafeta: !!d.otimizacao_por_estafeta,
      custos_reembolsaveis: (d.custos_reembolsaveis as Record<string, boolean> | null) ?? {},
    });
  }, [q.data, f]);

  const guardar = useMutation({
    mutationFn: async () => {
      if (!f) return;
      const { error } = await supabase.from("company_settings").upsert({
        id: 1,
        nome_empresa: f.nome_empresa.trim() || "Empresa",
        nif: f.nif || null,
        morada: f.morada || null,
        telefone: f.telefone || null,
        email: f.email || null,
        valor_entrega: Number(f.valor_entrega) || 0,
        valor_recolha: Number(f.valor_recolha) || 0,
        periodicidade_pagamento: f.periodicidade_pagamento,
        otimizacao_por_estafeta: f.otimizacao_por_estafeta,
        custos_reembolsaveis: f.custos_reembolsaveis,
      });
      if (error) throw error;
    },
    onSuccess: () => {
      toast.success("Definições guardadas.");
      void qc.invalidateQueries({ queryKey: ["company-settings"] });
      void qc.invalidateQueries({ queryKey: ["meu-perfil"] });
    },
    onError: (e: Error) => toast.error(e.message),
  });

  const set = <K extends keyof Form>(k: K, v: Form[K]) => setF((o) => (o ? { ...o, [k]: v } : o));

  return (
    <AdminShell
      titulo="Definições da empresa"
      descricao="Valores globais aplicados a todos os estafetas, salvo valores específicos na ficha de cada um."
      acoes={
        <Button disabled={!f || guardar.isPending} onClick={() => guardar.mutate()}>
          {guardar.isPending ? "A guardar…" : "Guardar alterações"}
        </Button>
      }
    >
      {!f ? (
        <p className="text-sm text-muted-foreground">A carregar…</p>
      ) : (
        <div className="grid gap-4 lg:grid-cols-2">
          <Section titulo="Dados da empresa">
            <FormField id="nome" label="Nome">
              <Input
                id="nome"
                value={f.nome_empresa}
                onChange={(e) => set("nome_empresa", e.target.value)}
              />
            </FormField>
            <div className="grid gap-3 sm:grid-cols-2">
              <FormField id="nif" label="NIF">
                <Input id="nif" value={f.nif} onChange={(e) => set("nif", e.target.value)} />
              </FormField>
              <FormField
                id="tel"
                label="Telefone"
                ajuda="Usado no botão 'Ligar à empresa' do alerta."
              >
                <Input
                  id="tel"
                  value={f.telefone}
                  onChange={(e) => set("telefone", e.target.value)}
                />
              </FormField>
            </div>
            <FormField id="email" label="E-mail">
              <Input
                id="email"
                type="email"
                value={f.email}
                onChange={(e) => set("email", e.target.value)}
              />
            </FormField>
            <FormField id="morada" label="Morada">
              <Input id="morada" value={f.morada} onChange={(e) => set("morada", e.target.value)} />
            </FormField>
          </Section>

          <Section titulo="Valores e pagamentos">
            <div className="grid gap-3 sm:grid-cols-2">
              <FormField id="ve" label="Valor por entrega (€)">
                <Input
                  id="ve"
                  type="number"
                  step="0.05"
                  value={f.valor_entrega}
                  onChange={(e) => set("valor_entrega", e.target.value)}
                />
              </FormField>
              <FormField id="vr" label="Valor por recolha (€)">
                <Input
                  id="vr"
                  type="number"
                  step="0.05"
                  value={f.valor_recolha}
                  onChange={(e) => set("valor_recolha", e.target.value)}
                />
              </FormField>
            </div>
            <FormField label="Periodicidade de pagamento">
              <Select
                value={f.periodicidade_pagamento}
                onValueChange={(v) => set("periodicidade_pagamento", v)}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {Object.entries(PERIODICIDADES).map(([k, l]) => (
                    <SelectItem key={k} value={k}>
                      {l}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </FormField>
            <label className="flex items-center justify-between gap-3 rounded-md border border-border px-3 py-2.5">
              <span>
                <span className="block font-medium">Otimização pelos estafetas</span>
                <span className="block text-xs text-muted-foreground">
                  Permite ativar, por estafeta, a otimização da própria rota.
                </span>
              </span>
              <Switch
                checked={f.otimizacao_por_estafeta}
                onCheckedChange={(v) => set("otimizacao_por_estafeta", v)}
              />
            </label>
          </Section>

          <Section titulo="Política de custos em rota" className="lg:col-span-2">
            <p className="text-muted-foreground">
              Ative os tipos reembolsados pela empresa. Os restantes ficam a cargo do estafeta.
            </p>
            <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
              {Object.entries(EXPENSE_TIPOS).map(([k, l]) => (
                <label
                  key={k}
                  className="flex items-center justify-between gap-3 rounded-md border border-border px-3 py-2.5"
                >
                  <span className="font-medium">{l}</span>
                  <Switch
                    checked={!!f.custos_reembolsaveis[k]}
                    onCheckedChange={(v) =>
                      set("custos_reembolsaveis", { ...f.custos_reembolsaveis, [k]: v })
                    }
                  />
                </label>
              ))}
            </div>
          </Section>
        </div>
      )}
    </AdminShell>
  );
}
