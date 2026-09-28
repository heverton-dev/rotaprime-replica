import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { AdminShell } from "@/components/AdminShell";
import { KpiStrip, BotaoExportarPdf, exportarRelatorioPdf } from "@/shared";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { UploadCloud, FileSpreadsheet, AlertTriangle, ShieldCheck, CheckCircle2 } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { euro } from "@/lib/domain";
import { parseFaturaCTT } from "@/lib/financeiro/parsers/ctt";
import { parseFaturaDPD } from "@/lib/financeiro/parsers/dpd";
import { parseFaturaPaack } from "@/lib/financeiro/parsers/paack";
import {
  executarConciliacaoReversa,
  type ResultadoConciliacao,
  type DivergenciaItem,
  type PacoteBipadoSistema,
} from "@/lib/financeiro/conciliador";
import { calcularMetricasCapitalDivergencias } from "@/lib/financeiro/metricasCapital";
import { DivergenciasTable } from "@/components/financeiro/DivergenciasTable";
import { GeradorDisputaModal } from "@/components/financeiro/GeradorDisputaModal";

export const Route = createFileRoute("/_authenticated/conciliacao")({
  head: () => ({
    meta: [
      { title: "Conciliação Reversa de Faturas — Prime Router" },
      {
        name: "description",
        content:
          "Cruzamento automatizado entre faturas das operadoras (CTT, DPD, Paack) e pacotes entregues em terreno.",
      },
    ],
  }),
  component: ConciliacaoPage,
});

function ConciliacaoPage() {
  const [faturaTexto, setFaturaTexto] = useState("");
  const [operadora, setOperadora] = useState<"ctt" | "dpd" | "paack">("ctt");
  const [resultado, setResultado] = useState<ResultadoConciliacao | null>(null);
  const [itemDisputa, setItemDisputa] = useState<DivergenciaItem | null>(null);
  const [modalDisputaAberto, setModalDisputaAberto] = useState(false);

  // Busca paradas entregues do sistema para cruzamento
  const paradasQuery = useQuery({
    queryKey: ["paradas-conciliacao"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("stops")
        .select("codigo_barras, estado, updated_at, route_id")
        .eq("estado", "concluida");
      if (error) throw error;

      return (data || []).map((s) => ({
        codigo: s.codigo_barras || `PARADA-${s.route_id}`,
        valorEsperado: 1.85, // tarifa base contratual padrão
        estado: s.estado,
        data: s.updated_at ? s.updated_at.slice(0, 10) : new Date().toISOString().slice(0, 10),
      })) as PacoteBipadoSistema[];
    },
  });

  function processarArquivoFatura(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (ev) => {
      const text = ev.target?.result as string;
      if (text) {
        setFaturaTexto(text);
        executarCruzamento(text);
      }
    };
    reader.readAsText(file);
  }

  function executarCruzamento(texto: string) {
    let itensFatura = [];
    if (operadora === "ctt") {
      itensFatura = parseFaturaCTT(texto);
    } else if (operadora === "dpd") {
      itensFatura = parseFaturaDPD(texto);
    } else {
      itensFatura = parseFaturaPaack(texto);
    }

    if (itensFatura.length === 0) {
      toast.error("Nenhum registo reconhecido na fatura da operadora.");
      return;
    }

    const pacotes = paradasQuery.data || [];
    const res = executarConciliacaoReversa(itensFatura, pacotes);
    setResultado(res);
    toast.success(`Conciliação concluída: ${res.divergencias.length} divergências encontradas.`);
  }

  function abrirDisputa(item: DivergenciaItem) {
    setItemDisputa(item);
    setModalDisputaAberto(true);
  }

  const exportarRelatorio = async () => {
    if (!resultado) return;
    await exportarRelatorioPdf({
      titulo: `Relatório de Conciliação Reversa — ${operadora.toUpperCase()}`,
      subtitulo: `Conformidade de Faturamento: ${resultado.conformidadePercentual}%`,
      kpis: [
        { label: "Pacotes Sistema", valor: resultado.totalPacotesSistema },
        { label: "Itens na Fatura", valor: resultado.totalPacotesFatura },
        { label: "Prejuízo Detectado", valor: euro(resultado.prejuizoDetectado) },
        { label: "Líquido Recebido", valor: euro(resultado.valorLiquidoRecebido) },
      ],
      colunas: ["Código do Objeto", "Tipo de Divergência", "Esperado", "Faturado", "Diferença", "Motivo"],
      linhas: resultado.divergencias.map((d) => [
        d.codigo,
        d.tipo,
        euro(d.valorEsperado),
        euro(d.valorFaturado),
        euro(d.diferenca),
        d.motivo || "—",
      ]),
      nomeArquivo: `conciliacao-${operadora}`,
    });
  };

  return (
    <AdminShell
      titulo="Conciliação Reversa (Auditoria de Faturas)"
      descricao="Confronte automaticamente os ficheiros de faturamento de CTT, DPD e Paack contra os pacotes bipados no terreno para recuperar valores glosados."
      acoes={
        resultado ? (
          <BotaoExportarPdf onExportar={exportarRelatorio} />
        ) : undefined
      }
    >
      <div className="space-y-6">
        {/* Painel de Upload de Fatura */}
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-base flex items-center justify-between">
              <span>Carregar Fatura / Extrato da Contratante</span>
              <div className="flex gap-1.5 text-xs font-normal">
                {(["ctt", "dpd", "paack"] as const).map((op) => (
                  <button
                    key={op}
                    type="button"
                    onClick={() => setOperadora(op)}
                    className={`px-3 py-1 rounded-md transition-all font-semibold uppercase text-[11px] ${
                      operadora === op
                        ? "bg-primary text-primary-foreground shadow-sm"
                        : "bg-muted hover:bg-muted/80 text-muted-foreground"
                    }`}
                  >
                    {op}
                  </button>
                ))}
              </div>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="border-2 border-dashed border-border rounded-xl p-8 text-center hover:border-primary/50 transition-colors bg-muted/10">
              <FileSpreadsheet className="size-10 mx-auto text-primary mb-3" />
              <p className="text-sm font-semibold mb-1">
                Selecione o ficheiro de faturação (.csv, .txt, .tsv) emitido pelos {operadora.toUpperCase()}
              </p>
              <p className="text-xs text-muted-foreground mb-4">
                O motor irá extrair os códigos de envio, tarifas pagas e penalizações para cruzamento instantâneo.
              </p>
              <label>
                <input
                  type="file"
                  accept=".csv,.txt,.tsv"
                  className="hidden"
                  onChange={processarArquivoFatura}
                />
                <Button type="button" variant="outline" asChild className="cursor-pointer">
                  <span>
                    <UploadCloud className="mr-2 size-4" /> Selecionar Fatura da Operadora
                  </span>
                </Button>
              </label>
            </div>
          </CardContent>
        </Card>

        {/* Indicadores de Auditoria */}
        {resultado && (() => {
          const metricas = calcularMetricasCapitalDivergencias(
            resultado.divergencias,
            resultado.totalEsperado,
          );
          return (
            <div className="space-y-4">
              <KpiStrip
                ariaLabel="Indicadores de conciliação e capital"
                itens={[
                  { label: "Pacotes Sistema", valor: String(resultado.totalPacotesSistema) },
                  { label: "Pacotes Faturados", valor: String(resultado.totalPacotesFatura) },
                  {
                    label: "Capital Retido / Glosas",
                    valor: euro(metricas.capitalRetido),
                    tone: metricas.capitalRetido > 0 ? "danger" : "success",
                  },
                  {
                    label: "Eficiência de Cobrança",
                    valor: `${metricas.eficienciaCobrancaPercentual}%`,
                    tone: metricas.eficienciaCobrancaPercentual >= 90 ? "success" : "warning",
                  },
                  {
                    label: "Maior Discrepância",
                    valor: metricas.maiorDiscrepancia ? euro(metricas.maiorDiscrepancia.diferenca) : "0,00 €",
                    tone: metricas.maiorDiscrepancia ? "warning" : "muted",
                  },
                ]}
              />

              {/* Tabela de Divergências */}
              <Card>
                <CardHeader className="pb-3">
                  <CardTitle className="text-base flex items-center gap-2">
                    <AlertTriangle className="size-4 text-destructive" />
                    <span>Divergências Detectadas ({resultado.divergencias.length})</span>
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <DivergenciasTable
                    divergencias={resultado.divergencias}
                    onDisputar={abrirDisputa}
                  />
                </CardContent>
              </Card>
            </div>
          );
        })()}
      </div>

      <GeradorDisputaModal
        aberto={modalDisputaAberto}
        onAbertoChange={setModalDisputaAberto}
        item={itemDisputa}
      />
    </AdminShell>
  );
}
